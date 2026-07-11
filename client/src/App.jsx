import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { ThemeProvider } from './context/ThemeContext';
import GlobalStyles from './styles/GlobalStyles';
import AppRouter from './router/AppRouter';
import { checkAuthStatus } from './features/auth';
import { useSocket } from './hooks/useSocket';

function App() {
  const dispatch = useDispatch();
  useSocket(); // Manages persistent real-time socket connections

  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  return (
    <ThemeProvider>
      <GlobalStyles />
      <AppRouter />
    </ThemeProvider>
  );
}

export default App;
