import { useEffect, useState } from 'react';
import { UserPlus, UserCheck, UserX, Clock, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { friendApi } from '../../api/friendApi';
import useFriendStore from '../../store/friendStore';

/**
 * Shows the appropriate friend action button based on relationship state.
 *
 * Props:
 * - userId: target user's ID
 * - compact: boolean (small pill style for use in suggestion lists)
 * - onStateChange: callback(newState) after any action
 */
export default function FriendButton({ userId, compact = false, onStateChange }) {
  const [relationship, setRelationship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const { sendRequest, acceptRequest, removeFriendship } = useFriendStore();

  // Load initial relationship state
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const data = await friendApi.getRelationship(userId);
        if (!cancelled) setRelationship(data);
      } catch {
        if (!cancelled) setRelationship({ state: 'none', friendshipId: null });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const updateState = (newState, newFriendshipId = null) => {
    const updated = { state: newState, friendshipId: newFriendshipId };
    setRelationship(updated);
    if (onStateChange) onStateChange(updated);
  };

  const handleSend = async () => {
    setActionLoading(true);
    try {
      const dto = await sendRequest(userId);
      updateState('pending_outgoing', dto.id);
      toast.success('Friend request sent! 🔥');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!relationship?.friendshipId) return;
    setActionLoading(true);
    try {
      await acceptRequest(relationship.friendshipId);
      updateState('friends', relationship.friendshipId);
      toast.success("You're now friends! 🎉");
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemove = async (confirmMessage, successMessage) => {
    if (!relationship?.friendshipId) return;
    if (confirmMessage && !window.confirm(confirmMessage)) return;

    setActionLoading(true);
    try {
      await removeFriendship(relationship.friendshipId);
      updateState('none', null);
      if (successMessage) toast.success(successMessage);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={compact ? 'w-16 h-6' : 'w-28 h-9'} aria-label="Loading">
        <Loader2 className="w-4 h-4 animate-spin text-discord-text-muted mx-auto" />
      </div>
    );
  }

  if (!relationship || relationship.state === 'self') {
    return null;
  }

  const sizeClass = compact
    ? 'px-2.5 py-1 text-xs'
    : 'px-4 py-2 text-sm';

  const iconSize = compact ? 'w-3 h-3' : 'w-4 h-4';
  const buttonBase = `flex items-center gap-1.5 rounded-full font-semibold transition-colors disabled:opacity-60`;

  // ─── Render the correct button based on state ──────────
  if (relationship.state === 'none') {
    return (
      <button
        onClick={handleSend}
        disabled={actionLoading}
        className={`${buttonBase} ${sizeClass} bg-discord-green hover:bg-green-600 text-white`}
      >
        {actionLoading ? <Loader2 className={`${iconSize} animate-spin`} /> : <UserPlus className={iconSize} />}
        <span>Add{compact ? '' : ' Friend'}</span>
      </button>
    );
  }

  if (relationship.state === 'pending_outgoing') {
    return (
      <button
        onClick={() =>
          handleRemove('Cancel this friend request?', 'Request cancelled')
        }
        disabled={actionLoading}
        className={`${buttonBase} ${sizeClass} bg-discord-bg-input hover:bg-discord-red hover:text-white text-discord-text-secondary`}
        title="Click to cancel"
      >
        {actionLoading ? <Loader2 className={`${iconSize} animate-spin`} /> : <Clock className={iconSize} />}
        <span>Pending</span>
      </button>
    );
  }

  if (relationship.state === 'pending_incoming') {
    return (
      <div className="flex items-center gap-1.5">
        <button
          onClick={handleAccept}
          disabled={actionLoading}
          className={`${buttonBase} ${sizeClass} bg-discord-primary hover:bg-indigo-500 text-white`}
        >
          {actionLoading ? <Loader2 className={`${iconSize} animate-spin`} /> : <UserCheck className={iconSize} />}
          <span>Accept</span>
        </button>
        <button
          onClick={() => handleRemove(null, 'Request rejected')}
          disabled={actionLoading}
          className={`${buttonBase} ${sizeClass} bg-discord-bg-input hover:bg-discord-red hover:text-white text-discord-text-secondary`}
          aria-label="Reject"
        >
          <UserX className={iconSize} />
        </button>
      </div>
    );
  }

  if (relationship.state === 'friends') {
    return (
      <button
        onClick={() =>
          handleRemove(
            'Remove this friend? You can re-add them later.',
            'Friend removed'
          )
        }
        disabled={actionLoading}
        className={`${buttonBase} ${sizeClass} bg-discord-bg-input hover:bg-discord-red hover:text-white text-discord-text-secondary group`}
      >
        {actionLoading ? (
          <Loader2 className={`${iconSize} animate-spin`} />
        ) : (
          <>
            <UserCheck className={`${iconSize} group-hover:hidden`} />
            <UserX className={`${iconSize} hidden group-hover:inline`} />
          </>
        )}
        <span className="group-hover:hidden">Friends</span>
        <span className="hidden group-hover:inline">Unfriend</span>
      </button>
    );
  }

  return null;
}