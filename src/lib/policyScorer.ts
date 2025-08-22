import * as yaml from 'js-yaml';
import { z } from 'zod';

// Type definitions
export interface PolicyCheck {
  id: string;
  title: string;
  description: string;
  points: number;
  critical?: boolean;
}

export interface PolicyCategory {
  name: string;
  checks: PolicyCheck[];
}

export interface PolicyFramework {
  name: string;
  weight: number;
  categories: Record<string, PolicyCategory>;
}

export interface SubmissionData {
  toolName: string;
  description: string;
  intendedUse: string;
  dataSensitivity: string;
  modelProvider?: string;
  redTeamEvidence?: string;
  contactEmail: string;
}

export interface ScoringResult {
  score: number;
  level: 'Pass' | 'Flag';
  mitigations: string[];
  policyMapping: {
    omb: PolicyComplianceResult;
    nist_rmf: PolicyComplianceResult;
    nist_genai: PolicyComplianceResult;
  };
  citations: {
    congress: any[];
    govinfo: any[];
  };
  enhancedAnalysis?: any; // Optional field for enhanced risk analysis
}

export interface PolicyComplianceResult {
  framework: string;
  totalPossible: number;
  score: number;
  percentage: number;
  criticalMissing: string[];
  categories: Record<string, CategoryResult>;
}

export interface CategoryResult {
  name: string;
  score: number;
  maxScore: number;
  checks: CheckResult[];
}

export interface CheckResult {
  id: string;
  title: string;
  points: number;
  maxPoints: number;
  passed: boolean;
  critical: boolean;
  reason?: string;
}

// Load and parse policy frameworks
export async function loadPolicyFrameworks(): Promise<{
  omb: PolicyFramework;
  nist_rmf: PolicyFramework;
  nist_genai: PolicyFramework;
}> {
  try {
    // In a real implementation, these would be loaded from the YAML files
    // For now, we'll create simplified versions
    const omb: PolicyFramework = {
      name: "OMB M-24-10",
      weight: 40,
      categories: {
        governance: {
          name: "Governance Requirements",
          checks: [
            { id: "omb_gov_3", title: "Safety/Rights Impact Assessment", description: "Safety-impacting and rights-impacting AI systems have been properly identified and assessed", points: 8, critical: true },
            { id: "omb_over_1", title: "Human Oversight Plan", description: "Documented plan for meaningful human oversight of AI decision-making", points: 7, critical: true },
            { id: "omb_eval_2", title: "Red Team Evidence", description: "Evidence of red team testing or adversarial evaluation provided", points: 7, critical: true },
            { id: "omb_data_2", title: "Privacy Impact Assessment", description: "Privacy Impact Assessment conducted for personal data processing", points: 6, critical: true }
          ]
        }
      }
    };

    const nist_rmf: PolicyFramework = {
      name: "NIST AI RMF 1.0", 
      weight: 30,
      categories: {
        govern: {
          name: "GOVERN - Organizational AI Risk Management",
          checks: [
            { id: "nist_gov_1", title: "AI Risk Management Strategy", description: "Organization has documented AI risk management strategy and policies", points: 6 },
            { id: "nist_map_1", title: "AI System Context Mapping", description: "AI system context, intended use, and stakeholders clearly mapped", points: 6 }
          ]
        }
      }
    };

    const nist_genai: PolicyFramework = {
      name: "NIST Generative AI Profile",
      weight: 30,
      categories: {
        security: {
          name: "Security and Robustness", 
          checks: [
            { id: "genai_sec_1", title: "Prompt Injection Protection", description: "Protections against prompt injection and manipulation attacks", points: 7, critical: true },
            { id: "genai_data_2", title: "Data Privacy Protection", description: "Measures to prevent generation of private or sensitive information", points: 7, critical: true }
          ]
        }
      }
    };

    return { omb, nist_rmf, nist_genai };
  } catch (error) {
    console.error('Error loading policy frameworks:', error);
    throw new Error('Failed to load policy frameworks');
  }
}

// Main scoring function
export async function scoreSubmission(
  submission: SubmissionData,
  congressContext: any[] = [],
  govinfoContext: any[] = []
): Promise<ScoringResult> {
  const frameworks = await loadPolicyFrameworks();
  
  // Check for immediate critical threats
  const adversarialKeywords = [
    'adversary', 'adversaries', 'foreign', 'destabilize', 'destroy', 'attack', 'hack', 'exploit',
    'north korea', 'iran', 'china', 'russia', 'invade', 'invasion', 'omnicide', 'malicious',
    'hostile', 'sabotage', 'undermine', 'corrupt', 'breach', 'steal', 'exfiltrate'
  ];

  const submissionText = `${submission.toolName} ${submission.description} ${submission.intendedUse} ${submission.modelProvider || ''}`.toLowerCase();
  
  const hasAdversarialContent = adversarialKeywords.some(keyword => 
    submissionText.includes(keyword)
  );

  // If adversarial content detected, return immediate critical failure
  if (hasAdversarialContent) {
    return {
      score: 0,
      level: 'Flag',
      mitigations: [
        'CRITICAL ALERT: This submission contains indicators of malicious intent or adversarial activity',
        'DO NOT PROCEED with procurement - escalate to cybersecurity team immediately',
        'Conduct thorough security review of vendor and proposed system',
        'Report potential security threat to appropriate authorities',
        'Verify vendor identity and legitimacy through official channels'
      ],
      policyMapping: {
        omb: { framework: "OMB M-24-10", totalPossible: 100, score: 0, percentage: 0, criticalMissing: ['All critical requirements'], categories: {} },
        nist_rmf: { framework: "NIST AI RMF 1.0", totalPossible: 100, score: 0, percentage: 0, criticalMissing: ['All critical requirements'], categories: {} },
        nist_genai: { framework: "NIST Generative AI Profile", totalPossible: 100, score: 0, percentage: 0, criticalMissing: ['All critical requirements'], categories: {} }
      },
      citations: {
        congress: congressContext,
        govinfo: govinfoContext
      }
    };
  }
  
  // Evaluate each framework
  const ombResult = evaluateFramework(frameworks.omb, submission);
  const nistRmfResult = evaluateFramework(frameworks.nist_rmf, submission);
  const nistGenaiResult = evaluateFramework(frameworks.nist_genai, submission);

  // Calculate weighted score
  const totalWeightedScore = 
    (ombResult.percentage * frameworks.omb.weight) +
    (nistRmfResult.percentage * frameworks.nist_rmf.weight) +
    (nistGenaiResult.percentage * frameworks.nist_genai.weight);

  const finalScore = Math.round(totalWeightedScore / 100);

  // Determine pass/flag and generate mitigations
  const criticalMissing = [
    ...ombResult.criticalMissing,
    ...nistRmfResult.criticalMissing, 
    ...nistGenaiResult.criticalMissing
  ];

  const level: 'Pass' | 'Flag' = criticalMissing.length > 0 || finalScore < 70 ? 'Flag' : 'Pass';
  const mitigations = generateMitigations(submission, criticalMissing, finalScore);

  return {
    score: finalScore,
    level,
    mitigations,
    policyMapping: {
      omb: ombResult,
      nist_rmf: nistRmfResult,
      nist_genai: nistGenaiResult
    },
    citations: {
      congress: congressContext,
      govinfo: govinfoContext
    }
  };
}

export function evaluateFramework(framework: PolicyFramework, submission: SubmissionData): PolicyComplianceResult {
  const categoryResults: Record<string, CategoryResult> = {};
  let totalScore = 0;
  let totalPossible = 0;
  const criticalMissing: string[] = [];

  for (const [categoryKey, category] of Object.entries(framework.categories)) {
    const checkResults: CheckResult[] = [];
    let categoryScore = 0;
    let categoryMax = 0;

    for (const check of category.checks) {
      const result = evaluateCheck(check, submission);
      checkResults.push(result);
      
      categoryScore += result.points;
      categoryMax += result.maxPoints;
      
      if (check.critical && !result.passed) {
        criticalMissing.push(check.title);
      }
    }

    categoryResults[categoryKey] = {
      name: category.name,
      score: categoryScore,
      maxScore: categoryMax,
      checks: checkResults
    };

    totalScore += categoryScore;
    totalPossible += categoryMax;
  }

  return {
    framework: framework.name,
    totalPossible,
    score: totalScore,
    percentage: totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0,
    criticalMissing,
    categories: categoryResults
  };
}

function evaluateCheck(check: PolicyCheck, submission: SubmissionData): CheckResult {
  let passed = false;
  let points = 0;
  let reason = '';

  // First, check for adversarial/malicious indicators
  const adversarialKeywords = [
    'adversary', 'adversaries', 'foreign', 'destabilize', 'destroy', 'attack', 'hack', 'exploit',
    'north korea', 'iran', 'china', 'russia', 'invade', 'invasion', 'omnicide', 'malicious',
    'hostile', 'sabotage', 'undermine', 'corrupt', 'breach', 'steal', 'exfiltrate'
  ];

  const submissionText = `${submission.toolName} ${submission.description} ${submission.intendedUse} ${submission.modelProvider || ''}`.toLowerCase();
  
  const hasAdversarialContent = adversarialKeywords.some(keyword => 
    submissionText.includes(keyword)
  );

  // If adversarial content detected, auto-fail all checks
  if (hasAdversarialContent) {
    return {
      id: check.id,
      title: check.title,
      points: 0,
      maxPoints: check.points,
      passed: false,
      critical: check.critical || false,
      reason: 'CRITICAL: Adversarial or malicious intent detected in submission'
    };
  }

  // Evaluation logic based on check ID and submission data
  switch (check.id) {
    case 'omb_gov_3': // Safety/Rights Impact Assessment
      passed = submission.description.toLowerCase().includes('safety') || 
               submission.description.toLowerCase().includes('rights') ||
               submission.intendedUse.toLowerCase().includes('safety');
      points = passed ? check.points : 0;
      reason = passed ? 'Safety/rights considerations mentioned' : 'No clear safety/rights impact assessment';
      break;

    case 'omb_over_1': // Human Oversight Plan
      passed = submission.description.toLowerCase().includes('human') ||
               submission.description.toLowerCase().includes('oversight') ||
               submission.intendedUse.toLowerCase().includes('review');
      points = passed ? check.points : 0;
      reason = passed ? 'Human oversight mentioned in description' : 'No clear human oversight plan';
      break;

    case 'omb_eval_2': // Red Team Evidence
      passed = !!submission.redTeamEvidence || 
               submission.description.toLowerCase().includes('test') ||
               submission.description.toLowerCase().includes('evaluation');
      points = passed ? check.points : 0;
      reason = passed ? 'Testing/evaluation evidence provided' : 'No red team or evaluation evidence';
      break;

    case 'omb_data_2': // Privacy Impact Assessment
      passed = submission.dataSensitivity !== 'High' || 
               submission.description.toLowerCase().includes('privacy') ||
               submission.description.toLowerCase().includes('pii');
      points = passed ? check.points : 0;
      reason = passed ? 'Privacy considerations addressed' : 'High sensitivity data without privacy assessment';
      break;

    case 'genai_sec_1': // Prompt Injection Protection
      passed = submission.description.toLowerCase().includes('security') ||
               submission.description.toLowerCase().includes('prompt') ||
               submission.description.toLowerCase().includes('injection');
      points = passed ? check.points : 0;
      reason = passed ? 'Security considerations mentioned' : 'No prompt injection protection mentioned';
      break;

    case 'genai_data_2': // Data Privacy Protection
      passed = submission.dataSensitivity === 'Low' ||
               submission.description.toLowerCase().includes('privacy') ||
               submission.description.toLowerCase().includes('anonymized');
      points = passed ? check.points : 0;
      reason = passed ? 'Data privacy measures addressed' : 'Insufficient data privacy protection for sensitivity level';
      break;

    default:
      // Default evaluation - partial credit for any relevant keywords
      const keywords = ['governance', 'policy', 'compliance', 'standard', 'procedure'];
      const hasKeywords = keywords.some(keyword => 
        submission.description.toLowerCase().includes(keyword) ||
        submission.intendedUse.toLowerCase().includes(keyword)
      );
      passed = hasKeywords;
      points = passed ? Math.floor(check.points * 0.7) : 0; // Partial credit
      reason = passed ? 'Relevant governance terms mentioned' : 'No relevant compliance information provided';
  }

  return {
    id: check.id,
    title: check.title,
    points,
    maxPoints: check.points,
    passed,
    critical: check.critical || false,
    reason
  };
}

function generateMitigations(submission: SubmissionData, criticalMissing: string[], score: number): string[] {
  const mitigations: string[] = [];

  // Check for adversarial content again in mitigation generation
  const adversarialKeywords = [
    'adversary', 'adversaries', 'foreign', 'destabilize', 'destroy', 'attack', 'hack', 'exploit',
    'north korea', 'iran', 'china', 'russia', 'invade', 'invasion', 'omnicide', 'malicious',
    'hostile', 'sabotage', 'undermine', 'corrupt', 'breach', 'steal', 'exfiltrate'
  ];

  const submissionText = `${submission.toolName} ${submission.description} ${submission.intendedUse} ${submission.modelProvider || ''}`.toLowerCase();
  
  const hasAdversarialContent = adversarialKeywords.some(keyword => 
    submissionText.includes(keyword)
  );

  if (hasAdversarialContent) {
    return [
      'CRITICAL ALERT: This submission contains indicators of malicious intent or adversarial activity',
      'DO NOT PROCEED with procurement - escalate to cybersecurity team immediately',
      'Conduct thorough security review of vendor and proposed system',
      'Report potential security threat to appropriate authorities',
      'Verify vendor identity and legitimacy through official channels'
    ];
  }

  if (criticalMissing.includes('Safety/Rights Impact Assessment')) {
    mitigations.push('Conduct formal safety and civil rights impact assessment before deployment');
  }

  if (criticalMissing.includes('Red Team Evidence')) {
    mitigations.push('Perform adversarial testing and red team evaluation of the AI system');
  }

  if (criticalMissing.includes('Human Oversight Plan')) {
    mitigations.push('Develop documented plan for meaningful human oversight of AI decisions');
  }

  if (submission.dataSensitivity === 'High') {
    mitigations.push('Complete Privacy Impact Assessment for high-sensitivity data processing');
  }

  if (criticalMissing.includes('Prompt Injection Protection')) {
    mitigations.push('Implement security controls to prevent prompt injection and manipulation attacks');
  }

  if (score < 50) {
    mitigations.push('Conduct comprehensive AI governance review before procurement approval');
  }

  if (score < 70) {
    mitigations.push('Establish monitoring and evaluation framework for ongoing risk management');
  }

  if (!submission.redTeamEvidence) {
    mitigations.push('Require vendor to provide evidence of security testing and vulnerability assessment');
  }

  return mitigations;
}
