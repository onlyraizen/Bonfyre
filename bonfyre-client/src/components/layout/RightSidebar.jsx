import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userApi } from '../../api/userApi';
import Avatar from '../ui/Avatar';
import SearchBar from './SearchBar';
import FriendButton from '../friend/FriendButton';
import useFriendStore from '../../store/friendStore';

export default function RightSidebar() {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { friends, pendingRequests } = useFriendStore();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await userApi.getSuggestions(5);
        setSuggestions(data);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [friends.length, pendingRequests.length]);

  const goToProfile = (id) => {
    navigate(`/profile/${id}`);
  };

  const topSuggestions = suggestions.slice(0, 3);
  const secondarySuggestions = suggestions.slice(3);

  return (
    <aside className="hidden lg:flex flex-col w-72 bg-discord-bg-dark border-l border-discord-border flex-shrink-0 overflow-y-auto">
      <div className="p-4 space-y-5">
        <SearchBar />

        <section>
          <h3 className="text-xs font-bold uppercase text-discord-text-secondary tracking-wide mb-2 px-1">
            Add a Friend
          </h3>

          {loading && (
            <div className="text-sm text-discord-text-muted animate-pulse px-1">
              Finding people...
            </div>
          )}

          {!loading && topSuggestions.length === 0 && (
            <div className="text-sm text-discord-text-muted px-1">
              No one to suggest right now. Try the search above! 🔍
            </div>
          )}

          {!loading && topSuggestions.length > 0 && (
            <ul className="space-y-1">
              {topSuggestions.map((user) => (
                <li key={user.id}>
                  <div className="flex items-center gap-3 p-2 bg-discord-bg-darkest rounded-md hover:bg-discord-bg-hover transition-colors">
                    <button
                      onClick={() => goToProfile(user.id)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <Avatar
                        username={user.username}
                        displayName={user.displayName}
                        status={user.status}
                        avatarUrl={user.avatarUrl}
                        size="sm"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-discord-text-primary truncate">
                          {user.displayName || user.username}
                        </div>
                        <div className="text-xs text-discord-text-muted truncate">
                          @{user.username}
                        </div>
                      </div>
                    </button>
                    <FriendButton userId={user.id} compact />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {secondarySuggestions.length > 0 && (
          <section>
            <h3 className="text-xs font-bold uppercase text-discord-text-secondary tracking-wide mb-2 px-1">
              People You May Know
            </h3>
            <ul className="space-y-1">
              {secondarySuggestions.map((user) => (
                <li key={user.id}>
                  <button
                    onClick={() => goToProfile(user.id)}
                    className="w-full flex items-center gap-3 p-2 hover:bg-discord-bg-hover rounded-md transition-colors text-left"
                  >
                    <Avatar
                      username={user.username}
                      displayName={user.displayName}
                      status={user.status}
                      avatarUrl={user.avatarUrl}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-discord-text-primary truncate">
                        {user.displayName || user.username}
                      </div>
                      <div className="text-xs text-discord-text-muted truncate">
                        @{user.username}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </aside>
  );
}