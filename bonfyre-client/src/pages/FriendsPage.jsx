import { useEffect, useState } from 'react';
import { Users, Clock, Inbox } from 'lucide-react';
import useFriendStore from '../store/friendStore';
import AppShell from '../components/layout/AppShell';
import FriendCard from '../components/friend/FriendCard';

const TABS = [
  { id: 'all', label: 'All Friends', icon: Users },
  { id: 'pending', label: 'Pending', icon: Clock },
];

export default function FriendsPage() {
  const [activeTab, setActiveTab] = useState('all');
  const {
    friends,
    pendingRequests,
    loadingFriends,
    loadingPending,
    loadFriends,
    loadPending,
  } = useFriendStore();

  useEffect(() => {
    loadFriends();
    loadPending();
  }, [loadFriends, loadPending]);

  const incomingCount = pendingRequests.filter(
    (r) => r.direction === 'incoming'
  ).length;

  const activeList = activeTab === 'all' ? friends : pendingRequests;
  const isLoading = activeTab === 'all' ? loadingFriends : loadingPending;

  return (
    <AppShell pageTitle="Friends">
      <div className="flex flex-col">
        {/* ── Tabs (full-width header) ──────────────────── */}
        <div className="border-b border-discord-border px-6">
          <div className="flex gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isPending = tab.id === 'pending';

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-3 text-sm font-semibold
                    border-b-2 -mb-px transition-colors
                    ${isActive
                      ? 'text-discord-text-primary border-discord-primary'
                      : 'text-discord-text-secondary border-transparent hover:text-discord-text-primary'}
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {isPending && incomingCount > 0 && (
                    <span className="bg-discord-red text-white text-xs rounded-full px-1.5 min-w-5 text-center">
                      {incomingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Section count label ────────────────────────── */}
        <div className="px-6 pt-4 pb-2">
          <h2 className="text-xs font-bold uppercase text-discord-text-secondary tracking-wide">
            {isLoading
              ? 'Loading...'
              : activeTab === 'all'
                ? `All Friends — ${friends.length}`
                : `Pending — ${pendingRequests.length}`}
          </h2>
        </div>

        {/* ── List / Empty state ─────────────────────────── */}
        {!isLoading && activeList.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-16 px-6">
            <EmptyState
              icon={activeTab === 'all' ? Users : Inbox}
              title={activeTab === 'all' ? 'No friends yet' : 'No pending requests'}
              message={
                activeTab === 'all'
                  ? 'Use the right sidebar to find people and send friend requests.'
                  : 'Friend requests you send or receive will appear here.'
              }
            />
          </div>
        ) : (
          <div className="px-6 pb-6 space-y-2">
            {activeList.map((f) => (
              <FriendCard key={f.id} friendship={f} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function EmptyState({ icon: Icon, title, message }) {
  return (
    <div className="flex flex-col items-center text-center max-w-md">
      <div className="w-16 h-16 bg-discord-bg-input rounded-full flex items-center justify-center mb-4">
        <Inbox className="w-8 h-8 text-discord-text-muted" />
      </div>
      <h3 className="text-base font-bold text-discord-text-primary mb-1">
        {title}
      </h3>
      <p className="text-sm text-discord-text-secondary">{message}</p>
    </div>
  );
}