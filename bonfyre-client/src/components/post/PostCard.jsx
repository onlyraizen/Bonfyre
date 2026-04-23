import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart, MessageCircle, Pencil, Trash2, MoreHorizontal, X, Check, Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import usePostStore from '../../store/postStore';
import { postApi } from '../../api/postApi';
import { cloudinaryUrl } from '../../api/cloudinary';
import Avatar from '../ui/Avatar';
import CommentSection from './CommentSection';
import { formatShortRelative } from '../../utils/formatDate';

export default function PostCard({ post: initialPost }) {
  const { user: currentUser } = useAuthStore();
  const { updatePost, removePost } = usePostStore();
  const navigate = useNavigate();

  const [post, setPost] = useState(initialPost);
  const [editing, setEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [savingEdit, setSavingEdit] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const isOwn = post.author.id === currentUser?.id;

  const handleLike = async () => {
    // Optimistic update
    const prev = post;
    const optimistic = {
      ...post,
      likedByMe: !post.likedByMe,
      likeCount: post.likeCount + (post.likedByMe ? -1 : 1),
    };
    setPost(optimistic);
    updatePost(optimistic);

    try {
      const updated = await postApi.toggleLike(post.id);
      setPost(updated);
      updatePost(updated);
    } catch {
      setPost(prev);
      updatePost(prev);
      toast.error('Failed to like');
    }
  };

  const handleSaveEdit = async () => {
    const trimmed = editedContent.trim();
    if (!trimmed) {
      toast.error("Post can't be empty");
      return;
    }
    if (trimmed === post.content) {
      setEditing(false);
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await postApi.update(post.id, { content: trimmed });
      setPost(updated);
      updatePost(updated);
      setEditing(false);
      toast.success('Post updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedContent(post.content);
    setEditing(false);
  };

  const handleDelete = async () => {
    setMenuOpen(false);
    if (!window.confirm('Delete this post? This cannot be undone.')) return;

    try {
      await postApi.delete(post.id);
      removePost(post.id);
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleCommentCountChange = (newCount) => {
    const updated = { ...post, commentCount: newCount };
    setPost(updated);
    updatePost(updated);
  };

  return (
    <article className="border-b border-discord-border hover:bg-discord-bg-dark/30 transition-colors">
      <div className="px-5 py-4">
        {/* Author row */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/profile/${post.author.id}`)}
            className="flex-shrink-0"
          >
            <Avatar
              username={post.author.username}
              displayName={post.author.displayName}
              status={post.author.status}
              avatarUrl={post.author.avatarUrl}
              size="md"
            />
          </button>

          <div className="flex-1 min-w-0">
            {/* Author name + timestamp + menu */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <button
                  onClick={() => navigate(`/profile/${post.author.id}`)}
                  className="text-sm font-bold text-discord-text-primary hover:underline"
                >
                  {post.author.displayName || post.author.username}
                </button>
                <div className="text-xs text-discord-text-muted">
                  <span>@{post.author.username}</span>
                  <span className="mx-1">·</span>
                  <span>{formatShortRelative(post.createdAt)}</span>
                  {post.updatedAt && (
                    <>
                      <span className="mx-1">·</span>
                      <span className="italic">edited</span>
                    </>
                  )}
                </div>
              </div>

              {isOwn && !editing && (
                <div className="flex items-center gap-0.5 flex-shrink-0">
                  <button
                    onClick={() => setEditing(true)}
                    className="p-1.5 rounded-full hover:bg-discord-bg-hover text-discord-text-muted hover:text-discord-text-primary transition-colors"
                    aria-label="Edit post"
                    title="Edit post"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setMenuOpen(!menuOpen)}
                      className="p-1.5 rounded-full hover:bg-discord-bg-hover text-discord-text-muted hover:text-discord-text-primary transition-colors"
                      aria-label="More options"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {menuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setMenuOpen(false)}
                        />
                        <div className="absolute right-0 top-full mt-1 w-40 bg-discord-bg-darkest rounded-md shadow-2xl border border-discord-border py-1 z-50">
                          <button
                            onClick={handleDelete}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-discord-red hover:bg-discord-red hover:text-white transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="mt-1">
              {editing ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    maxLength={2000}
                    rows={3}
                    autoFocus
                    className="
                      w-full bg-discord-bg-input text-discord-text-primary
                      rounded p-2 text-sm resize-none outline-none
                      focus:ring-2 focus:ring-discord-primary
                    "
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={handleCancelEdit}
                      disabled={savingEdit}
                      className="
                        flex items-center gap-1 px-3 py-1 rounded-full
                        text-xs font-semibold text-discord-text-secondary
                        hover:bg-discord-bg-hover transition-colors
                      "
                    >
                      <X className="w-3 h-3" />
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      disabled={savingEdit}
                      className="
                        flex items-center gap-1 px-3 py-1 rounded-full
                        text-xs font-bold bg-discord-primary hover:bg-indigo-500
                        text-white transition-colors disabled:opacity-60
                      "
                    >
                      {savingEdit ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Check className="w-3 h-3" />
                      )}
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-discord-text-primary whitespace-pre-wrap break-words leading-relaxed">
                  {post.content}
                </p>
              )}
            </div>

            {/* Image */}
            {post.imageUrl && !editing && (
              <div className="mt-3 rounded-lg overflow-hidden border border-discord-border">
                <img
                  src={cloudinaryUrl(post.imageUrl, { width: 800 })}
                  alt="Post attachment"
                  className="w-full max-h-[500px] object-contain bg-discord-bg-darkest"
                />
              </div>
            )}

            {/* Actions */}
            {!editing && (
              <div className="mt-3 flex items-center gap-1 text-sm">
                <button
                  onClick={handleLike}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-full
                    transition-colors
                    ${post.likedByMe
                      ? 'text-discord-red hover:bg-discord-red/10'
                      : 'text-discord-text-muted hover:text-discord-red hover:bg-discord-red/10'}
                  `}
                >
                  <Heart
                    className={`w-4 h-4 ${post.likedByMe ? 'fill-current' : ''}`}
                  />
                  <span className="text-xs font-semibold">{post.likeCount}</span>
                </button>
                <button
                  onClick={() => setShowComments(!showComments)}
                  className="
                    flex items-center gap-1.5 px-3 py-1.5 rounded-full
                    text-discord-text-muted hover:text-discord-primary
                    hover:bg-discord-primary/10 transition-colors
                  "
                >
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-xs font-semibold">{post.commentCount}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showComments && (
        <CommentSection
          postId={post.id}
          onCountChange={handleCommentCountChange}
        />
      )}
    </article>
  );
}