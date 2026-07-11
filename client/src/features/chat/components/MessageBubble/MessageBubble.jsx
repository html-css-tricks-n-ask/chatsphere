import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { editMessage, deleteMessage, togglePinMessage } from '../../store/message.slice';
import {
  BubbleContainer,
  SenderName,
  Bubble,
  MessageText,
  MetaInfo,
  StatusReceipt,
  ReplyPreview,
  MediaWrapper,
  OptionsTrigger,
  ActionsMenu
} from './MessageBubble.styles';

export const MessageBubble = ({ message, onReply, chatType }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const isSent = message.sender?._id === user?._id;

  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(message.content);

  const handleEditSave = () => {
    if (!editValue.trim() || editValue === message.content) {
      setIsEditing(false);
      return;
    }
    dispatch(editMessage({ messageId: message._id, content: editValue })).then(() => {
      setIsEditing(false);
      setShowMenu(false);
    });
  };

  const handleDelete = () => {
    dispatch(deleteMessage(message._id)).then(() => {
      setShowMenu(false);
    });
  };

  const handleTogglePin = () => {
    dispatch(togglePinMessage(message._id)).then(() => {
      setShowMenu(false);
    });
  };

  const getStatusTick = () => {
    const otherDeliveries = message.deliveries.filter(d => d.user !== user?._id);
    if (otherDeliveries.some(d => d.status === 'SEEN')) return { mark: '✓✓', status: 'SEEN' };
    if (otherDeliveries.some(d => d.status === 'DELIVERED')) return { mark: '✓✓', status: 'DELIVERED' };
    return { mark: '✓', status: 'SENT' };
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const tick = getStatusTick();

  return (
    <BubbleContainer $isSent={isSent}>
      {!isSent && chatType === 'GROUP' && (
        <SenderName>{message.sender?.username}</SenderName>
      )}
      
      <Bubble $isSent={isSent}>
        {!message.isDeleted && (
          <>
            <OptionsTrigger onClick={() => setShowMenu(!showMenu)}>▼</OptionsTrigger>
            {showMenu && (
              <ActionsMenu onMouseLeave={() => setShowMenu(false)}>
                <div onClick={() => { onReply(message); setShowMenu(false); }}>Reply</div>
                {isSent && <div onClick={() => { setIsEditing(true); setShowMenu(false); }}>Edit</div>}
                <div onClick={handleTogglePin}>{message.isPinned ? 'Unpin' : 'Pin'}</div>
                {isSent && <div onClick={handleDelete} style={{ color: '#ef4444' }}>Delete</div>}
              </ActionsMenu>
            )}
          </>
        )}

        {/* Reply Preview */}
        {message.repliesTo && (
          <ReplyPreview>
            <div className="reply-sender">
              {message.repliesTo.sender?._id === user?._id ? 'You' : message.repliesTo.sender?.username}
            </div>
            <div className="reply-body">
              {message.repliesTo.content || (message.repliesTo.file ? 'Sent an attachment' : 'Deleted message')}
            </div>
          </ReplyPreview>
        )}

        {/* Media Rendering */}
        {message.file && message.file.url && (
          <MediaWrapper>
            {message.file.type === 'IMAGE' && <img src={message.file.url} alt={message.file.name} />}
            {message.file.type === 'VIDEO' && <video src={message.file.url} controls />}
            {message.file.type === 'AUDIO' && <audio src={message.file.url} controls style={{ width: '100%' }} />}
            {message.file.type === 'PDF' && (
              <a href={message.file.url} target="_blank" rel="noreferrer" className="pdf-link">
                📄 {message.file.name || 'View PDF document'}
              </a>
            )}
          </MediaWrapper>
        )}

        {/* Text Body */}
        {isEditing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '220px' }}>
            <textarea
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              style={{
                width: '100%',
                padding: '6px',
                borderRadius: '6px',
                backgroundColor: '#1e293b',
                color: '#fff',
                fontSize: '0.9rem',
                border: '1px solid #0284c7'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setIsEditing(false)} style={{ fontSize: '0.75rem', padding: '4px 8px' }}>Cancel</button>
              <button onClick={handleEditSave} style={{ fontSize: '0.75rem', padding: '4px 8px', backgroundColor: '#0284c7', color: '#fff', borderRadius: '4px' }}>Save</button>
            </div>
          </div>
        ) : (
          <MessageText>{message.content}</MessageText>
        )}

        {/* Time Stamp & Receipts */}
        <MetaInfo>
          {message.isPinned && <span title="Pinned Message" style={{ marginRight: '4px' }}>📌</span>}
          <span>{formatTime(message.createdAt)}</span>
          {message.isEdited && <span style={{ fontStyle: 'italic', fontSize: '0.65rem' }}>(edited)</span>}
          {isSent && !message.isDeleted && (
            <StatusReceipt $status={tick.status} title={tick.status}>
              {tick.mark}
            </StatusReceipt>
          )}
        </MetaInfo>
      </Bubble>
    </BubbleContainer>
  );
};
