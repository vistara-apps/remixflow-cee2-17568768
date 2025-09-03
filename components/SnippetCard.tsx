'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { VideoPlayer } from './VideoPlayer';

interface SnippetCardProps {
  title: string;
  url: string;
  variant?: 'display' | 'edit';
  onEdit?: () => void;
  onShare?: () => void;
}

export function SnippetCard({ 
  title, 
  url, 
  variant = 'display',
  onEdit,
  onShare
}: SnippetCardProps) {
  const [isCopied, setIsCopied] = useState(false);

  const isVideo = url.match(/\.(mp4|webm|ogg)$/i);
  const isAudio = url.match(/\.(mp3|wav|ogg)$/i);
  const isImage = url.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleShare = () => {
    if (onShare) {
      onShare();
      return;
    }
    
    if (navigator.share) {
      navigator.share({
        title,
        url
      }).catch(err => console.error('Error sharing:', err));
    } else {
      handleCopyLink();
    }
  };

  return (
    <Card className="shadow-[var(--shadow-card)] overflow-hidden">
      <div className="w-full h-40 overflow-hidden">
        {isVideo ? (
          <VideoPlayer src={url} />
        ) : isImage ? (
          <img src={url} alt={title} className="w-full h-full object-cover" />
        ) : isAudio ? (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center p-4">
            <audio controls className="w-full">
              <source src={url} />
              Your browser does not support the audio element.
            </audio>
          </div>
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <span className="text-gray-500">Preview not available</span>
          </div>
        )}
      </div>
      
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      
      <CardFooter className="flex justify-between">
        <Button 
          variant="outline" 
          size="sm"
          onClick={handleCopyLink}
        >
          {isCopied ? 'Copied!' : 'Copy Link'}
        </Button>
        
        <div className="flex gap-2">
          {variant === 'edit' && onEdit && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={onEdit}
            >
              Edit
            </Button>
          )}
          
          <Button 
            variant="accent" 
            size="sm"
            onClick={handleShare}
          >
            Share
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

