import { useEffect, useState } from 'react'
import { ArrowDownToLine, FileText, X } from 'lucide-react'
import { useUpdates } from '../../state/updates'
import { installedVersion, type InstalledVersion } from '../../lib/version'
import { openExternal } from '../../lib/external'
import type { Release } from '../../lib/updates'
import { Button } from './kit'

export function useInstalled() {
  const [info, setInfo] = useState<InstalledVersion | null>(null)
  useEffect(() => {
    let live = true
    void installedVersion().then((v) => live && setInfo(v))
    return () => {
      live = false
    }
  }, [])
  return info
}

/** The parts of an available update that About and the Home banner share. */
export function UpdateDetails({ release, onDismiss }: { release: Release; onDismiss?: () => void }) {
  return (
    <>
      <p className="t-label text-[15px] text-ink">Version {release.version}</p>
      {release.summary && <p className="mt-1 text-[14.5px] leading-snug text-muted">{release.summary}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {release.apk ? (
          <Button size="sm" icon={<ArrowDownToLine size={16} />} onClick={() => openExternal(release.apk!.url)}>
            Download update
          </Button>
        ) : (
          <Button size="sm" icon={<ArrowDownToLine size={16} />} onClick={() => openExternal(release.pageUrl)}>
            Open release page
          </Button>
        )}
        <Button size="sm" variant="secondary" icon={<FileText size={16} />} onClick={() => openExternal(release.pageUrl)}>
          View release notes
        </Button>
        {onDismiss && (
          <Button size="sm" variant="ghost" icon={<X size={16} />} onClick={onDismiss}>
            Dismiss
          </Button>
        )}
      </div>
      <p className="mt-3 text-[12.5px] leading-snug text-faint">
        {release.apk
          ? `Downloads ${release.apk.name} from the official releases at github.com/bhargavbbm/imposter. Android asks you to confirm before it installs anything.`
          : 'No installable APK is attached to this release yet. The release page is on the official repository, github.com/bhargavbbm/imposter.'}
      </p>
    </>
  )
}

/** Shown on Home only, so it never covers a game in progress. Android app only: the web app updates itself. */
export function UpdateBanner() {
  const result = useUpdates((s) => s.result)
  const dismissed = useUpdates((s) => s.dismissed)
  const dismiss = useUpdates((s) => s.dismiss)
  const installed = useInstalled()
  if (!installed || installed.platform !== 'android') return null
  if (result?.kind !== 'available' || result.current !== installed.version || result.release.version === dismissed) return null
  const { release } = result
  return (
    <div className="px-4 pt-4">
      <section className="card p-4" aria-labelledby="update-title">
        <h2 id="update-title" className="t-title text-[18px]">
          Imposter update available
        </h2>
        <p className="mb-2 text-[14.5px] text-muted">A newer version of Imposter is available.</p>
        <UpdateDetails release={release} onDismiss={() => dismiss(release.version)} />
      </section>
    </div>
  )
}
