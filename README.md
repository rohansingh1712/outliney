# Outliney - Keyboard-First Outliner

A vim-inspired, hierarchical note-taking app with modal editing and keyboard shortcuts.

## Features

- 📝 **Bullet-based outliner** with hierarchical indentation
- ⌨️ **Modal editing system** (Edit mode vs Command mode)
- 🎯 **Keyboard-first** with vim-style (hjkl) and arrow key navigation
- 📦 **Collapsible sections** for focusing on relevant content
- 💾 **Auto-save** to browser localStorage
- 📄 **Markdown export** functionality
- ➖ **Blank lines** for visual separation

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

## Keyboard Shortcuts

### Edit Mode (Green indicator)

| Shortcut | Action |
|----------|--------|
| `Escape` | Switch to command mode |
| `Enter` | Create new sibling bullet |
| `Tab` | Indent current bullet |
| `Shift+Tab` | Outdent current bullet |
| `Backspace` (on empty line) | Delete bullet and focus previous |

### Command Mode (Blue indicator)

| Shortcut | Action |
|----------|--------|
| `i` | Enter edit mode at cursor position |
| `a` | Enter edit mode at end of line |
| `j` or `↓` | Move focus down |
| `k` or `↑` | Move focus up |
| `h` or `←` | Outdent focused bullet |
| `l` or `→` | Indent focused bullet |
| `Shift+J` or `Alt+↓` | Move bullet down |
| `Shift+K` or `Alt+↑` | Move bullet up |
| `Space` | Toggle collapse/expand |
| `o` | Create new bullet below |
| `O` | Create new bullet above |
| `dd` | Delete bullet and all children |
| `x` | Delete bullet (promote children) |
| `Enter` | Toggle blank line status |

## Usage Tips

1. **Start in Command Mode**: The app always starts in command mode (blue indicator)
2. **Navigate First, Edit Later**: Use `j`/`k` to navigate, then press `i` to edit
3. **Organize with Indentation**: Use `Tab`/`Shift+Tab` or `h`/`l` to adjust hierarchy
4. **Focus with Collapse**: Press `Space` on parent items to collapse/expand sections
5. **Visual Separation**: Press `Enter` in command mode to toggle blank lines
6. **Export Your Work**: Click "Export to Markdown" to download your outline

## Data Persistence

All data is automatically saved to your browser's localStorage under the key `outliner-data`. Your outline will persist across browser sessions. To clear your data, clear your browser's localStorage.

## Tech Stack

- React 18
- Vite
- UUID for unique identifiers
- Plain CSS
- localStorage API

## Project Structure

```
/outliney
  /src
    App.jsx                    # Main app logic
    App.css                    # Styling
    main.jsx                   # Entry point
    /components
      OutlineNode.jsx          # Recursive node component
      ModeIndicator.jsx        # Mode display
      ExportButton.jsx         # Export functionality
    /utils
      storage.js               # localStorage helpers
      markdown.js              # Markdown export
      tree.js                  # Tree manipulation
```

## License

MIT
