    import { NextResponse } from 'next/server';
    import { pinata } from '@/lib/pinata';

    export async function POST(request: Request) {
      try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
          return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const upload = await pinata.upload.file(file);
        return NextResponse.json({ ipfsHash: upload.IpfsHash });
      } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
      }
    }
  