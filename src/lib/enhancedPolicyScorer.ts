/**
 * Enhanced Policy Scorer that integrates LLM-based analysis with existing policy frameworks
 * Provides backward compatibility while adding sophisticated risk assessment
 */

import { EnhancedRiskAnalyzer, EnhancedRiskScore } from './enhancedRiskAnalyzer';
import { PolicyFramework, SubmissionData, ScoringResult, loadPolicyFrameworks, evaluateFramework } from './policyScorer';

export class EnhancedPolicyScorer {
  private riskAnalyzer: EnhancedRiskAnalyzer;
  private useEnhancedAnalysis: boolean;

  constructor(apiKey: string, enableEnhanced: boolean = true) {
    this.riskAnalyzer = new EnhancedRiskAnalyzer(apiKey);
    this.useEnhancedAnalysis = enableEnhanced;
  }

  /**
   * Enhanced scoring that combines LLM analysis with policy compliance
   */
  async scoreSubmission(
    submission: SubmissionData,
    congressContext: any[] = [],
    govinfoContext: any[] = []
  ): Promise<ScoringResult> {
    
    let enhancedRisk: EnhancedRiskScore | null = null;
    
    // Step 1: Enhanced risk analysis (if enabled)
    if (this.useEnhancedAnalysis) {
      try {
        enhancedRisk = await this.riskAnalyzer.assessRisk(submission);
        
        // If critical risk detected, return immediate failure
        if (enhancedRisk.mitigationPriority === 'CRITICAL') {
          return this.createCriticalFailureResponse(enhancedRisk, congressContext, govinfoContext);
        }
      } catch (error) {
        console.error('Enhanced risk analysis failed, falling back to traditional scoring:', error);
      }
    }

    // Step 2: Traditional policy framework evaluation
    const frameworks = await loadPolicyFrameworks();
    const ombResult = evaluateFramework(frameworks.omb, submission);
    const nistRmfResult = evaluateFramework(frameworks.nist_rmf, submission);
    const nistGenaiResult = evaluateFramework(frameworks.nist_genai, submission);

    // Step 3: Combine enhanced analysis with policy scores
    return this.combineEnhancedAndPolicyScores(
      enhancedRisk,
      { omb: ombResult, nist_rmf: nistRmfResult, nist_genai: nistGenaiResult },
      frameworks,
      congressContext,
      govinfoContext
    );
  }

  /**
   * Create response for critically risky submissions
   */
  private createCriticalFailureResponse(
    enhancedRisk: EnhancedRiskScore,
    congressContext: any[],
    govinfoContext: any[]
  ): ScoringResult {
    
    const criticalMitigations = [
      'ENHANCED CRITICAL ALERT: Advanced AI analysis indicates high-risk submission',
      `Risk Score: ${enhancedRisk.overallRisk}/100 (${enhancedRisk.mitigationPriority} priority)`,
      ...enhancedRisk.explanation,
      'DO NOT PROCEED with procurement - escalate to cybersecurity team immediately',
      'Conduct enhanced security review including behavioral analysis',
      'Report potential advanced threat to appropriate authorities',
      'Implement additional monitoring for related submissions'
    ];

    return {
      score: Math.max(0, 100 - enhancedRisk.overallRisk), // Invert risk to score
      level: 'Flag',
      mitigations: criticalMitigations,
      policyMapping: {
        omb: { 
          framework: "OMB M-24-10", 
          totalPossible: 100, 
          score: 0, 
          percentage: 0, 
          criticalMissing: ['Enhanced risk analysis failure'], 
          categories: {} 
        },
        nist_rmf: { 
          framework: "NIST AI RMF 1.0", 
          totalPossible: 100, 
          score: 0, 
          percentage: 0, 
          criticalMissing: ['Enhanced risk analysis failure'], 
          categories: {} 
        },
        nist_genai: { 
          framework: "NIST Generative AI Profile", 
          totalPossible: 100, 
          score: 0, 
          percentage: 0, 
          criticalMissing: ['Enhanced risk analysis failure'], 
          categories: {} 
        }
      },
      citations: {
        congress: congressContext,
        govinfo: govinfoContext
      },
      enhancedAnalysis: enhancedRisk // Additional field for enhanced data
    };
  }

  /**
   * Combine enhanced AI analysis with traditional policy compliance scores
   */
  private combineEnhancedAndPolicyScores(
    enhancedRisk: EnhancedRiskScore | null,
    policyResults: any,
    frameworks: any,
    congressContext: any[],
    govinfoContext: any[]
  ): ScoringResult {
    
    // Calculate traditional weighted score
    const traditionalScore = this.calculateTraditionalScore(policyResults, frameworks);
    
    // Adjust score based on enhanced analysis
    let finalScore = traditionalScore;
    let enhancedMitigations: string[] = [];
    
    if (enhancedRisk) {
      // Risk adjustment factor based on enhanced analysis
      const riskAdjustment = this.calculateRiskAdjustment(enhancedRisk);
      finalScore = Math.max(0, Math.min(100, traditionalScore * riskAdjustment));
      
      enhancedMitigations = this.generateEnhancedMitigations(enhancedRisk);
    }

    // Combine traditional and enhanced mitigations
    const allMitigations = [
      ...enhancedMitigations,
      ...this.generateTraditionalMitigations(policyResults, finalScore)
    ];

    const level: 'Pass' | 'Flag' = (finalScore < 70 || (enhancedRisk?.mitigationPriority === 'HIGH' || enhancedRisk?.mitigationPriority === 'CRITICAL')) ? 'Flag' : 'Pass';

    return {
      score: Math.round(finalScore),
      level,
      mitigations: allMitigations,
      policyMapping: policyResults,
      citations: {
        congress: congressContext,
        govinfo: govinfoContext
      },
      enhancedAnalysis: enhancedRisk || undefined
    };
  }

  /**
   * Calculate risk adjustment factor based on enhanced analysis
   */
  private calculateRiskAdjustment(enhancedRisk: EnhancedRiskScore): number {
    const riskScore = enhancedRisk.overallRisk;
    
    // Apply progressive penalties for higher risk
    if (riskScore >= 80) return 0.1;  // 90% penalty
    if (riskScore >= 60) return 0.3;  // 70% penalty
    if (riskScore >= 40) return 0.6;  // 40% penalty
    if (riskScore >= 20) return 0.8;  // 20% penalty
    
    return 0.95; // Minimal penalty for low risk
  }

  /**
   * Generate mitigations based on enhanced analysis
   */
  private generateEnhancedMitigations(enhancedRisk: EnhancedRiskScore): string[] {
    const mitigations: string[] = [];
    
    if (enhancedRisk.mitigationPriority !== 'LOW') {
      mitigations.push(
        `Enhanced AI Analysis - Risk Level: ${enhancedRisk.mitigationPriority}`,
        `Overall Risk Score: ${enhancedRisk.overallRisk}/100`
      );
    }

    // Specific mitigations based on risk dimensions
    const { riskDimensions } = enhancedRisk;
    
    if (riskDimensions.intent > 50) {
      mitigations.push('Intent Analysis: Potential malicious intent detected - require additional verification');
    }
    
    if (riskDimensions.deception > 50) {
      mitigations.push('Deception Analysis: Potentially deceptive language patterns - verify all claims independently');
    }
    
    if (riskDimensions.geopolitical > 50) {
      mitigations.push('Geopolitical Risk: Elevated nation-state risk factors - conduct enhanced background checks');
    }
    
    if (riskDimensions.capability > 70) {
      mitigations.push('Capability Assessment: High-risk technical capabilities - implement additional safeguards');
    }

    // Add explanation as mitigations
    mitigations.push(...enhancedRisk.explanation.slice(0, 3)); // Limit to top 3 explanations

    return mitigations;
  }

  private calculateTraditionalScore(policyResults: any, frameworks: any): number {
    const totalWeightedScore = 
      (policyResults.omb.percentage * frameworks.omb.weight) +
      (policyResults.nist_rmf.percentage * frameworks.nist_rmf.weight) +
      (policyResults.nist_genai.percentage * frameworks.nist_genai.weight);

    return totalWeightedScore / 100;
  }

  private generateTraditionalMitigations(policyResults: any, score: number): string[] {
    const mitigations: string[] = [];
    
    // Collect critical missing items from all frameworks
    const allCriticalMissing = [
      ...policyResults.omb.criticalMissing,
      ...policyResults.nist_rmf.criticalMissing,
      ...policyResults.nist_genai.criticalMissing
    ];

    if (allCriticalMissing.length > 0) {
      mitigations.push(
        'Policy Compliance Issues Detected:',
        ...allCriticalMissing.map(item => `- ${item}`)
      );
    }

    if (score < 70) {
      mitigations.push(
        'Overall compliance score below threshold',
        'Comprehensive policy review required before approval'
      );
    }

    return mitigations;
  }

  /**
   * A/B Testing method to compare enhanced vs traditional scoring
   */
  async compareScoring(submission: SubmissionData): Promise<{
    traditional: ScoringResult;
    enhanced: ScoringResult;
    improvement: number;
  }> {
    // Traditional scoring
    const traditionalScorer = new EnhancedPolicyScorer('', false);
    const traditionalResult = await traditionalScorer.scoreSubmission(submission);

    // Enhanced scoring
    const enhancedResult = await this.scoreSubmission(submission);

    // Calculate improvement metric
    const improvement = this.calculateImprovementMetric(traditionalResult, enhancedResult);

    return {
      traditional: traditionalResult,
      enhanced: enhancedResult,
      improvement
    };
  }

  private calculateImprovementMetric(traditional: ScoringResult, enhanced: ScoringResult): number {
    // This would be based on historical data about accuracy
    // For now, return a placeholder
    return enhanced.enhancedAnalysis ? 0.85 : 0;
  }
}
