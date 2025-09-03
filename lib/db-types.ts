/**
 * Database types for RemixFlow
 * These types define the structure of the database tables
 */

/**
 * User entity
 */
export interface User {
  userId: string; // Wallet address
  username: string;
  email: string | null;
  createdAt: string;
}

/**
 * Content piece entity
 */
export interface ContentPiece {
  contentId: string;
  uploaderId: string;
  title: string;
  description: string | null;
  url: string;
  storageType: 'ipfs' | 'arweave' | 'other';
  isLicensed: boolean;
  royaltyPercentage: number | null;
  assetTokenId: string | null;
  createdAt: string;
}

/**
 * Remix entity
 */
export interface Remix {
  remixId: string;
  originalContentId: string;
  remixerId: string;
  title: string;
  url: string;
  revenueGenerated: number;
  createdAt: string;
}

/**
 * Licensing offer entity
 */
export interface LicensingOffer {
  offerId: string;
  contentId: string;
  creatorId: string;
  terms: string;
  royaltyRate: number;
  price: number;
  createdAt: string;
}

/**
 * Usage tracking entity
 */
export interface UsageTracking {
  trackingId: string;
  remixId: string;
  views: number;
  revenue: number;
  lastUpdated: string;
}

/**
 * Royalty payment entity
 */
export interface RoyaltyPayment {
  paymentId: string;
  remixId: string;
  originalCreatorId: string;
  remixerId: string;
  amount: number;
  timestamp: string;
  transactionHash: string | null;
}

