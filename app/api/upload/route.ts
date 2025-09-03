import { NextResponse } from 'next/server';
import { contentOperations } from '@/lib/db-schema';

/**
 * API route for content upload
 * 
 * POST: Upload content to IPFS and create a content piece
 * Request body (multipart/form-data):
 * - file: Content file
 * - title: Content title
 * - description: Content description (optional)
 * - userId: User ID (wallet address)
 * 
 * Response:
 * - ipfsHash: IPFS hash of the uploaded content
 * - contentId: ID of the created content piece
 * - url: URL of the uploaded content
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string || null;
    const userId = formData.get('userId') as string;

    // Validate required fields
    if (!file || !title || !userId) {
      return NextResponse.json({ 
        error: 'Missing required fields', 
        required: ['file', 'title', 'userId'] 
      }, { status: 400 });
    }

    // Upload to IPFS (using Pinata)
    // In a production environment, you would use the Pinata SDK or API
    // For this implementation, we'll simulate the upload
    
    // Simulate IPFS upload
    const ipfsHash = `ipfs-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
    const ipfsUrl = `https://ipfs.io/ipfs/${ipfsHash}`;

    // Create content piece in database
    const content = await contentOperations.createContent({
      uploaderId: userId,
      title,
      description,
      url: ipfsUrl,
      storageType: 'ipfs',
      isLicensed: false,
      royaltyPercentage: null,
      assetTokenId: null
    });

    return NextResponse.json({
      ipfsHash,
      contentId: content.contentId,
      url: ipfsUrl
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ 
      error: 'Failed to upload content', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

