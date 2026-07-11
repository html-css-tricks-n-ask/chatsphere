import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../../../config/axios';
import { updateLocalUser } from '../../../auth';
import { ProfileContainer, AvatarSection, AvatarFrame, Title } from './ProfileSettings.styles';

export const ProfileSettings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { user } = useSelector((state) => state.auth);

  const [username, setUsername] = useState(user?.username || '');
  const [status, setStatus] = useState(user?.status || '');
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [selectedFile, setSelectedFile] = useState(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!username.trim()) {
      setMessage({ text: 'Username is required', type: 'error' });
      return;
    }

    setIsSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const formData = new FormData();
      formData.append('username', username.trim());
      formData.append('status', status.trim());
      if (selectedFile) {
        formData.append('avatar', selectedFile);
      }

      const response = await axiosInstance.put('/users/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const updatedUser = response.data.data.user;
      dispatch(updateLocalUser(updatedUser));
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setSelectedFile(null);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Failed to update profile',
        type: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProfileContainer>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button 
          onClick={() => navigate('/')} 
          style={{ fontSize: '1.2rem', cursor: 'pointer', border: 'none', background: 'none' }}
        >
          ⬅️
        </button>
        <Title style={{ marginBottom: 0 }}>My Profile</Title>
      </div>

      {message.text && (
        <div style={{
          padding: '10px 14px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '0.9rem',
          backgroundColor: message.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          border: `1px solid ${message.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`,
          color: message.type === 'error' ? '#ef4444' : '#10b981'
        }}>
          {message.text}
        </div>
      )}
      
      <AvatarSection>
        <AvatarFrame onClick={() => fileInputRef.current?.click()} style={{ cursor: 'pointer' }}>
          <img src={avatarPreview || 'https://res.cloudinary.com/default-avatar.png'} alt="Avatar" />
        </AvatarFrame>
        <span 
          onClick={() => fileInputRef.current?.click()} 
          style={{ fontSize: '0.85rem', color: '#0284c7', cursor: 'pointer', fontWeight: 600 }}
        >
          Change Avatar Photo
        </span>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
          accept="image/*"
        />
      </AvatarSection>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '8px', textTransform: 'uppercase', color: '#94a3b8' }}>Username</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '14px', 
              borderRadius: '8px', 
              backgroundColor: '#1e293b', 
              color: '#f8fafc',
              border: '1px solid rgba(255, 255, 255, 0.05)'
            }} 
          />
        </div>

        <div>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '8px', textTransform: 'uppercase', color: '#94a3b8' }}>Status Message</label>
          <input 
            type="text" 
            placeholder="Write a custom status..." 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '14px', 
              borderRadius: '8px', 
              backgroundColor: '#0f172a', 
              color: '#f8fafc',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }} 
          />
        </div>

        <button 
          onClick={handleSave} 
          disabled={isSaving}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
            color: '#ffffff',
            fontWeight: 600,
            marginTop: '10px',
            cursor: isSaving ? 'not-allowed' : 'pointer'
          }}
        >
          {isSaving ? 'Saving Updates...' : 'Save Changes'}
        </button>
      </div>
    </ProfileContainer>
  );
};
