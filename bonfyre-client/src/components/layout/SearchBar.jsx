import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { userApi } from '../../api/userApi';
import Avatar from '../ui/Avatar';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const containerRef = useRef(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await userApi.search(query.trim());
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (user) => {
    setQuery('');
    setResults([]);
    setOpen(false);
    navigate(`/profile/${user.id}`);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-discord-text-muted pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Search people"
          className="
            w-full bg-discord-bg-darkest text-discord-text-primary
            placeholder-discord-text-muted
            pl-9 pr-9 py-2 rounded-full text-sm
            border border-transparent
            focus:outline-none focus:border-discord-primary
            transition-colors
          "
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-discord-text-muted hover:text-discord-text-primary"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-discord-bg-darkest border border-discord-border rounded-md shadow-2xl overflow-hidden z-40 max-h-80 overflow-y-auto">
          {loading && (
            <div className="p-3 text-sm text-discord-text-muted text-center animate-pulse">
              Searching...
            </div>
          )}

          {!loading && results.length === 0 && (
            <div className="p-3 text-sm text-discord-text-muted text-center">
              No users found for "{query}"
            </div>
          )}

          {!loading && results.length > 0 && (
            <ul>
              {results.map((user) => (
                <li key={user.id}>
                  <button
                    onClick={() => handleSelect(user)}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-discord-primary hover:text-white transition-colors text-left"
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
          )}
        </div>
      )}
    </div>
  );
}