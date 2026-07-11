import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../../config/axios';

// Async Thunks
export const fetchChats = createAsyncThunk(
  'chats/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/chats');
      return response.data.data.chats;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch chats');
    }
  }
);

export const createDirectChat = createAsyncThunk(
  'chats/createDirect',
  async (recipientId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/chats', { recipientId });
      return response.data.data.chat;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create direct chat');
    }
  }
);

export const createGroupChat = createAsyncThunk(
  'chats/createGroup',
  async (groupData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/chats/group', groupData);
      return response.data.data.chat;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create group chat');
    }
  }
);

const initialState = {
  list: [],
  activeChatId: null,
  isLoading: false,
  error: null
};

const chatSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    setActiveChatId: (state, action) => {
      state.activeChatId = action.payload;
    },
    updateChatLatestMessage: (state, action) => {
      const message = action.payload;
      const chatIndex = state.list.findIndex(c => c._id === message.chat);
      if (chatIndex !== -1) {
        state.list[chatIndex].latestMessage = message;
        // Move chat to top of list
        const [updatedChat] = state.list.splice(chatIndex, 1);
        state.list.unshift(updatedChat);
      }
    },
    updateUserOnlineStatus: (state, action) => {
      const { userId, isOnline, lastSeen } = action.payload;
      state.list.forEach(chat => {
        chat.participants.forEach(participant => {
          if (participant._id === userId) {
            participant.isOnline = isOnline;
            if (lastSeen) participant.lastSeen = lastSeen;
          }
        });
      });
    },
    updateChatDetails: (state, action) => {
      const updatedChat = action.payload;
      const index = state.list.findIndex(c => c._id === updatedChat._id);
      if (index !== -1) {
        state.list[index] = { ...state.list[index], ...updatedChat };
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Chats
      .addCase(fetchChats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Direct Chat
      .addCase(createDirectChat.fulfilled, (state, action) => {
        const chatExists = state.list.some(c => c._id === action.payload._id);
        if (!chatExists) {
          state.list.unshift(action.payload);
        }
        state.activeChatId = action.payload._id;
      })
      // Create Group Chat
      .addCase(createGroupChat.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
        state.activeChatId = action.payload._id;
      });
  }
});

export const {
  setActiveChatId,
  updateChatLatestMessage,
  updateUserOnlineStatus,
  updateChatDetails
} = chatSlice.actions;

export default chatSlice.reducer;
