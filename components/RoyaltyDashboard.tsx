'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { useAccount } from 'wagmi';

interface RoyaltyStats {
  totalRoyalties: number;
  paymentCount: number;
  topRemixes: Array<{ remixId: string; amount: number }>;
  recentPayments: Array<{
    paymentId: string;
    remixId: string;
    originalCreatorId: string;
    remixerId: string;
    amount: number;
    timestamp: string;
    transactionHash: string | null;
  }>;
}

interface RoyaltyDashboardProps {
  userId?: string;
}

export function RoyaltyDashboard({ userId }: RoyaltyDashboardProps) {
  const { address } = useAccount();
  const { toast } = useToast();
  const [stats, setStats] = useState<RoyaltyStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [remixTitles, setRemixTitles] = useState<Record<string, string>>({});

  const effectiveUserId = userId || address;

  useEffect(() => {
    if (!effectiveUserId) return;

    const fetchRoyaltyStats = async () => {
      setIsLoading(true);
      try {
        // Fetch royalty statistics
        const response = await fetch(`/api/royalties?userId=${effectiveUserId}&type=creator`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch royalty statistics');
        }
        
        const { payments } = await response.json();
        
        // Calculate stats from payments
        const totalRoyalties = payments.reduce((total: number, payment: any) => total + payment.amount, 0);
        
        // Group payments by remix
        const paymentsByRemix: Record<string, number> = {};
        payments.forEach((payment: any) => {
          if (!paymentsByRemix[payment.remixId]) {
            paymentsByRemix[payment.remixId] = 0;
          }
          paymentsByRemix[payment.remixId] += payment.amount;
        });
        
        // Get top performing remixes
        const topRemixes = Object.entries(paymentsByRemix)
          .sort(([, a], [, b]) => (b as number) - (a as number))
          .slice(0, 5)
          .map(([remixId, amount]) => ({ remixId, amount: amount as number }));
        
        setStats({
          totalRoyalties,
          paymentCount: payments.length,
          topRemixes,
          recentPayments: payments.slice(0, 10)
        });
        
        // Fetch remix titles
        const remixIds = [...new Set(payments.map((payment: any) => payment.remixId))];
        const titles: Record<string, string> = {};
        
        await Promise.all(
          remixIds.map(async (remixId) => {
            try {
              const remixResponse = await fetch(`/api/remix?remixId=${remixId}`);
              if (remixResponse.ok) {
                const { remix } = await remixResponse.json();
                titles[remixId] = remix.title;
              }
            } catch (error) {
              console.error(`Error fetching remix ${remixId}:`, error);
              titles[remixId] = `Remix ${remixId.slice(0, 8)}`;
            }
          })
        );
        
        setRemixTitles(titles);
      } catch (error) {
        console.error('Error fetching royalty stats:', error);
        toast({
          title: 'Error',
          description: 'Failed to fetch royalty statistics',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoyaltyStats();
  }, [effectiveUserId, toast]);

  if (isLoading) {
    return (
      <div className="space-y-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Royalty Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40 flex items-center justify-center">
              <p>Loading royalty statistics...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Royalty Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40 flex items-center justify-center">
              <p>No royalty data available yet.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-[var(--spacing-md)]">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Total Royalties</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalRoyalties.toFixed(4)} ETH</div>
          </CardContent>
        </Card>
        
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Payment Count</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.paymentCount}</div>
          </CardContent>
        </Card>
        
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Average Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.paymentCount > 0 
                ? (stats.totalRoyalties / stats.paymentCount).toFixed(4) 
                : '0.0000'} ETH
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Top Performing Remixes</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topRemixes.length > 0 ? (
              <ul className="space-y-[var(--spacing-sm)]">
                {stats.topRemixes.map((remix) => (
                  <li key={remix.remixId} className="flex justify-between items-center">
                    <span>{remixTitles[remix.remixId] || `Remix ${remix.remixId.slice(0, 8)}`}</span>
                    <span className="font-bold">{remix.amount.toFixed(4)} ETH</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No remix data available yet.</p>
            )}
          </CardContent>
        </Card>
        
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Recent Payments</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentPayments.length > 0 ? (
              <ul className="space-y-[var(--spacing-sm)]">
                {stats.recentPayments.map((payment) => (
                  <li key={payment.paymentId} className="flex justify-between items-center">
                    <div>
                      <div>{remixTitles[payment.remixId] || `Remix ${payment.remixId.slice(0, 8)}`}</div>
                      <div className="text-sm text-gray-500">
                        {new Date(payment.timestamp).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="font-bold">{payment.amount.toFixed(4)} ETH</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No payment data available yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

