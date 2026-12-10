# Updating MathFrame Board

Supported packages are Windows x64 NSIS and portable, Linux x64 AppImage and Debian, and Android APK. The application preserves the production package and storage identities. The signed update feed fails closed until configured. Do not copy signing secrets into this repository or into chat.

The pull-request candidate workflow builds unsigned desktop artifacts and a separately identified Android APK for CI testing only. It never writes to the update feed or release downloads.

## Publication prerequisites (none changed here)

1. Generate a dedicated release-signing RSA 3072 key offline. Store the private PEM only as GitHub Actions secret BOARD_UPDATE_PRIVATE_KEY_PEM. Store the matching SPKI public PEM as variable BOARD_UPDATE_PUBLIC_KEY_PEM. Packaging embeds only the public key. Never store this private key in source.
2. Keep the same Android APK signing key as the installed production APK and set the prior four Android secrets. If an installed APK used a debug or different key, Android cannot replace it in place. Explain export of local drawings before any migration; do not advise uninstalling to bypass verification. This sideload workflow is not for Google Play installations.
3. Main download URLs remain in desktop-latest. The CI final job publishes complete packages to a versioned tag and atomically publishes one signed envelope last to the stable channel. Old/tampered/larger-than-expected downloads are rejected before execution. If both trust keys are absent, all outputs remain in Actions artifacts according to repository visibility; the older stable download and feed are not changed. Partial key configuration fails closed. All build jobs require current main only, and the release job re-checks GitHub main and verifies the previous signed envelope. Equal or higher previous build blocks promotion, including reruns.
4. AppImage updates in place only for a safe user-owned path with no group/world-writable parent; otherwise save and reveal verified download. Debian requires system package tool. Windows portable is manual replacement. Current Windows releases are unsigned and do not auto-launch. For a signed NSIS installer set secret BOARD_WINDOWS_CSC_LINK (electron-builder-compatible), BOARD_WINDOWS_CSC_KEY_PASSWORD and variable BOARD_WINDOWS_SIGNER_SHA256 (SHA-256 of DER certificate bytes). The app only launches the system handoff after both feed integrity and Authenticode 'Valid'/matching signer. Do not bypass SmartScreen. Signer rotation requires an explicit app build with its new pin.
5. Existing stable release may still hold an older APK from before this workflow. The new workflow never places an ephemeral debug build into the update feed or stable updated assets. Remove legacy assets only if separately authorized.

## Validation

- node --test desktop/update-core.test.js, fourteen tests: version/rollback, wrong signer, tampered feed, malformed signed feed, URL bounds and offline, manifest size, digest/length, atomic AppImage, real release-script fixture publication, a fail-closed storage gate, AppImage directory checks, mocked stale/unsigned release behavior, and Android stage/flush/commit structural ordering.
- OpenJDK/ECJ compile of BoardUpdater.java with Android 34 framework API classes. Older API compatibility calls produce expected deprecation warnings. A live APK update, Windows installer runtime, and GitHub workflow publication were not performed.
- Official scope: https://www.electronjs.org/docs/latest/api/auto-updater and https://developer.android.com/reference/android/content/pm/PackageInstaller.SessionParams . Linux does not have Electron native updater; Android device/installer policies may still require user interaction.

