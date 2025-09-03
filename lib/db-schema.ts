import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import {
  User,
  ContentPiece,
  Remix,
  LicensingOffer,
  UsageTracking,
  RoyaltyPayment
} from './db-types';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * User operations
 */
export const userOperations = {
  /**
   * Get a user by ID
   * @param userId - User ID (wallet address)
   * @returns User object
   */
  async getUser(userId: string): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('userId', userId)
      .single();
    
    if (error) throw error;
    return data as User;
  },
  
  /**
   * Create a new user
   * @param user - User object
   * @returns Created user
   */
  async createUser(user: Omit<User, 'createdAt'>): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert([{
        ...user,
        createdAt: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data as User;
  },
  
  /**
   * Update a user
   * @param userId - User ID (wallet address)
   * @param updates - User updates
   * @returns Updated user
   */
  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('userId', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data as User;
  }
};

/**
 * Content operations
 */
export const contentOperations = {
  /**
   * Get a content piece by ID
   * @param contentId - Content ID
   * @returns Content piece
   */
  async getContent(contentId: string): Promise<ContentPiece> {
    const { data, error } = await supabase
      .from('content_pieces')
      .select('*')
      .eq('contentId', contentId)
      .single();
    
    if (error) throw error;
    return data as ContentPiece;
  },
  
  /**
   * Get content pieces by user ID
   * @param userId - User ID (wallet address)
   * @returns Array of content pieces
   */
  async getUserContent(userId: string): Promise<ContentPiece[]> {
    const { data, error } = await supabase
      .from('content_pieces')
      .select('*')
      .eq('uploaderId', userId)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data as ContentPiece[];
  },
  
  /**
   * Get licensed content pieces
   * @returns Array of licensed content pieces
   */
  async getLicensedContent(): Promise<ContentPiece[]> {
    const { data, error } = await supabase
      .from('content_pieces')
      .select('*')
      .eq('isLicensed', true)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data as ContentPiece[];
  },
  
  /**
   * Create a new content piece
   * @param content - Content piece object
   * @returns Created content piece
   */
  async createContent(content: Omit<ContentPiece, 'contentId' | 'createdAt'>): Promise<ContentPiece> {
    const contentId = uuidv4();
    
    const { data, error } = await supabase
      .from('content_pieces')
      .insert([{
        contentId,
        ...content,
        createdAt: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data as ContentPiece;
  },
  
  /**
   * Update a content piece
   * @param contentId - Content ID
   * @param updates - Content updates
   * @returns Updated content piece
   */
  async updateContent(contentId: string, updates: Partial<ContentPiece>): Promise<ContentPiece> {
    const { data, error } = await supabase
      .from('content_pieces')
      .update(updates)
      .eq('contentId', contentId)
      .select()
      .single();
    
    if (error) throw error;
    return data as ContentPiece;
  }
};

/**
 * Remix operations
 */
export const remixOperations = {
  /**
   * Get a remix by ID
   * @param remixId - Remix ID
   * @returns Remix object
   */
  async getRemix(remixId: string): Promise<Remix> {
    const { data, error } = await supabase
      .from('remixes')
      .select('*')
      .eq('remixId', remixId)
      .single();
    
    if (error) throw error;
    return data as Remix;
  },
  
  /**
   * Get remixes by user ID
   * @param userId - User ID (wallet address)
   * @returns Array of remixes
   */
  async getUserRemixes(userId: string): Promise<Remix[]> {
    const { data, error } = await supabase
      .from('remixes')
      .select('*')
      .eq('remixerId', userId)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data as Remix[];
  },
  
  /**
   * Get remixes of a content piece
   * @param contentId - Content ID
   * @returns Array of remixes
   */
  async getContentRemixes(contentId: string): Promise<Remix[]> {
    const { data, error } = await supabase
      .from('remixes')
      .select('*')
      .eq('originalContentId', contentId)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data as Remix[];
  },
  
  /**
   * Create a new remix
   * @param remix - Remix object
   * @returns Created remix
   */
  async createRemix(remix: Omit<Remix, 'remixId' | 'revenueGenerated' | 'createdAt'>): Promise<Remix> {
    const remixId = uuidv4();
    
    const { data, error } = await supabase
      .from('remixes')
      .insert([{
        remixId,
        ...remix,
        revenueGenerated: 0,
        createdAt: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data as Remix;
  },
  
  /**
   * Update remix revenue
   * @param remixId - Remix ID
   * @param revenue - New revenue amount
   * @returns Updated remix
   */
  async updateRemixRevenue(remixId: string, revenue: number): Promise<Remix> {
    const { data, error } = await supabase
      .from('remixes')
      .update({ revenueGenerated: revenue })
      .eq('remixId', remixId)
      .select()
      .single();
    
    if (error) throw error;
    return data as Remix;
  }
};

/**
 * Licensing operations
 */
export const licensingOperations = {
  /**
   * Get a licensing offer by ID
   * @param offerId - Offer ID
   * @returns Licensing offer
   */
  async getLicensingOffer(offerId: string): Promise<LicensingOffer> {
    const { data, error } = await supabase
      .from('licensing_offers')
      .select('*')
      .eq('offerId', offerId)
      .single();
    
    if (error) throw error;
    return data as LicensingOffer;
  },
  
  /**
   * Get licensing offers for a content piece
   * @param contentId - Content ID
   * @returns Array of licensing offers
   */
  async getContentLicensingOffers(contentId: string): Promise<LicensingOffer[]> {
    const { data, error } = await supabase
      .from('licensing_offers')
      .select('*')
      .eq('contentId', contentId)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data as LicensingOffer[];
  },
  
  /**
   * Create a new licensing offer
   * @param offer - Licensing offer object
   * @returns Created licensing offer
   */
  async createLicensingOffer(offer: Omit<LicensingOffer, 'offerId' | 'createdAt'>): Promise<LicensingOffer> {
    const offerId = uuidv4();
    
    const { data, error } = await supabase
      .from('licensing_offers')
      .insert([{
        offerId,
        ...offer,
        createdAt: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data as LicensingOffer;
  }
};

/**
 * Usage tracking operations
 */
export const usageOperations = {
  /**
   * Get usage tracking for a remix
   * @param remixId - Remix ID
   * @returns Usage tracking object
   */
  async getUsageTracking(remixId: string): Promise<UsageTracking> {
    const { data, error } = await supabase
      .from('usage_tracking')
      .select('*')
      .eq('remixId', remixId)
      .single();
    
    if (error) {
      // If no tracking exists yet, create a new one
      if (error.code === 'PGRST116') {
        return this.createUsageTracking(remixId);
      }
      throw error;
    }
    
    return data as UsageTracking;
  },
  
  /**
   * Create usage tracking for a remix
   * @param remixId - Remix ID
   * @returns Created usage tracking
   */
  async createUsageTracking(remixId: string): Promise<UsageTracking> {
    const trackingId = uuidv4();
    
    const { data, error } = await supabase
      .from('usage_tracking')
      .insert([{
        trackingId,
        remixId,
        views: 0,
        revenue: 0,
        lastUpdated: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data as UsageTracking;
  },
  
  /**
   * Update usage tracking for a remix
   * @param remixId - Remix ID
   * @param views - Additional views
   * @param revenue - Additional revenue
   * @returns Updated usage tracking
   */
  async updateUsageTracking(remixId: string, views: number, revenue: number): Promise<UsageTracking> {
    let tracking: UsageTracking;
    
    try {
      tracking = await this.getUsageTracking(remixId);
    } catch (error) {
      tracking = await this.createUsageTracking(remixId);
    }
    
    const { data, error } = await supabase
      .from('usage_tracking')
      .update({
        views: tracking.views + views,
        revenue: tracking.revenue + revenue,
        lastUpdated: new Date().toISOString()
      })
      .eq('trackingId', tracking.trackingId)
      .select()
      .single();
    
    if (error) throw error;
    return data as UsageTracking;
  }
};

/**
 * Royalty payment operations
 */
export const royaltyOperations = {
  /**
   * Get royalty payments for a creator
   * @param creatorId - Creator ID (wallet address)
   * @returns Array of royalty payments
   */
  async getCreatorRoyaltyPayments(creatorId: string): Promise<RoyaltyPayment[]> {
    const { data, error } = await supabase
      .from('royalty_payments')
      .select('*')
      .eq('originalCreatorId', creatorId)
      .order('timestamp', { ascending: false });
    
    if (error) throw error;
    return data as RoyaltyPayment[];
  },
  
  /**
   * Get royalty payments for a remixer
   * @param remixerId - Remixer ID (wallet address)
   * @returns Array of royalty payments
   */
  async getRemixerRoyaltyPayments(remixerId: string): Promise<RoyaltyPayment[]> {
    const { data, error } = await supabase
      .from('royalty_payments')
      .select('*')
      .eq('remixerId', remixerId)
      .order('timestamp', { ascending: false });
    
    if (error) throw error;
    return data as RoyaltyPayment[];
  },
  
  /**
   * Create a royalty payment
   * @param payment - Royalty payment object
   * @returns Created royalty payment
   */
  async createRoyaltyPayment(payment: Omit<RoyaltyPayment, 'paymentId' | 'timestamp'>): Promise<RoyaltyPayment> {
    const paymentId = uuidv4();
    
    const { data, error } = await supabase
      .from('royalty_payments')
      .insert([{
        paymentId,
        ...payment,
        timestamp: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data as RoyaltyPayment;
  }
};

