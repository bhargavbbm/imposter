import { lazy, Suspense, useEffect, useRef, type ComponentType } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useApp, TAB_ROUTES, navBack, type RouteName } from './state/store'
import { Overlays, TabBar } from './ui/components/shell'
import { closeTopSheet } from './ui/components/kit'
import { useUpdates } from './state/updates'
import Welcome from './ui/screens/Welcome'
import Home from './ui/screens/Home'
import Setup from './ui/screens/setup/Setup'
import SetupPlayers from './ui/screens/setup/Players'
import SetupRoles from './ui/screens/setup/Roles'
import SetupCategories from './ui/screens/setup/Categories'
import SetupDifficulty from './ui/screens/setup/Difficulty'
import SetupRules from './ui/screens/setup/Rules'
import Play from './ui/screens/play/Play'

// Less frequent screens are split out of the main bundle.
const Stats = lazy(() => import('./ui/screens/Stats'))
const History = lazy(() => import('./ui/screens/History'))
const GameDetail = lazy(() => import('./ui/screens/GameDetail'))
const Library = lazy(() => import('./ui/screens/library/Library'))
const CollectionScreen = lazy(() => import('./ui/screens/library/Collection'))
const PairEditor = lazy(() => import('./ui/screens/library/PairEditor'))
const Groups = lazy(() => import('./ui/screens/groups/Groups'))
const GroupDetail = lazy(() => import('./ui/screens/groups/GroupDetail'))
const PlayersScreen = lazy(() => import('./ui/screens/groups/PlayersScreen'))
const PlayerDetail = lazy(() => import('./ui/screens/groups/PlayerDetail'))
const SettingsScreen = lazy(() => import('./ui/screens/Settings'))
const About = lazy(() => import('./ui/screens/About'))

const SCREENS: Record<RouteName, ComponentType> = {
  welcome: Welcome,
  home: Home,
  setup: Setup,
  'setup-players': SetupPlayers,
  'setup-roles': SetupRoles,
  'setup-categories': SetupCategories,
  'setup-difficulty': SetupDifficulty,
  'setup-rules': SetupRules,
  play: Play,
  stats: Stats,
  history: History,
  game: GameDetail,
  library: Library,
  collection: CollectionScreen,
  pair: PairEditor,
  groups: Groups,
  group: GroupDetail,
  players: PlayersScreen,
  player: PlayerDetail,
  settings: SettingsScreen,
  about: About,
}

function useTheme() {
  const theme = useApp((s) => s.data.settings.theme)
  const reduce = useApp((s) => s.data.settings.reducedMotion)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#16122B' : '#F3F1FA')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduce)
  }, [reduce])
}

/**
 * One Back behaviour for the Android button and browser history, in this order:
 * close a dialog, close the top sheet, confirm before leaving a running game, go back a screen,
 * go to Home, and finally leave the app (Android only).
 * Returns true when Back was handled inside the app.
 */
function handleBack(navigate: () => void): boolean {
  const s = useApp.getState()
  if (s.dialog) {
    s.closeDialog(false)
    return true
  }
  if (closeTopSheet()) return true
  if (s.route.name === 'play' && s.session && s.session.game.phase !== 'over') {
    void s.confirm({ title: 'Leave the game?', body: 'The game stays saved. Resume it from the home screen.', confirm: 'Leave game', cancel: 'Keep playing' }).then((ok) => ok && s.tab('home'))
    return true
  }
  if (s.stack.length > 1) {
    navigate()
    return true
  }
  if (s.route.name !== 'home' && s.route.name !== 'welcome') {
    s.tab('home')
    return true
  }
  return false
}

/** Hardware/browser back button support (Android back, browser back), skipped inside embedded previews. */
function useHistorySync() {
  const depth = useApp((s) => s.stack.length)
  const prev = useRef(depth)
  useEffect(() => {
    if (__SINGLE_FILE__) return
    // Browser Back has already removed one history entry; put it back whenever the app stays where it is.
    const onPop = () => {
      const s = useApp.getState()
      const before = s.stack.length
      const handled = handleBack(() => s.back())
      if (handled && useApp.getState().stack.length >= before) history.pushState({ imp: 1 }, '')
    }
    window.addEventListener('popstate', onPop)

    let disposed = false
    let removeNativeListener: (() => Promise<void>) | undefined
    if (Capacitor.isNativePlatform()) {
      // With a listener registered, Capacitor's App plugin leaves Back entirely to us.
      CapacitorApp.addListener('backButton', () => {
        if (!handleBack(navBack)) void CapacitorApp.minimizeApp()
      })
        .then((listener) => {
          if (disposed) void listener.remove()
          else removeNativeListener = () => listener.remove()
        })
        .catch((error) => console.warn('Android back-button listener unavailable', error))
    }

    return () => {
      disposed = true
      window.removeEventListener('popstate', onPop)
      void removeNativeListener?.()
    }
  }, [])
  useEffect(() => {
    if (__SINGLE_FILE__) return
    if (depth > prev.current) history.pushState({ imp: depth }, '')
    prev.current = depth
  }, [depth])
}

/** Android app: one quiet update check after start-up, at most every 12 hours. The web app updates itself. */
function useStartupUpdateCheck() {
  const ready = useApp((s) => s.ready)
  const enabled = useApp((s) => s.data.settings.updateChecks)
  useEffect(() => {
    if (!ready || !enabled || !Capacitor.isNativePlatform()) return
    const timer = window.setTimeout(() => void useUpdates.getState().check('startup'), 2500)
    return () => window.clearTimeout(timer)
  }, [ready, enabled])
}

export default function App() {
  const ready = useApp((s) => s.ready)
  const route = useApp((s) => s.route)
  const stackKey = useApp((s) => s.stack.length)
  useTheme()
  useHistorySync()
  useStartupUpdateCheck()

  if (!ready) return <Splash />
  const ScreenComponent = SCREENS[route.name] ?? Home
  const hasTabs = TAB_ROUTES.includes(route.name)
  return (
    <div className="min-h-full">
      <main className={hasTabs ? 'pb-[calc(78px+env(safe-area-inset-bottom))]' : ''}>
        <Suspense fallback={<Splash inline />}>
          <ScreenComponent key={`${route.name}:${stackKey}:${JSON.stringify(route.params ?? {})}`} />
        </Suspense>
      </main>
      <TabBar />
      <Overlays />
    </div>
  )
}

function Splash({ inline }: { inline?: boolean }) {
  return (
    <div className={inline ? 'grid h-[60vh] place-items-center' : 'grid h-full place-items-center'} aria-busy="true">
      <div className="t-wordmark animate-pulse text-[40px] text-faint">Imposter</div>
    </div>
  )
}
