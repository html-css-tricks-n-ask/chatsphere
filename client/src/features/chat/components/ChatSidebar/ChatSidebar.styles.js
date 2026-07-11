import styled from 'styled-components';

export const SidebarContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  color: ${({ theme }) => theme.colors.text};
`;

export const SidebarHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  height: 70px;
`;

export const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;

  img {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid ${({ theme }) => theme.colors.primary};
  }

  .username {
    font-size: 0.95rem;
    font-weight: 600;
  }
`;

export const HeaderActions = styled.div`
  display: flex;
  gap: 16px;
  font-size: 1.2rem;
  color: ${({ theme }) => theme.colors.textMuted};

  svg, span {
    cursor: pointer;
    transition: color 0.2s;

    &:hover {
      color: ${({ theme }) => theme.colors.primary};
    }
  }
`;

export const SearchWrapper = styled.div`
  padding: 12px 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const SearchInput = styled.input`
  width: 100%;
  padding: 10px 14px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.9rem;
  border: 1px solid transparent;
  transition: all 0.2s;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    background-color: ${({ theme }) => theme.colors.background};
  }
`;

export const ConversationList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
  ${({ theme }) => theme.mixins?.scrollbar || ''}
`;

export const ConversationItem = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 20px;
  cursor: pointer;
  background-color: ${({ $isActive, theme }) => ($isActive ? theme.colors.activeChat : 'transparent')};
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.activeChat};
  }
`;

export const AvatarWrapper = styled.div`
  position: relative;
  flex-shrink: 0;

  img {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
  }
`;

export const StatusBadge = styled.div`
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: ${({ $isOnline, theme }) => ($isOnline ? theme.colors.success : theme.colors.textMuted)};
  border: 2px solid ${({ theme }) => theme.colors.sidebarBackground};
`;

export const InfoWrapper = styled.div`
  flex: 1;
  min-width: 0;
`;

export const UpperRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;

  .name {
    font-size: 0.95rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .time {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const LowerRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  .message-preview {
    font-size: 0.85rem;
    color: ${({ theme }) => theme.colors.textMuted};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    margin-right: 8px;
  }
`;

export const UnreadCount = styled.div`
  background-color: ${({ theme }) => theme.colors.primary};
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
`;

export const SearchResultsList = styled.div`
  padding: 12px 20px;
  background-color: ${({ theme }) => theme.colors.background};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const SearchResultItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed ${({ theme }) => theme.colors.border};

  &:last-child {
    border-bottom: none;
  }

  .details {
    display: flex;
    align-items: center;
    gap: 10px;

    img {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      object-fit: cover;
    }

    .name {
      font-size: 0.9rem;
      font-weight: 600;
    }
  }

  button {
    font-size: 0.8rem;
    padding: 6px 12px;
    background-color: ${({ theme }) => theme.colors.primary};
    color: #ffffff;
    border-radius: 6px;
    font-weight: 600;
    transition: filter 0.2s;

    &:hover {
      filter: brightness(1.1);
    }
  }
`;
