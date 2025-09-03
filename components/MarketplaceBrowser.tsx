'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { MarketplaceCard } from './MarketplaceCard';
import { Button } from '@/components/ui/button';

interface MarketplaceItem {
  content: {
    contentId: string;
    title: string;
    description: string;
    url: string;
    uploaderId: string;
    royaltyPercentage: number;
  };
  offers: Array<{
    offerId: string;
    price: number;
    terms: string;
    royaltyRate: number;
  }>;
}

interface MarketplaceBrowserProps {
  creatorFilter?: string;
}

export function MarketplaceBrowser({ creatorFilter }: MarketplaceBrowserProps) {
  const { toast } = useToast();
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchMarketplaceItems();
  }, [page, creatorFilter]);

  const fetchMarketplaceItems = async () => {
    setIsLoading(true);
    try {
      let url = `/api/marketplace?page=${page}&limit=6`;
      if (creatorFilter) {
        url += `&creator=${creatorFilter}`;
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch marketplace items');
      }
      
      const data = await response.json();
      setItems(data.items);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error('Error fetching marketplace items:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch marketplace items',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLicenseSuccess = (licenseId: string) => {
    toast({
      title: 'License Acquired',
      description: `You have successfully licensed this content. License ID: ${licenseId.slice(0, 8)}`,
    });
  };

  return (
    <div className="space-y-[var(--spacing-lg)]">
      <h2 className="text-[var(--heading)]">Content Marketplace</h2>
      
      {isLoading && items.length === 0 ? (
        <div className="h-60 flex items-center justify-center">
          <p>Loading marketplace items...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="h-60 flex items-center justify-center">
          <p>No licensed content available in the marketplace.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[var(--spacing-md)]">
            {items.map((item) => (
              <MarketplaceCard
                key={item.content.contentId}
                title={item.content.title}
                description={item.content.description || 'No description available'}
                contentUrl={item.content.url}
                creator={item.content.uploaderId}
                offerId={item.offers[0]?.offerId}
                price={item.offers[0]?.price / 1e18} // Convert from wei to ETH
                royaltyRate={item.content.royaltyPercentage}
                onLicenseSuccess={handleLicenseSuccess}
              />
            ))}
          </div>
          
          <div className="flex justify-center gap-[var(--spacing-sm)]">
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || isLoading}
            >
              Previous
            </Button>
            
            <div className="flex items-center px-[var(--spacing-md)]">
              Page {page} of {totalPages}
            </div>
            
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || isLoading}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

