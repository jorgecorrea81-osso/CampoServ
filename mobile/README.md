# CampoServ — app Android

1. Instala Flutter SDK y Android Studio / cmdline-tools.
2. En esta carpeta:

```bash
flutter create . --project-name camposerv_mobile --platforms=android
flutter pub get
```

3. Asegura en `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET"/>
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>
<uses-permission android:name="android.permission.CAMERA"/>
```

4. Ejecuta apuntando a producción:

```bash
flutter run --dart-define=SUPABASE_URL=... --dart-define=SUPABASE_ANON_KEY=...
```
