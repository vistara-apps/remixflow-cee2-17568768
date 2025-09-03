'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { formatAddress } from '@/lib/utils';

interface UserProfileProps {
  userId?: string;
}

interface UserData {
  userId: string;
  username: string;
  email: string | null;
  createdAt: string;
  content?: Array<{
    contentId: string;
    title: string;
    url: string;
    isLicensed: boolean;
  }>;
  remixes?: Array<{
    remixId: string;
    title: string;
    url: string;
    revenueGenerated: number;
  }>;
}

export function UserProfile({ userId }: UserProfileProps) {
  const { address } = useAccount();
  const { toast } = useToast();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');

  const effectiveUserId = userId || address;

  useEffect(() => {
    if (!effectiveUserId) return;
    fetchUserData();
  }, [effectiveUserId]);

  const fetchUserData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/user?userId=${effectiveUserId}&include=content,remixes`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }
      
      const data = await response.json();
      setUserData(data);
      setUsername(data.user.username || '');
      setEmail(data.user.email || '');
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch user data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const response = await fetch('/api/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: effectiveUserId,
          username,
          email: email || null,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      
      const data = await response.json();
      setUserData((prev) => prev ? { ...prev, ...data.user } : data.user);
      setIsEditing(false);
      
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully',
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    }
  };

  if (isLoading && !userData) {
    return (
      <div className="space-y-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>User Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40 flex items-center justify-center">
              <p>Loading user profile...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="space-y-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>User Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40 flex items-center justify-center">
              <p>No user data available. Please connect your wallet.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-[var(--spacing-lg)]">
      <Card className="shadow-[var(--shadow-card)]">
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-[var(--spacing-md)]">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                />
              </div>
              
              <div className="flex gap-[var(--spacing-sm)]">
                <Button onClick={handleSaveProfile}>Save Profile</Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-[var(--spacing-md)]">
              <div>
                <div className="text-sm text-gray-500">Wallet Address</div>
                <div>{formatAddress(userData.userId, 8)}</div>
              </div>
              
              <div>
                <div className="text-sm text-gray-500">Username</div>
                <div>{userData.user?.username || 'Not set'}</div>
              </div>
              
              <div>
                <div className="text-sm text-gray-500">Email</div>
                <div>{userData.user?.email || 'Not set'}</div>
              </div>
              
              {effectiveUserId === address && (
                <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>My Content</CardTitle>
          </CardHeader>
          <CardContent>
            {userData.content && userData.content.length > 0 ? (
              <ul className="space-y-[var(--spacing-sm)]">
                {userData.content.map((item) => (
                  <li key={item.contentId} className="flex justify-between items-center">
                    <div>
                      <div>{item.title}</div>
                      <div className="text-sm text-gray-500">
                        {item.isLicensed ? 'Licensed' : 'Not Licensed'}
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">View</a>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No content uploaded yet.</p>
            )}
          </CardContent>
        </Card>
        
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>My Remixes</CardTitle>
          </CardHeader>
          <CardContent>
            {userData.remixes && userData.remixes.length > 0 ? (
              <ul className="space-y-[var(--spacing-sm)]">
                {userData.remixes.map((item) => (
                  <li key={item.remixId} className="flex justify-between items-center">
                    <div>
                      <div>{item.title}</div>
                      <div className="text-sm text-gray-500">
                        Revenue: {item.revenueGenerated.toFixed(4)} ETH
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">View</a>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No remixes created yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

