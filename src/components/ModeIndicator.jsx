import React from 'react';

const ModeIndicator = ({ mode, moveMode }) => {
  const shortcuts = {
    writing: [
      'Esc: Exit to edit mode',
      '↑/↓: Navigate bullets',
      'Enter: New bullet',
      'Tab/Shift+Tab: Indent/Outdent',
      'Cmd+C/X/V: Copy/Cut/Paste',
      'Cmd+Z: Undo/Redo',
    ],
    edit: [
      'e: Start writing',
      '↑/↓: Navigate',
      '←/→: Collapse/Expand',
      'Cmd+↑/↓: Parent/Child',
      'Shift+↑/↓: Reorder',
      'Tab: Indent',
      'm: Move mode',
      'Delete: Delete row',
      'Cmd+C/X/V: Copy/Cut/Paste',
      'Cmd+Z: Undo/Redo',
    ],
    move: [
      '↑/↓: Navigate position',
      'Hover: Position cursor',
      'Enter or m: Complete move',
      'Esc: Cancel',
    ],
  };

  const currentMode = moveMode ? 'move' : mode;
  const displayName = moveMode ? '-- MOVE --' : (mode === 'writing' ? '-- WRITING --' : '-- EDIT --');

  return (
    <div className={`mode-indicator mode-${currentMode}`}>
      <div className="mode-name">
        {displayName}
      </div>
      <div className="mode-shortcuts">
        {shortcuts[currentMode].map((shortcut, index) => (
          <div key={index} className="shortcut">
            {shortcut}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModeIndicator;
