'use client';

import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <AppShell>
      <div className="space-y-[var(--spacing-xl)]">
        {/* Hero Section */}
        <section className="text-center py-[var(--spacing-xl)]">
          <h1 className="text-[var(--display)] mb-[var(--spacing-md)]">
            Automagically Remix and Monetize Your Content
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-[var(--spacing-lg)]">
            RemixFlow helps creators automatically generate content snippets from existing material and manage monetization for remixes via tokenized licensing.
          </p>
          <div className="flex flex-col sm:flex-row gap-[var(--spacing-md)] justify-center">
            <Button asChild size="lg">
              <Link href="/upload">Upload Content</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/marketplace">Browse Marketplace</Link>
            </Button>
          </div>
        </section>
        
        {/* Features Section */}
        <section>
          <h2 className="text-3xl font-bold text-center mb-[var(--spacing-lg)]">
            Core Features
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--spacing-lg)]">
            <Card className="shadow-[var(--shadow-card)]">
              <CardHeader>
                <CardTitle>Automated Snippet Generation</CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Upload longer video or audio content and let our AI analyze and automatically generate short, shareable clips based on key moments or user-defined parameters.
                </p>
              </CardContent>
            </Card>
            
            <Card className="shadow-[var(--shadow-card)]">
              <CardHeader>
                <CardTitle>Tokenized Content Licensing</CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Mint your original content pieces as NFTs, setting specific licensing terms and royalty rates for remixes. Our marketplace allows others to discover and use these licensed assets.
                </p>
              </CardContent>
            </Card>
            
            <Card className="shadow-[var(--shadow-card)]">
              <CardHeader>
                <CardTitle>Usage-Based Royalty Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  When content is remixed and monetized through the platform, RemixFlow automatically tracks usage and distributes earned revenue back to the original content owner.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
        
        {/* How It Works Section */}
        <section>
          <h2 className="text-3xl font-bold text-center mb-[var(--spacing-lg)]">
            How It Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-[var(--spacing-md)]">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-2xl font-bold mx-auto mb-[var(--spacing-sm)]">
                1
              </div>
              <h3 className="text-xl font-semibold mb-[var(--spacing-xs)]">Upload</h3>
              <p className="text-gray-600">
                Upload your original video or audio content to the platform.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-2xl font-bold mx-auto mb-[var(--spacing-sm)]">
                2
              </div>
              <h3 className="text-xl font-semibold mb-[var(--spacing-xs)]">Generate</h3>
              <p className="text-gray-600">
                AI automatically generates short, engaging snippets from your content.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-2xl font-bold mx-auto mb-[var(--spacing-sm)]">
                3
              </div>
              <h3 className="text-xl font-semibold mb-[var(--spacing-xs)]">License</h3>
              <p className="text-gray-600">
                Set licensing terms and mint your content as a tokenized asset.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-2xl font-bold mx-auto mb-[var(--spacing-sm)]">
                4
              </div>
              <h3 className="text-xl font-semibold mb-[var(--spacing-xs)]">Earn</h3>
              <p className="text-gray-600">
                Earn royalties automatically when others use and remix your content.
              </p>
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="bg-[var(--primary)]/10 p-[var(--spacing-xl)] rounded-[var(--radius-lg)] text-center">
          <h2 className="text-3xl font-bold mb-[var(--spacing-md)]">
            Ready to Start Monetizing Your Content?
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-[var(--spacing-lg)]">
            Join RemixFlow today and transform how you create, share, and monetize your content.
          </p>
          <Button asChild size="lg">
            <Link href="/upload">Get Started Now</Link>
          </Button>
        </section>
      </div>
    </AppShell>
  );
}

