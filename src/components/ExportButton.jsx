import React from 'react';
import { downloadMarkdown } from '../utils/markdown';

const ExportButton = ({ outline, title }) => {
  const handleExport = () => {
    downloadMarkdown(outline, title);
  };

  return (
    <button className="export-button" onClick={handleExport}>
      Export
    </button>
  );
};

export default ExportButton;
