    import { NextResponse } from 'next/server';
    import { openai } from '@/lib/openai';

    export async function POST(request: Request) {
      try {
        const { contentUrl } = await request.json();

        // This is a placeholder for actual AI processing. In reality, you'd transcribe the content first.
        const completion = await openai.chat.completions.create({
          model: 'google/gemini-2.0-flash-001',
          messages: [
            { role: 'system', content: 'Generate short snippets from the given content.' },
            { role: 'user', content: `Analyze this content and generate 3 short snippets: ${contentUrl}` },
          ],
        });

        const snippets = completion.choices[0].message.content?.split('\n') || [];

        return NextResponse.json({ snippets });
      } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Snippet generation failed' }, { status: 500 });
      }
    }
  