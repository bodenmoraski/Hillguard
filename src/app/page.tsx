'use client';

import { useState } from 'react';
import UploadForm from '@/components/UploadForm';
import Scorecard from '@/components/Scorecard';

export default function HomePage() {
  const [scorecardData, setScorecardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmissionComplete = (data: any) => {
    setScorecardData(data);
    setIsLoading(false);
  };

  const handleSubmissionStart = () => {
    setIsLoading(true);
    setScorecardData(null);
  };

  const handleReset = () => {
    setScorecardData(null);
    setIsLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">
          HillGuard
        </h1>
        <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
          A lightweight, vendor-neutral AI procurement safety gate for congressional offices. 
          Evaluate AI tools against federal compliance frameworks and generate risk scorecards 
          with actionable mitigations.
        </p>
        <div className="mt-6 flex justify-center space-x-8 text-sm text-gray-600">
          <span className="border-l-2 border-gray-400 pl-3">OMB M-24-10</span>
          <span className="border-l-2 border-gray-400 pl-3">NIST AI RMF 1.0</span>
          <span className="border-l-2 border-gray-400 pl-3">NIST GenAI Profile</span>
        </div>
      </div>

      {/* Main Content */}
      {!scorecardData && !isLoading && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white shadow border p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                AI Tool Evaluation
              </h2>
              <p className="text-gray-600">
                Submit your AI tool details below to receive a comprehensive risk scorecard 
                with compliance assessment and mitigations.
              </p>
            </div>
            
            <UploadForm 
              onSubmissionStart={handleSubmissionStart}
              onSubmissionComplete={handleSubmissionComplete}
            />
          </div>

          {/* Information Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div className="bg-white p-6 border border-gray-300">
              <h3 className="font-semibold text-gray-900 mb-2">Comprehensive Assessment</h3>
              <p className="text-gray-600 text-sm">
                Evaluates against 30+ compliance checks across OMB, NIST RMF, and GenAI frameworks.
              </p>
            </div>
            <div className="bg-white p-6 border border-gray-300">
              <h3 className="font-semibold text-gray-900 mb-2">Congressional Context</h3>
              <p className="text-gray-600 text-sm">
                Includes relevant bills, hearings, and committee references for informed decision-making.
              </p>
            </div>
            <div className="bg-white p-6 border border-gray-300">
              <h3 className="font-semibold text-gray-900 mb-2">Actionable Mitigations</h3>
              <p className="text-gray-600 text-sm">
                Provides specific, implementable recommendations to address identified risks.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white shadow border p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Analyzing Submission</h3>
            <p className="text-gray-600">
              Evaluating AI tool against compliance frameworks and gathering congressional context...
            </p>
          </div>
        </div>
      )}

      {/* Scorecard Results */}
      {scorecardData && (
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-gray-900">
              Risk Assessment Results
            </h2>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-800 text-white hover:bg-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-500"
            >
              New Assessment
            </button>
          </div>
          
          <Scorecard data={scorecardData} />
        </div>
      )}

      {/* Privacy Notice */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-50 border border-gray-300 p-4">
          <h4 className="font-semibold text-gray-900 mb-2">Privacy Notice</h4>
          <p className="text-gray-700 text-sm">
            HillGuard processes submissions locally and only stores minimal information required for scorecard generation. 
            No sensitive vendor information is shared with external services beyond congressional research APIs. 
            Contact information is used solely for follow-up communications regarding the assessment.
          </p>
        </div>
      </div>
    </div>
  );
}
