import { NextResponse } from 'next/server';
import { remixOperations, contentOperations } from '@/lib/db-schema';

/**
 * API route for remix operations
 * 
 * GET: Get remix details
 * Query parameters:
 * - remixId: ID of the remix
 * - contentId: ID of the original content (to get all remixes)
 * 
 * Response:
 * - remix: Remix object (if remixId is provided)
 * - remixes: Array of remixes (if contentId is provided)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const remixId = searchParams.get('remixId');
    const contentId = searchParams.get('contentId');

    if (remixId) {
      // Get specific remix
      const remix = await remixOperations.getRemix(remixId);
      return NextResponse.json({ remix });
    } else if (contentId) {
      // Get all remixes for a content piece
      const remixes = await remixOperations.getContentRemixes(contentId);
      return NextResponse.json({ remixes });
    } else {
      return NextResponse.json({ error: 'Either remixId or contentId is required' }, { status: 400 });
    }
  } catch (error) {
    console.error('Remix error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch remix data', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

/**
 * POST: Create a new remix
 * Request body:
 * - originalContentId: ID of the original content
 * - remixerId: ID of the remixer (wallet address)
 * - title: Remix title
 * - url: Remix URL
 * 
 * Response:
 * - remix: Created remix
 */
export async function POST(request: Request) {
  try {
    const { originalContentId, remixerId, title, url } = await request.json();

    // Validate required fields
    if (!originalContentId || !remixerId || !title || !url) {
      return NextResponse.json({ 
        error: 'Missing required fields', 
        required: ['originalContentId', 'remixerId', 'title', 'url'] 
      }, { status: 400 });
    }

    // Verify content exists
    await contentOperations.getContent(originalContentId);

    // Create remix
    const remix = await remixOperations.createRemix({
      originalContentId,
      remixerId,
      title,
      url
    });

    return NextResponse.json({ remix });
  } catch (error) {
    console.error('Remix creation error:', error);
    return NextResponse.json({ 
      error: 'Failed to create remix', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

