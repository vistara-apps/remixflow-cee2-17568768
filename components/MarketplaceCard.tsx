'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useTokenization } from '@/hooks/useTokenization';
import { VideoPlayer } from './VideoPlayer';

interface MarketplaceCardProps {
  title: string;
  description: string;
  contentUrl?: string;
  creator?: string;
  offerId?: string;
  price?: number;
  royaltyRate?: number;
  variant?: 'asset';
  onLicense?: () => void;
  onLicenseSuccess?: (licenseId: string) => void;
}

export function MarketplaceCard({ 
  title, 
  description, 
  contentUrl = '', 
  creator = '', 
  offerId = '', 
  price = 0, 
  royaltyRate = 0,
  variant = 'asset',
  onLicense,
  onLicenseSuccess 
}: MarketplaceCardProps) {
  const { toast } = useToast();
  const { licenseContent, isLoading, error } = useTokenization();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleLicense = async () => {
    if (onLicense) {
      onLicense();
      return;
    }

    if (!offerId) {
      toast({
        title: 'Error',
        description: 'No licensing offer available',
        variant: 'destructive',
      });
      return;
    }

    try {
      const result = await licenseContent(offerId);
      
      if (result) {
        toast({
          title: 'Content Licensed Successfully',
          description: `Transaction hash: ${result.transactionHash.slice(0, 10)}...`,
        });
        
        if (onLicenseSuccess) {
          onLicenseSuccess(result.licenseId);
        }
      }
    } catch (err) {
      console.error('Error licensing content:', err);
      toast({
        title: 'Licensing Failed',
        description: err instanceof Error ? err.message : 'Unknown error occurred',
        variant: 'destructive',
      });
    }
  };

  const isVideo = contentUrl?.match(/\.(mp4|webm|ogg)$/i);
  const isAudio = contentUrl?.match(/\.(mp3|wav|ogg)$/i);
  const isImage = contentUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  return (
    <Card className="shadow-[var(--shadow-card)] overflow-hidden">
      {contentUrl && (
        <div className="w-full h-48 overflow-hidden">
          {isVideo ? (
            <VideoPlayer src={contentUrl} />
          ) : isImage ? (
            <img src={contentUrl} alt={title} className="w-full h-full object-cover" />
          ) : isAudio ? (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center p-4">
              <audio controls className="w-full">
                <source src={contentUrl} />
                Your browser does not support the audio element.
              </audio>
            </div>
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-500">Preview not available</span>
            </div>
          )}
        </div>
      )}

      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {creator && (
          <div className="text-sm text-gray-500">
            By {creator.slice(0, 6)}...{creator.slice(-4)}
            {royaltyRate > 0 && <span className="ml-2">• {royaltyRate}% Royalty</span>}
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        <div className={`${isExpanded ? '' : 'line-clamp-3'}`}>
          {description}
        </div>
        
        {description.length > 150 && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[var(--primary)] text-sm mt-2"
          >
            {isExpanded ? 'Show less' : 'Show more'}
          </button>
        )}
        
        {error && (
          <div className="mt-[var(--spacing-sm)] text-red-500 text-sm p-[var(--spacing-sm)] bg-red-50 rounded-[var(--radius-sm)]">
            {error}
          </div>
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between items-center">
        {price > 0 && (
          <div className="font-bold">
            {price} ETH
          </div>
        )}
        
        <Button 
          onClick={handleLicense} 
          disabled={isLoading}
          className="bg-[var(--accent)] hover:bg-[var(--accent)]/90"
        >
          {isLoading ? 'Processing...' : 'License Content'}
        </Button>
      </CardFooter>
    </Card>
  );
}
