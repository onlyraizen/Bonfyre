import { Sparkles } from 'lucide-react';
import AppShell from '../components/layout/AppShell';

export default function ComingSoonPage({ title = 'Coming Soon', phase }) {
  return (
    <AppShell pageTitle={title}>
      <div className="flex-1 flex items-center justify-center py-16 px-6">
        <div className="flex flex-col items-center text-center max-w-md">
          <div className="w-16 h-16 bg-discord-bg-input rounded-full flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-discord-primary" />
          </div>
          <h2 className="text-lg font-bold text-discord-text-primary mb-2">
            {title} — Coming Soon
          </h2>
          <p className="text-sm text-discord-text-secondary">
            This feature is under development{phase ? ` (Phase ${phase})` : ''}. Stay tuned!
          </p>
        </div>
      </div>
    </AppShell>
  );
}