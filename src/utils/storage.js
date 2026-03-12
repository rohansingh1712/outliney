// localStorage helpers for persisting outline data

const STORAGE_KEY = 'outliner-data';

export const loadOutline = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Error loading outline from localStorage:', error);
  }
  return null;
};

export const saveOutline = (outline) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(outline));
  } catch (error) {
    console.error('Error saving outline to localStorage:', error);
  }
};

export const clearOutline = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing outline from localStorage:', error);
  }
};

// Debounce helper to avoid excessive writes
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
