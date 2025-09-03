'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from 'wagmi';
import { WalletConnector } from './WalletConnector';
import { Button } from './ui/button';
import { ToastProvider } from './ui/toast';
import { ToastViewport } from './ui/toast';

interface AppShellProps {
  children: ReactNode;
  variant?: 'default' | 'drawer';
}

export function AppShell({ children, variant = 'default' }: AppShellProps) {
  const pathname = usePathname();
  const { isConnected } = useAccount();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Upload', path: '/upload' },
    { name: 'Marketplace', path: '/marketplace' },
    { name: 'Profile', path: '/profile' },
  ];

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[var(--bg)]">
        <header className="bg-[var(--surface)] shadow-[var(--shadow-card)]">
          <div className="container max-w-7xl px-4 py-[var(--spacing-md)] flex justify-between items-center">
            <div className="flex items-center">
              <Link href="/" className="text-[var(--heading)] font-bold text-2xl">
                RemixFlow
              </Link>
              
              <nav className="hidden md:flex ml-[var(--spacing-lg)]">
                <ul className="flex space-x-[var(--spacing-md)]">
                  {navItems.map((item) => (
                    <li key={item.path}>
                      <Link 
                        href={item.path}
                        className={`px-[var(--spacing-sm)] py-[var(--spacing-xs)] rounded-[var(--radius-sm)] ${
                          isActive(item.path) 
                            ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-medium' 
                            : 'text-gray-600 hover:text-[var(--primary)]'
                        }`}
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            
            <div className="flex items-center gap-[var(--spacing-sm)]">
              <div className="hidden md:block">
                <WalletConnector />
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? '✕' : '☰'}
              </Button>
            </div>
          </div>
          
          {/* Mobile menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden bg-[var(--surface)] border-t">
              <nav className="container max-w-7xl px-4 py-[var(--spacing-md)]">
                <ul className="space-y-[var(--spacing-sm)]">
                  {navItems.map((item) => (
                    <li key={item.path}>
                      <Link 
                        href={item.path}
                        className={`block px-[var(--spacing-sm)] py-[var(--spacing-sm)] rounded-[var(--radius-sm)] ${
                          isActive(item.path) 
                            ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-medium' 
                            : 'text-gray-600 hover:text-[var(--primary)]'
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                  
                  <li className="pt-[var(--spacing-sm)] border-t">
                    <WalletConnector />
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </header>
        
        <main className="container max-w-7xl px-4 py-[var(--spacing-xl)]">
          {children}
        </main>
        
        <footer className="bg-[var(--surface)] border-t mt-auto">
          <div className="container max-w-7xl px-4 py-[var(--spacing-lg)]">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="mb-[var(--spacing-md)] md:mb-0">
                <h2 className="text-lg font-bold">RemixFlow</h2>
                <p className="text-sm text-gray-500">
                  Automagically remix and monetize your content with ease.
                </p>
              </div>
              
              <div className="flex flex-col md:flex-row gap-[var(--spacing-md)]">
                <Link href="/terms" className="text-sm text-gray-600 hover:text-[var(--primary)]">
                  Terms of Service
                </Link>
                <Link href="/privacy" className="text-sm text-gray-600 hover:text-[var(--primary)]">
                  Privacy Policy
                </Link>
                <Link href="/help" className="text-sm text-gray-600 hover:text-[var(--primary)]">
                  Help Center
                </Link>
              </div>
            </div>
            
            <div className="mt-[var(--spacing-lg)] pt-[var(--spacing-md)] border-t text-center text-sm text-gray-500">
              &copy; {new Date().getFullYear()} RemixFlow. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
      
      <ToastViewport />
    </ToastProvider>
  );
}
