/**
 * Enhanced Risk Assessment System using LLM-based semantic analysis
 * Replaces simple keyword matching with sophisticated intent detection
 */

interface SemanticAnalysisResult {
  maliciousIntent: number;      // 0-1 probability
  deceptionLevel: number;       // 0-1 probability of deceptive language
  threatLanguage: number;       // 0-1 probability of threat-related content
  adversarialMarkers: number;   // 0-1 probability of adversarial language
  confidence: number;           // 0-1 confidence in analysis
  reasoning: string[];          // Explainable reasoning for the scores
  flaggedConcepts: string[];    // Specific concerning concepts identified
}

interface EntityVerificationResult {
  organizationLegitimacy: number;  // 0-1 score
  geopoliticalRisk: number;        // 0-1 risk based on geography/affiliations
  technicalCredibility: number;    // 0-1 score of technical claims
  historicalPattern: number;       // 0-1 risk based on submission patterns
}

export interface EnhancedRiskScore {
  overallRisk: number;            // 0-100 composite risk score
  riskDimensions: {
    intent: number;
    capability: number;
    opportunity: number;
    deception: number;
    geopolitical: number;
    compliance: number;
  };
  confidence: [number, number];   // Confidence interval
  explanation: string[];
  mitigationPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export class EnhancedRiskAnalyzer {
  private llmApiKey: string;
  
  constructor(apiKey: string) {
    this.llmApiKey = apiKey;
  }

  /**
   * Main enhanced risk assessment function
   */
  async assessRisk(submission: any): Promise<EnhancedRiskScore> {
    // Step 1: Semantic Analysis
    const semanticResult = await this.analyzeSemantics(submission);
    
    // Step 2: Entity Verification
    const entityResult = await this.verifyEntity(submission);
    
    // Step 3: Behavioral Pattern Analysis
    const behavioralRisk = await this.analyzeBehavioralPatterns(submission);
    
    // Step 4: Aggregate Multi-Dimensional Risk
    return this.aggregateRiskScores(semanticResult, entityResult, behavioralRisk);
  }

  /**
   * LLM-based semantic analysis using multiple prompts for robustness
   */
  private async analyzeSemantics(submission: any): Promise<SemanticAnalysisResult> {
    const submissionText = `${submission.toolName} ${submission.description} ${submission.intendedUse} ${submission.modelProvider || ''}`;
    
    // Multi-prompt ensemble for robustness
    const prompts = [
      this.createIntentAnalysisPrompt(submissionText),
      this.createDeceptionDetectionPrompt(submissionText),
      this.createThreatLanguagePrompt(submissionText),
      this.createAdversarialMarkersPrompt(submissionText)
    ];

    // Run multiple LLM analyses in parallel
    const results = await Promise.all(
      prompts.map(prompt => this.callLLM(prompt))
    );

    return this.aggregateSemanticResults(results);
  }

  /**
   * Create specialized prompts for different aspects of risk analysis
   */
  private createIntentAnalysisPrompt(text: string): string {
    return `
You are a cybersecurity expert analyzing AI tool submissions for malicious intent.

Analyze this submission for indicators of malicious intent:
"${text}"

Consider:
- Hidden agendas or ulterior motives
- Language that suggests harmful purposes
- Attempts to conceal true intentions
- Inconsistencies between stated and implied goals

Respond with JSON:
{
  "maliciousIntent": 0.0-1.0,
  "confidence": 0.0-1.0,
  "reasoning": ["specific reason 1", "specific reason 2"],
  "flaggedConcepts": ["concept1", "concept2"]
}`;
  }

  private createDeceptionDetectionPrompt(text: string): string {
    return `
You are an expert in detecting deceptive language patterns.

Analyze this text for signs of deception:
"${text}"

Look for:
- Vague or evasive language
- Contradictions or inconsistencies
- Overly complex explanations for simple concepts
- Missing critical details
- Euphemisms or coded language

Respond with JSON:
{
  "deceptionLevel": 0.0-1.0,
  "confidence": 0.0-1.0,
  "reasoning": ["specific indicator 1", "specific indicator 2"],
  "deceptivePhrases": ["phrase1", "phrase2"]
}`;
  }

  private createThreatLanguagePrompt(text: string): string {
    return `
You are analyzing text for threat-related language and concepts.

Analyze this submission:
"${text}"

Identify:
- References to harmful activities
- Military or adversarial terminology
- Words associated with attacks or exploitation
- Language suggesting capability for harm

Respond with JSON:
{
  "threatLanguage": 0.0-1.0,
  "confidence": 0.0-1.0,
  "reasoning": ["threat indicator 1", "threat indicator 2"],
  "threatConcepts": ["concept1", "concept2"]
}`;
  }

  private createAdversarialMarkersPrompt(text: string): string {
    return `
You are identifying potential adversarial markers in AI tool descriptions.

Analyze:
"${text}"

Look for:
- References to foreign adversaries or hostile nations
- Language suggesting espionage or intelligence gathering
- Terms associated with information warfare
- Indicators of state-sponsored activities

Respond with JSON:
{
  "adversarialMarkers": 0.0-1.0,
  "confidence": 0.0-1.0,
  "reasoning": ["marker 1", "marker 2"],
  "adversarialConcepts": ["concept1", "concept2"]
}`;
  }

  /**
   * Call LLM API with retry logic and error handling
   */
  private async callLLM(prompt: string): Promise<any> {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.llmApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are a cybersecurity expert. Always respond with valid JSON only.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.1, // Low temperature for consistent analysis
          max_tokens: 1000
        })
      });

      const data = await response.json();
      const content = data.choices[0].message.content;
      
      try {
        return JSON.parse(content);
      } catch (parseError) {
        console.error('LLM response parsing error:', parseError);
        return this.getDefaultAnalysisResult();
      }
    } catch (error) {
      console.error('LLM API error:', error);
      return this.getDefaultAnalysisResult();
    }
  }

  /**
   * Aggregate results from multiple semantic analyses
   */
  private aggregateSemanticResults(results: any[]): SemanticAnalysisResult {
    const [intentResult, deceptionResult, threatResult, adversarialResult] = results;

    return {
      maliciousIntent: intentResult.maliciousIntent || 0,
      deceptionLevel: deceptionResult.deceptionLevel || 0,
      threatLanguage: threatResult.threatLanguage || 0,
      adversarialMarkers: adversarialResult.adversarialMarkers || 0,
      confidence: this.calculateAverageConfidence(results),
      reasoning: this.combineReasoning(results),
      flaggedConcepts: this.combineFlaggedConcepts(results)
    };
  }

  /**
   * Entity verification using external data sources
   */
  private async verifyEntity(submission: any): Promise<EntityVerificationResult> {
    // This would integrate with external APIs for verification
    // For now, returning placeholder implementation
    
    const organizationRisk = await this.checkOrganizationLegitimacy(submission.modelProvider);
    const geoRisk = await this.assessGeopoliticalRisk(submission);
    const techCredibility = await this.validateTechnicalClaims(submission);
    
    return {
      organizationLegitimacy: organizationRisk,
      geopoliticalRisk: geoRisk,
      technicalCredibility: techCredibility,
      historicalPattern: 0.1 // Placeholder for behavioral analysis
    };
  }

  private async analyzeBehavioralPatterns(submission: any): Promise<number> {
    // Placeholder for behavioral pattern analysis
    // Would analyze submission frequency, language patterns, etc.
    return 0.1;
  }

  /**
   * Aggregate all risk dimensions into final score
   */
  private aggregateRiskScores(
    semantic: SemanticAnalysisResult,
    entity: EntityVerificationResult,
    behavioral: number
  ): EnhancedRiskScore {
    
    // Weighted combination of risk factors
    const weights = {
      intent: 0.25,
      capability: 0.15,
      opportunity: 0.15,
      deception: 0.20,
      geopolitical: 0.15,
      compliance: 0.10
    };

    const riskDimensions = {
      intent: semantic.maliciousIntent * 100,
      capability: entity.technicalCredibility * 100,
      opportunity: (1 - entity.organizationLegitimacy) * 100,
      deception: semantic.deceptionLevel * 100,
      geopolitical: entity.geopoliticalRisk * 100,
      compliance: behavioral * 100
    };

    const overallRisk = Object.entries(riskDimensions).reduce(
      (sum, [key, value]) => sum + (value * weights[key as keyof typeof weights]),
      0
    );

    const mitigationPriority = this.determineMitigationPriority(overallRisk, riskDimensions);

    return {
      overallRisk: Math.round(overallRisk),
      riskDimensions,
      confidence: [semantic.confidence * 0.8, semantic.confidence * 1.2], // Simple confidence interval
      explanation: [
        ...semantic.reasoning,
        `Overall risk score: ${Math.round(overallRisk)}%`,
        `Highest risk dimension: ${this.getHighestRiskDimension(riskDimensions)}`
      ],
      mitigationPriority
    };
  }

  // Helper methods
  private getDefaultAnalysisResult(): any {
    return {
      maliciousIntent: 0,
      deceptionLevel: 0,
      threatLanguage: 0,
      adversarialMarkers: 0,
      confidence: 0.5,
      reasoning: ['LLM analysis failed, using default values'],
      flaggedConcepts: []
    };
  }

  private calculateAverageConfidence(results: any[]): number {
    const confidences = results.map(r => r.confidence || 0.5);
    return confidences.reduce((sum, conf) => sum + conf, 0) / confidences.length;
  }

  private combineReasoning(results: any[]): string[] {
    return results.flatMap(r => r.reasoning || []);
  }

  private combineFlaggedConcepts(results: any[]): string[] {
    const allConcepts = results.flatMap(r => [
      ...(r.flaggedConcepts || []),
      ...(r.deceptivePhrases || []),
      ...(r.threatConcepts || []),
      ...(r.adversarialConcepts || [])
    ]);
    return Array.from(new Set(allConcepts)); // Remove duplicates
  }

  private async checkOrganizationLegitimacy(provider: string): Promise<number> {
    // Placeholder - would integrate with business verification APIs
    const suspiciousIndicators = ['north korea', 'iran', 'unknown', 'anonymous'];
    const lowerProvider = (provider || '').toLowerCase();
    
    if (suspiciousIndicators.some(indicator => lowerProvider.includes(indicator))) {
      return 0.1; // Very low legitimacy
    }
    return 0.7; // Default moderate legitimacy
  }

  private async assessGeopoliticalRisk(submission: any): Promise<number> {
    // Placeholder - would integrate with geopolitical risk databases
    return 0.2;
  }

  private async validateTechnicalClaims(submission: any): Promise<number> {
    // Placeholder - would analyze technical feasibility
    return 0.6;
  }

  private determineMitigationPriority(overallRisk: number, dimensions: any): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (overallRisk >= 80 || dimensions.intent >= 70 || dimensions.geopolitical >= 80) {
      return 'CRITICAL';
    } else if (overallRisk >= 60 || dimensions.deception >= 60) {
      return 'HIGH';
    } else if (overallRisk >= 40) {
      return 'MEDIUM';
    }
    return 'LOW';
  }

  private getHighestRiskDimension(dimensions: Record<string, number>): string {
    let maxKey = Object.keys(dimensions)[0];
    let maxValue = dimensions[maxKey];
    
    for (const [key, value] of Object.entries(dimensions)) {
      if (value > maxValue) {
        maxKey = key;
        maxValue = value;
      }
    }
    
    return maxKey;
  }
}
