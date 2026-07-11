import styled from 'styled-components';

export const BubbleContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: ${({ $isSent }) => ($isSent ? 'flex-end' : 'flex-start')};
  margin-bottom: 12px;
  width: 100%;
`;

export const SenderName = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 0 4px 4px 4px;
`;

export const Bubble = styled.div`
  max-width: 65%;
  padding: 10px 14px;
  border-radius: 12px;
  position: relative;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  
  /* Color differentiation based on sender */
  background-color: ${({ $isSent, theme }) => ($isSent ? theme.colors.sentBubble : theme.colors.receivedBubble)};
  color: ${({ $isSent, theme }) => ($isSent ? theme.colors.sentText : theme.colors.receivedText)};

  border-bottom-right-radius: ${({ $isSent }) => ($isSent ? '2px' : '12px')};
  border-bottom-left-radius: ${({ $isSent }) => ($isSent ? '12px' : '2px')};
`;

export const MessageText = styled.p`
  font-size: 0.92rem;
  line-height: 1.45;
  word-break: break-word;
  white-space: pre-wrap;
`;

export const MetaInfo = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 4px;
  font-size: 0.7rem;
  opacity: 0.75;
  color: inherit;
`;

export const StatusReceipt = styled.span`
  color: ${({ $status, theme }) => ($status === 'SEEN' ? '#38bdf8' : 'inherit')};
  font-weight: bold;
`;

export const ReplyPreview = styled.div`
  background-color: rgba(0, 0, 0, 0.12);
  border-left: 3px solid ${({ theme }) => theme.colors.primary};
  padding: 6px 10px;
  border-radius: 4px;
  margin-bottom: 8px;
  font-size: 0.8rem;
  opacity: 0.85;
  cursor: pointer;
  max-width: 100%;
  
  .reply-sender {
    font-weight: 700;
    margin-bottom: 2px;
  }
  
  .reply-body {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const MediaWrapper = styled.div`
  margin-bottom: 8px;
  border-radius: 8px;
  overflow: hidden;
  max-width: 280px;

  img, video {
    width: 100%;
    max-height: 200px;
    object-fit: cover;
    display: block;
  }

  .pdf-link {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px;
    background-color: rgba(0, 0, 0, 0.15);
    color: inherit;
    font-size: 0.85rem;
    text-decoration: underline;
  }
`;

export const OptionsTrigger = styled.span`
  position: absolute;
  top: 4px;
  right: 6px;
  cursor: pointer;
  opacity: 0;
  font-size: 0.75rem;
  transition: opacity 0.2s;

  ${Bubble}:hover & {
    opacity: 0.8;
  }
  
  &:hover {
    opacity: 1 !important;
  }
`;

export const ActionsMenu = styled.div`
  position: absolute;
  top: 24px;
  right: 6px;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  padding: 4px 0;
  box-shadow: ${({ theme }) => theme.shadows.md};
  z-index: 10;
  width: 90px;

  div {
    padding: 6px 12px;
    font-size: 0.8rem;
    cursor: pointer;
    text-align: left;
    color: ${({ theme }) => theme.colors.text};

    &:hover {
      background-color: ${({ theme }) => theme.colors.activeChat};
    }
  }
`;
