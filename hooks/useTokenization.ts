'use client';

import { useState } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import { mintContentNFT, createContentLicense } from '@/lib/blockchain';
import { contentOperations, licensingOperations } from '@/lib/db-schema';

/**
 * Custom hook for tokenized content licensing
 * Provides functions for minting NFTs and creating licenses
 */
export function useTokenization() {
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Mint a new NFT for content licensing
   * @param contentId - ID of the content piece
   * @param royaltyPercentage - Royalty percentage (0-100)
   * @returns Transaction hash and token ID
   */
  const mintContent = async (contentId: string, royaltyPercentage: number) => {
    if (!address || !walletClient) {
      setError('Wallet not connected');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get content from database
      const content = await contentOperations.getContent(contentId);

      // Create metadata for the NFT
      const metadata = {
        name: content.title,
        description: content.description || '',
        image: content.url,
        external_url: content.url,
        attributes: [
          {
            trait_type: 'Creator',
            value: content.uploaderId,
          },
          {
            trait_type: 'Content Type',
            value: content.url.split('.').pop() || 'unknown',
          },
          {
            trait_type: 'Royalty Percentage',
            value: royaltyPercentage.toString(),
          },
        ],
      };

      // Upload metadata to IPFS (in production, would use Pinata)
      // For now, we'll use a placeholder URI
      const metadataUri = `ipfs://placeholder/${contentId}`;

      // Mint the NFT
      const result = await mintContentNFT(
        walletClient,
        address,
        metadataUri,
        royaltyPercentage
      );

      // Update content in database
      await contentOperations.updateContent(contentId, {
        isLicensed: true,
        royaltyPercentage,
        assetTokenId: result.tokenId,
      });

      return result;
    } catch (err) {
      console.error('Error minting content:', err);
      setError(err instanceof Error ? err.message : 'Unknown error minting content');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Create a license for content
   * @param offerId - ID of the licensing offer
   * @returns Transaction hash and license ID
   */
  const licenseContent = async (offerId: string) => {
    if (!address || !walletClient) {
      setError('Wallet not connected');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get licensing offer from database
      const offer = await licensingOperations.getLicensingOffer(offerId);

      // Get content from database
      const content = await contentOperations.getContent(offer.contentId);

      if (!content.assetTokenId) {
        setError('Content is not tokenized');
        return null;
      }

      // Create the license on-chain
      const result = await createContentLicense(
        walletClient,
        content.assetTokenId,
        address,
        offer.terms,
        BigInt(offer.price)
      );

      return result;
    } catch (err) {
      console.error('Error licensing content:', err);
      setError(err instanceof Error ? err.message : 'Unknown error licensing content');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    mintContent,
    licenseContent,
    isLoading,
    error,
  };
}

