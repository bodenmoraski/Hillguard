#!/usr/bin/env node

// Comprehensive API Testing Suite for HillGuard
// Run with: node test-apis.js

const axios = require('axios');

const API_BASE = 'http://localhost:3000';
const TEST_API_KEY = process.env.CONGRESS_API_KEY || 'mlbvstTq9pHBZ9oqOF9dcXabH7ej5QUk1ihResGW';

console.log('🏛️ HillGuard API Test Suite');
console.log('=' .repeat(50));

async function testAPI(name, testFn) {
  try {
    console.log(`\n🧪 Testing ${name}...`);
    const result = await testFn();
    console.log(`✅ ${name}: PASSED`);
    return result;
  } catch (error) {
    console.error(`❌ ${name}: FAILED`);
    console.error(`   Error: ${error.message}`);
    if (error.response?.data) {
      console.error(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
    }
    return null;
  }
}

async function testCongressAPI() {
  // Test basic Congress API search
  const response = await axios.get(`${API_BASE}/api/congress/search`, {
    params: {
      query: 'artificial intelligence',
      limit: '3'
    }
  });
  
  if (!response.data.success) {
    throw new Error('Congress API returned failure');
  }
  
  console.log(`   Found ${response.data.data.results.length} bills`);
  console.log(`   Source: ${response.data.data.meta.source}`);
  
  return response.data;
}

async function testCongressAPIKeywords() {
  // Test POST endpoint with keywords
  const response = await axios.post(`${API_BASE}/api/congress/search`, {
    keywords: ['artificial intelligence', 'AI', 'technology'],
    limit: 3
  });
  
  if (!response.data.success) {
    throw new Error('Congress keywords API returned failure');
  }
  
  console.log(`   Found ${response.data.data.results.length} bills via keywords`);
  return response.data;
}

async function testGovInfoAPI() {
  // Test basic GovInfo API search
  const response = await axios.get(`${API_BASE}/api/govinfo/search`, {
    params: {
      query: 'artificial intelligence',
      limit: '3'
    }
  });
  
  if (!response.data.success) {
    throw new Error('GovInfo API returned failure');
  }
  
  console.log(`   Found ${response.data.data.results.length} documents`);
  console.log(`   Source: ${response.data.data.meta.source}`);
  
  return response.data;
}

async function testGovInfoPOST() {
  // Test POST endpoint for specific search types
  const response = await axios.post(`${API_BASE}/api/govinfo/search`, {
    type: 'ai_related',
    query: 'artificial intelligence policy',
    limit: 3
  });
  
  if (!response.data.success) {
    throw new Error('GovInfo POST API returned failure');
  }
  
  console.log(`   Found ${response.data.data.results.length} AI-related documents`);
  return response.data;
}

async function testScorecardAPI() {
  // Test the main scorecard generation endpoint
  const testSubmission = {
    toolName: 'Test AI Assistant',
    description: 'AI tool with comprehensive safety measures, human oversight, privacy protection, and extensive security testing',
    intendedUse: 'Generate content with mandatory human review and safety protocols',
    dataSensitivity: 'Low',
    contactEmail: 'test@house.gov',
    redTeamEvidence: 'https://example.com/security-report.pdf'
  };
  
  const response = await axios.post(`${API_BASE}/api/scorecard`, testSubmission);
  
  if (!response.data.success) {
    throw new Error('Scorecard API returned failure');
  }
  
  const scorecard = response.data.data.scorecard;
  console.log(`   Score: ${scorecard.score}/100 (${scorecard.level})`);
  console.log(`   Mitigations: ${scorecard.mitigations.length}`);
  console.log(`   Congress sources: ${response.data.data.context.congress.results.length}`);
  console.log(`   GovInfo sources: ${response.data.data.context.govinfo.results.length}`);
  
  return response.data;
}

async function testDirectAPIs() {
  console.log('\n🌐 Testing Direct External APIs...');
  
  // Test direct Congress.gov API
  try {
    const congressResponse = await axios.get('https://api.congress.gov/v3/bill', {
      params: {
        api_key: TEST_API_KEY,
        format: 'json',
        limit: 1
      },
      timeout: 5000
    });
    console.log('✅ Direct Congress.gov API: Working');
    console.log(`   Response status: ${congressResponse.status}`);
  } catch (error) {
    console.log('❌ Direct Congress.gov API: Failed');
    console.log(`   Error: ${error.message}`);
  }
  
  // Test direct GovInfo API (POST)
  try {
    const govinfoResponse = await axios.post('https://api.govinfo.gov/search', {
      query: 'artificial intelligence',
      pageSize: 1,
      collection: 'CREC'
    }, {
      params: {
        api_key: TEST_API_KEY
      },
      timeout: 5000
    });
    console.log('✅ Direct GovInfo API: Working');
    console.log(`   Response status: ${govinfoResponse.status}`);
  } catch (error) {
    console.log('❌ Direct GovInfo API: Failed');
    console.log(`   Error: ${error.message}`);
    if (error.response?.status === 400) {
      console.log('   Note: This might be expected - checking exact API format...');
    }
  }
}

async function runAllTests() {
  try {
    // Check if server is running
    await axios.get(`${API_BASE}/`);
    console.log('✅ HillGuard server is running');
  } catch (error) {
    console.error('❌ HillGuard server is not running!');
    console.error('   Please start with: npm run dev');
    process.exit(1);
  }
  
  // Test external APIs first
  await testDirectAPIs();
  
  // Test HillGuard API endpoints
  console.log('\n🔧 Testing HillGuard API Endpoints...');
  
  const results = {
    congress: await testAPI('Congress Search (GET)', testCongressAPI),
    congressPost: await testAPI('Congress Keywords (POST)', testCongressAPIKeywords),
    govinfo: await testAPI('GovInfo Search (GET)', testGovInfoAPI),
    govinfoPost: await testAPI('GovInfo AI Search (POST)', testGovInfoPOST),
    scorecard: await testAPI('Scorecard Generation', testScorecardAPI)
  };
  
  // Summary
  console.log('\n📊 Test Summary:');
  console.log('=' .repeat(50));
  
  const passed = Object.values(results).filter(r => r !== null).length;
  const total = Object.keys(results).length;
  
  console.log(`✅ Passed: ${passed}/${total} tests`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! HillGuard is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the errors above.');
  }
  
  // Detailed results
  if (results.scorecard) {
    console.log('\n🏆 Sample Scorecard Results:');
    const scorecard = results.scorecard.data.scorecard;
    console.log(`   Score: ${scorecard.score}/100`);
    console.log(`   Level: ${scorecard.level}`);
    console.log(`   Policy Compliance:`);
    console.log(`     OMB M-24-10: ${scorecard.policyMapping.omb.percentage}%`);
    console.log(`     NIST AI RMF: ${scorecard.policyMapping.nist_rmf.percentage}%`);
    console.log(`     NIST GenAI: ${scorecard.policyMapping.nist_genai.percentage}%`);
  }
}

// Run the tests
runAllTests().catch(error => {
  console.error('\n💥 Test suite failed:', error.message);
  process.exit(1);
});
