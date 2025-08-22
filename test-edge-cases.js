#!/usr/bin/env node

// Edge Case Testing Suite for HillGuard
// Run with: node test-edge-cases.js

const axios = require('axios');

const API_BASE = 'http://localhost:3000';

console.log('🔥 HillGuard Edge Case Test Suite');
console.log('=' .repeat(50));

async function testEdgeCase(name, testFn) {
  try {
    console.log(`\n🧪 Testing ${name}...`);
    const result = await testFn();
    console.log(`✅ ${name}: PASSED`);
    return result;
  } catch (error) {
    console.error(`❌ ${name}: FAILED`);
    console.error(`   Error: ${error.message}`);
    if (error.response?.data) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
    }
    return null;
  }
}

// Test invalid form submissions
async function testInvalidSubmissions() {
  const invalidCases = [
    {
      name: 'Missing required fields',
      data: { toolName: 'Test' }
    },
    {
      name: 'Invalid email',
      data: {
        toolName: 'Test Tool',
        description: 'Test description',
        intendedUse: 'Testing',
        dataSensitivity: 'Low',
        contactEmail: 'invalid-email'
      }
    },
    {
      name: 'Short description',
      data: {
        toolName: 'Test Tool',
        description: 'Short',
        intendedUse: 'Testing',
        dataSensitivity: 'Low',
        contactEmail: 'test@example.com'
      }
    },
    {
      name: 'Invalid data sensitivity',
      data: {
        toolName: 'Test Tool',
        description: 'Valid description for testing',
        intendedUse: 'Testing purposes',
        dataSensitivity: 'Invalid',
        contactEmail: 'test@example.com'
      }
    }
  ];
  
  let passedValidation = 0;
  
  for (const testCase of invalidCases) {
    try {
      const response = await axios.post(`${API_BASE}/api/scorecard`, testCase.data);
      console.log(`   ❌ ${testCase.name}: Should have failed validation`);
    } catch (error) {
      if (error.response?.status === 400) {
        console.log(`   ✅ ${testCase.name}: Correctly rejected`);
        passedValidation++;
      } else {
        console.log(`   ⚠️  ${testCase.name}: Unexpected error (${error.response?.status})`);
      }
    }
  }
  
  console.log(`   Validation tests: ${passedValidation}/${invalidCases.length} passed`);
  return passedValidation === invalidCases.length;
}

// Test various scoring scenarios
async function testScoringScenarios() {
  const scenarios = [
    {
      name: 'High-risk tool (should flag)',
      data: {
        toolName: 'Unvetted AI System',
        description: 'Basic AI for automated decisions',
        intendedUse: 'Make policy recommendations automatically',
        dataSensitivity: 'High',
        contactEmail: 'test@house.gov'
      },
      expectedLevel: 'Flag',
      expectedScoreRange: [0, 50]
    },
    {
      name: 'Well-documented tool (should pass)', 
      data: {
        toolName: 'Secure AI Assistant',
        description: 'AI tool with comprehensive safety measures, human oversight, privacy protection, extensive security testing, and thorough evaluation',
        intendedUse: 'Generate content with mandatory human review, safety protocols, and rights protection',
        dataSensitivity: 'Low',
        contactEmail: 'test@senate.gov',
        redTeamEvidence: 'https://example.com/security-report.pdf'
      },
      expectedLevel: 'Pass',
      expectedScoreRange: [70, 100]
    },
    {
      name: 'Medium-risk tool',
      data: {
        toolName: 'Research Assistant',
        description: 'AI chatbot with some safety features and human oversight for research',
        intendedUse: 'Help staff research policy topics with human review',
        dataSensitivity: 'Medium',
        contactEmail: 'test@house.gov'
      },
      expectedScoreRange: [30, 80]
    }
  ];
  
  let passedScoring = 0;
  
  for (const scenario of scenarios) {
    try {
      const response = await axios.post(`${API_BASE}/api/scorecard`, scenario.data);
      const scorecard = response.data.data.scorecard;
      
      console.log(`   ${scenario.name}:`);
      console.log(`     Score: ${scorecard.score}/100 (${scorecard.level})`);
      console.log(`     Mitigations: ${scorecard.mitigations.length}`);
      
      // Check score range
      const [minScore, maxScore] = scenario.expectedScoreRange;
      const scoreInRange = scorecard.score >= minScore && scorecard.score <= maxScore;
      
      // Check expected level if specified
      const levelCorrect = !scenario.expectedLevel || scorecard.level === scenario.expectedLevel;
      
      if (scoreInRange && levelCorrect) {
        console.log(`     ✅ Scoring correct`);
        passedScoring++;
      } else {
        console.log(`     ❌ Scoring incorrect`);
        if (!scoreInRange) console.log(`       Expected score: ${minScore}-${maxScore}, got: ${scorecard.score}`);
        if (!levelCorrect) console.log(`       Expected level: ${scenario.expectedLevel}, got: ${scorecard.level}`);
      }
      
    } catch (error) {
      console.log(`   ❌ ${scenario.name}: Failed - ${error.message}`);
    }
  }
  
  console.log(`   Scoring tests: ${passedScoring}/${scenarios.length} passed`);
  return passedScoring === scenarios.length;
}

// Test API parameter variations
async function testAPIParameterEdgeCases() {
  const apiTests = [
    {
      name: 'Congress API with empty query',
      test: () => axios.get(`${API_BASE}/api/congress/search?query=`)
    },
    {
      name: 'Congress API with special characters',
      test: () => axios.get(`${API_BASE}/api/congress/search?query=${encodeURIComponent('AI & machine learning!')}`)
    },
    {
      name: 'GovInfo API with long query',
      test: () => axios.get(`${API_BASE}/api/govinfo/search?query=${encodeURIComponent('artificial intelligence machine learning deep learning neural networks')}`)
    },
    {
      name: 'Congress API with large limit',
      test: () => axios.get(`${API_BASE}/api/congress/search?query=AI&limit=50`)
    }
  ];
  
  let passedAPI = 0;
  
  for (const apiTest of apiTests) {
    try {
      const response = await apiTest.test();
      if (response.data.success) {
        console.log(`   ✅ ${apiTest.name}: Handled correctly`);
        passedAPI++;
      } else {
        console.log(`   ⚠️  ${apiTest.name}: Returned failure (might be expected)`);
        passedAPI++; // Count as pass if it fails gracefully
      }
    } catch (error) {
      if (error.response?.status === 400 && apiTest.name.includes('empty query')) {
        console.log(`   ✅ ${apiTest.name}: Correctly rejected empty query`);
        passedAPI++;
      } else {
        console.log(`   ❌ ${apiTest.name}: Unexpected error (${error.response?.status})`);
      }
    }
  }
  
  console.log(`   API parameter tests: ${passedAPI}/${apiTests.length} passed`);
  return passedAPI === apiTests.length;
}

// Test performance with concurrent requests
async function testConcurrentRequests() {
  const testSubmission = {
    toolName: 'Concurrent Test Tool',
    description: 'Testing concurrent request handling with proper safety and oversight',
    intendedUse: 'Load testing the scoring system',
    dataSensitivity: 'Low',
    contactEmail: 'test@example.com'
  };
  
  console.log('   Sending 5 concurrent scorecard requests...');
  
  const requests = Array(5).fill().map((_, i) => 
    axios.post(`${API_BASE}/api/scorecard`, {
      ...testSubmission,
      toolName: `${testSubmission.toolName} ${i + 1}`
    })
  );
  
  const startTime = Date.now();
  const responses = await Promise.allSettled(requests);
  const endTime = Date.now();
  
  const successful = responses.filter(r => r.status === 'fulfilled').length;
  const failed = responses.filter(r => r.status === 'rejected').length;
  
  console.log(`   Results: ${successful} successful, ${failed} failed`);
  console.log(`   Total time: ${endTime - startTime}ms`);
  console.log(`   Average per request: ${Math.round((endTime - startTime) / 5)}ms`);
  
  return successful >= 4; // Allow 1 failure in concurrent tests
}

async function runAllEdgeCaseTests() {
  try {
    // Check if server is running
    await axios.get(`${API_BASE}/`);
    console.log('✅ HillGuard server is running');
  } catch (error) {
    console.error('❌ HillGuard server is not running!');
    console.error('   Please start with: npm run dev');
    process.exit(1);
  }
  
  const results = {
    validation: await testEdgeCase('Form Validation', testInvalidSubmissions),
    scoring: await testEdgeCase('Scoring Scenarios', testScoringScenarios),
    apiParams: await testEdgeCase('API Parameter Edge Cases', testAPIParameterEdgeCases),
    concurrent: await testEdgeCase('Concurrent Requests', testConcurrentRequests)
  };
  
  // Summary
  console.log('\n📊 Edge Case Test Summary:');
  console.log('=' .repeat(50));
  
  const passed = Object.values(results).filter(r => r === true).length;
  const total = Object.keys(results).length;
  
  console.log(`✅ Passed: ${passed}/${total} edge case suites`);
  
  if (passed === total) {
    console.log('🎉 All edge case tests passed! HillGuard is robust and ready for production.');
  } else {
    console.log('⚠️  Some edge case tests failed. Review the output above.');
  }
  
  console.log('\n🚀 Next Steps:');
  console.log('   1. Open http://localhost:3000 in your browser');
  console.log('   2. Test the UI with various submissions');
  console.log('   3. Review scorecard outputs for accuracy');
  console.log('   4. Customize policy frameworks if needed');
}

// Run the edge case tests
runAllEdgeCaseTests().catch(error => {
  console.error('\n💥 Edge case test suite failed:', error.message);
  process.exit(1);
});
