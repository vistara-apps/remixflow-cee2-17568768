'use client';

import { useAccount } from 'wagmi';
import { AppShell } from '@/components/AppShell';
import { UserProfile } from '@/components/UserProfile';
import { RoyaltyDashboard } from '@/components/RoyaltyDashboard';
import { WalletConnector } from '@/components/WalletConnector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function ProfilePage() {
  const { address, isConnected } = useAccount();

  return (
    <AppShell>
      <div className="space-y-[var(--spacing-lg)]">
        <h1 className="text-[var(--display)]">Creator Dashboard</h1>
        
        {!isConnected ? (
          <Card className="shadow-[var(--shadow-card)]">
            <CardHeader>
              <CardTitle>Connect Wallet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-[var(--spacing-md)]">
                Please connect your wallet to view your profile and dashboard.
              </p>
              <WalletConnector />
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="profile">
            <TabsList className="mb-[var(--spacing-md)]">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="royalties">Royalties</TabsTrigger>
            </TabsList>
            
            <TabsContent value="profile">
              <UserProfile userId={address} />
            </TabsContent>
            
            <TabsContent value="royalties">
              <RoyaltyDashboard userId={address} />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AppShell>
  );
}

