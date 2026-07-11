import styled from 'styled-components';

export const InputForm = styled.form`
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 8px 12px;
`;

export const MainRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const AttachmentButton = styled.label`
  cursor: pointer;
  font-size: 1.3rem;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }

  input {
    display: none;
  }
`;

export const TextInput = styled.textarea`
  flex: 1;
  background-color: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.95rem;
  resize: none;
  height: 24px;
  max-height: 120px;
  line-height: 1.4;
  overflow-y: auto;
  ${({ theme }) => theme.mixins?.scrollbar || ''}
  
  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const SendButton = styled.button`
  background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
  color: #ffffff;
  border-radius: 50%;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 2px 8px rgba(2, 132, 199, 0.2);

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(2, 132, 199, 0.4);
  }

  &:active {
    transform: scale(0.95);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

export const FileBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: ${({ theme }) => theme.colors.activeChat};
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.8rem;
  margin-top: 8px;
  align-self: flex-start;

  .remove-file {
    cursor: pointer;
    color: ${({ theme }) => theme.colors.danger};
    font-weight: bold;
    font-size: 0.9rem;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

export const TypingBanner = styled.div`
  position: absolute;
  bottom: 82px;
  left: 24px;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
  font-style: italic;
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: none;
  z-index: 5;
`;
