import { useEffect, useState, type ReactNode } from 'react'
import { BadgeCheck, CircleUser, Code, ExternalLink, FileText, Package, RefreshCw, ShieldCheck } from 'lucide-react'
import { useApp } from '../../state/store'
import { useUpdates } from '../../state/updates'
import { describeUpdateError, RELEASES_URL, REPO_URL } from '../../lib/updates'
import { openExternal } from '../../lib/external'
import { Button, List, Notice, Row, Screen, Section, Sheet, Toggle, TopBar } from '../components/kit'
import { UpdateDetails, useInstalled } from '../components/UpdateBanner'
import { timeAgo } from '../format'

/** The developer's personal website. Imposter itself has no website yet. */
const DEVELOPER_WEBSITE = 'https://bhargavbhushanmishra.com.np'

const LEGAL = [
  { file: 'LICENSE.txt', title: 'Imposter licence', detail: 'MIT License, for the source code' },
  { file: 'TRADEMARKS.txt', title: 'Name, logo and branding', detail: 'Not covered by the MIT License' },
  { file: 'THIRD_PARTY_NOTICES.txt', title: 'Third-party notices', detail: 'Open-source components we use' },
  { file: 'OFL.txt', title: 'Anek font licence', detail: 'SIL Open Font License 1.1' },
  { file: 'Apache-2.0.txt', title: 'Apache License 2.0', detail: 'For the Android libraries' },
] as const

type LegalFile = (typeof LEGAL)[number]

/** Licence texts ship inside the app (public/legal), so they open offline without leaving Imposter. */
function LegalSheet({ doc, onClose }: { doc: LegalFile | null; onClose: () => void }) {
  const [state, setState] = useState<{ file: string; text: string | null; failed: boolean } | null>(null)
  useEffect(() => {
    if (!doc) return
    let live = true
    setState({ file: doc.file, text: null, failed: false })
    fetch(`./legal/${doc.file}`)
      .then((r) => (r.ok && !(r.headers.get('content-type') ?? '').includes('html') ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => live && setState({ file: doc.file, text: text.replace(/^\uFEFF/, ''), failed: false }))
      .catch(() => live && setState({ file: doc.file, text: null, failed: true }))
    return () => {
      live = false
    }
  }, [doc])
  const sourceUrl = doc ? `${REPO_URL}/blob/main/public/legal/${doc.file}` : ''
  return (
    <Sheet open={!!doc} onClose={onClose} title={doc?.title}>
      {state?.failed ? (
        <div className="space-y-3 pb-2">
          <Notice>This copy of Imposter couldn’t open the licence text. The installed app includes it; you can also read it in the source repository.</Notice>
          <Button variant="secondary" icon={<ExternalLink size={16} />} onClick={() => openExternal(sourceUrl)}>
            Open on GitHub
          </Button>
        </div>
      ) : state?.text ? (
        <pre className="legal-text whitespace-pre-wrap break-words pb-2 text-[12.5px] leading-relaxed text-ink">{state.text}</pre>
      ) : (
        <p className="py-6 text-center text-muted">Loading…</p>
      )}
    </Sheet>
  )
}

function UpdatesSection() {
  const installed = useInstalled()
  const autoCheck = useApp((s) => s.data.settings.updateChecks)
  const update = useApp((s) => s.updateSettings)
  const { result, checkedAt, checking, check } = useUpdates()

  useEffect(() => {
    if (autoCheck) void check('about')
  }, [autoCheck, check])

  const android = installed?.platform === 'android'
  const stale = result && installed && result.current !== installed.version

  let status: ReactNode
  if (__SINGLE_FILE__) status = <p className="text-muted">Update checks work in the installed app.</p>
  else if (checking) status = <p className="text-muted">Checking GitHub for a newer release…</p>
  else if (!result || stale) status = <p className="text-muted">Not checked yet.</p>
  else if (result.kind === 'current')
    status = (
      <p className="text-ink">
        {android ? 'You have the latest version.' : `This is the latest version (${result.latest}).`}
      </p>
    )
  else if (result.kind === 'none') status = <p className="text-ink">No stable release has been published yet.</p>
  else if (result.kind === 'error') status = <p className="text-ink">{describeUpdateError(result.error, result.retryAt)}</p>
  else
    status = (
      <div>
        <p className="t-title mb-1 text-[17px]">{android ? 'Imposter update available' : 'A newer Android release is available'}</p>
        <UpdateDetails release={result.release} />
      </div>
    )

  return (
    <Section title="Updates">
      <div className="card p-4 text-[14.5px] leading-snug">
        {status}
        {checkedAt && !checking && !__SINGLE_FILE__ && <p className="mt-2 text-[12.5px] text-faint">Last checked {timeAgo(checkedAt)}</p>}
        {!__SINGLE_FILE__ && (
          <div className="mt-3">
            <Button size="sm" variant="secondary" icon={<RefreshCw size={16} />} disabled={checking} onClick={() => void check('manual')}>
              Check for updates
            </Button>
          </div>
        )}
      </div>
      <List className="mt-3">
        <Toggle
          checked={autoCheck}
          onChange={(v) => update({ updateChecks: v })}
          label="Check automatically"
          detail={
            android
              ? 'When the app starts (at most twice a day) and when you open this page.'
              : 'When you open this page. The web app updates itself when you reload it.'
          }
        />
      </List>
      <p className="mt-2 px-1 text-[13px] leading-snug text-muted">
        An update check asks GitHub’s public API for the latest release. GitHub sees your IP address, as with any website. Nothing about your games, players or words is sent.
      </p>
    </Section>
  )
}

export default function About() {
  const installed = useInstalled()
  const [doc, setDoc] = useState<LegalFile | null>(null)
  const versionLine = !installed
    ? ' '
    : installed.platform === 'android'
      ? `Version ${installed.version}${installed.build ? ` (build ${installed.build})` : ''}`
      : `Web version ${installed.version}`

  return (
    <Screen>
      <TopBar title="About" />

      <header className="px-5 pt-2">
        <p className="t-wordmark text-[56px]">Imposter</p>
        <p className="mt-1 text-[15px] text-muted">{versionLine}</p>
        <p className="mt-3 text-[16px] text-ink">Created by Bhargav Bhushan Mishra</p>
      </header>

      <Section title="Links">
        <List>
          <Row icon={<Code size={20} />} title="Source code" detail="github.com/bhargavbbm/imposter" onClick={() => openExternal(REPO_URL)} right={<ExternalLink size={17} className="text-faint" />} />
          <Row icon={<Package size={20} />} title="Releases" detail="Official Android downloads" onClick={() => openExternal(RELEASES_URL)} right={<ExternalLink size={17} className="text-faint" />} />
          <Row icon={<CircleUser size={20} />} title="Developer website" detail="bhargavbhushanmishra.com.np" onClick={() => openExternal(DEVELOPER_WEBSITE)} right={<ExternalLink size={17} className="text-faint" />} />
        </List>
      </Section>

      <UpdatesSection />

      <Section title="Privacy">
        <div className="card flex gap-3 p-4 text-[14.5px] leading-snug text-muted">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-ink" />
          <p>
            Your games, players and words stay on this device. There’s no account and no ads, and no game data is sent anywhere. Backups go only where you choose to save or share them. Whether Android copies the app’s data to your Google backup depends on your system settings.
          </p>
        </div>
      </Section>

      <Section title="Copyright and licences">
        <div className="card p-4 text-[14.5px] leading-relaxed text-muted">
          <p className="text-ink">© 2026 Bhargav Bhushan Mishra. All rights reserved for the Imposter name, branding, logo and original visual identity.</p>
          <p className="mt-2">Imposter’s original source code, including its word library, is licensed under the MIT License. Third-party components remain subject to their own licences.</p>
          <p className="mt-2">Licence texts are included in the app and open without an internet connection.</p>
        </div>
        <List className="mt-3">
          {LEGAL.map((l) => (
            <Row key={l.file} icon={<FileText size={20} />} title={l.title} detail={l.detail} onClick={() => setDoc(l)} />
          ))}
        </List>
      </Section>

      <Section title="Acknowledgements">
        <div className="card flex gap-3 p-4 text-[14.5px] leading-snug text-muted">
          <BadgeCheck size={20} className="mt-0.5 shrink-0 text-ink" />
          <p>Built with Capacitor, Preact, Zustand, Tailwind CSS and Lucide icons. The interface font is Anek Latin by The Anek Project Authors. Thank you to everyone who maintains them.</p>
        </div>
      </Section>

      <div className="h-8" />
      <LegalSheet doc={doc} onClose={() => setDoc(null)} />
    </Screen>
  )
}
