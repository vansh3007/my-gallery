📸 My Gallery App

A cross-platform gallery app built with React Native (Expo) for iOS, Android, and Web.
It allows users to log in with Google, upload images, add captions via voice/text, and manage their personal gallery.

🖌️ Design Choices

- Expo was chosen for fast cross-platform development.
- React Navigation ensures smooth navigation across screens.
- Expo ImagePicker + Camera provide a unified media handling API.
- AsyncStorage / IndexedDB used for local data persistence (offline-first).
- Voice + Text captions implemented for accessibility and flexibility.
- Minimal UI with a responsive grid layout for clean user experience.

⚖️ Trade-offs / Limitations

- Google OAuth: Facing an issue with redirect URL inside bundled APK on Android (may require extra configuration for production).
- Speech-to-Text: Works on most devices but may not function reliably on some Android/iOS devices due to native API inconsistencies.
- Local-only storage unless backend sync (Firebase/Express) is configured.

🌟 Bonus Features

- 🌙 Dark Mode toggle (cross-platform).
- 📡 Offline Support → Users can add images/captions offline and sync later.
- 🔍 Search/filter by caption text.
- 📤 Native Sharing of image + caption on mobile and web.

⚙️ Setup & Run Instructions

### Prerequisites

- Node.js (>= 18)
- Expo CLI (npm install -g expo-cli)
- Google OAuth client IDs (iOS, Android, Web)

### Steps

```bash
# Clone the repository
git clone https://github.com/vansh3007/my-gallery.git
cd my-gallery

# Install dependencies
npm install

# Start the Expo server
npx expo start
```

### Run on Platforms

- iOS → press i (runs on iOS simulator)
- Android → press a (runs on Android emulator or Expo Go app)
- Web → press w (opens in browser)
