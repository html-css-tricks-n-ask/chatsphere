import styled from 'styled-components';

export const SettingsContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  margin: 0 auto;
  overflow-y: auto;
  height: 100%;
  ${({ theme }) => theme.mixins?.scrollbar || ''}
`;

export const Title = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 24px;
`;

export const SettingItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;
