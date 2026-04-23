import LeftRail from './LeftRail';
import RightSidebar from './RightSidebar';

/**
 * Main 3-column app layout.
 * Left: icon rail (collapsible)
 * Center: page content (children) — stretches full-width, full-height
 * Right: discovery panel (hidden on < lg breakpoint)
 */
export default function AppShell({ children, pageTitle }) {
  return (
    <div className="h-screen bg-discord-bg-main text-discord-text-primary flex overflow-hidden">
      <LeftRail />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {pageTitle && (
          <header className="px-6 py-3 border-b border-discord-border bg-discord-bg-dark/60 backdrop-blur-sm sticky top-0 z-20 flex-shrink-0">
            <h1 className="text-base font-bold text-discord-text-primary">
              {pageTitle}
            </h1>
          </header>
        )}
        <div className="flex-1 overflow-y-auto">
          <div className="h-full flex flex-col">{children}</div>
        </div>
      </main>

      <RightSidebar />
    </div>
  );
}