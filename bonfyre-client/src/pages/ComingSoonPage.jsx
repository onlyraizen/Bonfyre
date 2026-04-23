import { Construction } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import Button from '../components/ui/Button';

export default function ComingSoonPage({ title = 'Coming Soon', phase, description }) {
  const navigate = useNavigate();

  return (
    <AppShell pageTitle={title}>
      <div className="flex flex-col items-center justify-center h-full py-20 px-6 text-center">
        <div className="w-20 h-20 bg-discord-primary/20 rounded-full flex items-center justify-center mb-5">
          <Construction className="w-10 h-10 text-discord-primary" />
        </div>
        <h2 className="text-2xl font-bold text-discord-text-primary mb-2">
          {title}
        </h2>
        <p className="text-sm text-discord-text-secondary max-w-sm mb-1">
          {description ||
            'This feature is under construction and will land in a future phase.'}
        </p>
        {phase && (
          <p className="text-xs text-discord-text-muted mt-2 mb-6">
            Launching in Phase {phase}.
          </p>
        )}
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to home
        </Button>
      </div>
    </AppShell>
  );
}