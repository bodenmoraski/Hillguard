import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import CongressService from '@/lib/congress';

// Input validation schema
const SearchParamsSchema = z.object({
  query: z.string().min(1, 'Query is required'),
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
    const limit = searchParams.get('limit') || '5';

    // Validate input
    const validatedParams = SearchParamsSchema.parse({ query, limit });

    // Initialize Congress service
    const congressService = new CongressService(process.env.CONGRESS_API_KEY);

    // Search for bills
    const results = await congressService.searchBills(validatedParams.query, validatedParams.limit);

    return NextResponse.json({
      success: true,
      data: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Congress search API error:', error);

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
      keywords: z.array(z.string()).min(1, 'At least one keyword is required'),
      limit: z.number().optional().default(5)
    });

    const validatedBody = PostBodySchema.parse(body);

    // Initialize Congress service
    const congressService = new CongressService(process.env.CONGRESS_API_KEY);

    // Search by keywords
    const results = await congressService.searchByKeywords(validatedBody.keywords);

    return NextResponse.json({
      success: true,
      data: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Congress keyword search API error:', error);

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
