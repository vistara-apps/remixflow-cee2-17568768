'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { useTokenization } from '@/hooks/useTokenization';

interface TokenMintFormProps {
  contentId?: string;
  variant?: 'licensingDetails';
  onSuccess?: (data: { tokenId: string; transactionHash: string }) => void;
}

export function TokenMintForm({ contentId, variant = 'licensingDetails', onSuccess }: TokenMintFormProps) {
  const { toast } = useToast();
  const { mintContent, licenseContent, isLoading, error } = useTokenization();
  
  const [terms, setTerms] = useState('');
  const [royaltyRate, setRoyaltyRate] = useState(10); // Default 10%
  const [price, setPrice] = useState(0.01); // Default 0.01 ETH
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contentId) {
      toast({
        title: 'Error',
        description: 'No content selected for minting',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Mint the content as an NFT
      const result = await mintContent(contentId, royaltyRate);
      
      if (result) {
        toast({
          title: 'Token Minted Successfully',
          description: `Transaction hash: ${result.transactionHash.slice(0, 10)}...`,
        });
        
        // Create licensing offer in the database
        const response = await fetch('/api/license', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contentId,
            creatorId: window.ethereum?.selectedAddress, // Get connected wallet address
            terms,
            royaltyRate,
            price: price * 1e18, // Convert ETH to wei
          }),
        });
        
        if (!response.ok) {
          throw new Error('Failed to create licensing offer');
        }
        
        // Call onSuccess callback if provided
        if (onSuccess) {
          onSuccess({
            tokenId: result.tokenId,
            transactionHash: result.transactionHash,
          });
        }
      }
    } catch (err) {
      console.error('Error in token minting:', err);
      toast({
        title: 'Minting Failed',
        description: err instanceof Error ? err.message : 'Unknown error occurred',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="bg-[var(--surface)] p-[var(--spacing-lg)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)]">
      <h2 className="text-[var(--heading)] mb-[var(--spacing-md)]">License Your Content</h2>
      
      <form onSubmit={handleSubmit} className="space-y-[var(--spacing-md)]">
        <div>
          <Label htmlFor="terms">License Terms</Label>
          <Textarea 
            id="terms" 
            value={terms} 
            onChange={(e) => setTerms(e.target.value)}
            placeholder="Specify how your content can be used (e.g., 'Commercial use allowed with attribution')"
            className="min-h-[100px]"
          />
        </div>
        
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea 
            id="description" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Additional details about your content and licensing"
            className="min-h-[80px]"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-[var(--spacing-md)]">
          <div>
            <Label htmlFor="royalty">Royalty Rate (%)</Label>
            <Input 
              id="royalty" 
              type="number" 
              min="0"
              max="100"
              step="0.1"
              value={royaltyRate} 
              onChange={(e) => setRoyaltyRate(Number(e.target.value))} 
            />
            <p className="text-sm text-gray-500 mt-1">Percentage you earn from remixes</p>
          </div>
          
          <div>
            <Label htmlFor="price">License Price (ETH)</Label>
            <Input 
              id="price" 
              type="number"
              min="0"
              step="0.001"
              value={price} 
              onChange={(e) => setPrice(Number(e.target.value))} 
            />
            <p className="text-sm text-gray-500 mt-1">Cost to license your content</p>
          </div>
        </div>
        
        {error && (
          <div className="text-red-500 text-sm p-[var(--spacing-sm)] bg-red-50 rounded-[var(--radius-sm)]">
            {error}
          </div>
        )}
        
        <Button 
          type="submit" 
          disabled={isLoading || !contentId}
          className="w-full bg-[var(--primary)] hover:bg-[var(--primary)]/90"
        >
          {isLoading ? 'Processing...' : 'Mint & License Content'}
        </Button>
      </form>
    </div>
  );
}
