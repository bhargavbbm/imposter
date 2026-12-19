import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

/** What really happened when we tried to save a file. Callers must not report more than this. */
export type SaveResult =
  | 'shared' // handed to an app chosen in the share sheet (that app does the saving)
  | 'downloaded' // the browser started a download
  | 'copied' // saving was impossible here, so the text went to the clipboard
  | 'cancelled' // the person closed the share sheet
  | 'failed' // nothing worked

export type PickResult =
  | { ok: true; text: string; name: string }
  | { ok: false; reason: 'cancelled' | 'too-large' | 'unreadable' }

export const MAX_IMPORT_BYTES = 5_000_000

function isCancel(error: unknown): boolean {
  const e = error as { name?: string; message?: string } | null
  return e?.name === 'AbortError' || /cancel/i.test(e?.message ?? '')
}

/**
 * Save text as a file.
 * - Android app: write a real UTF-8 .json file to the app cache, then pass that file to Android's share sheet
 *   (Save to Drive, Files, WhatsApp, email…). WebView downloads don't work in the app.
 * - Browsers: share sheet on phones that support sharing files, otherwise a normal download.
 * - Embedded previews (single-file build): downloads are blocked, so copy to the clipboard.
 */
export async function saveTextFile(text: string, filename: string): Promise<SaveResult> {
  if (__SINGLE_FILE__) return (await copyText(text)) ? 'copied' : 'failed'

  if (Capacitor.isNativePlatform()) {
    let uri: string
    try {
      ;({ uri } = await Filesystem.writeFile({
        path: `exports/${filename}`,
        data: text,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
        recursive: true,
      }))
    } catch (error) {
      console.warn('Writing the export file failed', error)
      return (await copyText(text)) ? 'copied' : 'failed'
    }
    try {
      await Share.share({ title: filename, files: [uri], dialogTitle: 'Save or share this Imposter file' })
      return 'shared'
    } catch (error) {
      if (isCancel(error)) return 'cancelled'
      console.warn('Sharing the export file failed', error)
      return (await copyText(text)) ? 'copied' : 'failed'
    }
  }

  const file = new File([text], filename, { type: 'application/json' })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (nav.canShare?.({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    try {
      await nav.share({ files: [file], title: filename })
      return 'shared'
    } catch (error) {
      if (isCancel(error)) return 'cancelled'
      /* sharing unavailable: fall back to a download */
    }
  }
  try {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
    return 'downloaded'
  } catch (error) {
    console.warn('Browser download failed', error)
    return (await copyText(text)) ? 'copied' : 'failed'
  }
}

/** A message that says exactly what happened, for a toast. `what` is e.g. "Backup" or "Your words". */
export function describeSave(result: SaveResult, what: string): string {
  switch (result) {
    case 'shared':
      return `${what} file passed to the app you chose. Check that it saved there.`
    case 'downloaded':
      return `${what} download started.`
    case 'copied':
      return `${what} copied as text. Paste it into a .json file to keep it.`
    case 'cancelled':
      return 'Cancelled. Nothing was saved.'
    case 'failed':
      return __SINGLE_FILE__ ? 'This preview can’t save files. Open the installed app instead.' : 'Couldn’t save the file on this device.'
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Ask the person for a text file. Resolves with a reason when they cancel or the file can't be used. */
export function pickTextFile(accept = '.json,application/json,text/plain'): Promise<PickResult> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    let done = false
    const finish = (r: PickResult) => {
      if (!done) {
        done = true
        resolve(r)
      }
    }
    input.addEventListener('cancel', () => finish({ ok: false, reason: 'cancelled' }))
    input.addEventListener('change', () => {
      const f = input.files?.[0]
      if (!f) return finish({ ok: false, reason: 'cancelled' })
      if (f.size > MAX_IMPORT_BYTES) return finish({ ok: false, reason: 'too-large' })
      f.text().then(
        (text) => finish({ ok: true, text, name: f.name }),
        () => finish({ ok: false, reason: 'unreadable' }),
      )
    })
    input.click()
  })
}

export function describePickError(reason: 'cancelled' | 'too-large' | 'unreadable'): string | null {
  if (reason === 'cancelled') return null
  if (reason === 'too-large') return `That file is larger than ${MAX_IMPORT_BYTES / 1_000_000} MB, so it can’t be an Imposter backup. Nothing was changed.`
  return 'That file couldn’t be read. Nothing was changed.'
}

export function dateStamp() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
