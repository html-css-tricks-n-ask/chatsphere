import styled from 'styled-components';

export const WelcomeContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  padding: 40px;
  background-color: ${({ theme }) => theme.colors.background};
  text-align: center;
`;

export const Graphic = styled.div`
  font-size: 4.5rem;
  margin-bottom: 24px;
  animation: float 4s ease-in-out infinite;

  @keyframes float {
    0% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
    100% { transform: translateY(0px); }
  }
`;

export const Headline = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 12px;
`;

export const Description = styled.p`
  font-size: 0.98rem;
  color: ${({ theme }) => theme.colors.textMuted};
  max-width: 460px;
  line-height: 1.6;
`;
