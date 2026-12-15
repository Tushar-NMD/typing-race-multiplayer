import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bell, X, Check } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, deleteNotification, clearAll } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [panelStyle, setPanelStyle] = useState({});
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !buttonRef.current) return;

    const updatePosition = () => {
      const rect = buttonRef.current.getBoundingClientRect();
      const panelWidth = Math.min(384, window.innerWidth - 24);
      const left = Math.min(
        Math.max(12, rect.right - panelWidth),
        window.innerWidth - panelWidth - 12
      );

      setPanelStyle({
        position: 'fixed',
        top: rect.bottom + 8,
        left,
        width: panelWidth,
        zIndex: 9999,
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedButton = buttonRef.current?.contains(event.target);
      const clickedPanel = panelRef.current?.contains(event.target);
      if (!clickedButton && !clickedPanel) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'friend_request':
        return '👥';
      case 'friend_accepted':
        return '✅';
      case 'achievement':
        return '🏆';
      case 'game_result':
        return '🎮';
      case 'invite':
        return '📨';
      default:
        return '📬';
    }
  };

  const panel = isOpen ? (
    <div
      ref={panelRef}
      style={{
        ...panelStyle,
        backgroundColor: 'var(--bg-surface)',
        border: '1.5px solid var(--border)',
        borderRadius: 'var(--radius-panel)',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)'
      }}
      className="notification-panel flex flex-col max-h-[80vh] overflow-hidden"
    >
      <div
        className="flex items-center justify-between p-4"
        style={{
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'var(--bg-base)'
        }}
      >
        <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-ui)' }}>
          Notifications
        </h3>
        {notifications.length > 0 && (
          <button
            onClick={clearAll}
            className="text-xs font-medium transition-colors"
            style={{ color: 'var(--error)', fontFamily: 'var(--font-ui)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Clear All
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
            <Bell size={28} className="mx-auto mb-2 opacity-60" style={{ color: 'var(--accent)' }} />
            <p className="text-sm">No notifications yet</p>
          </div>
        ) : (
          <div>
            {notifications.map((notif, idx) => (
              <div
                key={notif._id}
                className="p-4 transition-colors group"
                style={{
                  borderBottom: idx < notifications.length - 1 ? '1px solid var(--border)' : 'none',
                  backgroundColor: notif.read ? 'transparent' : 'rgba(242, 183, 5, 0.08)',
                  borderLeft: notif.read ? 'none' : '2px solid var(--accent)'
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="text-lg mt-0.5 flex-shrink-0">
                      {getNotificationIcon(notif.type)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm break-words" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-ui)' }}>
                        {notif.title}
                      </p>
                      <p className="text-xs mt-1 break-words" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                        {notif.message}
                      </p>
                      <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {new Date(notif.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    {!notif.read && (
                      <button
                        onClick={() => markAsRead(notif._id)}
                        className="p-1 rounded transition-colors"
                        style={{ color: 'var(--accent)', cursor: 'pointer', background: 'none', border: 'none' }}
                        title="Mark as read"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notif._id)}
                      className="p-1 rounded transition-colors"
                      style={{ color: 'var(--error)', cursor: 'pointer', background: 'none', border: 'none' }}
                      title="Delete"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {notifications.length > 0 && (
        <div
          className="p-3 text-center"
          style={{
            borderTop: '1px solid var(--border)',
            backgroundColor: 'var(--bg-base)'
          }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
            {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center rounded transition-all notif-bell-btn"
        style={{
          width: '36px',
          height: '36px',
          backgroundColor: isOpen ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-base)',
          border: `1.5px solid ${isOpen ? 'var(--accent)' : 'var(--border)'}`,
          color: isOpen ? 'var(--accent)' : 'var(--text-primary)',
          cursor: 'pointer'
        }}
        title="Notifications"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none rounded-full"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--bg-base)',
              fontFamily: 'var(--font-mono)'
            }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {panel && createPortal(panel, document.body)}

      <style>{`
        .notif-bell-btn:hover {
          border-color: var(--accent) !important;
          color: var(--accent) !important;
          background-color: rgba(242, 183, 5, 0.08) !important;
        }
      `}</style>
    </>
  );
}
