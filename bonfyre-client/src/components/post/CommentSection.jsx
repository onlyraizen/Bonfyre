import { useEffect, useState } from 'react';
import { Send, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { postApi } from '../../api/postApi';
import useAuthStore from '../../store/authStore';
import Avatar from '../ui/Avatar';
import { formatShortRelative } from '../../utils/formatDate';

export default function CommentSection({ postId, onCountChange }) {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const data = await postApi.getComments(postId);
        if (!cancelled) setComments(data);
      } catch {
        if (!cancelled) setComments([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [postId]);

  const notifyCountChange = (newCount) => {
    if (onCountChange) onCountChange(newCount);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    try {
      const newComment = await postApi.addComment(postId, trimmed);
      const updated = [...comments, newComment];
      setComments(updated);
      notifyCountChange(updated.length);
      setContent('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await postApi.deleteComment(postId, commentId);
      const updated = comments.filter((c) => c.id !== commentId);
      setComments(updated);
      notifyCountChange(updated.length);
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div className="border-t border-discord-border bg-discord-bg-darkest">
      {/* Comments list */}
      <div className="px-5 py-3 max-h-96 overflow-y-auto">
        {loading && (
          <div className="text-sm text-discord-text-muted text-center py-4 animate-pulse">
            Loading comments...
          </div>
        )}

        {!loading && comments.length === 0 && (
          <div className="text-sm text-discord-text-muted text-center py-4">
            Be the first to comment.
          </div>
        )}

        {!loading && comments.length > 0 && (
          <ul className="flex flex-col gap-3">
            {comments.map((c) => (
              <li key={c.id} className="flex gap-2.5 group/comment">
                <button
                  onClick={() => navigate(`/profile/${c.author.id}`)}
                  className="flex-shrink-0"
                >
                  <Avatar
                    username={c.author.username}
                    displayName={c.author.displayName}
                    status={c.author.status}
                    avatarUrl={c.author.avatarUrl}
                    size="sm"
                    showStatus={false}
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="bg-discord-bg-input rounded-2xl px-3 py-2">
                    <button
                      onClick={() => navigate(`/profile/${c.author.id}`)}
                      className="text-sm font-semibold text-discord-text-primary hover:underline"
                    >
                      {c.author.displayName || c.author.username}
                    </button>
                    <p className="text-sm text-discord-text-primary whitespace-pre-wrap break-words">
                      {c.content}
                    </p>
                  </div>
                  <div className="text-xs text-discord-text-muted mt-0.5 px-3 flex items-center gap-2">
                    <span>{formatShortRelative(c.createdAt)}</span>
                    {c.author.id === user?.id && (
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="opacity-0 group-hover/comment:opacity-100 transition-opacity hover:text-discord-red flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-5 py-3 border-t border-discord-border"
      >
        <Avatar
          username={user?.username}
          displayName={user?.displayName}
          status={user?.status}
          avatarUrl={user?.avatarUrl}
          size="sm"
          showStatus={false}
        />
        <div className="flex-1 flex items-center gap-2 bg-discord-bg-input rounded-full px-4 py-1.5">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment..."
            maxLength={1000}
            disabled={submitting}
            className="
              flex-1 bg-transparent text-sm text-discord-text-primary
              placeholder-discord-text-muted outline-none
            "
          />
          <button
            type="submit"
            disabled={!content.trim() || submitting}
            className="
              text-discord-primary hover:text-indigo-400
              disabled:opacity-40 disabled:cursor-not-allowed
              transition-colors
            "
            aria-label="Send comment"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}