import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import PublicRoute from './PublicRoute';
import { AppLayout } from '../layouts/AppLayout';
import { LoginForm, RegisterForm } from '../features/auth';
import { WelcomePanel, ChatWindow } from '../features/chat';
import { ProfileSettings } from '../features/profile';
import { SettingsPanel } from '../features/settings';

const AppRouter = () => {
  return (
    <Routes>
      {/* Publicly accessible authentication routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
      </Route>

      {/* Protected application views */}
      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          {/* Default view shows welcome screen */}
          <Route path="/" element={<WelcomePanel />} />
          {/* Active conversation page */}
          <Route path="/chat/:chatId" element={<ChatWindow />} />
          {/* Personal settings */}
          <Route path="/profile" element={<ProfileSettings />} />
          <Route path="/settings" element={<SettingsPanel />} />
        </Route>
      </Route>

      {/* Redirect all unmatched routes back to dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;
