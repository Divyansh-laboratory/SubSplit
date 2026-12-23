# SubSplit Android SMS Companion

This opt-in companion reads bank SMS alerts only after the user grants Android SMS permissions. It parses alerts on-device, keeps normalized pending transactions encrypted with Android Keystore, and sends only transaction fields plus a stable SHA-256 reference to the paired SubSplit account. It does not upload SMS bodies or sender addresses, send SMS, or initiate payments.

## Build and install for testing

1. Install Android Studio with JDK 17 and Android SDK Platform 35.
2. Open this `android` folder in Android Studio and allow Gradle sync.
3. Build the `app` debug variant. Android Studio writes the APK to `app/build/outputs/apk/debug/app-debug.apk`.
4. Install that APK on a physical Android device. SMS receiving cannot be validated on this Windows development environment unless Android SDK/emulator/device tooling is installed.
5. Deploy the SubSplit backend behind HTTPS. In the Android app, enter the public server origin, sign in to SubSplit in a browser, then generate **Pair Android device** in Spend Tracker. Enter the one-time code in the app; it expires after ten minutes and is invalidated when another code is generated.
6. Select **Enable automatic SMS scanning** and grant `RECEIVE_SMS` and `READ_SMS`. The receiver uploads future eligible debit/credit alerts. **Scan recent inbox messages** is a separate, user-initiated backfill (up to the 500 most recent messages from the last 90 days).

The app retains pending normalized transactions if the network is unavailable and retries upload when connectivity returns. An invalid/revoked pairing is shown in the app's status; pair the device again after fixing the server-side pairing. Use the **Retry pending uploads** button after network/configuration issues.

## Revoke access

In SubSplit web **Spend Tracker → Android SMS automation**, remove the paired device. This immediately invalidates the server token. Android's app settings can separately revoke SMS permissions. **Forget pairing on this phone** deletes the local token but cannot revoke the server token without network access, so also remove the device in the web app.

## Production distribution

This starter project has no Play Store signing configuration. Google Play restricts SMS and call-log permissions; publishing requires checking current Play policy and qualifying for an allowed use case or an exception. For internal testing, distribute a signed APK privately and document why SMS permissions are required. Android OS, vendor battery management, carrier behavior, and permissions can affect background delivery. This companion currently supports Android only; it does not scan iOS Messages.
