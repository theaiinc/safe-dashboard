import { useState } from 'react';
import { X, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { saveShareholders, saveSafes } from '../utils/storage';
import { calculatePostMoneyValuationCap, formatCurrency, formatPercentage } from '../utils/calculations';
import type { Shareholder, SAFE } from '../types';

interface OnboardingWizardProps {
  isOpen: boolean;
  onComplete: () => void;
}

export default function OnboardingWizard({ isOpen, onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [founderValuation, setFounderValuation] = useState<number>(0);
  const [founders, setFounders] = useState<Array<{ name: string; percentage: number }>>([
    { name: '', percentage: 0 },
  ]);
  const [targetRaise, setTargetRaise] = useState<number>(0);
  const [targetOwnership, setTargetOwnership] = useState<number>(0);
  const [calculatedCap, setCalculatedCap] = useState<number>(0);

  if (!isOpen) return null;

  const totalFounderPercentage = founders.reduce((sum, f) => sum + f.percentage, 0);
  const isValidStep1 = companyName && founderValuation > 0;
  const isValidStep2 = founders.length > 0 && founders.every(f => f.name && f.percentage > 0) && Math.abs(totalFounderPercentage - 100) < 0.01;
  const isValidStep3 = targetRaise > 0 && targetOwnership > 0 && targetOwnership <= 100;

  const handleAddFounder = () => {
    setFounders([...founders, { name: '', percentage: 0 }]);
  };

  const handleRemoveFounder = (index: number) => {
    setFounders(founders.filter((_, i) => i !== index));
  };

  const handleFounderChange = (index: number, field: 'name' | 'percentage', value: string | number) => {
    const updated = [...founders];
    updated[index] = { ...updated[index], [field]: value };
    setFounders(updated);
  };

  const handleCalculateCap = () => {
    if (targetRaise > 0 && targetOwnership > 0) {
      const cap = calculatePostMoneyValuationCap(targetRaise, targetOwnership);
      setCalculatedCap(cap);
    }
  };

  const handleComplete = () => {
    // Save founders to shareholders
    const totalShares = 10000000; // Start with 10M shares
    const shareholders: Shareholder[] = founders.map((founder, index) => ({
      id: `founder-${index + 1}`,
      name: founder.name,
      shares: Math.round((totalShares * founder.percentage) / 100),
      ownershipPercentage: founder.percentage,
      fullyDilutedOwnershipPercentage: founder.percentage,
      type: 'founder',
      entryDate: new Date().toISOString(),
      stockType: 'common',
    }));

    saveShareholders(shareholders);

    // Save initial SAFE if they want to raise money (optional step)
    if (targetRaise > 0 && calculatedCap > 0 && targetOwnership > 0) {
      const initialSAFE: SAFE = {
        id: `safe-${Date.now()}`,
        investorName: 'Example Investor (Update Later)',
        purchaseAmount: targetRaise,
        postMoneyValuationCap: calculatedCap,
        safeType: 'post-money-cap',
        mfnClause: false,
        hasProRataRights: false,
        status: 'active',
        issueDate: new Date().toISOString(),
        estimatedOwnershipPercentage: targetOwnership,
        notes: 'Initial target from setup wizard - update with actual investor details when ready',
      };
      saveSafes([initialSAFE]);
    }

    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900 bg-opacity-75">
      <div className="flex items-center justify-center min-h-screen px-4 py-12">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Welcome! Let's Get Started</h2>
              <p className="text-sm text-gray-600 mt-1">Step {step} of 3</p>
            </div>
            <button
              onClick={onComplete}
              className="text-gray-400 hover:text-gray-500"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center flex-1">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                    s < step ? 'bg-green-500 text-white' : s === step ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {s < step ? <Check className="h-5 w-5" /> : s}
                  </div>
                  {s < 3 && (
                    <div className={`flex-1 h-1 mx-2 ${
                      s < step ? 'bg-green-500' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-8">
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Company Information</h3>
                  <p className="text-sm text-gray-600">
                    Let's start with some basic information about your startup
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., My Awesome Startup"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    This helps us personalize your dashboard
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Estimated Company Valuation ($)
                  </label>
                  <input
                    type="number"
                    value={founderValuation || ''}
                    onChange={(e) => setFounderValuation(parseFloat(e.target.value) || 0)}
                    placeholder="e.g., 5000000"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    This is your best estimate of what your company is worth right now. Don't worry, you can change this later!
                  </p>
                  {founderValuation > 0 && (
                    <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-900">
                        <strong>Great!</strong> We'll use {formatCurrency(founderValuation)} as your starting valuation.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Founder Ownership</h3>
                  <p className="text-sm text-gray-600">
                    Tell us about the founders and their initial ownership percentages
                  </p>
                </div>

                <div className="space-y-4">
                  {founders.map((founder, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Founder {index + 1} Name
                        </label>
                        <input
                          type="text"
                          value={founder.name}
                          onChange={(e) => handleFounderChange(index, 'name', e.target.value)}
                          placeholder="e.g., John Doe"
                          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                      <div className="w-32">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Ownership %
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={founder.percentage || ''}
                          onChange={(e) => handleFounderChange(index, 'percentage', parseFloat(e.target.value) || 0)}
                          placeholder="50"
                          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                      {founders.length > 1 && (
                        <button
                          onClick={() => handleRemoveFounder(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleAddFounder}
                  className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors"
                >
                  + Add Another Founder
                </button>

                <div className={`p-4 rounded-lg ${
                  Math.abs(totalFounderPercentage - 100) < 0.01
                    ? 'bg-green-50 border border-green-200'
                    : totalFounderPercentage > 100
                    ? 'bg-red-50 border border-red-200'
                    : 'bg-yellow-50 border border-yellow-200'
                }`}>
                  <p className="text-sm font-medium">
                    Total Founder Ownership: <strong>{formatPercentage(totalFounderPercentage)}</strong>
                  </p>
                  {Math.abs(totalFounderPercentage - 100) < 0.01 ? (
                    <p className="text-xs text-green-700 mt-1">✓ Perfect! All ownership is allocated.</p>
                  ) : totalFounderPercentage > 100 ? (
                    <p className="text-xs text-red-700 mt-1">⚠ Total exceeds 100%. Please adjust.</p>
                  ) : (
                    <p className="text-xs text-yellow-700 mt-1">ℹ Total is {formatPercentage(100 - totalFounderPercentage)} less than 100%.</p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Fundraising Goals</h3>
                  <p className="text-sm text-gray-600">
                    How much do you want to raise and how much ownership are you willing to sell?
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Raise Amount ($)
                    </label>
                    <input
                      type="number"
                      value={targetRaise || ''}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setTargetRaise(val);
                        if (targetOwnership > 0) {
                          setCalculatedCap(calculatePostMoneyValuationCap(val, targetOwnership));
                        }
                      }}
                      placeholder="e.g., 1000000"
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Ownership to Sell (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={targetOwnership || ''}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setTargetOwnership(val);
                        if (targetRaise > 0) {
                          setCalculatedCap(calculatePostMoneyValuationCap(targetRaise, val));
                        }
                      }}
                      placeholder="e.g., 15"
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      This is how much of your company you're willing to sell to investors
                    </p>
                  </div>
                </div>

                {calculatedCap > 0 && (
                  <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-medium text-blue-900 mb-2">Required Post-Money Valuation Cap</p>
                    <p className="text-3xl font-bold text-blue-900 mb-4">
                      {formatCurrency(calculatedCap)}
                    </p>
                    <div className="space-y-2 text-sm text-blue-800">
                      <p>• To raise {formatCurrency(targetRaise)} and sell {formatPercentage(targetOwnership)} ownership</p>
                      <p>• You'll need a Post-Money Valuation Cap of {formatCurrency(calculatedCap)}</p>
                      <p>• This means: {formatCurrency(targetRaise)} ÷ {formatPercentage(targetOwnership)} = {formatCurrency(calculatedCap)}</p>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <strong>Don't worry!</strong> You can skip this step if you're not ready to raise money yet. 
                    You can always add fundraising goals later from the SAFEs page.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className={`flex items-center px-4 py-2 rounded-lg ${
                step === 1
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </button>

            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={
                  (step === 1 && !isValidStep1) ||
                  (step === 2 && !isValidStep2)
                }
                className={`flex items-center px-6 py-2 rounded-lg ${
                  (step === 1 && !isValidStep1) ||
                  (step === 2 && !isValidStep2)
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Complete Setup
                <Check className="ml-2 h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
