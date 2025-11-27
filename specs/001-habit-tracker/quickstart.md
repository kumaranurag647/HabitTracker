# Quickstart Guide: Personal Habit Tracker

**Purpose**: Validate the implementation plan and ensure the app can be built and run  
**Date**: 2025-11-27

## Prerequisites

- Node.js 18+ and npm 9+ installed
- Modern web browser (Chrome, Firefox, Safari, or Edge - last 2 versions)
- Text editor or IDE (VS Code recommended)

## Project Setup (5 minutes)

### 1. Create Project Directory

```powershell
# Create and navigate to project directory
New-Item -ItemType Directory -Path habit-tracker
Set-Location habit-tracker
```

### 2. Initialize Node Project

```powershell
# Create package.json
npm init -y

# Install Vite as dev dependency
npm install --save-dev vite

# Update package.json scripts
# Add these to "scripts" section:
#   "dev": "vite"
#   "build": "vite build"
#   "preview": "vite preview"
```

**Expected `package.json`**:
```json
{
  "name": "habit-tracker",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}
```

### 3. Create Project Structure

```powershell
# Create directories
New-Item -ItemType Directory -Path src
New-Item -ItemType Directory -Path src\styles
New-Item -ItemType Directory -Path src\modules

# Create empty files
New-Item -ItemType File -Path index.html
New-Item -ItemType File -Path src\main.js
New-Item -ItemType File -Path src\styles\reset.css
New-Item -ItemType File -Path src\styles\tokens.css
New-Item -ItemType File -Path src\styles\layout.css
New-Item -ItemType File -Path src\styles\components.css
New-Item -ItemType File -Path src\modules\state.js
New-Item -ItemType File -Path src\modules\storage.js
New-Item -ItemType File -Path src\modules\habits.js
New-Item -ItemType File -Path src\modules\streaks.js
New-Item -ItemType File -Path src\modules\completions.js
New-Item -ItemType File -Path src\modules\sparklines.js
New-Item -ItemType File -Path src\modules\ui.js
New-Item -ItemType File -Path src\modules\utils.js
```

### 4. Create Minimal HTML Entry Point

**File: `index.html`**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Habit Tracker</title>
  <link rel="stylesheet" href="/src/styles/reset.css">
  <link rel="stylesheet" href="/src/styles/tokens.css">
  <link rel="stylesheet" href="/src/styles/layout.css">
  <link rel="stylesheet" href="/src/styles/components.css">
</head>
<body>
  <header>
    <h1>Habit Tracker</h1>
  </header>
  <main id="app">
    <p>Loading...</p>
  </main>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

### 5. Create Minimal JavaScript Entry Point

**File: `src/main.js`**
```javascript
// Minimal initialization for quickstart validation
console.log('Habit Tracker initialized');

// Test localStorage availability
try {
  localStorage.setItem('test', 'test');
  localStorage.removeItem('test');
  console.log('✓ localStorage available');
} catch (e) {
  console.error('✗ localStorage unavailable:', e);
}

// Render placeholder
document.getElementById('app').innerHTML = `
  <section>
    <h2>Habits</h2>
    <p>App structure validated. Ready for implementation.</p>
  </section>
`;
```

### 6. Add Minimal CSS Reset

**File: `src/styles/reset.css`**
```css
/* Minimal reset for quickstart */
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: system-ui, sans-serif; padding: 1rem; }
```

**File: `src/styles/tokens.css`**
```css
/* CSS custom properties placeholder */
:root {
  --color-primary: #4a90e2;
  --spacing-unit: 1rem;
}
```

### 7. Create .gitignore

**File: `.gitignore`**
```
node_modules/
dist/
.DS_Store
```

## Running the App (1 minute)

### Development Mode

```powershell
# Start Vite dev server
npm run dev
```

**Expected Output**:
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

### Verify in Browser

1. Open http://localhost:5173/
2. You should see:
   - Page title: "Habit Tracker"
   - Heading: "Habit Tracker"
   - Message: "App structure validated. Ready for implementation."
3. Open DevTools Console:
   - Should see: "Habit Tracker initialized"
   - Should see: "✓ localStorage available"

### Test Hot Module Replacement (HMR)

1. Edit `src/main.js` and change the message text
2. Save the file
3. Browser should auto-refresh (no manual reload needed)
4. Verify the change appears immediately

## Building for Production (1 minute)

```powershell
# Create optimized production build
npm run build
```

**Expected Output**:
```
vite v5.x.x building for production...
✓ built in XXXms
dist/index.html                   X.XX kB
dist/assets/index-[hash].js       X.XX kB │ gzip: X.XX kB
dist/assets/index-[hash].css      X.XX kB │ gzip: X.XX kB
```

### Preview Production Build

```powershell
# Serve production build locally
npm run preview
```

Open http://localhost:4173/ and verify the app works identically to dev mode.

## Validation Checklist

- [ ] Node.js and npm installed and working
- [ ] Project directory created with correct structure
- [ ] Vite dev server starts without errors
- [ ] App loads in browser at http://localhost:5173/
- [ ] Console shows "localStorage available" message
- [ ] Hot Module Replacement works (file changes auto-refresh)
- [ ] Production build completes successfully
- [ ] Production preview serves app correctly
- [ ] No console errors in browser DevTools

## Next Steps

Once this quickstart is validated:

1. **Implement State Management** (`src/modules/state.js`)
2. **Implement Storage Layer** (`src/modules/storage.js`)
3. **Build Habit CRUD** (`src/modules/habits.js`)
4. **Add Streak Logic** (`src/modules/streaks.js`)
5. **Create UI Components** (`src/modules/ui.js`)
6. **Style Components** (`src/styles/components.css`)
7. **Add Accessibility** (ARIA labels, keyboard nav)
8. **Test Performance** (Lighthouse, bundle size)

## Troubleshooting

### "npm: command not found"
- Install Node.js from https://nodejs.org/ (LTS version recommended)
- Restart terminal after installation

### "Cannot find module 'vite'"
- Run `npm install` to install dependencies
- Check that `node_modules/` directory exists

### "Port 5173 already in use"
- Kill existing Vite process or use different port: `npm run dev -- --port 3000`

### Browser shows blank page
- Check DevTools Console for errors
- Verify file paths are correct (case-sensitive on some systems)
- Ensure `index.html` script tag points to `/src/main.js`

### localStorage not working
- Check browser privacy settings (localStorage may be disabled in incognito/private mode)
- Try different browser
- Check for browser extensions blocking localStorage

## Performance Expectations

### Development Mode
- Initial load: <1 second
- HMR update: <100 ms
- Bundle size: Not optimized (multiple files served)

### Production Build
- Build time: <10 seconds
- Bundle size: <30 KB JS (target), <10 KB CSS
- FCP: <1.5 seconds on 3G simulation
- LCP: <2.5 seconds on 3G simulation

## Success Criteria

✅ **Quickstart Complete** when:
1. Dev server runs without errors
2. App loads in browser with correct content
3. Console confirms localStorage availability
4. HMR updates work automatically
5. Production build completes with no warnings
6. Production preview serves the app correctly

**Time to Complete**: ~7 minutes (setup + validation)

---

**Last Updated**: 2025-11-27  
**Plan Reference**: [plan.md](./plan.md)  
**Data Model**: [data-model.md](./data-model.md)
