import { ReactNode, useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { LogOut, Home, FileText, Bell, User, ChevronDown, X, MapPin } from 'lucide-react';
import { apiService } from '../services/api';
import { format } from 'date-fns';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { logout } = useAuth();
  const { notifications, unreadCount, markAsRead, clearNotifications } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [siteName, setSiteName] = useState('Avenue Mall');
  const [sites, setSites] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  // Fetch sites data to get zone names
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const sitesData = await apiService.getSites();
        if (sitesData && sitesData.length > 0) {
          setSites(sitesData);
          setSiteName(sitesData[0].name || 'Avenue Mall');
        }
      } catch (err) {
        console.error('Failed to fetch sites:', err);
      }
    };
    fetchSites();
  }, []);

  // Helper function to get zone name from zoneId
  const getZoneName = (zoneIdOrName?: string): string => {
    if (!zoneIdOrName) return 'Unknown Zone';
    
    // If it already looks like a zone name (not an ID), return it
    if (!zoneIdOrName.startsWith('Z-') && !zoneIdOrName.includes('-')) {
      return zoneIdOrName;
    }
    
    // Try to find zone name from sites data
    for (const site of sites) {
      if (site.zones && Array.isArray(site.zones)) {
        const zone = site.zones.find((z: any) => z.zoneId === zoneIdOrName || z.name === zoneIdOrName);
        if (zone) {
          return zone.name || zoneIdOrName;
        }
      }
    }
    
    return zoneIdOrName; // Return the original value if not found
  };

  // Close notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
      markAsRead(); // Mark as read when opening
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications, markAsRead]);

  const getSeverityColor = (severity?: string) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatNotificationTime = (timestamp?: string) => {
    if (!timestamp) return 'Just now';
    try {
      return format(new Date(timestamp), 'MMM dd yyyy HH:mm');
    } catch {
      return 'Just now';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <aside className="w-64 flex flex-col relative" style={{ backgroundColor: '#0c4a6e' }}>
        {/* Geometric Pattern Background */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0 L60 60 M60 0 L0 60' stroke='%23ffffff' stroke-width='0.5'/%3E%3Ccircle cx='30' cy='30' r='2' fill='%23ffffff'/%3E%3C/svg%3E")`,
          }}
        />
        
        <div className="relative z-10 flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                <span className="font-bold text-lg" style={{ color: '#0c4a6e' }}>k</span>
              </div>
              <span className="text-white text-xl font-semibold">kloudspot</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            <Link
              to="/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive('/dashboard')
                  ? 'bg-white/20 text-white font-medium'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Home size={20} />
              <span>Overview</span>
            </Link>
            <Link
              to="/entries"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive('/entries')
                  ? 'bg-white/20 text-white font-medium'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileText size={20} />
              <span>Crowd Entries</span>
            </Link>
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-gray-200/10 hover:text-white transition"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-semibold text-gray-900">
                Crowd Solutions
              </h1>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center gap-2 text-gray-700 cursor-pointer">
                <span>{siteName}</span>
                <ChevronDown size={16} />
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <button className="px-2 py-1 text-sm text-gray-700 hover:bg-gray-100 rounded">
                  En
                </button>
                <button className="px-2 py-1 text-sm text-gray-700 hover:bg-gray-100 rounded">
                  ع
                </button>
              </div>
              {/* Notifications */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-gray-700 hover:bg-gray-100 rounded-full transition relative"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden flex flex-col">
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Alerts</h3>
                      <div className="flex items-center gap-2">
                        {notifications.length > 0 && (
                          <button
                            onClick={clearNotifications}
                            className="text-xs text-gray-600 hover:text-gray-900"
                          >
                            Clear all
                          </button>
                        )}
                        <button
                          onClick={() => setShowNotifications(false)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <X size={16} className="text-gray-600" />
                        </button>
                      </div>
                    </div>

                    {/* Notifications List */}
                    <div className="overflow-y-auto flex-1">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-gray-500">
                          <Bell size={32} className="mx-auto mb-2 text-gray-300" />
                          <p>No notifications</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-100">
                          {notifications.map((notification, index) => (
                            <div
                              key={index}
                              className="px-4 py-3 hover:bg-gray-50 transition cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-gray-900">
                                      {notification.personName || 'Unknown'} {notification.actionType || 'Entered'}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                    <MapPin size={14} />
                                    <span>{getZoneName(notification.zone || (notification as any).zoneId || (notification as any).zoneName)}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500">
                                      {formatNotificationTime(notification.timestamp)}
                                    </span>
                                    {notification.severity && (
                                      <span
                                        className={`text-xs px-2 py-1 rounded border ${getSeverityColor(
                                          notification.severity
                                        )}`}
                                      >
                                        {notification.severity}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {/* Profile */}
              <button className="p-2 text-gray-700 hover:bg-gray-100 rounded-full transition">
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0c4a6e' }}>
                  <User size={16} className="text-white" />
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
};
