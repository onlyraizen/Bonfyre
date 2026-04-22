import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import api from './api/axios';

function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await api.get('/Health');
        setHealth(response.data);
      } catch (err) {
        setError(err.message || 'Failed to connect to API');
      } finally {
        setLoading(false);
      }
    };

    checkHealth();
  }, []);

  return (
    <div className="min-h-screen bg-discord-bg-main text-discord-text-primary flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-discord-bg-dark rounded-lg shadow-2xl p-8 border border-discord-border">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-discord-primary p-3 rounded-xl">
            <Flame className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Bonfyre</h1>
            <p className="text-discord-text-secondary text-sm">Phase 0 — API Connection Test</p>
          </div>
        </div>

        <div className="border-t border-discord-border pt-6">
          <h2 className="text-lg font-semibold mb-3 text-discord-text-secondary">
            Backend Status
          </h2>

          {loading && (
            <div className="flex items-center gap-2 text-discord-text-muted">
              <div className="w-3 h-3 bg-discord-yellow rounded-full animate-pulse" />
              <span>Connecting to API...</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2">
              <div className="w-3 h-3 bg-discord-red rounded-full mt-1.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-discord-red">Connection failed</p>
                <p className="text-sm text-discord-text-muted mt-1">{error}</p>
                <p className="text-xs text-discord-text-muted mt-2">
                  Make sure the backend is running on {import.meta.env.VITE_API_URL}
                </p>
              </div>
            </div>
          )}

          {health && !error && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 bg-discord-green rounded-full" />
                <span className="font-semibold text-discord-green">
                  Connected
                </span>
              </div>
              <pre className="bg-discord-bg-darkest p-4 rounded text-xs font-mono text-discord-text-secondary overflow-x-auto">
                {JSON.stringify(health, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-discord-border text-xs text-discord-text-muted text-center">
          API: {import.meta.env.VITE_API_URL}
        </div>
      </div>
    </div>
  );
}

export default App;