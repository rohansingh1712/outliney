// Markdown export logic

// Convert outline tree to markdown string
export const exportToMarkdown = (nodes, title = '') => {
  const lines = [];

  // Add title as header if provided
  if (title) {
    lines.push(`# ${title}`);
    lines.push('');
  }

  const traverse = (nodeList, depth = 0) => {
    for (const node of nodeList) {
      if (node.isBlank) {
        // Blank lines become empty lines in markdown
        lines.push('');
      } else {
        // Regular bullet with proper indentation
        const indent = '  '.repeat(depth);
        lines.push(`${indent}- ${node.content}`);
      }

      // Recursively process children (ignore collapsed state - expand everything)
      if (node.children.length > 0) {
        traverse(node.children, depth + 1);
      }
    }
  };

  traverse(nodes);
  return lines.join('\n');
};

// Download markdown as file
export const downloadMarkdown = (nodes, title = '') => {
  const markdown = exportToMarkdown(nodes, title);
  const blob = new Blob([markdown], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);

  // Use title for filename, or fallback to timestamp
  let filename;
  if (title) {
    // Sanitize title for filename (remove invalid characters)
    const sanitized = title.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-').toLowerCase();
    filename = `${sanitized}.md`;
  } else {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    filename = `outline-${timestamp}.md`;
  }

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
