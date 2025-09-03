    'use client';

    export function AppShell({ children, variant = 'default' }) {
      return (
        <div className="min-h-screen bg-[var(--bg)]">
          <header className="bg-[var(--surface)] shadow-[var(--shadow-card)] p-[var(--spacing-md)]">
            <h1 className="text-[var(--display)]">RemixFlow</h1>
          </header>
          <main className="container max-w-xl px-4 py-[var(--spacing-xl)]">
            {children}
          </main>
        </div>
      );
    }
  