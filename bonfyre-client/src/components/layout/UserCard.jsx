import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon, ChevronDown, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import { userApi } from '../../api/userApi';
import Avatar from '../ui/Avatar';
import StatusDot from '../ui/StatusDot';
import { formatStatus } from '../../utils/formatDate';

const STATUS_OPTIONS = [
  { value: 'online', label: 'Online' },
  { value: 'idle', label: 'Idle' },
  { value: 'dnd', label: 'Do Not Disturb' },
  { value: 'offline', label: 'Invisible' },
];

export default function UserCard({ collapsed = false }) {
  const { user, setUser, logout } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    logout();
    toast.success('Logged out. See you soon! 👋');
    navigate('/login');
  };

  const handleProfile = () => {
    setOpen(false);
    navigate('/profile/me');
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === user?.status) return;
    setUpdatingStatus(true);
    try {
      const updated = await userApi.updateMe({ status: newStatus });
      setUser({
        ...user,
        status: updated.status,
        displayName: updated.displayName,
        bio: updated.bio,
        avatarUrl: updated.avatarUrl,
        bannerUrl: updated.bannerUrl,
        friendCount: updated.friendCount ?? user?.friendCount ?? 0,
        postCount: updated.postCount ?? user?.postCount ?? 0,
      });
      toast.success(`Status: ${formatStatus(updated.status)}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (collapsed) {
    return (
      <div className="relative flex justify-center" ref={ref}>
        <button
          onClick={() => setOpen(!open)}
          className="block hover:opacity-90 transition-opacity"
          aria-label="User menu"
        >
          <Avatar
            username={user?.username}
            displayName={user?.displayName}
            status={user?.status}
            avatarUrl={user?.avatarUrl}
            size="md"
          />
        </button>
        {open && <UserMenu onClose={() => setOpen(false)} onStatusChange={handleStatusChange} onProfile={handleProfile} onLogout={handleLogout} user={user} updatingStatus={updatingStatus} position="collapsed" />}
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`
          w-full flex items-center gap-2.5 p-2 rounded-lg
          transition-colors duration-150
          ${open ? 'bg-discord-bg-hover' : 'hover:bg-discord-bg-hover'}
        `}
      >
        <Avatar
          username={user?.username}
          displayName={user?.displayName}
          status={user?.status}
          avatarUrl={user?.avatarUrl}
          size="md"
        />
        <div className="flex-1 min-w-0 text-left">
          <div className="text-sm font-semibold text-discord-text-primary truncate">
            {user?.displayName || user?.username}
          </div>
          <div className="text-xs text-discord-text-muted truncate">
            {formatStatus(user?.status)}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-discord-text-muted flex-shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && (
        <UserMenu
          onClose={() => setOpen(false)}
          onStatusChange={handleStatusChange}
          onProfile={handleProfile}
          onLogout={handleLogout}
          user={user}
          updatingStatus={updatingStatus}
          position="expanded"
        />
      )}
    </div>
  );
}

function UserMenu({ onStatusChange, onProfile, onLogout, user, updatingStatus, position }) {
  const isCollapsed = position === 'collapsed';

  return (
    <div
      className={`
        absolute z-50 w-64
        bg-discord-bg-darkest rounded-md shadow-2xl border border-discord-border
        ${isCollapsed
          ? 'left-full ml-2 bottom-0'
          : 'bottom-full mb-2 left-0 right-0'}
      `}
    >
      <div className="p-3 border-b border-discord-border">
        <div className="flex items-center gap-2.5">
          <Avatar
            username={user?.username}
            displayName={user?.displayName}
            status={user?.status}
            avatarUrl={user?.avatarUrl}
            size="md"
          />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-discord-text-primary truncate">
              {user?.displayName || user?.username}
            </div>
            <div className="text-xs text-discord-text-muted truncate">
              @{user?.username}
            </div>
          </div>
        </div>
      </div>

      <div className="py-1.5 border-b border-discord-border">
        <div className="px-3 py-1 text-xs font-bold uppercase text-discord-text-muted tracking-wide">
          Set Status
        </div>
        {STATUS_OPTIONS.map((option) => {
          const isActive = user?.status === option.value;
          return (
            <button
              key={option.value}
              onClick={() => onStatusChange(option.value)}
              disabled={updatingStatus}
              className={`
                w-full flex items-center gap-3 px-3 py-1.5 text-sm
                transition-colors duration-150 text-left
                ${isActive
                  ? 'bg-discord-primary/20 text-discord-text-primary'
                  : 'text-discord-text-primary hover:bg-discord-bg-hover'}
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              <StatusDot status={option.value} />
              <span className="flex-1">{option.label}</span>
              {isActive && <Check className="w-4 h-4 text-discord-primary" />}
            </button>
          );
        })}
      </div>

      <div className="py-1">
        <button
          onClick={onProfile}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-discord-text-primary hover:bg-discord-primary hover:text-white transition-colors"
        >
          <UserIcon className="w-4 h-4" />
          My Profile
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-discord-text-primary hover:bg-discord-red hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}