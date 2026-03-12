import React, { useState, useEffect, useCallback, useRef } from 'react';
import OutlineNode from './components/OutlineNode';
import ModeIndicator from './components/ModeIndicator';
import ExportButton from './components/ExportButton';
import DarkModeToggle from './components/DarkModeToggle';
import ConfirmModal from './components/ConfirmModal';
import {
  createNode,
  findNode,
  findParent,
  getFirstVisibleChild,
  getNextVisible,
  getPrevVisible,
  moveNodeUp,
  moveNodeDown,
  indentNode,
  outdentNode,
  deleteNode,
  deleteNodeKeepChildren,
  insertNodeAfter,
  insertNodeBefore,
  updateNode,
  toggleCollapse as toggleCollapseUtil,
  flattenVisible,
  getSiblings,
  getAllNodeIds,
  regenerateIds,
} from './utils/tree';
import { loadOutline, saveOutline, debounce } from './utils/storage';
import './App.css';

function App() {
  const [outline, setOutline] = useState([]);
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState('edit'); // Start in edit (navigation) mode
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedNodeIds, setSelectedNodeIds] = useState([]); // Multi-select
  const [initialSelectedNodeId, setInitialSelectedNodeId] = useState(null); // For Escape to return to
  const [selectionAnchor, setSelectionAnchor] = useState(null); // Track where multi-select started
  const [editingNodeId, setEditingNodeId] = useState(null);
  const [moveMode, setMoveMode] = useState(false);
  const [movingNodeId, setMovingNodeId] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [isKeyboardMode, setIsKeyboardMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [clipboard, setClipboard] = useState(null); // For cut/paste
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const lastKeyRef = useRef('');
  const saveTimeoutRef = useRef(null);

  // Initialize outline from localStorage or create default
  useEffect(() => {
    const saved = loadOutline();
    const savedTitle = localStorage.getItem('outliner-title');
    const savedDarkMode = localStorage.getItem('outliner-darkMode');

    // Set title
    if (savedTitle) {
      setTitle(savedTitle);
    } else {
      const now = new Date();
      const timestamp = now.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      setTitle(`note @ ${timestamp}`);
    }

    // Set dark mode
    if (savedDarkMode !== null) {
      setDarkMode(savedDarkMode === 'true');
    }

    if (saved && saved.length > 0) {
      setOutline(saved);
      // Select first node
      const visible = flattenVisible(saved);
      if (visible.length > 0) {
        setSelectedNodeId(visible[0].id);
      }
      // Initialize history
      setHistory([saved]);
      setHistoryIndex(0);
    } else {
      // Create initial outline with 50 dummy rows
      const initialNodes = [];
      for (let i = 1; i <= 50; i++) {
        const node = createNode(`Item ${i} - This is a sample text entry to demonstrate the outliner`);
        // Add some nested children to certain items
        if (i % 10 === 0) {
          node.children = [
            createNode(`Sub-item ${i}.1`),
            createNode(`Sub-item ${i}.2`),
            createNode(`Sub-item ${i}.3`),
          ];
        }
        initialNodes.push(node);
      }
      setOutline(initialNodes);
      setSelectedNodeId(initialNodes[0].id);
      // Initialize history
      setHistory([initialNodes]);
      setHistoryIndex(0);
    }
  }, []);

  // Auto-save to localStorage
  const debouncedSave = useCallback(
    debounce((data) => {
      saveOutline(data);
    }, 500),
    []
  );

  useEffect(() => {
    if (outline.length > 0) {
      debouncedSave(outline);
    }
  }, [outline, debouncedSave]);

  // Save title to localStorage
  useEffect(() => {
    if (title) {
      localStorage.setItem('outliner-title', title);
    }
  }, [title]);

  // Save dark mode to localStorage and apply to body
  useEffect(() => {
    localStorage.setItem('outliner-darkMode', darkMode);
    // Apply dark mode class to body element
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  // Ensure there's always at least one node
  useEffect(() => {
    if (outline.length === 0) {
      const newNode = createNode('');
      setOutline([newNode]);
      setSelectedNodeId(newNode.id);
      setEditingNodeId(newNode.id);
      setMode('writing');
      setHistory([[newNode]]);
      setHistoryIndex(0);
    }
  }, [outline.length]);

  // Update outline and ensure selected node exists
  const updateOutline = (newOutline, addToHistory = true) => {
    if (addToHistory) {
      // Add current state to history before making change
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(outline);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);

      // Limit history to last 50 states
      if (newHistory.length > 50) {
        setHistory(newHistory.slice(1));
        setHistoryIndex(49);
      }
    }

    setOutline(newOutline);

    // If selected node no longer exists, select first visible
    if (selectedNodeId && !findNode(newOutline, selectedNodeId)) {
      const visible = flattenVisible(newOutline);
      if (visible.length > 0) {
        setSelectedNodeId(visible[0].id);
      } else {
        setSelectedNodeId(null);
      }
    }
  };

  // Undo/Redo functions
  const undo = () => {
    if (historyIndex > 0) {
      const previousState = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setOutline(previousState);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setOutline(nextState);
    }
  };

  // Mode switching
  const enterWritingMode = (position = 'end') => {
    if (selectedNodeId) {
      const node = findNode(outline, selectedNodeId);
      if (node && !node.isBlank) {
        setEditingNodeId(selectedNodeId);
        setMode('writing');
      }
    }
  };

  const exitWritingMode = () => {
    setEditingNodeId(null);
    setMode('edit');
  };

  // Node operations
  const handleContentChange = (nodeId, content) => {
    updateOutline(updateNode(outline, nodeId, { content }));
  };

  const handleToggleCollapse = (nodeId) => {
    updateOutline(toggleCollapseUtil(outline, nodeId));
  };

  const createNewNodeAfter = (targetId, isBlank = false) => {
    const newNode = createNode('', isBlank);
    const newOutline = insertNodeAfter(outline, targetId, newNode);
    updateOutline(newOutline);
    setSelectedNodeId(newNode.id);
    if (!isBlank) {
      setEditingNodeId(newNode.id);
      setMode('writing');
    }
    return newNode.id;
  };

  const createNewNodeBefore = (targetId, isBlank = false) => {
    const newNode = createNode('', isBlank);
    const newOutline = insertNodeBefore(outline, targetId, newNode);
    updateOutline(newOutline);
    setSelectedNodeId(newNode.id);
    if (!isBlank) {
      setEditingNodeId(newNode.id);
      setMode('writing');
    }
    return newNode.id;
  };

  const handleDeleteCurrent = (keepChildren = false) => {
    // Handle multi-select deletion
    if (selectedNodeIds.length > 0) {
      let newOutline = [...outline];

      // Delete all selected nodes
      for (const nodeId of selectedNodeIds) {
        newOutline = keepChildren
          ? deleteNodeKeepChildren(newOutline, nodeId)
          : deleteNode(newOutline, nodeId);
      }

      updateOutline(newOutline);

      // Clear multi-select
      setSelectedNodeIds([]);
      setSelectionAnchor(null);
      setInitialSelectedNodeId(null);

      // Select first available node
      const visible = flattenVisible(newOutline);
      if (visible.length > 0) {
        setSelectedNodeId(visible[0].id);
      }
      return;
    }

    // Handle single node deletion
    if (selectedNodeId) {
      // Find previous node before deleting
      const prevNode = getPrevVisible(outline, selectedNodeId);
      const nextNode = getNextVisible(outline, selectedNodeId);

      // Delete the node
      const newOutline = keepChildren
        ? deleteNodeKeepChildren(outline, selectedNodeId)
        : deleteNode(outline, selectedNodeId);

      updateOutline(newOutline);

      // Select previous or next node
      if (prevNode && findNode(newOutline, prevNode.id)) {
        setSelectedNodeId(prevNode.id);
      } else if (nextNode && findNode(newOutline, nextNode.id)) {
        setSelectedNodeId(nextNode.id);
      } else {
        const visible = flattenVisible(newOutline);
        if (visible.length > 0) {
          setSelectedNodeId(visible[0].id);
        }
      }
    }
  };

  const toggleBlankLine = () => {
    if (selectedNodeId) {
      const node = findNode(outline, selectedNodeId);
      if (node) {
        updateOutline(updateNode(outline, selectedNodeId, {
          isBlank: !node.isBlank,
          content: node.isBlank ? node.content : '',
        }));
      }
    }
  };

  // Copy selected node(s) to clipboard
  const handleCopy = () => {
    if (selectedNodeIds.length > 0) {
      // Copy multiple nodes
      const nodesToCopy = selectedNodeIds.map(id => findNode(outline, id)).filter(Boolean);
      setClipboard(nodesToCopy);
    } else if (selectedNodeId) {
      // Copy single node
      const node = findNode(outline, selectedNodeId);
      if (node) {
        setClipboard([node]);
      }
    }
  };

  // Cut selected node(s) to clipboard
  const handleCut = () => {
    if (selectedNodeIds.length > 0) {
      // Cut multiple nodes
      const nodesToCut = selectedNodeIds.map(id => findNode(outline, id)).filter(Boolean);
      setClipboard(nodesToCut);

      let newOutline = [...outline];
      for (const nodeId of selectedNodeIds) {
        newOutline = deleteNode(newOutline, nodeId);
      }
      updateOutline(newOutline);

      // Clear multi-select
      setSelectedNodeIds([]);
      setSelectionAnchor(null);
      setInitialSelectedNodeId(null);

      // Select first available node
      const visible = flattenVisible(newOutline);
      if (visible.length > 0) {
        setSelectedNodeId(visible[0].id);
      }
    } else if (selectedNodeId) {
      // Cut single node
      const node = findNode(outline, selectedNodeId);
      if (node) {
        setClipboard([node]);

        // Find previous node before deleting
        const prevNode = getPrevVisible(outline, selectedNodeId);
        const nextNode = getNextVisible(outline, selectedNodeId);

        // Delete the node
        const newOutline = deleteNode(outline, selectedNodeId);
        updateOutline(newOutline);

        // Select previous or next node
        if (prevNode && findNode(newOutline, prevNode.id)) {
          setSelectedNodeId(prevNode.id);
        } else if (nextNode && findNode(newOutline, nextNode.id)) {
          setSelectedNodeId(nextNode.id);
        } else {
          const visible = flattenVisible(newOutline);
          if (visible.length > 0) {
            setSelectedNodeId(visible[0].id);
          }
        }
      }
    }
  };

  // Paste clipboard contents after selected node
  const handlePaste = () => {
    if (!clipboard || clipboard.length === 0 || !selectedNodeId) return;

    let newOutline = [...outline];
    let lastInsertedId = selectedNodeId;

    // Insert each node from clipboard after the selected node
    for (const node of clipboard) {
      // Regenerate IDs for the node and all its children to avoid conflicts
      const nodeCopy = regenerateIds(node);
      newOutline = insertNodeAfter(newOutline, lastInsertedId, nodeCopy);
      lastInsertedId = nodeCopy.id;
    }

    updateOutline(newOutline);
    // Select the last pasted node
    setSelectedNodeId(lastInsertedId);
  };

  const handleClearAll = () => {
    setShowClearModal(true);
  };

  const confirmClearAll = () => {
    // Create a new blank node and enter writing mode
    const newNode = createNode('');
    setOutline([newNode]);
    setSelectedNodeId(newNode.id);
    setEditingNodeId(newNode.id);
    setMode('writing');
    // Reset history
    setHistory([[newNode]]);
    setHistoryIndex(0);
    setShowClearModal(false);
  };

  const cancelClearAll = () => {
    setShowClearModal(false);
  };

  // Dark mode toggle
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Move mode handlers
  const toggleMoveMode = () => {
    if (!moveMode) {
      // Entering move mode
      if (selectedNodeId) {
        setMoveMode(true);
        setMovingNodeId(selectedNodeId);
        // Initialize drop target to the selected node (line appears below it)
        setDropTargetId(selectedNodeId);
      }
    } else {
      // Exiting move mode - perform the move
      performMove();
    }
  };

  const performMove = () => {
    if (movingNodeId && dropTargetId && movingNodeId !== dropTargetId) {
      // Get the node being moved
      const movingNode = findNode(outline, movingNodeId);
      if (movingNode) {
        // Remove the node from its current position
        let newOutline = deleteNode(outline, movingNodeId);
        // Insert it after the drop target position
        newOutline = insertNodeAfter(newOutline, dropTargetId, movingNode);
        updateOutline(newOutline);
        // Update selected node to the moved node
        setSelectedNodeId(movingNode.id);
      }
    }
    setMoveMode(false);
    setMovingNodeId(null);
    setDropTargetId(null);
  };

  const handleHoverInMoveMode = (nodeId) => {
    if (moveMode) {
      setDropTargetId(nodeId);
    }
  };

  // Navigation
  const moveSelectionDown = () => {
    // Clear multi-select when navigating
    if (selectedNodeIds.length > 0) {
      setSelectedNodeIds([]);
      setSelectionAnchor(null);
      setInitialSelectedNodeId(null);
    }

    if (moveMode && dropTargetId) {
      // In move mode, navigate the drop target
      const next = getNextVisible(outline, dropTargetId);
      if (next) {
        setDropTargetId(next.id);
      }
    } else if (selectedNodeId) {
      const next = getNextVisible(outline, selectedNodeId);
      if (next) {
        setSelectedNodeId(next.id);
      }
    }
  };

  const moveSelectionUp = () => {
    // Clear multi-select when navigating
    if (selectedNodeIds.length > 0) {
      setSelectedNodeIds([]);
      setSelectionAnchor(null);
      setInitialSelectedNodeId(null);
    }

    if (moveMode && dropTargetId) {
      // In move mode, navigate the drop target
      const prev = getPrevVisible(outline, dropTargetId);
      if (prev) {
        setDropTargetId(prev.id);
      }
    } else if (selectedNodeId) {
      const prev = getPrevVisible(outline, selectedNodeId);
      if (prev) {
        setSelectedNodeId(prev.id);
      }
    }
  };

  // Keyboard event handlers
  const handleWritingModeKeyDown = (e) => {
    // Copy (Ctrl/Cmd + C)
    if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
      e.preventDefault();
      handleCopy();
      return;
    }

    // Cut (Ctrl/Cmd + X)
    if ((e.ctrlKey || e.metaKey) && e.key === 'x') {
      e.preventDefault();
      handleCut();
      return;
    }

    // Paste (Ctrl/Cmd + V)
    if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
      e.preventDefault();
      handlePaste();
      return;
    }

    // Undo/Redo (Ctrl/Cmd + Z)
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
      return;
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
      e.preventDefault();
      redo();
      return;
    }

    // Allow left/right arrows to work in input, but handle up/down for navigation
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      return; // Don't handle, let input handle it
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) {
        // Cmd/Ctrl + Up: Navigate to parent, or first node if no parent
        const parent = findParent(outline, editingNodeId);
        if (parent && !parent.isBlank) {
          setSelectedNodeId(parent.id);
          setEditingNodeId(parent.id);
        } else {
          // Go to first visible node
          const visible = flattenVisible(outline);
          if (visible.length > 0 && !visible[0].isBlank) {
            setSelectedNodeId(visible[0].id);
            setEditingNodeId(visible[0].id);
          }
        }
      } else {
        const prev = getPrevVisible(outline, editingNodeId);
        if (prev && !prev.isBlank) {
          setSelectedNodeId(prev.id);
          setEditingNodeId(prev.id);
        }
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) {
        // Cmd/Ctrl + Down: Navigate to first child, or last node if no child
        const firstChild = getFirstVisibleChild(outline, editingNodeId);
        if (firstChild && !firstChild.isBlank) {
          setSelectedNodeId(firstChild.id);
          setEditingNodeId(firstChild.id);
        } else {
          // Go to last visible node
          const visible = flattenVisible(outline);
          if (visible.length > 0 && !visible[visible.length - 1].isBlank) {
            setSelectedNodeId(visible[visible.length - 1].id);
            setEditingNodeId(visible[visible.length - 1].id);
          }
        }
      } else {
        const next = getNextVisible(outline, editingNodeId);
        if (next && !next.isBlank) {
          setSelectedNodeId(next.id);
          setEditingNodeId(next.id);
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      exitWritingMode();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      createNewNodeAfter(editingNodeId);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        updateOutline(outdentNode(outline, editingNodeId));
      } else {
        updateOutline(indentNode(outline, editingNodeId));
      }
    } else if (e.key === 'Backspace') {
      const node = findNode(outline, editingNodeId);
      if (node && node.content === '') {
        e.preventDefault();
        exitWritingMode();
        const prevNode = getPrevVisible(outline, editingNodeId);
        handleDeleteCurrent(false);
        if (prevNode) {
          setSelectedNodeId(prevNode.id);
        }
      }
    }
  };

  const handleEditModeKeyDown = (e) => {
    const key = e.key;

    // Copy (Ctrl/Cmd + C)
    if ((e.ctrlKey || e.metaKey) && key === 'c') {
      e.preventDefault();
      handleCopy();
      return;
    }

    // Cut (Ctrl/Cmd + X)
    if ((e.ctrlKey || e.metaKey) && key === 'x') {
      e.preventDefault();
      handleCut();
      return;
    }

    // Paste (Ctrl/Cmd + V)
    if ((e.ctrlKey || e.metaKey) && key === 'v') {
      e.preventDefault();
      handlePaste();
      return;
    }

    // Handle Cmd+A for hierarchical selection
    if ((e.metaKey || e.ctrlKey) && key === 'a') {
      e.preventDefault();

      if (!selectedNodeId) return;

      // If already in multi-select mode, expand selection up
      if (selectedNodeIds.length > 0 && selectionAnchor) {
        const parent = findParent(outline, selectionAnchor);
        if (parent) {
          // Select parent's siblings and all their descendants
          const parentSiblings = getSiblings(outline, parent.id);
          setSelectedNodeIds(getAllNodeIds(parentSiblings));
          setSelectionAnchor(parent.id);
        } else {
          // Already at root, select all nodes and descendants
          setSelectedNodeIds(getAllNodeIds(outline));
          setSelectionAnchor(null);
        }
      } else {
        // Start new multi-select with current node's siblings and their descendants
        const siblings = getSiblings(outline, selectedNodeId);
        setSelectedNodeIds(getAllNodeIds(siblings));
        setSelectionAnchor(selectedNodeId);
        setInitialSelectedNodeId(selectedNodeId);
      }
      return;
    }

    // Handle Escape - clear selection and return to initial node
    if (key === 'Escape') {
      e.preventDefault();

      if (moveMode) {
        setMoveMode(false);
        setMovingNodeId(null);
        setDropTargetId(null);
        return;
      }

      if (selectedNodeIds.length > 0) {
        // Clear multi-select and return to initial node
        const returnToNode = initialSelectedNodeId || selectedNodeId;
        setSelectedNodeIds([]);
        setSelectionAnchor(null);
        setInitialSelectedNodeId(null);
        setSelectedNodeId(returnToNode);
        return;
      }
    }

    // Undo/Redo (Ctrl/Cmd + Z)
    if ((e.ctrlKey || e.metaKey) && key === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
      return;
    } else if ((e.ctrlKey || e.metaKey) && key === 'z' && e.shiftKey) {
      e.preventDefault();
      redo();
      return;
    }

    // Single key commands
    if (key === 'e' || key === 'Enter') {
      e.preventDefault();
      if (moveMode && key === 'Enter') {
        // In move mode, Enter completes the move
        performMove();
      } else if (!moveMode) {
        enterWritingMode();
      }
    } else if (key === 'Delete' || key === 'Backspace') {
      e.preventDefault();
      handleDeleteCurrent(false);
    } else if (key === 'Tab') {
      e.preventDefault();
      if (selectedNodeId) {
        if (e.shiftKey) {
          updateOutline(outdentNode(outline, selectedNodeId));
        } else {
          updateOutline(indentNode(outline, selectedNodeId));
        }
      }
    } else if (key === 'ArrowDown') {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) {
        // Cmd/Ctrl + Down: Navigate to first child, or last node if no child
        if (selectedNodeId) {
          const firstChild = getFirstVisibleChild(outline, selectedNodeId);
          if (firstChild) {
            setSelectedNodeId(firstChild.id);
          } else {
            // Go to last visible node
            const visible = flattenVisible(outline);
            if (visible.length > 0) {
              setSelectedNodeId(visible[visible.length - 1].id);
            }
          }
        }
      } else if (e.shiftKey) {
        // Shift + Down: Move node down within siblings
        if (selectedNodeId) {
          updateOutline(moveNodeDown(outline, selectedNodeId));
        }
      } else {
        moveSelectionDown();
      }
    } else if (key === 'ArrowUp') {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) {
        // Cmd/Ctrl + Up: Navigate to parent, or first node if no parent
        if (selectedNodeId) {
          const parent = findParent(outline, selectedNodeId);
          if (parent) {
            setSelectedNodeId(parent.id);
          } else {
            // Go to first visible node
            const visible = flattenVisible(outline);
            if (visible.length > 0) {
              setSelectedNodeId(visible[0].id);
            }
          }
        }
      } else if (e.shiftKey) {
        // Shift + Up: Move node up within siblings
        if (selectedNodeId) {
          updateOutline(moveNodeUp(outline, selectedNodeId));
        }
      } else {
        moveSelectionUp();
      }
    } else if (key === 'ArrowLeft') {
      e.preventDefault();
      if (selectedNodeId) {
        // Collapse the current node if it has children
        const node = findNode(outline, selectedNodeId);
        if (node && node.children.length > 0 && !node.collapsed) {
          handleToggleCollapse(selectedNodeId);
        }
      }
    } else if (key === 'ArrowRight') {
      e.preventDefault();
      if (selectedNodeId) {
        // Expand the current node if it has children and is collapsed
        const node = findNode(outline, selectedNodeId);
        if (node && node.children.length > 0 && node.collapsed) {
          handleToggleCollapse(selectedNodeId);
        }
      }
    } else if (key === 'm') {
      e.preventDefault();
      toggleMoveMode();
    } else if (key === ' ') {
      e.preventDefault();
      if (selectedNodeId) {
        handleToggleCollapse(selectedNodeId);
      }
    }
  };

  const handleKeyDown = (e) => {
    // Don't handle keyboard shortcuts if title input is focused
    if (document.activeElement?.classList.contains('title-input')) {
      return;
    }

    if (mode === 'writing') {
      handleWritingModeKeyDown(e);
    } else {
      handleEditModeKeyDown(e);
    }
  };

  // Add keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mode, selectedNodeId, selectedNodeIds, selectionAnchor, initialSelectedNodeId, editingNodeId, outline, moveMode, dropTargetId, movingNodeId, history, historyIndex]);

  // Track keyboard vs mouse usage
  useEffect(() => {
    const handleKeyboardUse = () => {
      setIsKeyboardMode(true);
    };

    const handleMouseUse = () => {
      setIsKeyboardMode(false);
    };

    window.addEventListener('keydown', handleKeyboardUse);
    window.addEventListener('mousemove', handleMouseUse);

    return () => {
      window.removeEventListener('keydown', handleKeyboardUse);
      window.removeEventListener('mousemove', handleMouseUse);
    };
  }, []);

  return (
    <div className={`app ${isKeyboardMode ? 'keyboard-mode' : ''} ${darkMode ? 'dark-mode' : ''}`}>
      <div className="header">
        <input
          type="text"
          className="title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled"
        />
        <div className="header-buttons">
          <DarkModeToggle darkMode={darkMode} onToggle={toggleDarkMode} />
          <ExportButton outline={outline} title={title} />
        </div>
      </div>

      <div className="outline-container">
        {outline.length === 0 ? (
          <div className="empty-state">
            <p>No nodes yet. Start typing!</p>
          </div>
        ) : (
          outline.map((node) => (
            <OutlineNode
              key={node.id}
              node={node}
              depth={0}
              selectedNodeId={selectedNodeId}
              selectedNodeIds={selectedNodeIds}
              editingNodeId={editingNodeId}
              movingNodeId={movingNodeId}
              dropTargetId={dropTargetId}
              moveMode={moveMode}
              mode={mode}
              onSelect={setSelectedNodeId}
              onContentChange={handleContentChange}
              onStartEdit={enterWritingMode}
              onToggleCollapse={handleToggleCollapse}
              onHoverInMoveMode={handleHoverInMoveMode}
            />
          ))
        )}
      </div>

      <ModeIndicator mode={mode} moveMode={moveMode} />

      <ConfirmModal
        isOpen={showClearModal}
        title="Clear All Content"
        message="Are you sure you want to clear all content? This cannot be undone."
        onConfirm={confirmClearAll}
        onCancel={cancelClearAll}
      />
    </div>
  );
}

export default App;
