'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface FileUploadProps {
  onUpload: (file: File) => void;
  variant?: 'dragDrop' | 'browse';
  isLoading?: boolean;
  accept?: string;
}

export function FileUpload({ 
  onUpload, 
  variant = 'dragDrop', 
  isLoading = false,
  accept = 'video/*,audio/*,image/*'
}: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (file && !isLoading) {
      onUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      className={`border-2 border-dashed p-[var(--spacing-lg)] rounded-[var(--radius-lg)] transition-colors ${
        isDragging 
          ? 'border-[var(--accent)] bg-[var(--accent)]/10' 
          : 'border-[var(--primary)] hover:border-[var(--accent)]'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center justify-center text-center">
        <div className="text-4xl mb-[var(--spacing-md)]">
          {file ? '📁' : '📤'}
        </div>
        
        <h3 className="text-lg font-medium mb-[var(--spacing-sm)]">
          {file ? 'File Selected' : 'Upload Your Content'}
        </h3>
        
        <p className="text-sm text-gray-500 mb-[var(--spacing-md)]">
          {file 
            ? `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)` 
            : variant === 'dragDrop' 
              ? 'Drag and drop your file here, or click to browse' 
              : 'Click the button below to select a file'
          }
        </p>
        
        <div className="flex gap-[var(--spacing-sm)]">
          <Input 
            ref={fileInputRef}
            type="file" 
            accept={accept}
            onChange={handleFileChange} 
            className="hidden"
          />
          
          {!file ? (
            <Button 
              onClick={handleBrowseClick}
              disabled={isLoading}
            >
              Browse Files
            </Button>
          ) : (
            <>
              <Button 
                variant="outline"
                onClick={() => setFile(null)}
                disabled={isLoading}
              >
                Clear
              </Button>
              
              <Button 
                onClick={handleUpload}
                disabled={isLoading}
              >
                {isLoading ? 'Uploading...' : 'Upload File'}
              </Button>
            </>
          )}
        </div>
        
        {file && (
          <div className="mt-[var(--spacing-md)] text-sm text-gray-500">
            Supported formats: Video, Audio, and Image files
          </div>
        )}
      </div>
    </div>
  );
}
