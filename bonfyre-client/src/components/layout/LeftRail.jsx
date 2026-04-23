import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Flame, Home, User, Users, MessageSquare, Bell, ChevronsLeft, ChevronsRight,
} from 'lucide-react';
import UserCard from './UserCard';
import useFriendStore from '../../store/friendStore';
import useUiStore from '../../store/uiStore';
import useMessageStore from '../../store/messageStore';
import useAuthStore from '../../store/authStore';

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Home', end: true },
  { to: '/profile/me', icon: User, label: 'Profile' },
  { to: '/friends', icon: Users, label: 'Friends', badgeKey: 'friends' },
  { to: '/messages', icon: MessageSquare, label: 'Messages', badgeKey: 'messages' },
  { to: '/notifications', icon: Bell, label: 'Notifications', phase: 6 },
];

const MESSAGE_POLL_INTERVAL = 15000;

export default function LeftRail() {
  const { railCollapsed, toggleRail } = useUiStore();
  const pendingRequests = useFriendStore((s) => s.pendingRequests);
  const { unreadTotal, loadUnreadCount } = useMessageStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Poll unread message count globally
  useEffect(() => {
    if (!isAuthenticated) return;
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, MESSAGE_POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [isAuthenticated, loadUnreadCount]);

  const friendsBadge = pendingRequests.filter((r) => r.direction === 'incoming').length;

  const getBadge = (key) => {
    if (key === 'friends') return friendsBadge;
    if (key === 'messages') return unreadTotal;
    return 0;
  };

  return (
    <aside
      className={`
        bg-discord-bg-darkest flex flex-col flex-shrink-0
        border-r border-discord-border
        transition-[width] duration-200 ease-in-out
        ${railCollapsed ? 'w-[72px]' : 'w-60'}
      `}
    >
      <div className={`flex items-center py-3 px-3 border-b border-discord-border ${railCollapsed ? 'justify-center' : 'justify-between'}`}>
        <NavLink to="/" className="group flex items-center gap-2.5 min-w-0" aria-label="Bonfyre home">
          <div className="w-9 h-9 bg-discord-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Flame className="w-5 h-5 text-white" />
          </div>
          {!railCollapsed && (
            <span className="text-lg font-bold text-discord-text-primary truncate">Bonfyre</span>
          )}
        </NavLink>

        {!railCollapsed && (
          <button
            onClick={toggleRail}
            className="p-1.5 rounded-md text-discord-text-muted hover:text-discord-text-primary hover:bg-discord-bg-hover transition-colors flex-shrink-0"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {railCollapsed && (
        <button
          onClick={toggleRail}
          className="mx-auto my-2 p-1.5 rounded-md text-discord-text-muted hover:text-discord-text-primary hover:bg-discord-bg-hover transition-colors"
          aria-label="Expand sidebar"
          title="Expand sidebar"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      )}

      <nav className={`flex flex-col gap-1 flex-1 overflow-y-auto ${railCollapsed ? 'px-2 items-center' : 'px-2'} py-2`}>
        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.to}
            {...item}
            badge={item.badgeKey ? getBadge(item.badgeKey) : 0}
            collapsed={railCollapsed}
          />
        ))}
      </nav>

      <div className={`border-t border-discord-border ${railCollapsed ? 'p-2' : 'p-2'}`}>
        <UserCard collapsed={railCollapsed} />
      </div>
    </aside>
  );
}

function NavItem({ to, icon: Icon, label, end, phase, badge = 0, collapsed }) {
  if (collapsed) {
    return (
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) => `
          group relative w-12 h-12 rounded-xl flex items-center justify-center
          transition-colors flex-shrink-0
          ${isActive
            ? 'bg-discord-primary text-white'
            : 'text-discord-text-secondary hover:bg-discord-bg-hover hover:text-discord-text-primary'}
        `}
        aria-label={label}
      >
        <Icon className="w-5 h-5" />
        {badge > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-discord-red text-white text-xs font-bold rounded-full min-w-4 h-4 px-1 flex items-center justify-center border-2 border-discord-bg-darkest">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
        <Tooltip label={phase ? `${label} (Phase ${phase})` : label} />
      </NavLink>
    );
  }

  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `
        flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
        ${isActive
          ? 'bg-discord-primary text-white'
          : 'text-discord-text-secondary hover:bg-discord-bg-hover hover:text-discord-text-primary'}
      `}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="flex-1 text-sm font-semibold truncate">{label}</span>
      {badge > 0 && (
        <span className="bg-discord-red text-white text-xs font-bold rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center flex-shrink-0">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
      {phase && badge === 0 && (
        <span className="text-[10px] text-discord-text-muted bg-discord-bg-input px-1.5 py-0.5 rounded flex-shrink-0">
          P{phase}
        </span>
      )}
    </NavLink>
  );
}

function Tooltip({ label }) {
  return (
    <span className="
      absolute left-full ml-3 px-2.5 py-1
      bg-discord-bg-darkest border border-discord-border
      text-discord-text-primary text-sm font-medium
      rounded whitespace-nowrap opacity-0 group-hover:opacity-100
      pointer-events-none transition-opacity z-50
    ">
      {label}
    </span>
  );
}