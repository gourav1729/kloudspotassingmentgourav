import { io, Socket } from 'socket.io-client';
import type { SocketAlertEvent, SocketOccupancyEvent } from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://hiring-dev.internal.kloudspot.com';

class SocketService {
  private socket: Socket | null = null;

  connect(token?: string): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      auth: {
        token: token || localStorage.getItem('authToken'),
      },
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  onAlert(callback: (data: SocketAlertEvent) => void) {
    if (this.socket) {
      this.socket.on('alert', callback);
    }
  }

  offAlert(callback?: (data: SocketAlertEvent) => void) {
    if (this.socket) {
      this.socket.off('alert', callback);
    }
  }

  onLiveOccupancy(callback: (data: SocketOccupancyEvent) => void) {
    if (this.socket) {
      this.socket.on('liveOccupancy', callback);
    }
  }

  offLiveOccupancy(callback?: (data: SocketOccupancyEvent) => void) {
    if (this.socket) {
      this.socket.off('liveOccupancy', callback);
    }
  }
}

export const socketService = new SocketService();

