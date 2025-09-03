import { NextResponse } from 'next/server';
import { userOperations, contentOperations, remixOperations } from '@/lib/db-schema';

/**
 * API route for user operations
 * 
 * GET: Get user profile and content
 * Query parameters:
 * - userId: Wallet address of the user
 * - include: Comma-separated list of related data to include (content, remixes)
 * 
 * Response:
 * - user: User profile
 * - content: User's content (if requested)
 * - remixes: User's remixes (if requested)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const include = searchParams.get('include')?.split(',') || [];

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Get user profile
    let user;
    try {
      user = await userOperations.getUser(userId);
    } catch (error) {
      // User doesn't exist yet, return empty profile
      user = {
        userId,
        username: '',
        email: null,
        createdAt: new Date().toISOString()
      };
    }

    // Get related data if requested
    const response: any = { user };

    if (include.includes('content')) {
      response.content = await contentOperations.getUserContent(userId);
    }

    if (include.includes('remixes')) {
      response.remixes = await remixOperations.getUserRemixes(userId);
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('User error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch user data', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

/**
 * POST: Create or update user profile
 * Request body:
 * - userId: Wallet address of the user
 * - username: Username
 * - email: Optional email
 * 
 * Response:
 * - user: Updated user profile
 */
export async function POST(request: Request) {
  try {
    const { userId, username, email } = await request.json();

    // Validate required fields
    if (!userId || !username) {
      return NextResponse.json({ 
        error: 'Missing required fields', 
        required: ['userId', 'username'] 
      }, { status: 400 });
    }

    // Check if user exists
    let user;
    try {
      user = await userOperations.getUser(userId);
      
      // Update existing user
      user = await userOperations.updateUser(userId, { username, email });
    } catch (error) {
      // Create new user
      user = await userOperations.createUser({
        userId,
        username,
        email
      });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('User update error:', error);
    return NextResponse.json({ 
      error: 'Failed to update user profile', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

