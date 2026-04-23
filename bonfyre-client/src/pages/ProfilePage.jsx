import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, Calendar, Inbox, Camera, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { userApi } from '../api/userApi';
import { postApi } from '../api/postApi';
import { cloudinaryUrl } from '../api/cloudinary';
import useAuthStore from '../store/authStore';
import useFriendStore from '../store/friendStore';
import usePostStore from '../store/postStore';
import AppShell from '../components/layout/AppShell';
import Avatar from '../components/ui/Avatar';
import StatusDot from '../components/ui/StatusDot';
import Button from '../components/ui/Button';
import EditProfileModal from '../components/profile/EditProfileModal';
import AvatarCropModal from '../components/profile/AvatarCropModal';
import FriendButton from '../components/friend/FriendButton';
import PostCard from '../components/post/PostCard';
import { formatStatus } from '../utils/formatDate';

export default function ProfilePage() {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, setUser } = useAuthStore();
  const { friends } = useFriendStore();
  const { feed } = usePostStore();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [avatarCropOpen, setAvatarCropOpen] = useState(false);
  const [bannerCropOpen, setBannerCropOpen] = useState(false);
  const [userPosts, setUserPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const targetId = paramId === 'me' ? currentUser?.id : parseInt(paramId, 10);
  const isOwnProfile = targetId === currentUser?.id;

  // Load profile
  useEffect(() => {
    if (!targetId) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await userApi.getById(targetId);
        if (!cancelled) setProfile(data);
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setError('This user does not exist.');
        } else {
          setError(err.response?.data?.message || 'Failed to load profile');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [targetId, friends.length]);

  // Load user's posts
  useEffect(() => {
    if (!targetId) return;
    let cancelled = false;

    const load = async () => {
      setLoadingPosts(true);
      try {
        const data = await postApi.getByUser(targetId);
        if (!cancelled) setUserPosts(data);
      } catch {
        if (!cancelled) setUserPosts([]);
      } finally {
        if (!cancelled) setLoadingPosts(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [targetId]);

  // Keep user's posts in sync with the home feed store (for edit/delete/like propagation)
  useEffect(() => {
    setUserPosts((prev) =>
      prev
        .map((p) => feed.find((f) => f.id === p.id) || p)
        .filter((p) => {
          // If post was removed from feed by delete, drop it here too (only when it's our own)
          if (p.author.id !== currentUser?.id) return true;
          return feed.some((f) => f.id === p.id) || !feed.length;
        })
    );
  }, [feed, currentUser?.id]);

  const handleProfileSaved = (updated) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const syncStoreAndProfile = (updated) => {
    setProfile((prev) => ({ ...prev, ...updated }));
    setUser({
      ...currentUser,
      displayName: updated.displayName,
      bio: updated.bio,
      status: updated.status,
      avatarUrl: updated.avatarUrl,
      bannerUrl: updated.bannerUrl,
      friendCount: updated.friendCount ?? currentUser?.friendCount ?? 0,
      postCount: updated.postCount ?? currentUser?.postCount ?? 0,
    });
  };

  const handleAvatarUploaded = async (url) => {
    try {
      const updated = await userApi.updateMe({ avatarUrl: url });
      syncStoreAndProfile(updated);
      toast.success('Avatar updated! 🔥');
    } catch {
      toast.error('Failed to save avatar');
    }
  };

  const handleBannerUploaded = async (url) => {
    try {
      const updated = await userApi.updateMe({ bannerUrl: url });
      syncStoreAndProfile(updated);
      toast.success('Banner updated! 🔥');
    } catch {
      toast.error('Failed to save banner');
    }
  };

  const handleRemoveAvatar = async () => {
    if (!window.confirm('Remove your avatar?')) return;
    try {
      const updated = await userApi.removeAvatar();
      syncStoreAndProfile(updated);
      toast.success('Avatar removed');
    } catch {
      toast.error('Failed to remove avatar');
    }
  };

  const handleRemoveBanner = async () => {
    if (!window.confirm('Remove your banner?')) return;
    try {
      const updated = await userApi.removeBanner();
      syncStoreAndProfile(updated);
      toast.success('Banner removed');
    } catch {
      toast.error('Failed to remove banner');
    }
  };

  const joinedText = profile?.createdAt
    ? `Joined ${new Date(profile.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })}`
    : '—';

  const bannerImageUrl = profile?.bannerUrl
    ? cloudinaryUrl(profile.bannerUrl, { width: 1200, height: 400 })
    : null;

  return (
    <AppShell pageTitle={profile?.displayName || profile?.username || 'Profile'}>
      {loading && (
        <div className="flex items-center justify-center py-16 text-discord-text-muted animate-pulse">
          Loading profile...
        </div>
      )}

      {error && (
        <div className="max-w-xl mx-auto p-6">
          <div className="bg-discord-bg-dark border border-discord-red/30 rounded-lg p-6 text-center">
            <p className="text-discord-red font-semibold mb-3">{error}</p>
            <Button variant="secondary" onClick={() => navigate('/')}>
              Go home
            </Button>
          </div>
        </div>
      )}

      {profile && !loading && !error && (
        <div className="flex flex-col">
          {/* Banner */}
          <div className="relative group">
            <div
              className={`
                h-48 bg-cover bg-center
                ${bannerImageUrl ? '' : 'bg-gradient-to-r from-discord-primary to-purple-600'}
              `}
              style={bannerImageUrl ? { backgroundImage: `url(${bannerImageUrl})` } : {}}
            />

            {isOwnProfile && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                <button
                  onClick={() => setBannerCropOpen(true)}
                  className="px-3 py-2 bg-black/60 hover:bg-black/80 text-white text-sm font-semibold rounded-md flex items-center gap-2 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  Change Banner
                </button>
                {profile.bannerUrl && (
                  <button
                    onClick={handleRemoveBanner}
                    className="px-3 py-2 bg-black/60 hover:bg-discord-red text-white text-sm font-semibold rounded-md flex items-center gap-2 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                )}
              </div>
            )}

            <div className="absolute left-6 -bottom-12 group/avatar">
              <Avatar
                username={profile.username}
                displayName={profile.displayName}
                status={profile.status}
                avatarUrl={profile.avatarUrl}
                size="2xl"
                ring
              />
              {isOwnProfile && (
                <button
                  onClick={() => setAvatarCropOpen(true)}
                  className="
                    absolute inset-0 flex items-center justify-center
                    bg-black/50 rounded-full
                    opacity-0 group-hover/avatar:opacity-100
                    transition-opacity
                  "
                  aria-label="Change avatar"
                >
                  <Camera className="w-6 h-6 text-white" />
                </button>
              )}
            </div>

            <div className="absolute right-6 -bottom-4 flex items-center gap-2">
              {isOwnProfile ? (
                <Button
                  variant="secondary"
                  onClick={() => setEditOpen(true)}
                  className="flex items-center gap-2 rounded-full"
                >
                  <Pencil className="w-4 h-4" />
                  Edit Profile
                </Button>
              ) : (
                <FriendButton userId={profile.id} />
              )}
            </div>
          </div>

          {/* Profile info */}
          <div className="px-6 pt-16 pb-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-discord-text-primary leading-tight">
                  {profile.displayName || profile.username}
                </h1>
                <div className="text-discord-text-muted text-sm">
                  @{profile.username}
                </div>
              </div>
              {isOwnProfile && profile.avatarUrl && (
                <button
                  onClick={handleRemoveAvatar}
                  className="text-xs text-discord-text-muted hover:text-discord-red transition-colors"
                >
                  Remove avatar
                </button>
              )}
            </div>

            {profile.bio && (
              <p className="mt-3 text-sm text-discord-text-primary whitespace-pre-wrap leading-relaxed max-w-3xl">
                {profile.bio}
              </p>
            )}

            <div className="mt-3 flex items-center gap-4 text-sm text-discord-text-muted flex-wrap">
              <div className="flex items-center gap-1.5">
                <StatusDot status={profile.status} />
                <span>{formatStatus(profile.status)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>{joinedText}</span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-5 text-sm">
              <button
                onClick={() => isOwnProfile && navigate('/friends')}
                className="hover:underline"
              >
                <span className="font-bold text-discord-text-primary">
                  {profile.friendCount ?? 0}
                </span>{' '}
                <span className="text-discord-text-muted">Friends</span>
              </button>
              <span>
                <span className="font-bold text-discord-text-primary">
                  {userPosts.length}
                </span>{' '}
                <span className="text-discord-text-muted">Posts</span>
              </span>
            </div>
          </div>

          {/* Posts tab */}
          <div className="border-b border-discord-border">
            <div className="inline-flex px-6">
              <div className="px-4 py-3 text-sm font-semibold text-discord-text-primary border-b-2 border-discord-primary">
                Posts
              </div>
            </div>
          </div>

          {/* Posts list */}
          {loadingPosts && (
            <div className="py-12 text-center text-discord-text-muted animate-pulse">
              Loading posts...
            </div>
          )}

          {!loadingPosts && userPosts.length === 0 && (
            <div className="flex-1 flex items-center justify-center py-16 px-6">
              <EmptyPostsState isOwnProfile={isOwnProfile} username={profile.username} />
            </div>
          )}

          {!loadingPosts && userPosts.length > 0 && (
            <div>
              {userPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      )}

      {isOwnProfile && (
        <>
          <EditProfileModal
            isOpen={editOpen}
            onClose={() => setEditOpen(false)}
            onSaved={handleProfileSaved}
          />
          <AvatarCropModal
            isOpen={avatarCropOpen}
            onClose={() => setAvatarCropOpen(false)}
            title="Update Avatar"
            aspect={1}
            cropShape="round"
            onUploaded={handleAvatarUploaded}
          />
          <AvatarCropModal
            isOpen={bannerCropOpen}
            onClose={() => setBannerCropOpen(false)}
            title="Update Banner"
            aspect={3}
            cropShape="rect"
            onUploaded={handleBannerUploaded}
          />
        </>
      )}
    </AppShell>
  );
}

function EmptyPostsState({ isOwnProfile, username }) {
  return (
    <div className="flex flex-col items-center text-center max-w-md">
      <div className="w-16 h-16 bg-discord-bg-input rounded-full flex items-center justify-center mb-4">
        <Inbox className="w-8 h-8 text-discord-text-muted" />
      </div>
      <h2 className="text-lg font-bold text-discord-text-primary mb-1">
        {isOwnProfile ? "You haven't posted yet" : `${username} hasn't posted yet`}
      </h2>
      <p className="text-sm text-discord-text-secondary">
        {isOwnProfile
          ? 'When you share your first post, it will appear here for your friends to see.'
          : `When ${username} shares a post, it'll show up on this tab.`}
      </p>
    </div>
  );
}