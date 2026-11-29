# StreamFlix

StreamFlix is a frontend-only movie and series catalog built with Next.js, React, and TypeScript.

## Run locally

Requirements: Node.js 20.9+ and npm.

```powershell
cd streamflix-frontend
npm install
npm run dev
```

Open http://localhost:3000.

The app loads a built-in sample catalog and stores demo profiles, watchlists, and catalog edits in the current browser's local storage. No API server, database, or environment variables are needed. Demo sign-in is not real authentication; enter any email and password, or use `admin@streamflix.demo` to preview the Studio dashboard. Data is local to the browser and can be cleared from browser storage.

The sample titles use remote Unsplash images and a public sample video, so those media previews require an internet connection.
