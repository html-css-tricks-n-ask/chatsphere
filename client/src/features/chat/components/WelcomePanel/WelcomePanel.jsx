import React from 'react';
import { WelcomeContainer, Graphic, Headline, Description } from './WelcomePanel.styles';

export const WelcomePanel = () => {
  return (
    <WelcomeContainer>
      <Graphic>💬</Graphic>
      <Headline>Welcome to ChatSphere</Headline>
      <Description>
        Select a conversation from the sidebar or search for users to start direct/group messaging. ChatSphere supports real-time text, media attachments, and typing indicators!
      </Description>
    </WelcomeContainer>
  );
};
