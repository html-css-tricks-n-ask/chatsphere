import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../../config/axios';

// Async Thunks
export const fetchMessages = createAsyncThunk(
  'messages/fetchByChatId',
  async ({ chatId, limit = 30, cursor }, { rejectWithValue }) => {
    try {
      const url = `/messages/${chatId}?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`;
      const response = await axiosInstance.get(url);
      return { chatId, ...response.data.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'messages/send',
  async ({ chatId, content, file, repliesTo }, { rejectWithValue }) => {
    try {
      let payload;
      let headers = {};

      if (file) {
        payload = new FormData();
        if (content) payload.append('content', content);
        payload.append('file', file);
        if (repliesTo) payload.append('repliesTo', repliesTo);
        headers['Content-Type'] = 'multipart/form-data';
      } else {
        payload = { content, repliesTo };
      }

      const response = await axiosInstance.post(`/messages/${chatId}`, payload, { headers });
      return response.data.data.message;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to send message');
    }
  }
);

export const editMessage = createAsyncThunk(
  'messages/edit',
  async ({ messageId, content }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/messages/${messageId}`, { content });
      return response.data.data.message;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to edit message');
    }
  }
);

export const deleteMessage = createAsyncThunk(
  'messages/delete',
  async (messageId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(`/messages/${messageId}`);
      return { messageId, message: response.data.data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete message');
    }
  }
);

export const markMessageAsRead = createAsyncThunk(
  'messages/markRead',
  async (messageId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/messages/${messageId}/read`);
      return { messageId, message: response.data.data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to mark read');
    }
  }
);

export const togglePinMessage = createAsyncThunk(
  'messages/togglePin',
  async (messageId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/messages/${messageId}/pin`);
      return response.data.data.message;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to toggle pin');
    }
  }
);

const initialState = {
  byChatId: {}, // { [chatId]: { items: [], nextCursor: null, hasMore: true, isLoading: false } }
  error: null
};

const messageSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    addReceivedMessage: (state, action) => {
      const message = action.payload;
      const { chat: chatId } = message;

      if (!state.byChatId[chatId]) {
        state.byChatId[chatId] = { items: [], nextCursor: null, hasMore: true, isLoading: false };
      }
      
      // Ensure we don't insert duplicates
      const exists = state.byChatId[chatId].items.some(m => m._id === message._id);
      if (!exists) {
        state.byChatId[chatId].items.unshift(message); // Prepend to match chronological descending order
      }
    },
    updateMessageStatus: (state, action) => {
      const { chatId, messageId, userId, status } = action.payload;
      if (state.byChatId[chatId]) {
        const messageIndex = state.byChatId[chatId].items.findIndex(m => m._id === messageId);
        if (messageIndex !== -1) {
          const message = state.byChatId[chatId].items[messageIndex];
          const deliveryIndex = message.deliveries.findIndex(d => d.user.toString() === userId.toString());
          if (deliveryIndex !== -1) {
            message.deliveries[deliveryIndex].status = status;
            message.deliveries[deliveryIndex].updatedAt = new Date();
          } else {
            message.deliveries.push({ user: userId, status, updatedAt: new Date() });
          }
        }
      }
    },
    messageUpdated: (state, action) => {
      const updatedMessage = action.payload;
      const { chat: chatId } = updatedMessage;
      if (state.byChatId[chatId]) {
        const index = state.byChatId[chatId].items.findIndex(m => m._id === updatedMessage._id);
        if (index !== -1) {
          state.byChatId[chatId].items[index] = updatedMessage;
        }
      }
    },
    messageDeleted: (state, action) => {
      const { chatId, messageId } = action.payload;
      if (state.byChatId[chatId]) {
        const index = state.byChatId[chatId].items.findIndex(m => m._id === messageId);
        if (index !== -1) {
          state.byChatId[chatId].items[index].isDeleted = true;
          state.byChatId[chatId].items[index].content = 'This message was deleted';
          state.byChatId[chatId].items[index].file = undefined;
        }
      }
    },
    messagePinnedToggled: (state, action) => {
      const { chatId, messageId, isPinned } = action.payload;
      if (state.byChatId[chatId]) {
        const index = state.byChatId[chatId].items.findIndex(m => m._id === messageId);
        if (index !== -1) {
          state.byChatId[chatId].items[index].isPinned = isPinned;
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Messages
      .addCase(fetchMessages.pending, (state, action) => {
        const { chatId } = action.meta.arg;
        if (!state.byChatId[chatId]) {
          state.byChatId[chatId] = { items: [], nextCursor: null, hasMore: true, isLoading: false };
        }
        state.byChatId[chatId].isLoading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const { chatId, messages, hasMore, nextCursor } = action.payload;
        state.byChatId[chatId].isLoading = false;
        state.byChatId[chatId].hasMore = hasMore;
        state.byChatId[chatId].nextCursor = nextCursor;

        // Append historical messages to the end
        const existingIds = new Set(state.byChatId[chatId].items.map(m => m._id));
        const uniqueMessages = messages.filter(m => !existingIds.has(m._id));
        state.byChatId[chatId].items.push(...uniqueMessages);
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        const { chatId } = action.meta.arg;
        if (state.byChatId[chatId]) {
          state.byChatId[chatId].isLoading = false;
        }
        state.error = action.payload;
      })
      // Send Message
      .addCase(sendMessage.fulfilled, (state, action) => {
        const message = action.payload;
        const { chat: chatId } = message;

        if (!state.byChatId[chatId]) {
          state.byChatId[chatId] = { items: [], nextCursor: null, hasMore: true, isLoading: false };
        }
        
        const exists = state.byChatId[chatId].items.some(m => m._id === message._id);
        if (!exists) {
          state.byChatId[chatId].items.unshift(message);
        }
      });
  }
});

export const {
  addReceivedMessage,
  updateMessageStatus,
  messageUpdated,
  messageDeleted,
  messagePinnedToggled
} = messageSlice.actions;

export default messageSlice.reducer;
