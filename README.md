# MadReads

MadReads is a community-focused reading tracker for building a library, logging reading sessions, joining readathons, sharing progress, and discovering books.

## Features

- Personal library and reading progress tracking
- Reading timer and reading-wrapped summaries
- Community posts, likes, comments, and reader profiles
- Firebase Authentication and Firestore-backed social features
- Gemini-assisted comprehension quizzes and book recommendations
- Readathon challenges, tasks, points, badges, and themes
- Graceful fallback behavior when Gemini is not configured

## Tech stack

- React 19 and TypeScript
- Vite 8
- Express
- Firebase Authentication and Firestore
- Google Gen AI SDK
- Tailwind CSS 4

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- A Firebase project for community features
- An optional Gemini API key for AI-powered features

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

3. Add a Gemini API key to `.env` if AI features are desired:

   ```env
   GEMINI_API_KEY=your_api_key
   PORT=3000
   ```

4. Start the combined Express and Vite development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Firebase setup

The repository includes `firebase-applet-config.json`, `firebase-blueprint.json`, and `firestore.rules`.

1. Create or select a Firebase project.
2. Enable Google Authentication.
3. Create the named Firestore database referenced in `firebase-applet-config.json`.
4. Deploy `firestore.rules` to your project.
5. Update `firebase-applet-config.json` with your Firebase web app configuration.

Never place service-account private keys or Gemini secrets in Firebase web configuration or source files.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the app and API locally |
| `npm run lint` | Run the TypeScript type check |
| `npm run build` | Create a production build in `dist/` |
| `npm run check` | Run type checking and the production build |
| `npm start` | Run the production server |
| `npm run clean` | Remove generated build output |

For production, build first and then set `NODE_ENV=production`:

```bash
npm run build
NODE_ENV=production PORT=3000 npm start
```

## Project structure

```text
src/
  components/   React views and dialogs
  data/         Initial application data
  services/     Firebase, Gemini-facing API, and book integrations
  theme/        Theme definitions
  assets/       Images and static artwork
server.ts       Express API and development/production server
firestore.rules Firebase security rules
```

## Contributing

1. Create a focused branch.
2. Make the change and run `npm run check`.
3. Open a pull request describing the behavior and validation.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).
