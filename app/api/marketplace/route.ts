import { NextResponse } from 'next/server';
import { contentOperations, licensingOperations } from '@/lib/db-schema';

/**
 * API route for marketplace operations
 * 
 * GET: Get licensed content for the marketplace
 * Query parameters:
 * - page: Page number (default: 1)
 * - limit: Number of items per page (default: 10)
 * - creator: Filter by creator ID (optional)
 * 
 * Response:
 * - items: Array of marketplace items (licensed content with offers)
 * - pagination: Pagination information
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const creator = searchParams.get('creator');

    // Get licensed content
    const licensedContent = await contentOperations.getLicensedContent();
    
    // Filter by creator if specified
    const filteredContent = creator 
      ? licensedContent.filter(content => content.uploaderId === creator)
      : licensedContent;

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedContent = filteredContent.slice(startIndex, endIndex);

    // Get licensing offers for each content piece
    const marketplaceItems = await Promise.all(
      paginatedContent.map(async (content) => {
        const offers = await licensingOperations.getContentLicensingOffers(content.contentId);
        return {
          content,
          offers
        };
      })
    );

    return NextResponse.json({
      items: marketplaceItems,
      pagination: {
        total: filteredContent.length,
        page,
        limit,
        totalPages: Math.ceil(filteredContent.length / limit)
      }
    });
  } catch (error) {
    console.error('Marketplace error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch marketplace items', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

