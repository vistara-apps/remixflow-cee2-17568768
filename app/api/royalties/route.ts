import { NextResponse } from 'next/server';
import { royaltyOperations, usageOperations, remixOperations } from '@/lib/db-schema';

/**
 * API route for royalty operations
 * 
 * GET: Get royalty payments for a user
 * Query parameters:
 * - userId: Wallet address of the user
 * - type: 'creator' or 'remixer' (default: 'creator')
 * 
 * Response:
 * - payments: Array of royalty payments
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type') || 'creator';

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Get royalty payments based on type
    let payments;
    if (type === 'creator') {
      payments = await royaltyOperations.getCreatorRoyaltyPayments(userId);
    } else if (type === 'remixer') {
      payments = await royaltyOperations.getRemixerRoyaltyPayments(userId);
    } else {
      return NextResponse.json({ error: 'Invalid type. Must be "creator" or "remixer"' }, { status: 400 });
    }

    return NextResponse.json({ payments });
  } catch (error) {
    console.error('Royalty error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch royalty payments', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

/**
 * POST: Record usage and process royalty payment
 * Request body:
 * - remixId: ID of the remix
 * - views: Number of views to record
 * - revenue: Revenue generated
 * - transactionHash: Optional blockchain transaction hash
 * 
 * Response:
 * - payment: Processed royalty payment
 * - usage: Updated usage tracking
 */
export async function POST(request: Request) {
  try {
    const { remixId, views, revenue, transactionHash } = await request.json();

    // Validate required fields
    if (!remixId || views === undefined || revenue === undefined) {
      return NextResponse.json({ 
        error: 'Missing required fields', 
        required: ['remixId', 'views', 'revenue'] 
      }, { status: 400 });
    }

    // Update usage tracking
    const usage = await usageOperations.updateUsageTracking(remixId, views, revenue);

    // Process royalty payment if revenue is greater than 0
    let payment = null;
    if (revenue > 0) {
      payment = await royaltyOperations.processRoyaltyPayment(remixId, revenue, transactionHash);
      
      // Update remix revenue
      const remix = await remixOperations.getRemix(remixId);
      await remixOperations.updateRemixRevenue(remixId, remix.revenueGenerated + revenue);
    }

    return NextResponse.json({ 
      payment,
      usage
    });
  } catch (error) {
    console.error('Royalty processing error:', error);
    return NextResponse.json({ 
      error: 'Failed to process royalty payment', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

