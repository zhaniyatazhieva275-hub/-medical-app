# medical-app — React Native + Expo

An educational mobile dermatology appointment demonstration. Fictional doctors and illustrated avatars only. No real health services, payments, or medical consultation. Use fictional data and a unique test password.

## Stack

- **Mobile:** React Native, React, TypeScript, Expo SDK 58, Expo Router, Metro, StyleSheet, Expo SecureStore.
- **API:** Python, FastAPI, REST / JSON.
- **Database:** PostgreSQL (10 tables). SQLite is an explicit test adapter only.

The Expo application is in `mobile/`. `frontend/` from previous web versions is obsolete and is not used by the API. Existing `.env`, PostgreSQL schema, records and Git history are retained.

## Windows: install and run

1. Node.js 22.13+ (a current supported LTS version), Python, PostgreSQL, Expo Go matching SDK 58. Run from the existing repository, not from the extracted archive's temporary folder.
2. If the Python environment already works, reuse it. Otherwise:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Keep your root `.env` with the existing PostgreSQL connection settings. If it is absent, copy `.env.example` to `.env` and fill in your own local PostgreSQL connection details. Do not commit `.env`.

```powershell
.\.venv\Scripts\python.exe check_database.py
```

3. Install Expo packages from the project root:

```powershell
powershell -ExecutionPolicy Bypass -File .\install-expo.ps1
```

Or manually: `cd mobile`, `npm install`, `npx expo install --fix`, `npm run typecheck`, `npm run build`. The last command exports the Android JavaScript bundle, not an APK.

4. Terminal 1, from the project root, run the API:

```powershell
.\.venv\Scripts\python.exe start.py --host 0.0.0.0
```

Use only a trusted private Wi-Fi network and fictional information. HTTP is for local development only. No port forwarding or public exposure. PostgreSQL stays on localhost. If Windows requests firewall permission, use private networks only. Check `http://127.0.0.1:8000/api/health` or `/docs` on the computer.

5. Terminal 2, from the project root:

```powershell
cd mobile
npx expo start --lan
```

Open Expo Go and scan the QR code on a phone connected to the same Wi-Fi. For a computer-only browser preview, press `w` (or use `npm run web`), and run the API with its default localhost binding. The frontend is on Expo's port (normally 8081); port 8000 is the API only.

The mobile API URL is inferred from Expo's LAN host. If the phone cannot connect, run `ipconfig` on Windows and check the active Wi-Fi IPv4 address. Create `mobile/.env` with `EXPO_PUBLIC_API_URL=http://YOUR_PC_IPV4:8000`, replacing the placeholder with the actual address; restart Expo with `npx expo start --lan --clear`. On an Android emulator use `http://10.0.2.2:8000`. For Expo web on the same PC use `http://127.0.0.1:8000`. Expo Go and the SDK must match; see https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/.

## Features

Splash, Welcome, Log In, Sign Up, Home, Doctors, Doctor Info, Favorites, Schedule, Appointment Details, All Appointments, Review, Messages, Chat, Notifications, Profile, Edit Profile, Settings, Notification Settings, Password Manager, Delete Account, Privacy, Demo Payment, Help Center. The API uses the existing tables, with an additional mobile bearer-token transport for the existing hashed session records. Tokens are held in SecureStore on native platforms; web uses memory only.

## Repository structure

```
mobile/
  app/                  Expo Router routes and protected layout
  src/screens/          Native screens grouped by feature
  src/ui.tsx            Reusable controls / StyleSheet
  src/session.tsx       Authentication context
  src/api.ts            REST client and resource hook
  src/data.ts           Fictional doctors and FAQ
  assets/               Local logo and avatars
  app.json              Expo configuration
  package.json          React Native / Expo dependencies
backend/                FastAPI and database adapter
database/schema.sql     Existing PostgreSQL schema
tests/                  API tests including Expo bearer authorization
```

## Test and commit

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Once Expo launches and all important screens have been tested locally, remove the obsolete web frontend from Git (only if you have no local-only changes in it):

```powershell
git status
git rm -r --ignore-unmatch frontend
git rm --ignore-unmatch install-react.ps1
```

Remove leftover untracked old web files only after verifying the directory is obsolete. Keep `mobile/`. Do not remove the database, `.env`, backend or `.git`. Then:

```powershell
git add -A
git commit -m "Migrate mobile frontend to React Native and Expo"
git push origin main
```

No history rewrite is needed. This is not a production medical app. Do not transmit actual personal or medical information over HTTP. For production, HTTPS and further security/privacy assessment would be required.
