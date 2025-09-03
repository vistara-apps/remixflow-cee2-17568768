    'use client';

    import { useState } from 'react';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';

    interface TokenMintFormProps {
      onMint: (data: { terms: string; royaltyRate: number; price: number }) => void;
    }

    export function TokenMintForm({ onMint }: TokenMintFormProps) {
      const [terms, setTerms] = useState('');
      const [royaltyRate, setRoyaltyRate] = useState(0);
      const [price, setPrice] = useState(0);

      const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onMint({ terms, royaltyRate, price });
      };

      return (
        <form onSubmit={handleSubmit} className="space-y-[var(--spacing-md)]">
          <div>
            <Label htmlFor="terms">Terms</Label>
            <Input id="terms" value={terms} onChange={(e) => setTerms(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="royalty">Royalty Rate (%)</Label>
            <Input id="royalty" type="number" value={royaltyRate} onChange={(e) => setRoyaltyRate(Number(e.target.value))} />
          </div>
          <div>
            <Label htmlFor="price">Price</Label>
            <Input id="price" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          </div>
          <Button type="submit">Mint Token</Button>
        </form>
      );
    }
  