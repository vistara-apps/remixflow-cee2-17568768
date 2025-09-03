import { createWalletClient, http, createPublicClient } from 'viem';
import { base } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

/**
 * Blockchain utilities for RemixFlow
 * These functions handle interactions with the Base blockchain
 */

// ABI for the NFT contract (simplified ERC-721 with royalty extension)
export const NFT_CONTRACT_ABI = [
  // ERC-721 standard functions
  {
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    name: 'ownerOf',
    outputs: [{ name: 'owner', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
    ],
    name: 'transferFrom',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // Minting function
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'uri', type: 'string' },
      { name: 'royaltyPercentage', type: 'uint96' },
    ],
    name: 'mint',
    outputs: [{ name: 'tokenId', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // Royalty functions
  {
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    name: 'getRoyaltyInfo',
    outputs: [
      { name: 'receiver', type: 'address' },
      { name: 'royaltyPercentage', type: 'uint96' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  // Licensing functions
  {
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'licensee', type: 'address' },
      { name: 'terms', type: 'string' },
      { name: 'price', type: 'uint256' },
    ],
    name: 'createLicense',
    outputs: [{ name: 'licenseId', type: 'uint256' }],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [{ name: 'licenseId', type: 'uint256' }],
    name: 'getLicenseInfo',
    outputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'licensee', type: 'address' },
      { name: 'terms', type: 'string' },
      { name: 'active', type: 'bool' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
];

// Contract address (would be set in environment variables in production)
export const NFT_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

// Create public client for read operations
export const publicClient = createPublicClient({
  chain: base,
  transport: http(),
});

/**
 * Mint a new NFT for content licensing
 * @param walletClient - Viem wallet client
 * @param to - Address to mint the NFT to
 * @param uri - IPFS URI of the content metadata
 * @param royaltyPercentage - Royalty percentage (0-100)
 * @returns Transaction hash and token ID
 */
export async function mintContentNFT(
  walletClient: any,
  to: string,
  uri: string,
  royaltyPercentage: number
) {
  try {
    // Ensure royalty percentage is valid
    const validRoyaltyPercentage = Math.max(0, Math.min(100, royaltyPercentage));
    
    // Mint the NFT
    const hash = await walletClient.writeContract({
      address: NFT_CONTRACT_ADDRESS as `0x${string}`,
      abi: NFT_CONTRACT_ABI,
      functionName: 'mint',
      args: [to, uri, validRoyaltyPercentage],
    });

    // Wait for transaction to be mined
    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    // Extract token ID from logs (simplified - in production would parse event logs)
    const tokenId = '1'; // Placeholder - would extract from event logs

    return {
      transactionHash: hash,
      tokenId,
    };
  } catch (error) {
    console.error('Error minting NFT:', error);
    throw error;
  }
}

/**
 * Create a license for a content NFT
 * @param walletClient - Viem wallet client
 * @param tokenId - Token ID of the content NFT
 * @param licensee - Address of the licensee
 * @param terms - License terms
 * @param price - License price in wei
 * @returns Transaction hash and license ID
 */
export async function createContentLicense(
  walletClient: any,
  tokenId: string,
  licensee: string,
  terms: string,
  price: bigint
) {
  try {
    // Create the license
    const hash = await walletClient.writeContract({
      address: NFT_CONTRACT_ADDRESS as `0x${string}`,
      abi: NFT_CONTRACT_ABI,
      functionName: 'createLicense',
      args: [tokenId, licensee, terms, price],
      value: price,
    });

    // Wait for transaction to be mined
    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    // Extract license ID from logs (simplified - in production would parse event logs)
    const licenseId = '1'; // Placeholder - would extract from event logs

    return {
      transactionHash: hash,
      licenseId,
    };
  } catch (error) {
    console.error('Error creating license:', error);
    throw error;
  }
}

/**
 * Get royalty information for a content NFT
 * @param tokenId - Token ID of the content NFT
 * @returns Royalty receiver address and percentage
 */
export async function getRoyaltyInfo(tokenId: string) {
  try {
    const [receiver, royaltyPercentage] = await publicClient.readContract({
      address: NFT_CONTRACT_ADDRESS as `0x${string}`,
      abi: NFT_CONTRACT_ABI,
      functionName: 'getRoyaltyInfo',
      args: [tokenId],
    });

    return {
      receiver,
      royaltyPercentage: Number(royaltyPercentage),
    };
  } catch (error) {
    console.error('Error getting royalty info:', error);
    throw error;
  }
}

/**
 * Get license information
 * @param licenseId - License ID
 * @returns License information
 */
export async function getLicenseInfo(licenseId: string) {
  try {
    const [tokenId, licensee, terms, active] = await publicClient.readContract({
      address: NFT_CONTRACT_ADDRESS as `0x${string}`,
      abi: NFT_CONTRACT_ABI,
      functionName: 'getLicenseInfo',
      args: [licenseId],
    });

    return {
      tokenId: tokenId.toString(),
      licensee,
      terms,
      active,
    };
  } catch (error) {
    console.error('Error getting license info:', error);
    throw error;
  }
}

