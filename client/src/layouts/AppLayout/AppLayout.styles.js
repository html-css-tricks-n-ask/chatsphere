import styled from 'styled-components';

export const LayoutWrapper = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const MainContent = styled.main`
  flex: 1;
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
  position: relative;
`;

// Responsive styling helper to hide/show views on mobile
export const SidebarWrapper = styled.div`
  width: 380px;
  height: 100%;
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  display: flex;
  flex-direction: column;
  flex-shrink: 0;

  @media (max-width: ${({ theme }) => theme.breakpoints?.tablet || '768px'}) {
    width: 100%;
    // Hide sidebar on mobile if a specific conversation/chat view is active
    display: ${({ $isChatActive }) => ($isChatActive ? 'none' : 'flex')};
  }
`;

export const ChatAreaWrapper = styled.div`
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.background};

  @media (max-width: ${({ theme }) => theme.breakpoints?.tablet || '768px'}) {
    // Hide chat window on mobile if no active chat is selected
    display: ${({ $isChatActive }) => ($isChatActive ? 'flex' : 'none')};
  }
`;
