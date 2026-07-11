import React, { useState, useRef, useEffect } from 'react';
import { getSocket } from '../../../../config/socket';
import {
  InputForm,
  MainRow,
  AttachmentButton,
  TextInput,
  SendButton,
  FileBadge
} from './MessageInput.styles';

export const MessageInput = ({ onSend, repliesTo, onCancelReply }) => {
  const [content, setContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef(null);
  
  const socket = getSocket();
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const EMOJIS = ['😀', '😂', '😍', '👍', '🎉', '❤️', '🔥', '👏', '😢', '😮'];

  // Send typing event to Socket.IO
  const handleTyping = () => {
    if (!socket) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('typing', { isTyping: true });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing', { isTyping: false });
      isTypingRef.current = false;
    }, 2000);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!content.trim() && !selectedFile) return;

    setIsSending(true);
    try {
      await onSend({
        content: content.trim(),
        file: selectedFile
      });
      setContent('');
      setSelectedFile(null);
      
      // Stop typing status instantly
      if (socket && isTypingRef.current) {
        socket.emit('typing', { isTyping: false });
        isTypingRef.current = false;
      }
      
      if (textareaRef.current) textareaRef.current.style.height = '24px';
    } catch (err) {
      console.error('Failed to send:', err.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Adjust textarea heights dynamically based on lines
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight - 4, 120)}px`;
    }
  }, [content]);

  return (
    <InputForm onSubmit={handleSubmit}>
      {/* Reply header preview */}
      {repliesTo && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 12px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          marginBottom: '8px',
          fontSize: '0.8rem',
          color: '#94a3b8'
        }}>
          <span>Replying to <strong>{repliesTo.sender?.username}</strong></span>
          <span onClick={onCancelReply} style={{ cursor: 'pointer', fontWeight: 'bold' }}>✕</span>
        </div>
      )}

      {/* Emoji Picker Layout */}
      {showEmojiPicker && (
        <div style={{
          display: 'flex',
          gap: '12px',
          padding: '8px',
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '6px',
          marginBottom: '8px',
          flexWrap: 'wrap'
        }}>
          {EMOJIS.map(emoji => (
            <span 
              key={emoji} 
              onClick={() => {
                setContent(prev => prev + emoji);
                setShowEmojiPicker(false);
              }}
              style={{ fontSize: '1.2rem', cursor: 'pointer', userSelect: 'none' }}
            >
              {emoji}
            </span>
          ))}
        </div>
      )}

      <MainRow>
        <AttachmentButton>
          📎
          <input type="file" onChange={handleFileChange} />
        </AttachmentButton>

        <button 
          type="button" 
          onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
          style={{ fontSize: '1.3rem', cursor: 'pointer', background: 'none', border: 'none' }}
        >
          😃
        </button>
        
        <TextInput
          ref={textareaRef}
          rows="1"
          placeholder="Type a message..."
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
        />
        
        <SendButton type="submit" disabled={isSending || (!content.trim() && !selectedFile)}>
          {isSending ? '...' : '✈'}
        </SendButton>
      </MainRow>

      {/* Selected file preview */}
      {selectedFile && (
        <FileBadge>
          <span>📁 {selectedFile.name}</span>
          <span className="remove-file" onClick={handleRemoveFile}>✕</span>
        </FileBadge>
      )}
    </InputForm>
  );
};
