import { createContext, useContext, useState, ReactNode } from 'react';
import type { SocketAlertEvent } from '../types';

interface NotificationContextType {
  notifications: SocketAlertEvent[];
  addNotification: (notification: SocketAlertEvent) => void;
  clearNotifications: () => void;
  unreadCount: number;
  markAsRead: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<SocketAlertEvent[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const addNotification = (notification: SocketAlertEvent) => {
    setNotifications((prev) => [notification, ...prev].slice(0, 50)); // Keep last 50
    setUnreadCount((prev) => prev + 1);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const markAsRead = () => {
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        clearNotifications,
        unreadCount,
        markAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

