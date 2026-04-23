import { useEffect } from 'react';
import { Inbox } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import PostComposer from '../components/post/PostComposer';
import PostCard from '../components/post/PostCard';
import usePostStore from '../store/postStore';

export default function HomePage() {
  const { feed, loadingFeed, loadFeed } = usePostStore();

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  return (
    <AppShell pageTitle="Home">
      <div className="flex flex-col">
        <PostComposer />

        {loadingFeed && (
          <div className="py-12 text-center text-discord-text-muted animate-pulse">
            Loading your feed...
          </div>
        )}

        {!loadingFeed && feed.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-16 px-6">
            <div className="flex flex-col items-center text-center max-w-md">
              <div className="w-16 h-16 bg-discord-bg-input rounded-full flex items-center justify-center mb-4">
                <Inbox className="w-8 h-8 text-discord-text-muted" />
              </div>
              <h2 className="text-lg font-bold text-discord-text-primary mb-2">
                Your feed is empty
              </h2>
              <p className="text-sm text-discord-text-secondary">
                Share your first post, or add friends to see what they're up to.
              </p>
            </div>
          </div>
        )}

        {!loadingFeed && feed.length > 0 && (
          <div>
            {feed.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}