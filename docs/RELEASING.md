# Releasing Imposter

This is the procedure for publishing a new version of Imposter. Official Android builds are built and signed on the maintainer's own computer with the permanent release keystore, checked, and attached to a GitHub release. Nothing in this repository or in GitHub Actions can sign a release, and that's deliberate: the key never leaves the maintainer's computer.

## Rules that never change

- **Application ID:** `party.imposter.app`. Android treats a different ID as a different app, and existing installs would stop receiving updates.
- **One permanent keystore:** every release is signed with the same Imposter release key. Android only installs an update over an existing copy when both are signed with the same key.
- **The keystore and its passwords** are never committed, uploaded to GitHub (not even as an Actions secret), shared in chat or sent by email.
- **`versionCode` only goes up.** Every published release has a higher `versionCode` than the one before. Never reuse a number.
- **Exactly one APK per release**, plus its `.sha256` checksum file. Never publish debug, unsigned or test builds, or App Bundles (`.aab`), as release assets.
- **Never replace** the APK of a published release. Publish a new version instead.

## One-time setup

### Keep the keystore safe

The release keystore has already been created. Don't create another one for a release: an APK signed with a different key can't update existing installs.

- Keep the keystore file outside the project folder, for example in a `keys` folder in your home directory. `.gitignore` excludes `*.jks`, `*.keystore` and similar files, but keeping the file elsewhere means it can't be committed by accident.
- Note the key alias, and keep the keystore password and the key password in a password manager.
- Keep at least two offline backups of the keystore file in different places, for example an encrypted USB drive and a second device.

If the keystore or its passwords are lost, no further update can be signed, and existing installs can't be updated. See [If the keystore is lost or exposed](#if-the-keystore-is-lost-or-exposed).

### Record the certificate fingerprint

The release check compares every release APK with the SHA-256 fingerprint of the release certificate. Read the fingerprint from the keystore:

```bash
keytool -list -v -keystore /path/to/your-release-keystore.jks -alias YOUR_ALIAS
```

`keytool` asks for the keystore password, then prints a line starting with `SHA256:`. You can also read it from any APK signed with the key: `apksigner verify --print-certs Imposter-vX.Y.Z.apk` prints it as `Signer #1 certificate SHA-256 digest`. Both formats work.

In the repository, go to **Settings → Secrets and variables → Actions**, open the **Variables** tab (not Secrets), choose **New repository variable**, and add:

- Name: `RELEASE_CERT_SHA256`
- Value: the fingerprint

The fingerprint is public information, not a secret. You can also publish it in each release's notes, so that users can check who signed the APK.

### Repository settings

- Turn on **Private vulnerability reporting** in the repository's security settings. [SECURITY.md](../SECURITY.md) and the issue template's "Report a security problem" link depend on it.
- Leave GitHub Actions enabled. CI runs on pull requests and pushes to `main`; the release check runs when a release is published or when you start it by hand.

## Version numbers

Imposter follows [semantic versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

| Change | Example | When |
|---|---|---|
| Patch | `1.0.0` → `1.0.1` | Bug fixes and word-library corrections, no new features |
| Minor | `1.0.1` → `1.1.0` | New features, modes, settings or categories that don't break existing data |
| Major | `1.1.0` → `2.0.0` | Changes that break backups, saved data or how people expect the game to work |

Android's `versionCode` is a separate whole number. It goes up by exactly one with every published release, whatever kind of release it is:

| Version | `versionCode` |
|---|---|
| 1.0.0 | 1 |
| 1.0.1 | 2 |
| 1.1.0 | 3 |
| 2.0.0 | 4 |

The version is stored in three places, and `node scripts/check-version.mjs` checks that they agree and that the application ID hasn't changed:

- `package.json` and `package-lock.json` (`version`)
- `android/app/build.gradle` (`versionName` and `versionCode`)

Only plain `X.Y.Z` versions are supported; the version check rejects suffixes such as `-beta.1`. The in-app update check ignores drafts and pre-releases.

## Naming

| What | Format | Example |
|---|---|---|
| Version | `X.Y.Z` | `1.1.0` |
| Git tag | `vX.Y.Z` | `v1.1.0` |
| Release title | `Imposter vX.Y.Z` | `Imposter v1.1.0` |
| APK | `Imposter-vX.Y.Z.apk` | `Imposter-v1.1.0.apk` |
| Checksum file | `Imposter-vX.Y.Z.apk.sha256` | `Imposter-v1.1.0.apk.sha256` |

The in-app update check only offers an APK served from this repository's release downloads for that release's tag. It prefers the name `Imposter-vX.Y.Z.apk`, and it never offers a file whose name contains `debug`, `unsigned`, `unaligned` or `test`.

## Steps

The examples below release version `1.1.0` with `versionCode` 3. Replace the numbers with your own.

**First release (v1.0.0):** the source already has version `1.0.0` and `versionCode` 1, so in step 1 only replace `Unreleased` with the release date in `CHANGELOG.md`, then carry on from step 2. Also complete the [one-time setup](#one-time-setup) first.

### 1. Prepare the version

1. Start from an up-to-date `main` on a new branch:
   ```bash
   git switch main && git pull
   git switch -c release-1.1.0
   ```
2. Set the version in `package.json` and `package-lock.json`:
   ```bash
   npm version 1.1.0 --no-git-tag-version
   ```
3. In `android/app/build.gradle`, set `versionName "1.1.0"` and raise `versionCode` by one, to `3`.
4. In `CHANGELOG.md`, add a section at the top, `## [1.1.0] - YYYY-MM-DD` with the release date, list the changes under **Added**, **Changed**, **Fixed** or **Removed**, and add the link at the bottom:
   ```
   [1.1.0]: https://github.com/bhargavbbm/imposter/releases/tag/v1.1.0
   ```
5. Run the checks:
   ```bash
   node scripts/check-version.mjs
   npm run notices -- --check
   npm test
   npm run typecheck
   npm run build && npm run check:dist
   npm run build:single
   ```
6. Commit, push the branch, open a pull request, wait for CI to pass, and merge it into `main`.

### 2. Build and sign the APK

1. Build from the merged `main`, with no local changes:
   ```bash
   git switch main && git pull
   git status                 # must show nothing to commit
   npm ci
   npm run build
   npx cap sync android
   ```
2. Open the `android/` folder in Android Studio (**File → Open**, or `npx cap open android`) and wait for the Gradle sync to finish.
3. Choose **Build → Generate Signed App Bundle or APK**, then **APK**.
4. Choose your existing keystore file, select the key alias, and type the passwords. Enter them only in this dialog, and don't let Android Studio remember them on a shared computer.
5. Select the **release** build variant and finish.
6. Android Studio writes `android/app/release/app-release.apk`. Rename it to `Imposter-v1.1.0.apk`. The `android/app/release/` folder is ignored by Git.

**From the command line instead:** without a signing configuration in the project, Gradle builds an unsigned APK, which you then align and sign yourself:

```bash
cd android
./gradlew assembleRelease
BT="$HOME/Android/Sdk/build-tools/36.0.0"
"$BT/zipalign" -p -f 4 app/build/outputs/apk/release/app-release-unsigned.apk app/build/outputs/apk/release/aligned.apk
"$BT/apksigner" sign --ks /path/to/your-release-keystore.jks --ks-key-alias YOUR_ALIAS \
  --out Imposter-v1.1.0.apk app/build/outputs/apk/release/aligned.apk
```

`apksigner` asks for the passwords. Never put them on the command line or in a script.

### 3. Verify the APK

Use the build tools from your Android SDK. They're in `~/Android/Sdk/build-tools/<version>/` on Linux, `~/Library/Android/sdk/build-tools/<version>/` on macOS and `%LOCALAPPDATA%\Android\Sdk\build-tools\<version>\` on Windows.

```bash
BT="$HOME/Android/Sdk/build-tools/36.0.0"
"$BT/apksigner" verify --verbose --print-certs Imposter-v1.1.0.apk
"$BT/aapt2" dump badging Imposter-v1.1.0.apk | head -1
"$BT/aapt2" dump badging Imposter-v1.1.0.apk | grep -c application-debuggable
```

Check that:

- `apksigner` reports that the APK verifies, the signer isn't `CN=Android Debug`, and `Signer #1 certificate SHA-256 digest` matches `RELEASE_CERT_SHA256`
- the first `aapt2` line shows `package: name='party.imposter.app' versionCode='3' versionName='1.1.0'`
- the last command prints `0`, meaning it isn't a debuggable build

Then install the APK on a phone over the previous release and check that your games, players and words are still there, that a game plays through, and that **Settings → About Imposter** shows the new version. For the first release there's nothing to install over, so a clean install is enough.

### 4. Create the checksum file

```bash
sha256sum Imposter-v1.1.0.apk > Imposter-v1.1.0.apk.sha256        # Linux
shasum -a 256 Imposter-v1.1.0.apk > Imposter-v1.1.0.apk.sha256    # macOS
sha256sum -c Imposter-v1.1.0.apk.sha256                            # Linux: must print "OK"
```

On Windows, in PowerShell:

```powershell
$h = (Get-FileHash Imposter-v1.1.0.apk -Algorithm SHA256).Hash.ToLower()
"$h  Imposter-v1.1.0.apk" | Out-File -Encoding ascii -NoNewline Imposter-v1.1.0.apk.sha256
```

The file must contain the checksum, two spaces and the APK's file name, which is the format the release check reads.

### 5. Tag the release

Tag the commit you built from and push the tag:

```bash
git tag -a v1.1.0 -m "Imposter v1.1.0"
git push origin v1.1.0
```

Pushing a tag publishes nothing; the in-app update check only sees published releases. The tag has to exist before the release check can run on a draft.

### 6. Draft the GitHub release

1. On GitHub, open **Releases → Draft a new release**.
2. Choose the existing tag `v1.1.0`. Title: `Imposter v1.1.0`.
3. Copy [the release-note template](release-notes-template.md) into the description and fill it in from `CHANGELOG.md`. The first paragraph under **Summary** is what the in-app update notice shows, so keep it to one or two plain sentences (it's shortened after 220 characters). Paste the SHA-256 checksum into the **Checksum** section.
4. Attach `Imposter-v1.1.0.apk` and `Imposter-v1.1.0.apk.sha256`, and wait until both have finished uploading.
5. Leave **Set as a pre-release** unticked, and keep **Set as the latest release** ticked.
6. Choose **Save draft**.

### 7. Run the release check

In **Actions → Release check → Run workflow**, enter `v1.1.0` and run it. The check never builds, signs, uploads or changes anything. It confirms that:

- the tag matches the version in the source
- `Imposter-v1.1.0.apk` and its `.sha256` file are attached, and nothing else is an APK or a debug or unsigned file
- the checksum matches the APK
- the APK's package is `party.imposter.app`, and its `versionCode` and `versionName` match the source at the tag
- the APK isn't debuggable or signed with a debug key
- the APK is signed with the certificate in `RELEASE_CERT_SHA256`

If a check fails, fix the cause, replace the asset on the draft if needed, and run the check again.

If you created the tag in the release form instead of pushing it in step 5, the tag doesn't exist until you publish, and the manual run stops at its first step. In that case publish the release; the check then runs by itself.

### 8. Publish

Choose **Publish release**. The release check runs again by itself; make sure it passes in **Actions**.

Installed Android copies find the new release the next time they check: shortly after start-up (at most once every 12 hours), when **About** is opened, or when someone taps **Check for updates**. To confirm, open **About** on a phone with the previous version and tap **Check for updates**.

## When something goes wrong

- **Wrong file attached to a draft:** delete the asset and attach the right one.
- **Problem found after publishing:** don't edit or replace the APK. Fix the problem, release the next patch version with a higher `versionCode`, and add a note to the faulty release's description.
- **Release published by mistake, or the release check fails after publishing:** edit the release and mark it as a pre-release, or turn it back into a draft. From then on, update checks no longer find it. A phone that already saw it keeps showing the notice until its next check.

## If the keystore is lost or exposed

- **Lost:** no APK can be signed that updates existing installs. A new key would mean, for Android, a new app that people have to install separately, after backing up and uninstalling the old one. The only protection is keeping backups.
- **Exposed** (someone else may have a copy): stop releasing until you've decided what to do. Android supports moving an app to a new signing key while you still hold the old one, but only devices running Android 9 or newer honour the change, and Imposter supports Android 7.0 and newer. Read Android's documentation on APK key rotation before attempting it.

## Checklist

- [ ] Version set in `package.json`, `package-lock.json` and `android/app/build.gradle`; `versionCode` raised by one
- [ ] `CHANGELOG.md` entry with the release date and link
- [ ] Pull request merged with CI passing
- [ ] APK built from a clean `main` and signed with the release keystore
- [ ] Signer, package, version and debuggable checks pass; tested on a phone over the previous release
- [ ] `.sha256` file created and checked
- [ ] Tag `vX.Y.Z` pushed
- [ ] Draft release with notes, APK and checksum file
- [ ] Release check passes
- [ ] Release published, and the check passes again
