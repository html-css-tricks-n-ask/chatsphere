import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { getSocket } from '../../../../config/socket';
import { fetchMessages, sendMessage } from '../../store/message.slice';
import { MessageBubble } from '../MessageBubble';
import { MessageInput } from '../MessageInput';
import { WindowContainer, Header, MessageArea, Footer } from './ChatWindow.styles';

export const ChatWindow = () => {
  const { chatId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const socket = getSocket();

  const { user } = useSelector((state) => state.auth);
  const chatInfo = useSelector((state) => state.chats.list.find(c => c._id === chatId));
  const messagesState = useSelector((state) => state.messages.byChatId[chatId] || { items: [], hasMore: false, isLoading: false, nextCursor: null });

  const { items: messages, hasMore, nextCursor, isLoading } = messagesState;

  const [typingText, setTypingText] = useState('');
  const [repliesTo, setRepliesTo] = useState(null);
  
  const messagesEndRef = useRef(null);
  const messageAreaRef = useRef(null);
  const oldestMessageRef = useRef(null);

  // 1. Fetch initial message history & Join live Socket room
  useEffect(() => {
    if (!chatId) return;

    dispatch(fetchMessages({ chatId }));

    if (socket) {
      socket.emit('join_chat', chatId);

      // Listen for typing events
      socket.on('user_typing', ({ chatId: room, userId, isTyping }) => {
        if (room !== chatId) return;
        if (isTyping) {
          const typingUser = chatInfo?.participants.find(p => p._id === userId);
          setTypingText(typingUser ? `${typingUser.username} is typing...` : 'Someone is typing...');
        } else {
          setTypingText('');
        }
      });
    }

    return () => {
      if (socket) {
        socket.emit('leave_chat', chatId);
        socket.off('user_typing');
      }
      setTypingText('');
      setRepliesTo(null);
    };
  }, [chatId, dispatch, socket, chatInfo]);

  // 2. Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messages.length > 0 && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  // 3. Handle older message fetches via Scroll Pagination
  const handleScroll = () => {
    if (!messageAreaRef.current || isLoading || !hasMore) return;

    // Check if user scrolled to the top
    if (messageAreaRef.current.scrollTop === 0 && nextCursor) {
      const scrollHeightBefore = messageAreaRef.current.scrollHeight;
      
      dispatch(fetchMessages({ chatId, cursor: nextCursor })).then(() => {
        // Adjust scroll position after pagination loads to prevent scroll jumps
        if (messageAreaRef.current) {
          const scrollHeightAfter = messageAreaRef.current.scrollHeight;
          messageAreaRef.current.scrollTop = scrollHeightAfter - scrollHeightBefore;
        }
      });
    }
  };

  const handleSend = async ({ content, file }) => {
    await dispatch(sendMessage({
      chatId,
      content,
      file,
      repliesTo: repliesTo ? repliesTo._id : undefined
    }));
    setRepliesTo(null);
  };

  const getChatHeaderDetails = () => {
    if (!chatInfo) return { name: 'Chat Room', subtext: '' };

    if (chatInfo.type === 'DIRECT') {
      const recipient = chatInfo.participants.find(p => p._id !== user?._id);
      return {
        name: recipient?.username || 'Deleted User',
        subtext: recipient?.isOnline ? 'Online' : 'Offline'
      };
    }
    
    return {
      name: chatInfo.groupName || 'Unnamed Group',
      subtext: `${chatInfo.participants.length} participants`
    };
  };

  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  
  const headerDetails = getChatHeaderDetails();
  const sortedMessages = [...messages].reverse();
  const pinnedMessages = sortedMessages.filter(m => m.isPinned);
  const displayedMessages = showPinnedOnly ? pinnedMessages : sortedMessages;

  return (
    <WindowContainer>
      <Header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={() => navigate('/')} 
            style={{ fontSize: '1.2rem', cursor: 'pointer', border: 'none', background: 'none' }}
          >
            ⬅️
          </button>
          <div>
            <h4 style={{ fontWeight: 600 }}>{headerDetails.name}</h4>
            <span style={{ fontSize: '0.8rem', color: headerDetails.subtext === 'Online' ? '#10b981' : '#94a3b8' }}>
              {headerDetails.subtext}
            </span>
          </div>
        </div>

        {pinnedMessages.length > 0 && (
          <button 
            onClick={() => setShowPinnedOnly(!showPinnedOnly)}
            style={{
              fontSize: '0.82rem',
              padding: '6px 12px',
              borderRadius: '6px',
              backgroundColor: showPinnedOnly ? '#0284c7' : 'rgba(255, 255, 255, 0.05)',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
              border: 'none'
            }}
          >
            📌 {pinnedMessages.length} Pinned
          </button>
        )}
      </Header>

      <MessageArea ref={messageAreaRef} onScroll={handleScroll}>
        {isLoading && messages.length === 0 ? (
          <div style={{ display: 'flex', height: '100%', justifyContent: 'center', alignItems: 'center', color: '#94a3b8' }}>
            Loading conversation...
          </div>
        ) : displayedMessages.length === 0 ? (
          <div style={{ display: 'flex', height: '100%', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#94a3b8', gap: '10px' }}>
            <span>{showPinnedOnly ? '📌' : '👋'}</span>
            <span>{showPinnedOnly ? 'No pinned messages in this chat' : 'Say hello! No messages in this chat yet.'}</span>
          </div>
        ) : (
          <>
            {isLoading && hasMore && (
              <div style={{ textAlign: 'center', padding: '10px', fontSize: '0.8rem', color: '#94a3b8' }}>
                Loading older messages...
              </div>
            )}
            {displayedMessages.map((msg) => (
              <MessageBubble
                key={msg._id}
                message={msg}
                chatType={chatInfo?.type}
                onReply={() => setRepliesTo(msg)}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </MessageArea>

      {/* Typing indicator */}
      {typingText && (
        <div style={{
          position: 'absolute',
          bottom: '80px',
          left: '24px',
          fontSize: '0.8rem',
          color: '#94a3b8',
          fontStyle: 'italic',
          zIndex: 5
        }}>
          {typingText}
        </div>
      )}

      <Footer>
        <MessageInput
          onSend={handleSend}
          repliesTo={repliesTo}
          onCancelReply={() => setRepliesTo(null)}
        />
      </Footer>
    </WindowContainer>
  );
};
