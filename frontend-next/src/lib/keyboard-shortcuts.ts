import { useEffect } from 'react';

type ShortcutAction = () => void;

interface ShortcutMap {
  [key: string]: ShortcutAction;
}

/**
 * Hook to register keyboard shortcuts
 * @param shortcuts Object mapping key combinations to actions
 * @param active Whether shortcuts are active (defaults to true)
 */
export function useKeyboardShortcuts(shortcuts: ShortcutMap, active = true) {
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Create a string representation of the key combination
      let keyCombo = '';
      
      if (event.ctrlKey) keyCombo += 'ctrl+';
      if (event.altKey) keyCombo += 'alt+';
      if (event.shiftKey) keyCombo += 'shift+';
      if (event.metaKey) keyCombo += 'meta+';
      
      keyCombo += event.key.toLowerCase();
      
      // Check if this key combination has a registered action
      const action = shortcuts[keyCombo];
      if (action) {
        event.preventDefault();
        action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts, active]);
}

// Common keyboard shortcuts for the application
export const COMMON_SHORTCUTS = {
  'alt+1': 'Dashboard',
  'alt+2': 'Collector',
  'alt+3': 'Lab',
  'alt+4': 'Processor',
  'alt+5': 'Admin',
  'alt+t': 'Trace',
  'alt+f': 'Finalize',
  'alt+p': 'Profile',
  'alt+s': 'Settings',
  '/': 'Search',
  'shift+?': 'Help',
  'alt+d': 'Toggle Dark Mode',
};

// Helper function to display keyboard shortcuts in a readable format
export function formatShortcut(shortcut: string): string {
  return shortcut
    .split('+')
    .map(key => {
      if (key === 'ctrl') return '⌃';
      if (key === 'alt') return '⌥';
      if (key === 'shift') return '⇧';
      if (key === 'meta') return '⌘';
      return key.charAt(0).toUpperCase() + key.slice(1);
    })
    .join(' + ');
}