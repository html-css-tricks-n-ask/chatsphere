import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../../../context/ThemeContext';
import { SettingsContainer, Title, SettingItem } from './SettingsPanel.styles';

export const SettingsPanel = () => {
  const navigate = useNavigate();
  const { themeMode, toggleTheme } = useTheme();

  return (
    <SettingsContainer>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button 
          onClick={() => navigate('/')} 
          style={{ fontSize: '1.2rem', cursor: 'pointer', border: 'none', background: 'none' }}
        >
          ⬅️
        </button>
        <Title style={{ marginBottom: 0 }}>App Settings</Title>
      </div>
      
      <SettingItem>
        <div>
          <h4 style={{ fontWeight: 600 }}>Dark Theme</h4>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Toggle between dark and light modes</p>
        </div>
        <button 
          onClick={toggleTheme}
          style={{ 
            padding: '8px 16px', 
            borderRadius: '6px', 
            backgroundColor: themeMode === 'dark' ? '#0284c7' : '#e2e8f0', 
            color: themeMode === 'dark' ? '#ffffff' : '#0f172a',
            fontWeight: 600
          }}
        >
          {themeMode === 'dark' ? 'ON' : 'OFF'}
        </button>
      </SettingItem>

      <SettingItem>
        <div>
          <h4 style={{ fontWeight: 600 }}>Notifications</h4>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Toggle push sounds and banners</p>
        </div>
        <span style={{ fontSize: '0.85rem', color: '#10b981', fontWeight: 600 }}>Active</span>
      </SettingItem>
    </SettingsContainer>
  );
};
