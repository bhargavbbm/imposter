import { useEffect, useState } from 'react'
import { Download, HardDrive, Info, Monitor, Moon, RotateCcw, Smartphone, Sun, Trash2, Upload } from 'lucide-react'
import { useApp } from '../../state/store'
import { canInstall, isStandalone, onInstallChange, promptInstall } from '../../lib/install'
import { dateStamp, describePickError, describeSave, pickTextFile, saveTextFile } from '../../lib/files'
import { feedback } from '../../lib/feedback'
import { Button, List, Notice, Row, Screen, Section, Segmented, Stepper, Toggle } from '../components/kit'
import { useInstalled } from '../components/UpdateBanner'
import { plural } from '../format'
import type { ThemePref } from '../../storage/models'

function useStorageEstimate() {
  const [est, setEst] = useState<{ usage: number; quota: number } | null>(null)
  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => setEst({ usage: e.usage ?? 0, quota: e.quota ?? 0 }), () => {})
  }, [])
  return est
}

const kb = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

export default function Settings() {
  const data = useApp((s) => s.data)
  const persistent = useApp((s) => s.persistent)
  const update = useApp((s) => s.updateSettings)
  const exportJson = useApp((s) => s.exportJson)
  const importJson = useApp((s) => s.importJson)
  const resetAll = useApp((s) => s.resetAll)
  const resetPersonalization = useApp((s) => s.resetPersonalization)
  const confirm = useApp((s) => s.confirm)
  const notify = useApp((s) => s.notify)
  const tab = useApp((s) => s.tab)
  const go = useApp((s) => s.go)
  const installed = useInstalled()
  const versionText = installed ? `Version ${installed.version}. ` : ''
  const s = data.settings
  const est = useStorageEstimate()
  const [installable, setInstallable] = useState(canInstall())
  const [importError, setImportError] = useState<string | null>(null)
  useEffect(() => onInstallChange(() => setInstallable(canInstall())), [])
  const userBytes = new Blob([JSON.stringify({ ...data, settings: undefined })]).size

  return (
    <Screen>
      <header className="safe-top px-5 pb-1 pt-8">
        <h1 className="t-display text-[40px]">Settings</h1>
      </header>

      {installable && !isStandalone() && (
        <Section>
          <button
            type="button"
            onClick={async () => notify((await promptInstall()) ? 'Installed. Find Imposter on your home screen.' : 'Install cancelled')}
            className="pressable flex w-full items-center gap-3 rounded-[24px] bg-marigold p-4 text-left text-marigold-ink"
          >
            <Smartphone size={26} />
            <span className="flex-1">
              <span className="t-label block text-[17px]">Install the app</span>
              <span className="block text-[14px] opacity-80">Works offline, opens full screen, about 1 MB</span>
            </span>
          </button>
        </Section>
      )}

      <Section title="Look and feel">
        <Segmented<ThemePref>
          value={s.theme}
          onChange={(theme) => update({ theme })}
          options={[
            { value: 'system', label: <span className="inline-flex items-center gap-1.5"><Monitor size={16} /> Auto</span> },
            { value: 'light', label: <span className="inline-flex items-center gap-1.5"><Sun size={16} /> Light</span> },
            { value: 'dark', label: <span className="inline-flex items-center gap-1.5"><Moon size={16} /> Dark</span> },
          ]}
        />
        <List className="mt-3">
          <Toggle checked={s.sound} onChange={(sound) => (update({ sound }), sound && setTimeout(() => feedback('reveal'), 50))} label="Sound effects" detail="Soft taps, reveals and timer alarms" />
          <Toggle checked={s.haptics} onChange={(haptics) => (update({ haptics }), haptics && setTimeout(() => feedback('vote'), 50))} label="Vibration" detail="Where your device supports it" />
          <Toggle checked={s.reducedMotion} onChange={(reducedMotion) => update({ reducedMotion })} label="Reduce motion" />
        </List>
      </Section>

      <Section title="Secret word reveal">
        <Segmented
          value={s.revealStyle}
          onChange={(revealStyle) => update({ revealStyle })}
          options={[
            { value: 'hold', label: 'Press and hold' },
            { value: 'tap', label: 'Tap to show' },
          ]}
        />
        <p className="mt-2 px-1 text-[14px] text-muted">{s.revealStyle === 'hold' ? 'Safest: the word disappears the moment you let go.' : 'Easier for some players. Remember to hide the word before passing.'}</p>
      </Section>

      <Section title="Words">
        <List>
          <Toggle checked={s.familyFriendly} onChange={(familyFriendly) => update({ familyFriendly })} label="Family friendly" detail="Hides the adult party category (drinks, dating, nightlife)" />
          <Toggle checked={s.avoidRepeats} onChange={(avoidRepeats) => update({ avoidRepeats })} label="Avoid recent words" detail="Skips words your group saw lately" />
          {s.avoidRepeats && <Stepper label="Remember the last" detail="words per group" value={s.repeatWindow} min={10} max={150} onChange={(n) => update({ repeatWindow: Math.round(n / 10) * 10 || 10 })} />}
        </List>
      </Section>

      <Section title="Personalization" hint="Learns on this device only: which categories you play and your usual difficulty. No names or words leave the phone.">
        <List>
          <Toggle checked={s.personalization} onChange={(personalization) => update({ personalization })} label="Learn from our games" detail="Picks your favourite categories a little more often" />
          {s.personalization && (
            <div className="px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="t-label text-[16px]">How strongly</span>
                <span className="text-[14px] text-muted">{s.personalizationStrength < 0.3 ? 'Gentle' : s.personalizationStrength < 0.7 ? 'Balanced' : 'Strong'}</span>
              </div>
              <input type="range" min={0} max={1} step={0.1} value={s.personalizationStrength} onChange={(e) => update({ personalizationStrength: Number(e.target.value) })} aria-label="Personalization strength" className="mt-2 w-full" />
            </div>
          )}
          <Row
            icon={<RotateCcw size={18} />}
            title="Forget what it learned"
            detail="Clears category counts and recent words"
            onClick={async () => {
              if (await confirm({ title: 'Reset personalization?', body: 'Category preferences and recent-word memory start fresh. Games and stats are kept.', confirm: 'Reset' })) {
                resetPersonalization()
                notify('Personalization reset')
              }
            }}
          />
        </List>
      </Section>

      <Section title="Your data" hint="A backup file holds your collections, words, favourites, groups, players and custom roles. Game history and stats stay on this device. Restoring adds what’s in the file and updates matching items; it never deletes anything.">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            icon={<Download size={18} />}
            onClick={async () => {
              const how = await saveTextFile(exportJson({ includeGroups: true }), `imposter-backup-${dateStamp()}.json`)
              notify(describeSave(how, 'Backup'))
            }}
          >
            Back up
          </Button>
          <Button
            variant="secondary"
            icon={<Upload size={18} />}
            onClick={async () => {
              setImportError(null)
              const picked = await pickTextFile()
              if (!picked.ok) {
                const msg = describePickError(picked.reason)
                if (msg) setImportError(msg)
                return
              }
              try {
                notify(importJson(picked.text))
              } catch (e) {
                setImportError(e instanceof Error ? e.message : String(e))
              }
            }}
          >
            Restore
          </Button>
        </div>
        {importError && (
          <div className="mt-3">
            <Notice tone="error">{importError}</Notice>
          </div>
        )}
        <List className="mt-3">
          <Row
            icon={<HardDrive size={18} />}
            title="Storage on this device"
            detail={`${plural(data.games.length, 'game')}, ${plural(data.collections.length, 'collection')}, ${plural(data.pairs.length, 'pair')}, ${plural(data.groups.length, 'group')}: about ${kb(userBytes)}${est ? `. Total app storage ${kb(est.usage)}` : ''}`}
          />
          {!persistent && (
            <div className="px-4 pb-3">
              <Notice tone="warn">This browser isn’t allowing saved data here, so changes last only until you close the page. Install the app or open it in a regular browser tab to keep your data.</Notice>
            </div>
          )}
          <Row icon="👋" title="Show the welcome screen" onClick={() => (update({ onboarded: false }), tab('welcome'))} />
          <Row
            icon={<Trash2 size={18} />}
            danger
            title="Erase everything"
            detail="Players, groups, words, favourites and history"
            onClick={async () => {
              if (await confirm({ title: 'Erase all data?', body: 'This deletes everything on this device and can’t be undone. Back up first if you might want it.', confirm: 'Erase everything', tone: 'danger' })) {
                await resetAll()
                notify('All data erased')
              }
            }}
          />
        </List>
      </Section>

      <Section title="About">
        <List>
          <Row
            icon={<Info size={20} />}
            title="About Imposter"
            detail={`${versionText}Created by Bhargav Bhushan Mishra`}
            onClick={() => go('about')}
          />
        </List>
        <p className="mt-2 px-1 text-[13px] leading-snug text-muted">Works offline. No account or ads, and no game data leaves this device. About has the update check, licences and credits.</p>
      </Section>
      <div className="h-6" />
    </Screen>
  )
}
