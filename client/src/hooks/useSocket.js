import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { initSocket, disconnectSocket, getSocket } from '../config/socket';
import {
  addReceivedMessage,
  updateMessageStatus,
  messageUpdated,
  messageDeleted,
  messagePinnedToggled,
  updateChatLatestMessage,
  updateUserOnlineStatus
} from '../features/chat';

export const useSocket = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket();
      return;
    }

    const socketInstance = initSocket(token);
    socketInstance.connect();

    socketInstance.on('connect', () => {
      console.log('Socket.IO Client Connected');
      // Request HTML5 notification permissions if default
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
    });

    // 1. Receive incoming messages
    socketInstance.on('receive_message', (message) => {
      dispatch(addReceivedMessage(message));
      dispatch(updateChatLatestMessage(message));

      // Push browser notification if blurred or viewing another route
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted' &&
        message.sender?._id !== user?._id &&
        (!document.hasFocus() || !window.location.pathname.endsWith(`/chat/${message.chat}`))
      ) {
        new Notification(message.sender?.username || 'New Message', {
          body: message.content || 'Sent a file attachment',
          icon: message.sender?.avatar || 'https://res.cloudinary.com/default-avatar.png'
        });
      }
    });

    // 2. Presence tracking online/offline status
    socketInstance.on('user_status_change', (statusData) => {
      dispatch(updateUserOnlineStatus(statusData));
    });

    // 3. Seen & delivered updates
    socketInstance.on('message_status_update', (statusUpdate) => {
      dispatch(updateMessageStatus(statusUpdate));
    });

    // 4. In-place message edits
    socketInstance.on('message_updated', (updatedMessage) => {
      dispatch(messageUpdated(updatedMessage));
    });

    // 5. Soft message deletions
    socketInstance.on('message_deleted', (deletedData) => {
      dispatch(messageDeleted(deletedData));
    });

    // 6. Message pin state toggles
    socketInstance.on('message_pinned_toggle', (pinData) => {
      dispatch(messagePinnedToggled(pinData));
    });

    return () => {
      socketInstance.off('connect');
      socketInstance.off('receive_message');
      socketInstance.off('user_status_change');
      socketInstance.off('message_status_update');
      socketInstance.off('message_updated');
      socketInstance.off('message_deleted');
      socketInstance.off('message_pinned_toggle');
    };
  }, [isAuthenticated, token, dispatch]);

  return getSocket();
};
