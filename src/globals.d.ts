// Values Vite writes into the code at build time (see `define` in vite.config.ts).

/** True for the single-file preview build (`npm run build:single`). */
declare const __SINGLE_FILE__: boolean

/** package.json "version" at build time. The Android app reports its own installed version at run time instead. */
declare const __APP_VERSION__: string
