import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, UserMinus, Check, X, Clock, Users, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { friendApi } from '../../api/friendApi';
import useFriendStore from '../../store/friendStore';

export default function FriendButton({ userId, compact = false, showMessage = true }) {
  const navigate = useNavigate();
  const [relationship, setRelationship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState(false);

  const { loadFriends, loadPending } = useFriendStore();

  const refreshRelationship = async () => {
    try {
      const data = await friendApi.getStatus(userId);
      setRelationship(data);
    } catch {
      setRelationship({ state: 'none' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    refreshRelationship();
  }, [userId]);

  const handleSendRequest = async () => {
    setActioning(true);
    try {
      await friendApi.sendRequest(userId);
      toast.success('Friend request sent!');
      await refreshRelationship();
      loadPending();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setActioning(false);
    }
  };

  const handleAccept = async () => {
    if (!relationship?.friendshipId) return;
    setActioning(true);
    try {
      await friendApi.accept(relationship.friendshipId);
      toast.success('Friend request accepted! 🎉');
      await refreshRelationship();
      loadFriends();
      loadPending();
    } catch {
      toast.error('Failed to accept');
    } finally {
      setActioning(false);
    }
  };

  const handleCancelOrReject = async () => {
    if (!relationship?.friendshipId) return;
    setActioning(true);
    try {
      await friendApi.remove(relationship.friendshipId);
      toast.success(relationship.state === 'pending_outgoing' ? 'Request cancelled' : 'Request rejected');
      await refreshRelationship();
      loadPending();
    } catch {
      toast.error('Failed');
    } finally {
      setActioning(false);
    }
  };

  const handleUnfriend = async () => {
    if (!relationship?.friendshipId) return;
    if (!window.confirm('Remove this friend?')) return;
    setActioning(true);
    try {
      await friendApi.remove(relationship.friendshipId);
      toast.success('Friend removed');
      await refreshRelationship();
      loadFriends();
    } catch {
      toast.error('Failed to unfriend');
    } finally {
      setActioning(false);
    }
  };

  if (loading || !relationship || relationship.state === 'self') return null;

  const btnBase = compact
    ? 'px-3 py-1 text-xs rounded-full font-semibold flex items-center gap-1'
    : 'px-4 py-2 text-sm rounded-full font-semibold flex items-center gap-2';

  if (relationship.state === 'none') {
    return (
      <button
        onClick={handleSendRequest}
        disabled={actioning}
        className={`${btnBase} bg-discord-green hover:bg-green-600 text-white disabled:opacity-60`}
      >
        <UserPlus className={compact ? 'w-3 h-3' : 'w-4 h-4'} />
        Add
      </button>
    );
  }

  if (relationship.state === 'pending_outgoing') {
    return (
      <button
        onClick={handleCancelOrReject}
        disabled={actioning}
        className={`${btnBase} bg-discord-bg-input hover:bg-discord-red hover:text-white text-discord-text-secondary disabled:opacity-60`}
      >
        <Clock className={compact ? 'w-3 h-3' : 'w-4 h-4'} />
        Pending
      </button>
    );
  }

  if (relationship.state === 'pending_incoming') {
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={handleAccept}
          disabled={actioning}
          className={`${btnBase} bg-discord-green hover:bg-green-600 text-white disabled:opacity-60`}
        >
          <Check className={compact ? 'w-3 h-3' : 'w-4 h-4'} />
          Accept
        </button>
        <button
          onClick={handleCancelOrReject}
          disabled={actioning}
          className={`${btnBase} bg-discord-bg-input hover:bg-discord-red hover:text-white text-discord-text-secondary disabled:opacity-60`}
        >
          <X className={compact ? 'w-3 h-3' : 'w-4 h-4'} />
        </button>
      </div>
    );
  }

  if (relationship.state === 'friends') {
    return (
      <div className="flex items-center gap-2">
        {showMessage && !compact && (
          <button
            onClick={() => navigate(`/messages/${userId}`)}
            className={`${btnBase} bg-discord-primary hover:bg-indigo-500 text-white`}
          >
            <MessageSquare className="w-4 h-4" />
            Message
          </button>
        )}
        <button
          onClick={handleUnfriend}
          disabled={actioning}
          className={`${btnBase} bg-discord-bg-input hover:bg-discord-red hover:text-white text-discord-text-secondary group disabled:opacity-60`}
        >
          <Users className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} group-hover:hidden`} />
          <UserMinus className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} hidden group-hover:inline`} />
          <span className="group-hover:hidden">Friends</span>
          <span className="hidden group-hover:inline">Remove</span>
        </button>
      </div>
    );
  }

  return null;
}