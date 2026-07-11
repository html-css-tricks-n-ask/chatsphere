import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '../features/auth/store/auth.slice';
import { chatReducer, messageReducer } from '../features/chat';

const rootReducer = combineReducers({
  auth: authReducer,
  chats: chatReducer,
  messages: messageReducer
});

export default rootReducer;
