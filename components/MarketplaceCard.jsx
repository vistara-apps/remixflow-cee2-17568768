    'use client';

    import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
    import { Button } from '@/components/ui/button';

    export function MarketplaceCard({ title, description, onLicense }) {
      return (
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{description}</p>
            <Button onClick={onLicense} className="mt-[var(--spacing-sm)]">License</Button>
          </CardContent>
        </Card>
      );
    }
  