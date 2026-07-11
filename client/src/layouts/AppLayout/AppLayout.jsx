import React from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { ChatSidebar } from '../../features/chat';
import { LayoutWrapper, MainContent, SidebarWrapper, ChatAreaWrapper } from './AppLayout.styles';

export const AppLayout = () => {
  const { chatId } = useParams();
  const isChatActive = !!chatId;

  return (
    <LayoutWrapper>
      <SidebarWrapper $isChatActive={isChatActive}>
        <ChatSidebar />
      </SidebarWrapper>
      <ChatAreaWrapper $isChatActive={isChatActive}>
        <MainContent>
          <Outlet />
        </MainContent>
      </ChatAreaWrapper>
    </LayoutWrapper>
  );
};
