import styled from 'styled-components';

export const WindowContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  height: 70px;
`;

export const MessageArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background-color: ${({ theme }) => theme.colors.background};
  ${({ theme }) => theme.mixins?.scrollbar || ''}
`;

export const Footer = styled.footer`
  padding: 16px 24px;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;
