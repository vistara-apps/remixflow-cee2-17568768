'use client';

import { useAccount } from 'wagmi';
import { AppShell } from '@/components/AppShell';
import { MarketplaceBrowser } from '@/components/MarketplaceBrowser';
import { WalletConnector } from '@/components/WalletConnector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function MarketplacePage() {
  const { isConnected } = useAccount();

  return (
    <AppShell>
      <div className="space-y-[var(--spacing-lg)]">
        <h1 className="text-[var(--display)]">Content Marketplace</h1>
        
        {!isConnected ? (
          <Card className="shadow-[var(--shadow-card)]">
            <CardHeader>
              <CardTitle>Connect Wallet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-[var(--spacing-md)]">
                Please connect your wallet to browse and license content.
              </p>
              <WalletConnector />
            </CardContent>
          </Card>
        ) : (
          <MarketplaceBrowser />
        )}
      </div>
    </AppShell>
  );
}

