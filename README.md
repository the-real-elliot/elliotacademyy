# Rebellion Academy — GitHub Pages Static Site

A complete static HTML/CSS/JavaScript cybersecurity learning platform. No server, no build step required — just open `index.html`.

## What's Included

- **21 Modules** — Linux fundamentals through C2 frameworks
- **38 Lessons** with real command examples and output
- **14 Interactive Labs** — mission-based terminal simulations
- **Terminal Playground** — free-form Kali Linux command simulation
- **Progress tracking** via localStorage (persists across sessions)
- **Dark cyberpunk UI** matching the original React app

## Deploying to GitHub Pages

### Option 1: Direct Repository Deploy

1. Create a new GitHub repository
2. Upload all files from this folder to the root of the repo
3. Go to **Settings → Pages**
4. Set Source to **Deploy from branch**, branch: `main`, folder: `/ (root)`
5. Click **Save** — your site will be live at `https://YOUR_USERNAME.github.io/REPO_NAME`

### Option 2: gh-pages CLI

```bash
# Install gh-pages
npm install -g gh-pages

# Create a git repo if needed
git init && git add . && git commit -m "Initial deploy"

# Push to GitHub first, then deploy
gh-pages -d .
```

### Option 3: Manual Upload via GitHub Web UI

1. Go to github.com → New Repository
2. Upload files → Commit
3. Settings → Pages → Branch: main → Save

## Local Usage

Simply open `index.html` in any modern browser — no web server needed.

```bash
# Linux/Mac
open index.html
# Or
python3 -m http.server 8000
# Then visit http://localhost:8000
```

## File Structure

```
index.html   — Main page shell (all views defined here)
style.css    — Dark cyberpunk theme
data.js      — All 21 modules + 38 lessons content
labs.js      — 14 interactive lab scenarios
app.js       — SPA routing, rendering, terminal engine
README.md    — This file
```

## Features

- Single-page app with hash-based routing (works on GitHub Pages)
- All content is client-side — no API calls needed
- Progress tracked in browser localStorage
- Interactive terminal labs with step validation
- Copy-to-clipboard for all practice commands
- Responsive design (mobile-friendly)

## Legal Notice

All lab content is for **authorized security research and educational purposes only**. Never use these techniques against systems you do not own or have explicit written permission to test.
