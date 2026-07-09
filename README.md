# GYC Eats

GYC Eats is a hyper-local, community-driven food delivery platform designed to connect residents directly with local chefs for authentic, home-cooked meals. Built with a modern, high-fidelity UI and a robust backend, it emphasizes speed, freshness, and a bold aesthetic ("EAT BOLD. LIVE FAST.").

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS (via utility classes), React Router
- **Animations:** Anime.js (for high-fidelity staggered entrance animations), GSAP (for scroll-based parallax and scroll triggers)
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Real-time:** Socket.io
- **Authentication:** JWT (JSON Web Tokens)

---

## Recent Technical Challenges & Solutions

During the recent development phase, we encountered and resolved several complex technical challenges across the stack.

### 1. Transform Collisions (Anime.js & GSAP)
**Problem:** On the landing page, the massive background text ("GYC EATS") was wildly misplaced and uncentered. This occurred because both Anime.js (which ran an entrance scale animation) and GSAP (which ran a scroll parallax animation) were applying inline `transform` properties to the same element. This overwrote the CSS `transform: translate(-50%, -50%)` used to center the element, causing it to jump out of place.
**Solution:** We restructured the DOM to separate concerns. We created a permanent outer wrapper for centering `translate(-50%, -50%)`, a middle wrapper (`.massive-bg-parallax`) exclusively for GSAP's scroll `yPercent` animation, and the inner element (`.massive-bg-text`) exclusively for Anime.js's entrance `scale` animation. This completely eliminated the transform conflict.

### 2. Vite ESM Export Resolution (White Page Error)
**Problem:** The React app crashed entirely on load with a "white page" in development (`localhost:5173`). This was traced to the `animejs` module import. After downgrading `animejs` to `v3.2.2` to support legacy timeline APIs, importing it as `import anime from 'animejs'` caused Vite's strict ES Module resolver to fail, stating it could not find a `default` export (since v3 is natively CommonJS).
**Solution:** We updated the import paths across the application to specifically point to the ES Module build provided within the library: `import anime from 'animejs/lib/anime.es.js'`. This satisfied Vite's ESM requirements and resolved the crash immediately.

### 3. Backend Entry Point Crash
**Problem:** The backend server failed to start, throwing a `MODULE_NOT_FOUND` error for `index.js`.
**Solution:** We identified that the main entry point file was actually named `server.js`, but the `package.json` was incorrectly configured with `"main": "index.js"`. We corrected the `package.json` configuration and added standard `npm start` and `npm run dev` scripts to ensure the backend boots correctly with `nodemon`.

### 4. GitHub Authentication & Git Push Issues
**Problem:** Pushing code to GitHub failed with a "Device not configured" error. The provided fine-grained Personal Access Token (PAT) lacked the `createRepository` permissions, preventing automated remote repository creation, and standard Git over HTTPS failed in the headless terminal environment.
**Solution:** We linked the repository manually to the GitHub URL. We then authenticated the GitHub CLI (`gh`) using the provided token and ran `gh auth setup-git` to permanently configure it as the Git credential helper. This allows all future `git push` and `git pull` commands to work seamlessly in the background.
