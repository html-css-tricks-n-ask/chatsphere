import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import axiosInstance from '../../../../config/axios';
import { logoutUser } from '../../../auth';
import {
  fetchChats,
  createDirectChat,
  setActiveChatId
} from '../../index';
import {
  SidebarContainer,
  SidebarHeader,
  UserProfile,
  HeaderActions,
  SearchWrapper,
  SearchInput,
  ConversationList,
  ConversationItem,
  AvatarWrapper,
  StatusBadge,
  InfoWrapper,
  UpperRow,
  LowerRow,
  UnreadCount,
  SearchResultsList,
  SearchResultItem
} from './ChatSidebar.styles';

export const ChatSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { chatId } = useParams();

  const { user } = useSelector((state) => state.auth);
  const { list: chats } = useSelector((state) => state.chats);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Fetch conversations index on initial load
  useEffect(() => {
    dispatch(fetchChats());
  }, [dispatch]);

  // Handle active chat ID routing synchronization
  useEffect(() => {
    if (chatId) {
      dispatch(setActiveChatId(chatId));
    }
  }, [chatId, dispatch]);

  const handleSearchChange = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (val.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await axiosInstance.get(`/users/search?query=${val}`);
      setSearchResults(response.data.data.users);
    } catch (err) {
      console.error('User search failed:', err.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleStartChat = (recipientId) => {
    dispatch(createDirectChat(recipientId)).then((action) => {
      if (action.meta.requestStatus === 'fulfilled') {
        const newChat = action.payload;
        setSearchQuery('');
        setSearchResults([]);
        navigate(`/chat/${newChat._id}`);
      }
    });
  };

  const handleLogout = () => {
    dispatch(logoutUser()).then(() => {
      navigate('/login');
    });
  };

  const getChatDetails = (chat) => {
    // 1-to-1 chats: display recipient name and status
    if (chat.type === 'DIRECT') {
      const recipient = chat.participants.find(p => p._id !== user?._id);
      return {
        name: recipient?.username || 'Deleted User',
        avatar: recipient?.avatar || 'https://res.cloudinary.com/default-avatar.png',
        isOnline: recipient?.isOnline || false
      };
    }
    // Group chats: display group metadata
    return {
      name: chat.groupName || 'Unnamed Group',
      avatar: chat.groupAvatar || 'https://res.cloudinary.com/default-group-avatar.png',
      isOnline: false
    };
  };

  const formatMessageTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <SidebarContainer>
      <SidebarHeader>
        <UserProfile onClick={() => navigate('/profile')}>
          <img src={user?.avatar || 'https://res.cloudinary.com/default-avatar.png'} alt="Profile" />
          <span className="username">{user?.username}</span>
        </UserProfile>
        <HeaderActions>
          <span title="Settings" onClick={() => navigate('/settings')}>⚙️</span>
          <span title="Sign Out" onClick={handleLogout}>🚪</span>
        </HeaderActions>
      </SidebarHeader>

      <SearchWrapper>
        <SearchInput
          type="text"
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={handleSearchChange}
        />
      </SearchWrapper>

      {/* Instant Search Results Panel */}
      {searchQuery && (
        <SearchResultsList>
          {isSearching ? (
            <div style={{ padding: '8px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Searching...</div>
          ) : searchResults.length === 0 ? (
            <div style={{ padding: '8px 0', fontSize: '0.85rem', color: '#94a3b8' }}>No users found</div>
          ) : (
            searchResults.map(matchUser => (
              <SearchResultItem key={matchUser._id}>
                <div className="details">
                  <img src={matchUser.avatar} alt="Avatar" />
                  <span className="name">{matchUser.username}</span>
                </div>
                <button onClick={() => handleStartChat(matchUser._id)}>Chat</button>
              </SearchResultItem>
            ))
          )}
        </SearchResultsList>
      )}

      {/* Active Conversation Feed */}
      <ConversationList>
        {chats.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
            No active conversations. Search for users above to start chatting!
          </div>
        ) : (
          chats.map(chat => {
            const details = getChatDetails(chat);
            const isActive = chat._id === chatId;
            return (
              <ConversationItem
                key={chat._id}
                $isActive={isActive}
                onClick={() => navigate(`/chat/${chat._id}`)}
              >
                <AvatarWrapper>
                  <img src={details.avatar} alt="Chat Avatar" />
                  {chat.type === 'DIRECT' && <StatusBadge $isOnline={details.isOnline} />}
                </AvatarWrapper>
                <InfoWrapper>
                  <UpperRow>
                    <span className="name">{details.name}</span>
                    <span className="time">
                      {chat.latestMessage ? formatMessageTime(chat.latestMessage.createdAt) : formatMessageTime(chat.createdAt)}
                    </span>
                  </UpperRow>
                  <LowerRow>
                    <span className="message-preview">
                      {chat.latestMessage
                        ? `${chat.latestMessage.sender?.username === user?.username ? 'You: ' : ''}${chat.latestMessage.content || 'Sent an attachment'}`
                        : 'No messages yet'}
                    </span>
                  </LowerRow>
                </InfoWrapper>
              </ConversationItem>
            );
          })
        )}
      </ConversationList>
    </SidebarContainer>
  );
};
