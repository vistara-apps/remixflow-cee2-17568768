    'use client';

    export function VideoPlayer({ src }) {
      return (
        <video src={src} controls className="w-full rounded-[var(--radius-md)]" />
      );
    }
  