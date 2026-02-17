import React, { useState } from 'react';
import { AlertCircle, CheckCircle, XCircle, ExternalLink, Shield, AlertTriangle } from 'lucide-react';

export default function JobListingDetector() {
  const [url, setUrl] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyzeJobListing = async () => {
    if (!url.trim()) {
        setError('Please enter a job listing URL');
        return;
    }

    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
        const response = await fetch('http://localhost:5000/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: url  // Send the URL to Flask
            })
        });

        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }

        setAnalysis(data);
    } catch (err) {
        console.error('Analysis error:', err);
        setError('Failed to analyze the job listing. Please check the URL and try again.');
    } finally {
        setLoading(false);
    }
};

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getVerdictIcon = (verdict) => {
    switch (verdict) {
      case 'legitimate': return <CheckCircle className="w-8 h-8 text-green-600" />;
      case 'suspicious': return <AlertTriangle className="w-8 h-8 text-yellow-600" />;
      case 'likely_fraud': return <XCircle className="w-8 h-8 text-red-600" />;
      default: return <AlertCircle className="w-8 h-8 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Shield className="w-12 h-12 text-indigo-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-800">Job Listing Detector</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Protect yourself from employment scams. Analyze any job posting for fraud indicators.
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job Listing URL
          </label>
          <div className="flex gap-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/job-listing"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              onKeyPress={(e) => e.key === 'Enter' && analyzeJobListing()}
            />
            <button
              onClick={analyzeJobListing}
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
          {error && (
            <div className="mt-3 flex items-start gap-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Analysis Results */}
        {analysis && (
          <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
            {/* Verdict Header */}
            <div className="border-b pb-6">
              <div className="flex items-center gap-4 mb-4">
                {getVerdictIcon(analysis.verdict)}
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 capitalize">
                    {analysis.verdict.replace('_', ' ')}
                  </h2>
                  <p className="text-gray-600">Confidence: {analysis.confidence}%</p>
                </div>
              </div>
              
              <div className={`inline-block px-4 py-2 rounded-lg border ${getRiskColor(analysis.riskLevel)}`}>
                <span className="font-semibold">Risk Level: </span>
                <span className="capitalize">{analysis.riskLevel}</span>
              </div>

              {analysis.companyName && analysis.companyName !== 'unknown' && (
                <p className="mt-3 text-gray-700">
                  <span className="font-semibold">Company: </span>
                  {analysis.companyName}
                </p>
              )}
            </div>

            {/* Summary */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Summary</h3>
              <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
            </div>

            {/* Red Flags */}
            {analysis.redFlags && analysis.redFlags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-600" />
                  Red Flags Detected
                </h3>
                <ul className="space-y-2">
                  {analysis.redFlags.map((flag, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <span className="text-red-500 mt-1">•</span>
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Positive Signals */}
            {analysis.positiveSignals && analysis.positiveSignals.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Positive Indicators
                </h3>
                <ul className="space-y-2">
                  {analysis.positiveSignals.map((signal, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <span className="text-green-500 mt-1">•</span>
                      <span>{signal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommendation */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-indigo-900 mb-2">Recommendation</h3>
              <p className="text-indigo-800">{analysis.recommendation}</p>
            </div>

            {/* View Original Link */}
            <div className="pt-4 border-t">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium"
              >
                View Original Listing
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Common Job Scam Warning Signs</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <span>Requests for payment or personal financial information</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <span>No verifiable company information or website</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <span>Unrealistic salary for minimal work or experience</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <span>Urgent hiring with immediate start requests</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <span>Poor grammar, spelling, or unprofessional formatting</span>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <span>Communication only through personal email addresses</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}