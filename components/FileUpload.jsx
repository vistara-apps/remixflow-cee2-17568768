    'use client';

    import { useState } from 'react';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';

    export function FileUpload({ onUpload, variant = 'dragDrop' }) {
      const [file, setFile] = useState(null);

      const handleFileChange = (e) => {
        if (e.target.files) {
          setFile(e.target.files[0]);
        }
      };

      const handleUpload = () => {
        if (file) {
          onUpload(file);
        }
      };

      return (
        <div className="border-2 border-dashed border-[var(--primary)] p-[var(--spacing-lg)] rounded-[var(--radius-lg)]">
          <Input type="file" onChange={handleFileChange} />
          <Button onClick={handleUpload} className="mt-[var(--spacing-sm)]">Upload</Button>
        </div>
      );
    }
  