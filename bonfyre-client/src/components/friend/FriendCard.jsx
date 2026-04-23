import { useNavigate } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import FriendButton from './FriendButton';
import { formatStatus } from '../../utils/formatDate';

export default function FriendCard({ friendship }) {
  const navigate = useNavigate();
  const { user } = friendship;

  return (
    <div className="flex items-center gap-3 p-3 bg-discord-bg-dark hover:bg-discord-bg-hover rounded-md transition-colors">
      <button
        onClick={() => navigate(`/profile/${user.id}`)}
        className="flex items-center gap-3 flex-1 min-w-0 text-left"
      >
        <Avatar
          username={user.username}
          displayName={user.displayName}
          status={user.status}
          avatarUrl={user.avatarUrl}
          size="md"
        />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-discord-text-primary truncate">
            {user.displayName || user.username}
          </div>
          <div className="text-xs text-discord-text-muted truncate">
            @{user.username} · {formatStatus(user.status)}
          </div>
        </div>
      </button>

      <FriendButton userId={user.id} />
    </div>
  );
}