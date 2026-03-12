import React, { useRef, useEffect } from 'react';
import '../App.css';

const OutlineNode = ({
  node,
  depth = 0,
  selectedNodeId,
  selectedNodeIds = [],
  editingNodeId,
  movingNodeId,
  dropTargetId,
  moveMode,
  mode,
  onSelect,
  onContentChange,
  onStartEdit,
  onToggleCollapse,
  onHoverInMoveMode,
}) => {
  const isSelected = (selectedNodeId === node.id && !moveMode) || selectedNodeIds.includes(node.id);
  const isEditing = editingNodeId === node.id;
  const isMoving = movingNodeId === node.id;
  const isDropTarget = dropTargetId === node.id;
  const inputRef = useRef(null);
  const nodeRef = useRef(null);

  // Auto-resize textarea function
  const autoResizeTextarea = (textarea) => {
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    }
  };

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      autoResizeTextarea(inputRef.current);
      inputRef.current.focus();
      // Move cursor to end
      inputRef.current.setSelectionRange(inputRef.current.value.length, inputRef.current.value.length);
    }
  }, [isEditing]);

  // Scroll into view when selected
  useEffect(() => {
    if (isSelected && nodeRef.current) {
      nodeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [isSelected]);

  const handleClick = (e) => {
    e.stopPropagation();
    if (!node.isBlank) {
      onSelect(node.id);
    }
  };

  const handleMouseEnter = (e) => {
    if (moveMode && onHoverInMoveMode) {
      onHoverInMoveMode(node.id);
    }
  };

  const handleInputChange = (e) => {
    onContentChange(node.id, e.target.value);
    autoResizeTextarea(e.target);
  };

  const handleTextareaRef = (textarea) => {
    inputRef.current = textarea;
    if (textarea && isEditing) {
      autoResizeTextarea(textarea);
    }
  };

  const handleCollapseClick = (e) => {
    e.stopPropagation();
    onToggleCollapse(node.id);
  };

  const hasChildren = node.children.length > 0;
  const showChildren = hasChildren && !node.collapsed;

  // Determine bullet character
  const getBullet = () => {
    if (node.isBlank) return null;
    if (hasChildren && node.collapsed) {
      return '◉';  // Circle within circle for collapsed
    }
    return '•';  // Regular bullet for all other cases
  };

  return (
    <div className="outline-node" style={{ marginLeft: depth > 0 ? '2em' : '0' }} ref={nodeRef}>
      <div
        className={`node-content ${isSelected ? 'selected' : ''} ${isEditing ? 'editing' : ''} ${
          isMoving ? 'moving' : ''
        } ${node.isBlank ? 'blank-line' : ''}`}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
      >
        {!node.isBlank && (
          <span
            className={`bullet ${hasChildren ? 'bullet-arrow' : ''}`}
            onClick={hasChildren ? handleCollapseClick : undefined}
          >
            {getBullet()}
          </span>
        )}

        {isEditing && !node.isBlank ? (
          <textarea
            ref={handleTextareaRef}
            value={node.content}
            onChange={handleInputChange}
            className="node-input"
            rows={1}
          />
        ) : node.isBlank ? (
          <div className="blank-line-separator" />
        ) : (
          <span className="node-text">{node.content || '\u00A0'}</span>
        )}
      </div>

      {isDropTarget && <div className="drop-indicator" style={{ marginLeft: depth > 0 ? '2em' : '0' }} />}

      {showChildren && (
        <div className="node-children">
          {node.children.map((child) => (
            <OutlineNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedNodeId={selectedNodeId}
              selectedNodeIds={selectedNodeIds}
              editingNodeId={editingNodeId}
              movingNodeId={movingNodeId}
              dropTargetId={dropTargetId}
              moveMode={moveMode}
              mode={mode}
              onSelect={onSelect}
              onContentChange={onContentChange}
              onStartEdit={onStartEdit}
              onToggleCollapse={onToggleCollapse}
              onHoverInMoveMode={onHoverInMoveMode}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default OutlineNode;
