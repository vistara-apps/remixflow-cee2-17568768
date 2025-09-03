'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount } from 'wagmi';
import { AppShell } from '@/components/AppShell';
import { FileUpload } from '@/components/FileUpload';
import { SnippetCard } from '@/components/SnippetCard';
import { TokenMintForm } from '@/components/TokenMintForm';
import { WalletConnector } from '@/components/WalletConnector';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';

export default function UploadPage() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const { toast } = useToast();
  const [snippets, setSnippets] = useState<Array<{ title: string; url: string; contentId?: string }>>([]);
  const [contentId, setContentId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadStep, setUploadStep] = useState<'upload' | 'snippets' | 'license'>('upload');

  const handleUpload = async (file: File) => {
    if (!address) {
      toast({
        title: 'Wallet Not Connected',
        description: 'Please connect your wallet to upload content',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    try {
      // Create form data with file and user ID
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', file.name);
      formData.append('userId', address);

      // Upload to API
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      
      if (!res.ok) {
        throw new Error('Upload failed');
      }
      
      const { ipfsHash, contentId, url } = await res.json();
      setContentId(contentId);
      
      toast({
        title: 'Upload Successful',
        description: `Your content has been uploaded to IPFS with hash: ${ipfsHash.slice(0, 8)}...`,
      });
      
      // Move to snippet generation step
      setUploadStep('snippets');
      
      // Generate snippets
      await generateSnippets(url, contentId);
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload Failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const generateSnippets = async (contentUrl: string, contentId: string) => {
    setIsGenerating(true);
    try {
      const genRes = await fetch('/api/generate-snippets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          contentUrl, 
          contentId,
          userId: address,
          parameters: {
            count: 3,
            length: 'short',
            style: 'engaging'
          }
        }),
      });
      
      if (!genRes.ok) {
        throw new Error('Snippet generation failed');
      }
      
      const { snippets } = await genRes.json();
      setSnippets(snippets);
      
      toast({
        title: 'Snippets Generated',
        description: `${snippets.length} snippets have been generated from your content`,
      });
    } catch (error) {
      console.error('Snippet generation error:', error);
      toast({
        title: 'Snippet Generation Failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMintSuccess = () => {
    toast({
      title: 'Content Licensed',
      description: 'Your content has been successfully licensed and is now available in the marketplace',
    });
    
    // Redirect to profile page
    router.push('/profile');
  };

  const renderUploadStep = () => {
    return (
      <Card className="shadow-[var(--shadow-card)]">
        <CardHeader>
          <CardTitle>Upload Content</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload 
            onUpload={handleUpload} 
            isLoading={isUploading}
          />
        </CardContent>
      </Card>
    );
  };

  const renderSnippetsStep = () => {
    return (
      <div className="space-y-[var(--spacing-md)]">
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Generated Snippets</CardTitle>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="h-40 flex items-center justify-center">
                <p>Generating snippets...</p>
              </div>
            ) : snippets.length > 0 ? (
              <div className="space-y-[var(--spacing-md)]">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--spacing-md)]">
                  {snippets.map((snippet, i) => (
                    <SnippetCard 
                      key={i} 
                      title={snippet.title} 
                      url={snippet.url} 
                    />
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button onClick={() => setUploadStep('license')}>
                    Continue to Licensing
                  </Button>
                </div>
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center">
                <p>No snippets generated yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderLicenseStep = () => {
    return (
      <div className="space-y-[var(--spacing-md)]">
        <TokenMintForm 
          contentId={contentId || undefined} 
          onSuccess={handleMintSuccess}
        />
      </div>
    );
  };

  return (
    <AppShell>
      <div className="space-y-[var(--spacing-lg)]">
        <h1 className="text-[var(--display)]">Upload & License Content</h1>
        
        {!isConnected ? (
          <Card className="shadow-[var(--shadow-card)]">
            <CardHeader>
              <CardTitle>Connect Wallet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-[var(--spacing-md)]">
                Please connect your wallet to upload and license content.
              </p>
              <WalletConnector />
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${uploadStep === 'upload' ? 'bg-[var(--primary)] text-white' : 'bg-gray-200'}`}>
                  1
                </div>
                <div className={`h-1 w-12 ${uploadStep !== 'upload' ? 'bg-[var(--primary)]' : 'bg-gray-200'}`}></div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${uploadStep === 'snippets' ? 'bg-[var(--primary)] text-white' : uploadStep === 'license' ? 'bg-[var(--primary)] text-white' : 'bg-gray-200'}`}>
                  2
                </div>
                <div className={`h-1 w-12 ${uploadStep === 'license' ? 'bg-[var(--primary)]' : 'bg-gray-200'}`}></div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${uploadStep === 'license' ? 'bg-[var(--primary)] text-white' : 'bg-gray-200'}`}>
                  3
                </div>
              </div>
              <div className="text-sm text-gray-500">
                Step {uploadStep === 'upload' ? '1' : uploadStep === 'snippets' ? '2' : '3'} of 3
              </div>
            </div>
            
            {uploadStep === 'upload' && renderUploadStep()}
            {uploadStep === 'snippets' && renderSnippetsStep()}
            {uploadStep === 'license' && renderLicenseStep()}
          </>
        )}
      </div>
    </AppShell>
  );
}

