'use client';

import { useState } from 'react';

interface ScorecardProps {
  data: {
    submission: any;
    scorecard: any;
    context: {
      congress: any;
      govinfo: any;
    };
  };
}

export default function Scorecard({ data }: ScorecardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'compliance' | 'context' | 'mitigations'>('overview');
  const { submission, scorecard, context } = data;

  const handleDownloadPDF = async () => {
    // TODO: Implement PDF generation
    alert('PDF download functionality will be implemented in the next phase');
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Pass':
        return 'text-gray-800 bg-gray-100 border border-gray-300';
      case 'Flag':
        return 'text-gray-800 bg-gray-200 border border-gray-400';
      default:
        return 'text-gray-600 bg-gray-50 border border-gray-300';
    }
  };

  const getScoreColor = (score: number) => {
    return 'text-gray-800'; // Uniform professional color
  };

  return (
    <div className="bg-white shadow border">
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              AI Risk Assessment Scorecard
            </h2>
            <p className="text-gray-600 mt-1">
              {submission.toolName} • Generated {new Date().toLocaleDateString()}
            </p>
          </div>
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-gray-800 text-white hover:bg-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-500"
          >
            Download PDF
          </button>
        </div>
      </div>

      {/* Score Summary */}
      <div className="p-6 border-b border-gray-200">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className={`text-4xl font-bold ${getScoreColor(scorecard.score)}`}>
              {scorecard.score}
            </div>
            <div className="text-sm text-gray-600 mt-1">Risk Score (0-100)</div>
          </div>
          <div className="text-center">
            <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(scorecard.level)}`}>
              {scorecard.level}
            </div>
            <div className="text-sm text-gray-600 mt-2">
              {scorecard.level === 'Pass' ? 'Acceptable Risk Level' : 'Requires Mitigation'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {scorecard.mitigations.length}
            </div>
            <div className="text-sm text-gray-600 mt-1">Required Mitigations</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'compliance', label: 'Compliance Mapping' },
            { id: 'context', label: 'Congressional Context' },
            { id: 'mitigations', label: 'Mitigations' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-gray-800 text-gray-800'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Submission Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Submission Details</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Tool Name</dt>
                  <dd className="mt-1 text-sm text-gray-900">{submission.toolName}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Data Sensitivity</dt>
                  <dd className="mt-1 text-sm text-gray-900">{submission.dataSensitivity}</dd>
                </div>
                {submission.modelProvider && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Model/Provider</dt>
                    <dd className="mt-1 text-sm text-gray-900">{submission.modelProvider}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-gray-500">Contact</dt>
                  <dd className="mt-1 text-sm text-gray-900">{submission.contactEmail}</dd>
                </div>
              </div>
              <div className="mt-4">
                <dt className="text-sm font-medium text-gray-500">Description</dt>
                <dd className="mt-1 text-sm text-gray-900">{submission.description}</dd>
              </div>
              <div className="mt-4">
                <dt className="text-sm font-medium text-gray-500">Intended Use</dt>
                <dd className="mt-1 text-sm text-gray-900">{submission.intendedUse}</dd>
              </div>
            </div>

            {/* Quick Risk Assessment */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Assessment Summary</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid md:grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-semibold text-gray-900">
                      {scorecard.policyMapping.omb.percentage}%
                    </div>
                    <div className="text-sm text-gray-600">OMB M-24-10</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">
                      {scorecard.policyMapping.nist_rmf.percentage}%
                    </div>
                    <div className="text-sm text-gray-600">NIST AI RMF</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">
                      {scorecard.policyMapping.nist_genai.percentage}%
                    </div>
                    <div className="text-sm text-gray-600">NIST GenAI</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="space-y-6">
            {Object.entries(scorecard.policyMapping).map(([key, framework]: [string, any]) => (
              <div key={key} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{framework.framework}</h3>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      {framework.score}/{framework.totalPossible}
                    </div>
                    <div className="text-sm text-gray-600">{framework.percentage}% compliant</div>
                  </div>
                </div>

                {framework.criticalMissing.length > 0 && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <h4 className="text-sm font-medium text-red-800 mb-2">Critical Missing Controls:</h4>
                    <ul className="text-sm text-red-700 list-disc list-inside">
                      {framework.criticalMissing.map((item: string, idx: number) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-3">
                  {Object.entries(framework.categories).map(([catKey, category]: [string, any]) => (
                    <div key={catKey} className="border-l-4 border-gray-200 pl-4">
                      <h4 className="font-medium text-gray-900">{category.name}</h4>
                      <div className="mt-2 space-y-2">
                        {category.checks.map((check: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between text-sm">
                            <span className={check.passed ? 'text-gray-900' : 'text-gray-500'}>
                              {check.title}
                              {check.critical && (
                                <span className="ml-1 text-red-600 font-medium">(Critical)</span>
                              )}
                            </span>
                            <div className="flex items-center">
                              <span className="mr-2 text-gray-600">
                                {check.points}/{check.maxPoints}
                              </span>
                              {check.passed ? (
                                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'context' && (
          <div className="space-y-6">
            {/* Congressional Bills */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Relevant Congressional Bills</h3>
              <div className="space-y-4">
                {context.congress.results.map((bill: any, idx: number) => (
                  <div key={idx} className="border rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">
                      <a href={bill.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                        {bill.title}
                      </a>
                    </h4>
                    <p className="text-sm text-gray-600 mb-2">{bill.summary}</p>
                    <div className="flex flex-wrap gap-2">
                      {bill.subjects.slice(0, 3).map((subject: string, subIdx: number) => (
                        <span key={subIdx} className="inline-flex px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* GovInfo Documents */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Relevant Congressional Documents</h3>
              <div className="space-y-4">
                {context.govinfo.results.map((doc: any, idx: number) => (
                  <div key={idx} className="border rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">
                      <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                        {doc.title}
                      </a>
                    </h4>
                    {doc.summary && (
                      <p className="text-sm text-gray-600 mb-2">{doc.summary}</p>
                    )}
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="bg-gray-100 px-2 py-1 rounded mr-2">{doc.collection}</span>
                      <span>{doc.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mitigations' && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Required Mitigations</h3>
            {scorecard.mitigations.length > 0 ? (
              <div className="space-y-4">
                {scorecard.mitigations.map((mitigation: string, idx: number) => (
                  <div key={idx} className="flex items-start">
                    <div className="flex-shrink-0 w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <span className="text-yellow-800 text-sm font-medium">{idx + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900">{mitigation}</p>
                    </div>
                  </div>
                ))}
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Implementation Guidance</h4>
                  <p className="text-blue-800 text-sm">
                    These mitigations should be implemented before proceeding with AI tool procurement or deployment. 
                    Consider consulting with your office's IT security team and legal counsel for specific implementation guidance.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <svg className="w-12 h-12 text-green-500 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <h4 className="text-lg font-medium text-gray-900 mb-2">No Critical Mitigations Required</h4>
                <p className="text-gray-600">
                  This AI tool meets the basic compliance requirements. Continue monitoring and following standard procurement processes.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
