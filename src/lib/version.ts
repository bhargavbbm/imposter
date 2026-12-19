import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'

export interface InstalledVersion {
  /** Android: versionName of the installed APK. Web: package.json version at build time. */
  version: string
  /** Android versionCode. */
  build?: string
  platform: 'android' | 'web'
}

let cached: Promise<InstalledVersion> | null = null

/** The version that is really installed. On Android it comes from the package manager, so it can't drift from the APK. */
export function installedVersion(): Promise<InstalledVersion> {
  cached ??= (async (): Promise<InstalledVersion> => {
    if (Capacitor.isNativePlatform()) {
      try {
        const info = await App.getInfo()
        return { version: info.version, build: info.build, platform: 'android' }
      } catch (error) {
        console.warn('Couldn’t read the installed app version', error)
      }
    }
    return { version: __APP_VERSION__, platform: Capacitor.isNativePlatform() ? 'android' : 'web' }
  })()
  return cached
}
