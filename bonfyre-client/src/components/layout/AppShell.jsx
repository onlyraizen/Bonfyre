import LeftRail from './LeftRail';
import RightSidebar from './RightSidebar';
import SearchBar from './SearchBar';

export default function AppShell({ children, pageTitle }) {
  return (
    <div className="h-screen bg-discord-bg-main text-discord-text-primary flex overflow-hidden">
      <LeftRail />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* ── Top header with page title + search bar ──── */}
        <header className="flex items-center gap-4 px-6 py-2.5 border-b border-discord-border bg-discord-bg-dark/60 backdrop-blur-sm sticky top-0 z-20 flex-shrink-0">
          <h1 className="text-base font-bold text-discord-text-primary flex-shrink-0">
            {pageTitle || ''}
          </h1>
          <div className="flex-1 max-w-md ml-auto">
            <SearchBar />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="h-full flex flex-col">{children}</div>
        </div>
      </main>

      <RightSidebar />
    </div>
  );
}