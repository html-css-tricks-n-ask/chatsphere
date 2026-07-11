export const lightTheme = {
  colors: {
    background: '#f8fafc',
    sidebarBackground: '#ffffff',
    activeChat: '#f1f5f9',
    primary: '#0284c7', // Sky-600
    primaryHover: '#0369a1',
    sentBubble: '#0284c7',
    sentText: '#ffffff',
    receivedBubble: '#e2e8f0',
    receivedText: '#0f172a',
    text: '#0f172a',
    textMuted: '#64748b',
    border: '#e2e8f0',
    danger: '#ef4444',
    success: '#10b981',
    inputBg: '#f1f5f9',
    overlay: 'rgba(0, 0, 0, 0.4)'
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
  },
  fonts: {
    main: "'Outfit', 'Inter', sans-serif"
  }
};

export const darkTheme = {
  colors: {
    background: '#090d16', // Sleek space dark
    sidebarBackground: '#0f172a', // Slate-900
    activeChat: '#1e293b', // Slate-800
    primary: '#0284c7', // Sky-600
    primaryHover: '#38bdf8',
    sentBubble: '#0284c7',
    sentText: '#ffffff',
    receivedBubble: '#1e293b',
    receivedText: '#f8fafc',
    text: '#f8fafc',
    textMuted: '#94a3b8',
    border: '#1e293b',
    danger: '#ef4444',
    success: '#10b981',
    inputBg: '#1e293b',
    overlay: 'rgba(0, 0, 0, 0.7)'
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.5)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.3)'
  },
  fonts: {
    main: "'Outfit', 'Inter', sans-serif"
  }
};

export const breakpoints = {
  mobile: '480px',
  tablet: '768px',
  desktop: '1024px',
  largeDesktop: '1200px'
};

export const mixins = {
  flexCenter: 'display: flex; align-items: center; justify-content: center;',
  scrollbar: `
    &::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    &::-webkit-scrollbar-track {
      background: transparent;
    }
    &::-webkit-scrollbar-thumb {
      background: rgba(156, 163, 175, 0.25);
      border-radius: 4px;
    }
    &::-webkit-scrollbar-thumb:hover {
      background: rgba(156, 163, 175, 0.45);
    }
  `
};
