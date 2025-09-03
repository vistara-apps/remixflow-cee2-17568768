    'use client';

    import { useState } from 'react';
    import { AppShell } from '@/components/AppShell';
    import { FileUpload } from '@/components/FileUpload';
    import { SnippetCard } from '@/components/SnippetCard';
    import { TokenMintForm } from '@/components/TokenMintForm';
    import { MarketplaceCard } from '@/components/MarketplaceCard';
    import { WalletConnector } from '@/components/WalletConnector';
    import { useAccount } from 'wagmi';
    import { supabase } from '@/lib/supabase';
    import { useToast } from '@/components/ui/use-toast';

    export default function Home() {
      const { address, isConnected } = useAccount();
      const { toast } = useToast();
      const [snippets, setSnippets] = useState<string[]>([]);
      const [contentUrl, setContentUrl] = useState('');

      const handleUpload = async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const { ipfsHash } = await res.json();
        setContentUrl(`https://ipfs.io/ipfs/${ipfsHash}`);

        // Generate snippets
        const genRes = await fetch('/api/generate-snippets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentUrl: `https://ipfs.io/ipfs/${ipfsHash}` }),
        });
        const { snippets } = await genRes.json();
        setSnippets(snippets);

        // Save to Supabase
        if (address) {
          await supabase.from('ContentPiece').insert({
            uploaderId: address,
            title: file.name,
            url: `https://ipfs.io/ipfs/${ipfsHash}`,
          });
        }

        toast({ title: 'Upload successful' });
      };

      const handleMint = async (data: { terms: string; royaltyRate: number; price: number }) => {
        // Placeholder for minting logic with OnchainKit
        console.log('Minting token with', data);
        toast({ title: 'Token minted' });
      };

      return (
        <AppShell>
          {!isConnected ? (
            <WalletConnector />
          ) : (
            <>
              <FileUpload onUpload={handleUpload} />
              {snippets.map((snippet, i) => (
                <SnippetCard key={i} title={`Snippet ${i+1}`} url={snippet} />
              ))}
              <TokenMintForm onMint={handleMint} />
              <MarketplaceCard title="Sample Asset" description="License this content" onLicense={() => console.log('Licensed')} />
            </>
          )}
        </AppShell>
      );
    }
  