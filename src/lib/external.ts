import { Capacitor } from '@capacitor/core'

/**
 * Opens an https address outside the app. In the Android app, Capacitor hands any address that isn't the app's own
 * to Android, which opens the default browser; the app itself stays where it is.
 */
export function openExternal(url: string) {
  if (!/^https:\/\//i.test(url)) return
  if (Capacitor.isNativePlatform()) {
    window.location.href = url
    return
  }
  const a = document.createElement('a')
  a.href = url
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  document.body.appendChild(a)
  a.click()
  a.remove()
}
