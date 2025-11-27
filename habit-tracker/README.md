# Habit Tracker

A lightweight, single-page web application for tracking daily habits and building streaks.

## Features

- ✅ Create and manage habits with custom frequencies (daily/weekly)
- ✅ Track daily completions with visual feedback
- ✅ View streak counts to stay motivated
- ✅ Weekly sparkline visualizations
- ✅ Edit and delete habits
- ✅ Offline-capable with localStorage persistence
- ✅ Fully accessible (WCAG 2.1 Level AA)
- ✅ Responsive design for mobile, tablet, and desktop

## Tech Stack

- **Frontend**: Vanilla HTML/CSS/JavaScript (ES6+)
- **Build Tool**: Vite 5.x
- **Storage**: Browser localStorage (no backend required)
- **Bundle Size**: <30KB JavaScript (uncompressed)

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- Modern web browser (Chrome, Firefox, Safari, Edge - last 2 versions)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

The production build will be in the `dist/` directory.

## Project Structure

```
habit-tracker/
├── index.html          # Main HTML file
├── src/
│   ├── main.js         # Application entry point
│   ├── modules/        # JavaScript modules
│   │   ├── state.js    # State management
│   │   ├── storage.js  # localStorage wrapper
│   │   ├── habits.js   # Habit CRUD operations
│   │   ├── completions.js  # Completion tracking
│   │   ├── streaks.js  # Streak calculations
│   │   ├── sparklines.js   # Weekly visualizations
│   │   ├── ui.js       # UI rendering
│   │   └── utils.js    # Utility functions
│   └── styles/         # CSS stylesheets
│       ├── reset.css   # CSS reset
│       ├── tokens.css  # Design tokens
│       ├── layout.css  # Layout styles
│       └── components.css  # Component styles
├── package.json
└── vite.config.js
```

## Usage

1. **Add a habit**: Enter habit name and select frequency (daily/weekly), click "Add Habit"
2. **Mark complete**: Check the box next to a habit when completed
3. **View progress**: See your current streak and weekly sparkline
4. **Edit/Delete**: Click edit icon to modify habit details, or delete icon to remove

## Performance

- First Contentful Paint (FCP): <1.5s
- Largest Contentful Paint (LCP): <2.5s
- JavaScript bundle: <30KB (uncompressed), <10KB (gzipped)
- 60 FPS interactions

## Accessibility

- Keyboard navigation support (Tab, Enter, Escape, Space)
- ARIA labels and semantic HTML
- 4.5:1 color contrast ratio
- Focus indicators for all interactive elements
- Screen reader compatible

## Browser Support

- Chrome/Edge (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)

## Data Storage

All data is stored locally in your browser using localStorage. No data is sent to any server.

- Storage location: Browser localStorage
- Data format: JSON
- Estimated storage: ~100KB for 100 habits × 365 days of tracking

## License

MIT

## Contributing

This is a personal project for learning and demonstration purposes.
