import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { scoreSubmission, SubmissionData } from '@/lib/policyScorer';
import { EnhancedPolicyScorer } from '@/lib/enhancedPolicyScorer';
import CongressService from '@/lib/congress';
import GovInfoService from '@/lib/govinfo';

// Input validation schema
const ScorecardRequestSchema = z.object({
  toolName: z.string().min(1, 'Tool name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  intendedUse: z.string().min(5, 'Intended use must be specified'),
  dataSensitivity: z.enum(['Low', 'Medium', 'High'], {
    errorMap: () => ({ message: 'Data sensitivity must be Low, Medium, or High' })
  }),
  modelProvider: z.string().optional(),
  redTeamEvidence: z.string().optional(),
  contactEmail: z.string().email('Valid email address is required'),
  attachments: z.any().optional()
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = ScorecardRequestSchema.parse(body);

    const submission: SubmissionData = {
      toolName: validatedData.toolName,
      description: validatedData.description,
      intendedUse: validatedData.intendedUse,
      dataSensitivity: validatedData.dataSensitivity,
      modelProvider: validatedData.modelProvider,
      redTeamEvidence: validatedData.redTeamEvidence,
      contactEmail: validatedData.contactEmail
    };

    // Fetch congressional context
    console.log('Fetching congressional context...');
    const congressService = new CongressService(process.env.CONGRESS_API_KEY);
    const congressResults = await congressService.getRelevantBillsForAI(submission.description);

    // Fetch GovInfo context
    console.log('Fetching GovInfo context...');
    const govinfoService = new GovInfoService(process.env.GOVINFO_API_KEY);
    const committees = govinfoService.extractCommittees(congressResults.results);
    const govinfoResults = await govinfoService.getRelevantDocumentsForAI(
      submission.description,
      committees
    );

    // Score the submission using enhanced system
    console.log('Scoring submission with enhanced analysis...');
    
    // Check if enhanced scoring is enabled via environment variable
    const useEnhancedScoring = process.env.ENABLE_ENHANCED_SCORING === 'true';
    const openaiApiKey = process.env.OPENAI_API_KEY;
    
    console.log('DEBUG - ENABLE_ENHANCED_SCORING:', process.env.ENABLE_ENHANCED_SCORING);
    console.log('DEBUG - useEnhancedScoring:', useEnhancedScoring);
    console.log('DEBUG - openaiApiKey exists:', !!openaiApiKey);
    console.log('DEBUG - All env vars:', Object.keys(process.env).filter(key => key.includes('ENHANCED') || key.includes('OPENAI')));
    
    let scoringResult;
    
    if (useEnhancedScoring && openaiApiKey) {
      console.log('Using enhanced LLM-based risk assessment...');
      const enhancedScorer = new EnhancedPolicyScorer(openaiApiKey, true);
      scoringResult = await enhancedScorer.scoreSubmission(
        submission,
        congressResults.results,
        govinfoResults.results
      );
    } else {
      console.log('Using traditional keyword-based assessment...');
      scoringResult = await scoreSubmission(
        submission,
        congressResults.results,
        govinfoResults.results
      );
    }

    // Return the complete scorecard
    return NextResponse.json({
      success: true,
      data: {
        submission,
        scorecard: scoringResult,
        context: {
          congress: congressResults,
          govinfo: govinfoResults
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Scorecard generation error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid submission data',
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

// Optional: GET endpoint for comparing traditional vs enhanced scoring
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const submissionId = searchParams.get('submissionId');

  if (!submissionId) {
    return NextResponse.json(
      {
        success: false,
        error: 'Submission ID is required'
      },
      { status: 400 }
    );
  }

  try {
    // In a real implementation, this would fetch from the database
    // For now, return a placeholder response
    return NextResponse.json({
      success: true,
      message: 'Scorecard retrieval not implemented in MVP',
      submissionId
    });

  } catch (error) {
    console.error('Scorecard retrieval error:', error);
    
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
