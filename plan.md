# Outliner Note-Taking App - Implementation Plan

## Context
Building a keyboard-first, vim-inspired outliner app for hierarchical note-taking. The app features modal editing (separate edit and command modes) with rich keyboard shortcuts for navigation and manipulation. All data is stored locally in browser localStorage with the ability to export to markdown. This is a pure frontend app with no backend or database requirements.

## Core Features
1. **Bullet-based outliner** with hierarchical indentation
2. **Modal editing system**: Edit mode (writing) vs Command mode (navigation/manipulation)
3. **Keyboard-first interaction** supporting both vim-style (hjkl) and arrow keys
4. **Collapsible sections** for focusing on relevant content
5. **Auto-save to localStorage** for persistence across sessions
6. **Markdown export** with full expansion of all collapsed sections
7. **Blank lines** that cannot be edited (visual separators)

## Technical Architecture

### Tech Stack
- **React 18+** with hooks for state management
- **Vite** for fast development and building
- **Plain CSS** or **Tailwind CSS** for styling
- **localStorage API** for data persistence
- Pure frontend - no backend needed

### Data Structure
```javascript
// Core node structure
{
  id: string,              // unique identifier (uuid)
  content: string,         // text content of the bullet
  children: Node[],        // nested child bullets
  collapsed: boolean,      // whether children are hidden
  isBlank: boolean        // whether this is a non-editable blank line
}

// App state
{
  outline: Node[],         // root level nodes
  mode: 'edit' | 'command', // current interaction mode
  selectedNodeId: string,  // currently focused node
  editingNodeId: string    // node being edited (in edit mode)
}
```

### Component Architecture

**File Structure:**
```
/outliney
  /src
    App.jsx              // Main app container, keyboard handlers, state management
    App.css              // Main styles
    /components
      OutlineNode.jsx    // Recursive component for each bullet item
      ModeIndicator.jsx  // Visual indicator of current mode
      ExportButton.jsx   // Markdown export functionality
    /utils
      storage.js         // localStorage helpers
      markdown.js        // Markdown export logic
      tree.js            // Tree manipulation utilities
    main.jsx            // Entry point
  index.html
  package.json
  vite.config.js
```

## Implementation Details

### 1. State Management (App.jsx)
- Root state contains outline tree, mode, selection
- Custom hooks for:
  - `useOutlineState()` - manages outline data and localStorage sync
  - `useKeyboardShortcuts()` - handles mode-specific keyboard events
  - `useTreeNavigation()` - manages cursor/focus movement through tree

### 2. Keyboard Shortcuts

**Edit Mode:**
- `Escape` - Switch to command mode
- `Enter` - Create new sibling bullet (same indentation level)
- `Tab` - Indent current bullet (make it child of previous sibling)
- `Shift+Tab` - Outdent current bullet (promote to parent's level)
- `Backspace` (on empty line) - Delete current bullet and focus previous

**Command Mode:**
- `i` - Enter edit mode at cursor position
- `a` - Enter edit mode at end of line
- `j` or `↓` - Move focus down to next visible bullet
- `k` or `↑` - Move focus up to previous visible bullet
- `h` or `←` - Outdent focused bullet
- `l` or `→` - Indent focused bullet
- `Shift+J` or `Alt+↓` - Move bullet down (swap with next sibling)
- `Shift+K` or `Alt+↑` - Move bullet up (swap with previous sibling)
- `Space` - Toggle collapse/expand (if node has children)
- `o` - Create new bullet below current
- `O` - Create new bullet above current
- `dd` - Delete current bullet and all children
- `x` - Delete current bullet (promote children to same level)
- `Enter` - Toggle blank line status for current node

### 3. Tree Manipulation Utilities (tree.js)
Functions for:
- Finding node by ID in tree
- Finding next/previous visible node (respecting collapsed state)
- Moving nodes up/down (reordering siblings)
- Indenting/outdenting (changing parent-child relationships)
- Deleting nodes (with/without children)
- Inserting new nodes
- Flattening tree for navigation

### 4. Markdown Export (markdown.js)
- Recursive function to traverse entire tree
- Convert each node to markdown list item with proper indentation
- Use `- ` prefix for bullets, 2 spaces per indent level
- Blank lines become empty lines in markdown
- Ignore collapsed state (expand everything)

Example output:
```markdown
- First item
  - Nested item
  - Another nested item
    - Deeply nested

- Second root item
```

### 5. localStorage Persistence (storage.js)
- Auto-save on every change (with debouncing to avoid excessive writes)
- Load on initial mount
- Clear/reset functionality
- Key: `outliner-data`

### 6. Component Details

**OutlineNode.jsx:**
- Recursive component rendering each bullet and its children
- Handles display of bullet, collapse toggle, and children
- Shows visual indicator when focused (command mode) or editing (edit mode)
- Applies different styling for blank lines
- Respects collapsed state (hide children when collapsed)

**ModeIndicator.jsx:**
- Fixed position indicator showing current mode
- Shows helpful shortcuts for current mode
- Visual distinction between edit (green) and command (blue) modes

**ExportButton.jsx:**
- Button to trigger markdown export
- Generates markdown from current tree
- Downloads as .md file with timestamp

## Visual Design

### Layout
- Clean, minimal interface
- Bullets with clear indentation (2-3em per level)
- Focus indicator (border/highlight) for selected node
- Mode indicator in bottom-right or top-right corner
- Export button in top-right corner

### Styling Considerations
- Monospace font for consistent alignment
- Clear visual hierarchy for nested items
- Subtle collapse/expand indicator (arrow icon)
- Distinct styling for edit mode (cursor/border) vs command mode (highlight)
- Blank lines shown as faded horizontal rule or empty space

## Development Steps

1. **Setup project** (Vite + React) ✅
2. **Implement core data structure** and tree utilities ✅
3. **Build OutlineNode component** with recursive rendering ✅
4. **Implement command mode navigation** and keyboard shortcuts ✅
5. **Implement edit mode** with text editing and shortcuts ✅
6. **Add collapse/expand functionality** ✅
7. **Implement tree manipulation** (move, indent, outdent, delete) ✅
8. **Add localStorage persistence** ✅
9. **Build markdown export** ✅
10. **Add mode indicator and export button UI** ✅
11. **Polish styling and UX** ✅
12. **Add blank line support** ✅

## Verification & Testing

### Manual Testing Checklist
1. **Mode switching**: Verify Escape and i/a keys properly switch modes
2. **Navigation**: Test j/k/↓/↑ navigation through nested structure
3. **Editing**: Create, edit, delete bullets in edit mode
4. **Indentation**: Test Tab/Shift-Tab and h/l for indent/outdent
5. **Moving**: Test Shift+J/K to reorder bullets
6. **Collapsing**: Verify Space key toggles collapse, children hidden/shown
7. **Blank lines**: Create blank lines, verify cannot edit them
8. **Persistence**: Refresh page, verify data persists
9. **Export**: Export to markdown, verify structure and formatting correct
10. **Edge cases**: Test with empty outline, single item, deeply nested items

### Key Test Scenarios
- Navigate through collapsed sections (should skip children)
- Indent/outdent at boundaries (can't outdent root items, etc.)
- Delete parent with children (verify behavior)
- Move items across different nesting levels
- Export complex nested structure with blank lines

## Critical Files Created
- ✅ `/src/App.jsx` - Main application logic
- ✅ `/src/App.css` - Styling
- ✅ `/src/main.jsx` - Entry point
- ✅ `/src/components/OutlineNode.jsx` - Recursive outline rendering
- ✅ `/src/components/ModeIndicator.jsx` - Mode display
- ✅ `/src/components/ExportButton.jsx` - Export functionality
- ✅ `/src/utils/tree.js` - Tree manipulation functions
- ✅ `/src/utils/markdown.js` - Markdown export logic
- ✅ `/src/utils/storage.js` - localStorage helpers
- ✅ `/package.json` - Project dependencies
- ✅ `/vite.config.js` - Vite configuration
- ✅ `/index.html` - HTML entry point

## Next Steps

1. **Install dependencies**: Run `npm install` to install all required packages
2. **Start development server**: Run `npm run dev` to start the Vite dev server
3. **Test the application**: Open in browser and test all keyboard shortcuts
4. **Report issues**: Document any bugs or unexpected behavior for fixes
