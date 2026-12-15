import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const connectSocket = () => {
      // Check if user is authenticated via localStorage
      const token = localStorage.getItem('token');
      
      // Only connect if user is authenticated
      if (!token) {
        if (socket) {
          socket.disconnect();
          setSocket(null);
          setConnected(false);
        }
        return;
      }

      // Create socket connection
      const newSocket = io(import.meta.env.VITE_API_URL?.replace('/api', ''), {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        console.log('✅ Socket connected:', newSocket.id);
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Socket disconnected');
        setConnected(false);
      });

      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      setSocket(newSocket);
    };

    // Initial connection
    connectSocket();

    // Listen for auth state changes
    const handleAuthChange = () => {
      connectSocket();
    };

    window.addEventListener('auth-change', handleAuthChange);

    // Cleanup on unmount
    return () => {
      if (socket) {
        socket.disconnect();
      }
      window.removeEventListener('auth-change', handleAuthChange);
    };
  }, []);

  const value = {
    socket,
    connected
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
