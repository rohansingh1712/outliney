# Outliney - Project Context for Claude

## Project Overview

**Outliney** is a keyboard-first outliner app for hierarchical note-taking. It's a pure frontend application built with React that emphasizes keyboard navigation and modal editing with a clean, minimal design.

### Core Concept
- **Modal editing**: Three modes - Edit (navigation), Writing (typing), and Move (repositioning)
- **Keyboard-first**: All features accessible via keyboard shortcuts (arrow keys, no vim-style navigation)
- **Hierarchical structure**: Bullet-based outliner with unlimited nesting
- **Multi-select**: Hierarchical selection with Cmd+A that expands up the tree
- **Editable title**: Note title in header, used for export filename
- **Local-first**: All data stored in browser localStorage, no backend required
- **Single-file deployment**: Entire app bundled into one HTML file (~163KB)
- **Clean design**: White background, 800px max-width, minimal styling

## Key Architectural Decisions

### 1. Tech Stack Choices

**React 18 + Vite**
- React for component model and state management
- Vite for fast development and build times
- vite-plugin-singlefile for single HTML file output
- No additional state management library (just React hooks) - keeps it simple
- No UI framework - custom CSS for full control and minimal bundle size

**UUID for Node IDs**
- Using `uuid` library to generate unique IDs for each node
- Allows safe tree manipulation without index-based operations
- Makes it easy to track selection, editing, moving, and multi-select state

**Plain CSS**
- Simpler setup, no build complexity
- Monospace font (Menlo/Monaco) for consistent alignment
- Clean white background with subtle grays
- 800px max-width for focused writing

### 2. Data Structure

**Tree-based with immutable updates**
```javascript
{
  id: string,           // UUID
  content: string,      // user text
  children: Node[],     // nested bullets
  collapsed: boolean,   // hide children?
  isBlank: boolean      // visual separator (non-editable)
}
```

**Title stored separately**
- Saved in localStorage as 'outliner-title'
- Defaults to "note @ [timestamp]" on first load
- Used for export filename and markdown header

**Why this structure:**
- Simple recursive structure mirrors the visual hierarchy
- `collapsed` field enables focus mode without losing data
- `isBlank` allows visual separation without special-casing in tree logic
- Children array makes nesting explicit and easy to manipulate

### 3. State Management

**Single source of truth in App.jsx:**
- `outline` - Array of root nodes
- `title` - Note title (editable in header)
- `mode` - 'edit' | 'writing'
- `selectedNodeId` - Current focus (single node)
- `selectedNodeIds` - Array of selected nodes (multi-select)
- `selectionAnchor` - Tracks where multi-select started
- `initialSelectedNodeId` - For Escape to return to after multi-select
- `editingNodeId` - Node being edited (in writing mode)
- `moveMode` - Boolean flag for move mode
- `movingNodeId` - Node being moved
- `dropTargetId` - Where node will be dropped
- `isKeyboardMode` - Track keyboard vs mouse usage (for hover effects)
- `history` - Array of previous outline states (for undo/redo)
- `historyIndex` - Current position in history

**Immutable updates:**
- All tree operations return new trees (deep cloning via JSON.parse/stringify)
- React re-renders efficiently with new references
- History tracking for undo/redo

**Auto-save pattern:**
- Debounced localStorage writes (500ms)
- Load on mount, save on every outline/title change
- Simple and reliable for single-user local app
- Always ensures at least one node exists

### 4. Component Architecture

**Recursive OutlineNode component:**
- Each node renders itself and recursively renders children
- Receives IDs (selectedNodeId, selectedNodeIds, editingNodeId, movingNodeId, dropTargetId) and compares against node.id
- Props-based communication with parent App
- No local state - all state lives in App
- Auto-resizing textarea for multi-line content

**Why recursive?**
- Natural fit for tree structure
- Handles arbitrary nesting depth
- Clean separation of concerns

**Separation of concerns:**
- `App.jsx` - State, keyboard handling, business logic
- `OutlineNode.jsx` - Rendering, visual representation, textarea auto-resize
- `ModeIndicator.jsx` - Mode display with shortcuts (bottom-right)
- `ExportButton.jsx` - Markdown export functionality
- `ConfirmModal.jsx` - Custom confirmation modal
- `utils/` - Pure functions for tree operations, storage, markdown

### 5. Keyboard Handling

**Global event listener on window:**
- Single keydown handler in App.jsx
- Mode-specific routing (edit vs writing vs move)
- No library (raw KeyboardEvent) - keeps it simple
- Bypasses handler when title input is focused

**Special handling:**
- `dd` command uses timing-based detection (500ms window)
- Tab/Shift-Tab preventDefault to avoid browser navigation
- Arrow keys in writing mode: left/right work in textarea, up/down navigate bullets
- Undo/Redo: Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z
- Multi-select: Cmd+A expands selection hierarchically
- Keyboard mode detection: disables hover when keyboard is used

### 6. Tree Manipulation Strategy

**Utility functions in tree.js:**
- All operations are pure functions
- Deep clone input, modify, return new tree
- Never mutate original tree

**Key operations:**
- Find node by ID (depth-first search)
- Find parent of a node
- Get siblings of a node
- Get first visible child
- Flatten visible nodes (respects collapsed state)
- Navigate (next/prev visible)
- Modify structure (indent, outdent, delete, delete with children)
- Insert (before/after with proper parent tracking)
- Get all node IDs including descendants (for multi-select)

**Why this approach?**
- Pure functions are testable
- Immutability prevents bugs
- Enables undo/redo with history stack

## Project Structure

```
/outliney
├── src/
│   ├── App.jsx              # Main app: state, keyboard, orchestration
│   ├── App.css              # All styles
│   ├── main.jsx             # React root mount
│   ├── components/
│   │   ├── OutlineNode.jsx  # Recursive node renderer with textarea
│   │   ├── ModeIndicator.jsx # Mode display (bottom-right)
│   │   ├── ExportButton.jsx  # Markdown export trigger
│   │   └── ConfirmModal.jsx  # Custom confirmation modal
│   └── utils/
│       ├── tree.js          # Tree manipulation (pure functions)
│       ├── storage.js       # localStorage helpers + debounce
│       └── markdown.js      # Export to markdown format with title
├── dist/
│   └── index.html           # Single-file build output (~163KB)
├── index.html               # Vite entry point
├── package.json             # Dependencies: react, react-dom, uuid, vite-plugin-singlefile
├── vite.config.js           # Vite config with singlefile plugin
└── CLAUDE.md                # This file (project context)
```

## Modal System

### Edit Mode (Navigation - Blue)
**Default mode. Used for navigating and organizing.**

**Keyboard shortcuts:**
- `e` or `Enter`: Enter writing mode on selected row
- `↑/↓`: Navigate between bullets
- `←/→`: Collapse/expand nodes with children
- `Cmd+↑/↓`: Navigate to parent/first child (or top/bottom if none)
- `Shift+↑/↓`: Reorder node within siblings
- `Tab/Shift+Tab`: Indent/outdent
- `Space`: Toggle collapse/expand
- `o`: Create new bullet below
- `O` (Shift+O): Create new bullet above
- `Delete/Backspace`: Delete selected row
- `dd`: Delete row and children (vim-style)
- `x`: Delete row, promote children
- `m`: Enter move mode
- `Cmd+A`: Hierarchical multi-select (press multiple times to expand up tree)
- `Esc`: Cancel multi-select and return to initial node
- `Cmd+Z`: Undo
- `Cmd+Shift+Z`: Redo

**Multi-select behavior:**
- First Cmd+A: Select all siblings and their descendants
- Second Cmd+A: Expand to parent's siblings and descendants
- Continue pressing: Move up hierarchy
- Eventually: Select all nodes
- Esc: Clear selection and return to initially selected node
- Delete/dd: Delete all selected nodes

**Visual indicator:**
- Blue highlight on selected bullet
- Blue mode indicator in bottom-right
- Multiple nodes highlighted in multi-select

### Writing Mode (Typing - Light Gray)
**Entered by pressing 'e' or Enter in Edit mode. Used for typing content.**

**Keyboard shortcuts:**
- Type normally to edit text
- `←/→`: Move cursor within text
- `↑/↓`: Navigate to previous/next bullet (stays in writing mode)
- `Enter`: Create new bullet below
- `Tab/Shift+Tab`: Indent/outdent current bullet
- `Backspace` (on empty line): Delete bullet and return to Edit mode
- `Esc`: Return to Edit mode
- `Cmd+Z`: Undo
- `Cmd+Shift+Z`: Redo

**Visual indicator:**
- Very light gray background (#fafafa) on editing row
- Green mode indicator in bottom-right
- Textarea auto-resizes for multi-line content

### Move Mode (Repositioning - Yellow)
**Entered by pressing `m` in Edit mode. Used for moving bullets to new positions.**

**How it works:**
1. Select bullet in Edit mode
2. Press `m` → selected bullet (and all children) highlighted in yellow
3. Use `↑/↓` or hover with mouse to position blue drop indicator line
4. Press `m` or `Enter` → bullet moves to position after the blue line
5. Press `Esc` → cancel move

**Visual indicator:**
- Yellow highlight on bullet being moved
- Blue drop indicator line between rows
- Orange mode indicator in bottom-right

## UI Features

### Editable Title
- Title appears in header (replaces "Outliney")
- Click to edit, fully editable text input
- Defaults to "note @ [timestamp]" format
- Saved to localStorage automatically
- Used as filename when exporting (sanitized)
- Included as H1 header in exported markdown
- Focus background: subtle light gray
- Keyboard shortcuts work normally when focused (Cmd+A, etc.)

### Collapse/Expand
- Only nodes with children show collapse arrow (▶/▼)
- Arrows are small (12px), light gray, centered with text
- Press `Space`, `←`, or `→` to toggle
- Click arrow to toggle
- Collapsed state persists in localStorage
- Navigation skips hidden children
- Export shows all nodes regardless of collapse state

### Markdown Export
- Light gray "Export" button in header
- Format: Uses `- ` (dash space) for bullets
- 2 spaces per indentation level
- Title included as `# Title` header
- Filename based on sanitized title
- Compatible with most markdown editors

### Visual Design
- Clean white background (no gray treatment)
- 800px max-width for focused reading/writing
- Light gray bullets and arrows (#999)
- Small arrows (12px) for minimal distraction
- Blue selection color (#e3f2fd)
- Light gray editing highlight (#fafafa)
- Hover effect (only when using mouse, not keyboard)
- No hover on selected/editing rows

### Smart Hover Behavior
- Tracks keyboard vs mouse usage
- Hover highlight appears when using mouse
- Hover disabled immediately when keyboard is used
- Hover re-enabled when mouse moves
- Prevents distraction during keyboard navigation

## Undo/Redo System

**Implementation:**
- Maintains history array (last 50 states)
- Tracks historyIndex for current position
- Pushes to history on every outline change
- `Cmd/Ctrl+Z`: Undo (go back in history)
- `Cmd/Ctrl+Shift+Z`: Redo (go forward in history)
- Works in both Edit and Writing modes
- History initialized on app load

## Build System

**Development:**
```bash
npm run dev  # Starts Vite dev server on localhost:5173
```

**Production:**
```bash
npm run build  # Creates single-file HTML in dist/index.html
```

**Single-file output:**
- Uses vite-plugin-singlefile
- All JS, CSS, and assets inlined into one HTML file
- Can be opened directly in browser (file:// protocol)
- No server needed
- Base path set to './' for relative paths

## Development Guidelines

### When modifying:
1. **Keep it simple**: Avoid over-engineering, prioritize keyboard UX
2. **Immutable updates**: Always return new trees from utils
3. **Pure components**: OutlineNode should remain stateless
4. **Test keyboard shortcuts**: Every feature should work via keyboard
5. **Update history**: Ensure changes push to history for undo/redo
6. **Preserve localStorage format**: Don't change data structure without migration
7. **Title isolation**: Bypass keyboard handler when title is focused

### Testing checklist:
- Navigate with ↑/↓ through nested structures
- Indent/outdent with Tab and Shift+Tab
- Delete with Delete key and dd command
- Multi-select with Cmd+A (multiple presses), Esc to cancel
- Delete multiple selected nodes
- Move mode: select, press m, navigate/hover, press m/Enter to complete, Esc to cancel
- Collapse/expand with Space, ←, →, verify navigation skips hidden
- Writing mode: arrow keys work for navigation and text cursor, Enter creates bullets
- Textarea wraps properly for long text
- Undo/redo after various operations
- Edit title, export with title as filename
- Refresh page, verify persistence of outline and title
- Export markdown, check title header and formatting
- Keyboard/mouse mode switching (hover behavior)

### Important Implementation Details:

**Node Selection Highlighting:**
- Pass selectedNodeId/selectedNodeIds/editingNodeId/movingNodeId/dropTargetId as props (not boolean flags)
- Each OutlineNode compares node.id against these IDs
- Prevents bug where parent selection highlights all children
- Multi-select checks if node.id is in selectedNodeIds array

**Arrow Keys Behavior:**
- Edit mode: Up/Down navigate, Left/Right collapse/expand
- Writing mode: Up/Down navigate between bullets, Left/Right move cursor in textarea
- Cmd+Up/Down: Navigate to parent/child hierarchically
- Shift+Up/Down: Reorder within siblings

**Textarea Auto-resize:**
- Uses ref callback to size synchronously on mount
- Resizes on input change
- Prevents jumping when navigating between nodes
- Uses rows={1} as starting point
- display: block and matching line-height for consistency

**Multi-select:**
- Cmd+A starts selection with siblings and descendants
- Subsequent presses expand up tree hierarchy
- Uses selectionAnchor to track position in hierarchy
- Escape returns to initialSelectedNodeId
- Any navigation clears multi-select
- Delete/dd works on all selected nodes

**Move Mode:**
- Drop indicator is blue line between rows
- Updates on keyboard navigation or mouse hover
- Enter or 'm' completes move
- Esc cancels without moving

**Title Input:**
- Global keyboard handler bypassed when title is focused
- Normal text editing shortcuts work (Cmd+A, Backspace, etc.)
- Auto-saves to localStorage on change
- Sanitized for filename (removes invalid chars, replaces spaces with hyphens)

## Why This Approach Works

1. **Simplicity**: No backend, no auth, no complexity - just notes
2. **Speed**: Local-first means instant saves and loads
3. **Portable**: Single HTML file, works offline, no dependencies
4. **Keyboard-focused**: Hands stay on keyboard for all operations
5. **Flexible**: Tree structure supports any organization style
6. **Recoverable**: Undo/redo for all operations
7. **Organized**: Multi-select and move mode make restructuring easy
8. **Personal**: Editable title makes each note distinct
9. **Clean**: Minimal design focuses attention on content

---

**Last Updated**: 2026-03-03
**Status**: Fully functional with modal editing, multi-select, move mode, editable title, and clean minimal design
**Deployment**: Single HTML file (~163KB)
