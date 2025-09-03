    'use client';

    import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

    export function SnippetCard({ title, url, variant = 'display' }) {
      return (
        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <video src={url} controls className="w-full" />
          </CardContent>
        </Card>
      );
    }
  