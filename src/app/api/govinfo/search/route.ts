import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import GovInfoService from '@/lib/govinfo';

// Input validation schema
const SearchParamsSchema = z.object({
  query: z.string().min(1, 'Query is required'),
  collections: z.string().optional().transform(val => 
    val ? val.split(',').map(c => c.trim()) : ['CREC', 'CHRG', 'CRPT']
  ),
  limit: z.union([z.string(), z.number()]).optional().transform(val => {
    if (typeof val === 'string') return parseInt(val, 10);
    if (typeof val === 'number') return val;
    return 5;
  }),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');
    const collections = searchParams.get('collections') || '';
    const limit = searchParams.get('limit') || '5';

    // Validate input
    const validatedParams = SearchParamsSchema.parse({ query, collections, limit });

    // Initialize GovInfo service
    const govinfoService = new GovInfoService(process.env.GOVINFO_API_KEY);

    // Search for documents
    const results = await govinfoService.searchDocuments(
      validatedParams.query,
      validatedParams.collections,
      validatedParams.limit
    );

    return NextResponse.json({
      success: true,
      data: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('GovInfo search API error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid parameters',
          details: error.errors
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const PostBodySchema = z.object({
      type: z.enum(['committee', 'subject', 'ai_related']),
      query: z.string().min(1, 'Query is required'),
      committees: z.array(z.string()).optional().default([]),
      toolDescription: z.string().optional(),
      limit: z.number().optional().default(5)
    });

    const validatedBody = PostBodySchema.parse(body);

    // Initialize GovInfo service
    const govinfoService = new GovInfoService(process.env.GOVINFO_API_KEY);

    let results;

    switch (validatedBody.type) {
      case 'committee':
        results = await govinfoService.searchByCommittee(validatedBody.query);
        break;
      case 'subject':
        results = await govinfoService.searchBySubject(validatedBody.query);
        break;
      case 'ai_related':
        results = await govinfoService.getRelevantDocumentsForAI(
          validatedBody.toolDescription || validatedBody.query,
          validatedBody.committees
        );
        break;
      default:
        results = await govinfoService.searchDocuments(validatedBody.query);
    }

    return NextResponse.json({
      success: true,
      data: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('GovInfo search API error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request body',
          details: error.errors
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
