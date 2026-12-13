Quran Karim is an AI-assisted Quran reading and study platform built for long-form reading, listening, memorization, reflection, and offline use.

## Features

- Complete 114-surah reader with Arabic text, multiple translations, transliteration, and word-by-word data
- List and Mushaf-style reading layouts with adjustable Arabic and translation typography
- Multiple reciters, verse and Surah audio, playback speed, audio bookmarks, and timestamped recitation
- Color-coded Tajweed highlighting and rule explanations
- AI Tafsir, instant verse summaries, visual concept maps, and scholarly reflection prompts
- Semantic Quran questions, Arabic root search, morphology, quizzes, and recitation feedback
- Rabbana Duas, personal bookmarks, tags, reflection notes, and Markdown/TXT exports
- Khatam planning, completion tracking, milestones, reminders, reading streaks, and daily goals
- Offline Surah text and audio downloads through a service worker
- Optional Firebase authentication and cloud synchronization across devices
- English, Arabic, Urdu, French, Turkish, and Indonesian interface support
- Light, dark, and sepia themes, including automatic scheduling

## Technology

- React 19 and TypeScript
- Vite
- Express
- Google Gemini API through `@google/genai`
- Firebase Authentication and Cloud Firestore
- Tailwind CSS
- Service worker and Cache Storage API
- Quran.com and AlQuran Cloud data providers

## Prerequisites

- Node.js 20 or later
- npm or Bun
- A Google Gemini API key for AI features

AI features provide fallback responses when no API key is configured, but live Gemini-generated answers require `GEMINI_API_KEY`.

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/osmanadam-dev/Quran-Karim.git
cd Quran-Karim
```

### 2. Install dependencies

Using npm:

```bash
npm install
```

Using Bun:

```bash
bun install
```

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env
```

Set the required AI key:

```dotenv
GEMINI_API_KEY="your_gemini_api_key"
```

`APP_URL` is used by hosted environments for self-referential URLs and integrations. It is optional for local development.

### 4. Start the development server

Using npm:

```bash
npm run dev
```

Using Bun:

```bash
bun run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm start
```

The build creates the Vite frontend in `dist/` and bundles the Express server as `dist/server.cjs`. The production server listens on port `3000`.

## Firebase Cloud Sync

Firebase configuration is stored in `firebase-applet-config.json`. The application uses anonymous authentication and stores synchronized state under:

```text
users/{userId}/syncData/quran_state
```

Firestore access is restricted by `firestore.rules` to the authenticated owner of each user document.

Cloud sync is optional. Bookmarks, reading history, Khatam plans, streaks, reflections, and preferences remain usable locally through browser storage when sync is disabled.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express with Vite middleware |
| `npm run build` | Build the React app and bundle the server |
| `npm start` | Run the production server |
| `npm run lint` | Run the TypeScript type checker |
| `npm run clean` | Remove generated build output |

## Offline Support

The service worker precaches the application shell and provides cache strategies for Quran text, translations, and audio.

- Quran text and API responses use a network-first/offline-fallback strategy
- Recitation audio is cached for reuse and supports byte-range requests
- Surahs can be downloaded explicitly from the app for offline use
- Offline data can be inspected or cleared from the settings interface

Offline Quran access requires the app to be opened once while online so the shell and selected Surah data can be cached.

## Data Sources and AI Disclosure

Quran text, translations, word data, and recitations are fetched from public Quran data providers. AI Tafsir and study tools are g

## 👤 Author

**Osman Adam**
- GitHub: [@osmanadam-dev](https://github.com/osmanadam-dev)
- Portfolio: [lnk.bio/osmanadam-dev](https://lnk.bio/osmanadam-dev)
