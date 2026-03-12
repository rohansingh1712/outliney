// Tree manipulation utilities

import { v4 as uuidv4 } from 'uuid';

// Create a new node
export const createNode = (content = '', isBlank = false) => ({
  id: uuidv4(),
  content,
  children: [],
  collapsed: false,
  isBlank,
});

// Recursively regenerate IDs for a node and all its children
export const regenerateIds = (node) => {
  const newNode = {
    ...node,
    id: uuidv4(),
    children: node.children.map(child => regenerateIds(child)),
  };
  return newNode;
};

// Find a node by ID in the tree
export const findNode = (nodes, id) => {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children.length > 0) {
      const found = findNode(node.children, id);
      if (found) return found;
    }
  }
  return null;
};

// Find parent of a node
export const findParent = (nodes, targetId, parent = null) => {
  for (const node of nodes) {
    if (node.id === targetId) return parent;
    if (node.children.length > 0) {
      const found = findParent(node.children, targetId, node);
      if (found !== null) return found;
    }
  }
  return null;
};

// Get first visible child of a node
export const getFirstVisibleChild = (nodes, nodeId) => {
  const node = findNode(nodes, nodeId);
  if (node && node.children.length > 0 && !node.collapsed) {
    return node.children[0];
  }
  return null;
};

// Get siblings of a node (including the node itself)
export const getSiblings = (nodes, nodeId) => {
  const parent = findParent(nodes, nodeId);
  if (parent) {
    return parent.children;
  }
  // Node is at root level
  const rootNode = nodes.find(n => n.id === nodeId);
  return rootNode ? nodes : [];
};

// Get all node IDs including descendants
export const getAllNodeIds = (nodes) => {
  const ids = [];
  const traverse = (nodeList) => {
    for (const node of nodeList) {
      ids.push(node.id);
      if (node.children.length > 0) {
        traverse(node.children);
      }
    }
  };
  traverse(nodes);
  return ids;
};

// Flatten tree to get visible nodes in order (respecting collapsed state)
export const flattenVisible = (nodes) => {
  const result = [];
  const traverse = (nodeList) => {
    for (const node of nodeList) {
      result.push(node);
      if (!node.collapsed && node.children.length > 0) {
        traverse(node.children);
      }
    }
  };
  traverse(nodes);
  return result;
};

// Get next visible node
export const getNextVisible = (nodes, currentId) => {
  const visible = flattenVisible(nodes);
  const currentIndex = visible.findIndex(n => n.id === currentId);
  if (currentIndex >= 0 && currentIndex < visible.length - 1) {
    return visible[currentIndex + 1];
  }
  return null;
};

// Get previous visible node
export const getPrevVisible = (nodes, currentId) => {
  const visible = flattenVisible(nodes);
  const currentIndex = visible.findIndex(n => n.id === currentId);
  if (currentIndex > 0) {
    return visible[currentIndex - 1];
  }
  return null;
};

// Get siblings array and index for a node
export const getSiblingsInfo = (nodes, targetId, parent = null) => {
  const siblings = parent ? parent.children : nodes;
  const index = siblings.findIndex(n => n.id === targetId);

  if (index >= 0) {
    return { siblings, index };
  }

  for (const node of siblings) {
    if (node.children.length > 0) {
      const found = getSiblingsInfo(node.children, targetId, node);
      if (found) return found;
    }
  }
  return null;
};

// Move node up (swap with previous sibling)
export const moveNodeUp = (nodes, targetId) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const moveUp = (nodeList) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index > 0) {
      [nodeList[index - 1], nodeList[index]] = [nodeList[index], nodeList[index - 1]];
      return true;
    }

    for (const node of nodeList) {
      if (node.children.length > 0 && moveUp(node.children)) {
        return true;
      }
    }
    return false;
  };

  moveUp(newNodes);
  return newNodes;
};

// Move node down (swap with next sibling)
export const moveNodeDown = (nodes, targetId) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const moveDown = (nodeList) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index >= 0 && index < nodeList.length - 1) {
      [nodeList[index], nodeList[index + 1]] = [nodeList[index + 1], nodeList[index]];
      return true;
    }

    for (const node of nodeList) {
      if (node.children.length > 0 && moveDown(node.children)) {
        return true;
      }
    }
    return false;
  };

  moveDown(newNodes);
  return newNodes;
};

// Indent node (make it child of previous sibling)
export const indentNode = (nodes, targetId) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const indent = (nodeList) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index > 0) {
      const node = nodeList.splice(index, 1)[0];
      nodeList[index - 1].children.push(node);
      return true;
    }

    for (const node of nodeList) {
      if (node.children.length > 0 && indent(node.children)) {
        return true;
      }
    }
    return false;
  };

  indent(newNodes);
  return newNodes;
};

// Outdent node (promote to parent's level)
export const outdentNode = (nodes, targetId) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const outdent = (nodeList, parentList = null, parentIndex = -1) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index >= 0 && parentList) {
      const node = nodeList.splice(index, 1)[0];
      parentList.splice(parentIndex + 1, 0, node);
      return true;
    }

    for (let i = 0; i < nodeList.length; i++) {
      const node = nodeList[i];
      if (node.children.length > 0 && outdent(node.children, nodeList, i)) {
        return true;
      }
    }
    return false;
  };

  outdent(newNodes);
  return newNodes;
};

// Delete node and all its children
export const deleteNode = (nodes, targetId) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const deleteFromList = (nodeList) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index >= 0) {
      nodeList.splice(index, 1);
      return true;
    }

    for (const node of nodeList) {
      if (node.children.length > 0 && deleteFromList(node.children)) {
        return true;
      }
    }
    return false;
  };

  deleteFromList(newNodes);
  return newNodes;
};

// Delete node but promote children to same level
export const deleteNodeKeepChildren = (nodes, targetId) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const deleteAndPromote = (nodeList) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index >= 0) {
      const node = nodeList[index];
      nodeList.splice(index, 1, ...node.children);
      return true;
    }

    for (const node of nodeList) {
      if (node.children.length > 0 && deleteAndPromote(node.children)) {
        return true;
      }
    }
    return false;
  };

  deleteAndPromote(newNodes);
  return newNodes;
};

// Insert node after target
export const insertNodeAfter = (nodes, targetId, newNode) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const insert = (nodeList) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index >= 0) {
      nodeList.splice(index + 1, 0, newNode);
      return true;
    }

    for (const node of nodeList) {
      if (node.children.length > 0 && insert(node.children)) {
        return true;
      }
    }
    return false;
  };

  insert(newNodes);
  return newNodes;
};

// Insert node before target
export const insertNodeBefore = (nodes, targetId, newNode) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const insert = (nodeList) => {
    const index = nodeList.findIndex(n => n.id === targetId);
    if (index >= 0) {
      nodeList.splice(index, 0, newNode);
      return true;
    }

    for (const node of nodeList) {
      if (node.children.length > 0 && insert(node.children)) {
        return true;
      }
    }
    return false;
  };

  insert(newNodes);
  return newNodes;
};

// Update node content
export const updateNode = (nodes, targetId, updates) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));

  const update = (nodeList) => {
    for (const node of nodeList) {
      if (node.id === targetId) {
        Object.assign(node, updates);
        return true;
      }
      if (node.children.length > 0 && update(node.children)) {
        return true;
      }
    }
    return false;
  };

  update(newNodes);
  return newNodes;
};

// Toggle collapse state
export const toggleCollapse = (nodes, targetId) => {
  const newNodes = JSON.parse(JSON.stringify(nodes));
  const node = findNode(newNodes, targetId);
  if (node && node.children.length > 0) {
    node.collapsed = !node.collapsed;
  }
  return newNodes;
};
