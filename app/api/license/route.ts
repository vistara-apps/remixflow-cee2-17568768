import { NextResponse } from 'next/server';
import { licensingOperations, contentOperations } from '@/lib/db-schema';

/**
 * API route for content licensing
 * 
 * GET: Get licensing offers for a content piece
 * Query parameters:
 * - contentId: ID of the content piece
 * 
 * Response:
 * - offers: Array of licensing offers
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const contentId = searchParams.get('contentId');
    const offerId = searchParams.get('offerId');

    if (offerId) {
      // Get specific licensing offer
      const offer = await licensingOperations.getLicensingOffer(offerId);
      return NextResponse.json({ offer });
    } else if (contentId) {
      // Get licensing offers for content
      const offers = await licensingOperations.getContentLicensingOffers(contentId);
      return NextResponse.json({ offers });
    } else {
      return NextResponse.json({ error: 'Either contentId or offerId is required' }, { status: 400 });
    }
  } catch (error) {
    console.error('License error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch licensing offers', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

/**
 * POST: Create a new licensing offer
 * Request body:
 * - contentId: ID of the content piece
 * - creatorId: ID of the creator (wallet address)
 * - terms: Licensing terms
 * - royaltyRate: Royalty rate (percentage)
 * - price: License price (in wei)
 * 
 * Response:
 * - offer: Created licensing offer
 */
export async function POST(request: Request) {
  try {
    const { contentId, creatorId, terms, royaltyRate, price } = await request.json();

    // Validate required fields
    if (!contentId || !creatorId || !terms || royaltyRate === undefined || price === undefined) {
      return NextResponse.json({ 
        error: 'Missing required fields', 
        required: ['contentId', 'creatorId', 'terms', 'royaltyRate', 'price'] 
      }, { status: 400 });
    }

    // Validate royalty rate
    if (royaltyRate < 0 || royaltyRate > 100) {
      return NextResponse.json({ 
        error: 'Invalid royalty rate. Must be between 0 and 100' 
      }, { status: 400 });
    }

    // Validate price
    if (price < 0) {
      return NextResponse.json({ 
        error: 'Invalid price. Must be greater than or equal to 0' 
      }, { status: 400 });
    }

    // Verify content exists and creator is the owner
    const content = await contentOperations.getContent(contentId);
    
    if (content.uploaderId !== creatorId) {
      return NextResponse.json({ 
        error: 'Only the content owner can create licensing offers' 
      }, { status: 403 });
    }

    // Create licensing offer
    const offer = await licensingOperations.createLicensingOffer({
      contentId,
      creatorId,
      terms,
      royaltyRate,
      price
    });

    // Update content to mark as licensed
    await contentOperations.updateContent(contentId, {
      isLicensed: true,
      royaltyPercentage: royaltyRate
    });

    return NextResponse.json({ offer });
  } catch (error) {
    console.error('License creation error:', error);
    return NextResponse.json({ 
      error: 'Failed to create licensing offer', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

