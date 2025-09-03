import { royaltyOperations, usageOperations, remixOperations, contentOperations } from './db-schema';
import { getRoyaltyInfo } from './blockchain';

/**
 * Royalty utilities for RemixFlow
 * These functions handle royalty calculations and payments
 */

/**
 * Calculate royalty amount based on revenue and royalty percentage
 * @param revenue - Revenue amount
 * @param royaltyPercentage - Royalty percentage (0-100)
 * @returns Royalty amount
 */
export function calculateRoyaltyAmount(revenue: number, royaltyPercentage: number): number {
  // Ensure royalty percentage is valid
  const validRoyaltyPercentage = Math.max(0, Math.min(100, royaltyPercentage));
  
  // Calculate royalty amount
  return (revenue * validRoyaltyPercentage) / 100;
}

/**
 * Process royalty payment for a remix
 * @param remixId - ID of the remix
 * @param revenue - Revenue amount
 * @param transactionHash - Optional blockchain transaction hash
 * @returns Processed royalty payment
 */
export async function processRoyaltyPayment(remixId: string, revenue: number, transactionHash?: string) {
  // Get the remix
  const remix = await remixOperations.getRemix(remixId);
  
  // Get the original content
  const content = await contentOperations.getContent(remix.originalContentId);
  
  // Calculate royalty amount
  const royaltyAmount = calculateRoyaltyAmount(revenue, content.royaltyPercentage || 0);
  
  // Create royalty payment record
  const payment = await royaltyOperations.createRoyaltyPayment({
    remixId,
    originalCreatorId: content.uploaderId,
    remixerId: remix.remixerId,
    amount: royaltyAmount,
    transactionHash: transactionHash || null
  });
  
  // Update usage tracking
  await usageOperations.updateUsageTracking(remixId, 0, revenue);
  
  // Update remix revenue
  await remixOperations.updateRemixRevenue(remixId, remix.revenueGenerated + revenue);
  
  return payment;
}

/**
 * Get royalty information for a content piece
 * @param contentId - ID of the content piece
 * @returns Royalty information
 */
export async function getContentRoyaltyInfo(contentId: string) {
  // Get content from database
  const content = await contentOperations.getContent(contentId);
  
  // If content has a token ID, get royalty info from blockchain
  if (content.assetTokenId) {
    try {
      const onChainRoyaltyInfo = await getRoyaltyInfo(content.assetTokenId);
      
      return {
        receiver: onChainRoyaltyInfo.receiver,
        royaltyPercentage: onChainRoyaltyInfo.royaltyPercentage,
        contentId,
        tokenId: content.assetTokenId
      };
    } catch (error) {
      console.error('Error getting on-chain royalty info:', error);
    }
  }
  
  // Fall back to database royalty info
  return {
    receiver: content.uploaderId,
    royaltyPercentage: content.royaltyPercentage || 0,
    contentId,
    tokenId: content.assetTokenId
  };
}

/**
 * Get royalty statistics for a content creator
 * @param creatorId - ID of the content creator
 * @returns Royalty statistics
 */
export async function getCreatorRoyaltyStats(creatorId: string) {
  // Get all royalty payments for the creator
  const payments = await royaltyOperations.getCreatorRoyaltyPayments(creatorId);
  
  // Calculate total royalties earned
  const totalRoyalties = payments.reduce((total, payment) => total + payment.amount, 0);
  
  // Group payments by remix
  const paymentsByRemix: Record<string, number> = {};
  payments.forEach(payment => {
    if (!paymentsByRemix[payment.remixId]) {
      paymentsByRemix[payment.remixId] = 0;
    }
    paymentsByRemix[payment.remixId] += payment.amount;
  });
  
  // Get top performing remixes
  const topRemixes = Object.entries(paymentsByRemix)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([remixId, amount]) => ({ remixId, amount }));
  
  return {
    totalRoyalties,
    paymentCount: payments.length,
    topRemixes,
    recentPayments: payments.slice(0, 10)
  };
}

