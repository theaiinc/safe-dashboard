import { useState, useEffect } from 'react';
import { Calculator, Target, TrendingUp, Users } from 'lucide-react';
import {
  calculatePostMoneyValuationCap,
  calculateOwnershipPercentage,
  calculateProRataAllocation,
  formatCurrency,
  formatPercentage,
} from '../utils/calculations';

export default function Calculators() {
  const [activeTab, setActiveTab] = useState<'ownership' | 'conversion' | 'prorata'>('ownership');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Calculators</h1>
        <p className="mt-2 text-sm text-gray-600">
          Calculate ownership, conversions, and pro rata allocations
        </p>
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>Not sure what to calculate?</strong> Use the "Ownership Target" calculator if you know 
            how much you want to raise and what percentage you want to sell. Use "Conversion Scenarios" 
            to see how your SAFEs will convert in different funding scenarios.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('ownership')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'ownership'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Target className="inline mr-2 h-4 w-4" />
            Ownership Target
          </button>
          <button
            onClick={() => setActiveTab('conversion')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'conversion'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <TrendingUp className="inline mr-2 h-4 w-4" />
            Conversion Scenarios
          </button>
          <button
            onClick={() => setActiveTab('prorata')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'prorata'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="inline mr-2 h-4 w-4" />
            Pro Rata Calculator
          </button>
        </nav>
      </div>

      {/* Calculator Content */}
      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === 'ownership' && <OwnershipTargetCalculator />}
        {activeTab === 'conversion' && <ConversionScenarioCalculator />}
        {activeTab === 'prorata' && <ProRataCalculator />}
      </div>
    </div>
  );
}

function OwnershipTargetCalculator() {
  const [targetRaise, setTargetRaise] = useState<number>(1000000);
  const [targetOwnership, setTargetOwnership] = useState<number>(15);
  const [postMoneyCap, setPostMoneyCap] = useState<number>(0);

  useEffect(() => {
    if (targetRaise > 0 && targetOwnership > 0) {
      const cap = calculatePostMoneyValuationCap(targetRaise, targetOwnership);
      setPostMoneyCap(cap);
    }
  }, [targetRaise, targetOwnership]);

  const handleRaiseChange = (value: number) => {
    setTargetRaise(value);
    if (targetOwnership > 0) {
      setPostMoneyCap(calculatePostMoneyValuationCap(value, targetOwnership));
    }
  };

  const handleOwnershipChange = (value: number) => {
    setTargetOwnership(value);
    if (targetRaise > 0) {
      setPostMoneyCap(calculatePostMoneyValuationCap(targetRaise, value));
    }
  };

  // Calculate ownership at different raise amounts
  const scenarios = [
    { amount: targetRaise * 0.5, label: '50% of target' },
    { amount: targetRaise * 0.8, label: '80% of target' },
    { amount: targetRaise, label: '100% of target' },
    { amount: targetRaise * 1.2, label: '120% of target' },
  ].map((s) => ({
    ...s,
    ownership: postMoneyCap > 0 ? calculateOwnershipPercentage(s.amount, postMoneyCap) : 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ownership Target Calculator</h2>
        <p className="text-sm text-gray-600">
          Calculate the Post-Money Valuation Cap needed to achieve your target ownership percentage
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Raise Amount ($)
          </label>
          <input
            type="number"
            value={targetRaise}
            onChange={(e) => handleRaiseChange(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Ownership Sold (%)
          </label>
          <input
            type="number"
            step="0.1"
            value={targetOwnership}
            onChange={(e) => handleOwnershipChange(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-900">Required Post-Money Valuation Cap</p>
            <p className="text-3xl font-bold text-blue-900 mt-1">
              {formatCurrency(postMoneyCap)}
            </p>
          </div>
          <Calculator className="h-12 w-12 text-blue-600" />
        </div>
        <p className="text-sm text-blue-700 mt-4">
          Formula: Post-Money Valuation Cap = Target Raise / Target Ownership %
        </p>
        <p className="text-sm text-blue-700">
          Example: {formatCurrency(targetRaise)} / {targetOwnership}% = {formatCurrency(postMoneyCap)}
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ownership at Different Raise Amounts</h3>
        <div className="space-y-3">
          {scenarios.map((scenario, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{scenario.label}</p>
                <p className="text-sm text-gray-600">{formatCurrency(scenario.amount)}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-gray-900">
                  {formatPercentage(scenario.ownership)}
                </p>
                <p className="text-xs text-gray-500">ownership</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ConversionScenarioCalculator() {
  const [purchaseAmount, setPurchaseAmount] = useState<number>(500000);
  const [postMoneyCap, setPostMoneyCap] = useState<number>(5000000);
  const [equityFinancingPreMoney, setEquityFinancingPreMoney] = useState<number>(15000000);
  const [totalFullyDilutedShares, setTotalFullyDilutedShares] = useState<number>(10000000);
  const [optionPoolIncrease, setOptionPoolIncrease] = useState<number>(1700000);

  // Calculate Safe Price
  const companyCapitalization = totalFullyDilutedShares + optionPoolIncrease;
  const safePrice = postMoneyCap > 0 && companyCapitalization > 0 
    ? postMoneyCap / companyCapitalization 
    : 0;

  // Calculate Standard Preferred Stock Price
  const standardPrice = equityFinancingPreMoney > 0 && (totalFullyDilutedShares + optionPoolIncrease) > 0
    ? equityFinancingPreMoney / (totalFullyDilutedShares + optionPoolIncrease)
    : 0;

  // Calculate shares via each method
  const sharesViaSafePrice = safePrice > 0 ? purchaseAmount / safePrice : 0;
  const sharesViaStandardPrice = standardPrice > 0 ? purchaseAmount / standardPrice : 0;
  const finalShares = Math.max(sharesViaSafePrice, sharesViaStandardPrice);
  const methodUsed = sharesViaSafePrice >= sharesViaStandardPrice ? 'Safe Price' : 'Standard Price';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Conversion Scenario Calculator</h2>
        <p className="text-sm text-gray-600">
          Calculate how many shares a SAFE will convert into based on different Equity Financing scenarios
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            SAFE Purchase Amount ($)
          </label>
          <input
            type="number"
            value={purchaseAmount}
            onChange={(e) => setPurchaseAmount(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Post-Money Valuation Cap ($)
          </label>
          <input
            type="number"
            value={postMoneyCap}
            onChange={(e) => setPostMoneyCap(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Equity Financing Pre-Money Valuation ($)
          </label>
          <input
            type="number"
            value={equityFinancingPreMoney}
            onChange={(e) => setEquityFinancingPreMoney(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Total Fully Diluted Shares (pre-conversion)
          </label>
          <input
            type="number"
            value={totalFullyDilutedShares}
            onChange={(e) => setTotalFullyDilutedShares(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Option Pool Increase (shares)
          </label>
          <input
            type="number"
            value={optionPoolIncrease}
            onChange={(e) => setOptionPoolIncrease(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-900 mb-4">Conversion Results</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-green-700">Safe Price</p>
            <p className="text-xl font-bold text-green-900">
              ${safePrice.toFixed(4)}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-green-700">Standard Preferred Price</p>
            <p className="text-xl font-bold text-green-900">
              ${standardPrice.toFixed(4)}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-green-700">Shares via Safe Price</p>
            <p className="text-xl font-bold text-green-900">
              {sharesViaSafePrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-green-700">Shares via Standard Price</p>
            <p className="text-xl font-bold text-green-900">
              {sharesViaStandardPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-green-200">
          <p className="text-sm font-medium text-green-700">Final Conversion</p>
          <p className="text-2xl font-bold text-green-900">
            {finalShares.toLocaleString(undefined, { maximumFractionDigits: 0 })} shares
          </p>
          <p className="text-sm text-green-600 mt-1">Using: {methodUsed}</p>
        </div>
      </div>
    </div>
  );
}

function ProRataCalculator() {
  const [seriesANewInvestors, setSeriesANewInvestors] = useState<number>(25);
  const [safesWithProRata, setSafesWithProRata] = useState<number>(15);

  const proRataAllocation = calculateProRataAllocation(seriesANewInvestors, safesWithProRata);
  const totalSeriesA = seriesANewInvestors + proRataAllocation;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Pro Rata Allocation Calculator</h2>
        <p className="text-sm text-gray-600">
          Calculate the dilutive impact of pro rata rights in an Equity Financing
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Series A New Investors % (excluding pro rata)
          </label>
          <input
            type="number"
            step="0.1"
            value={seriesANewInvestors}
            onChange={(e) => setSeriesANewInvestors(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-gray-500">
            The percentage of ownership that new Series A investors want (excluding pro rata)
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            SAFEs with Pro Rata Rights %
          </label>
          <input
            type="number"
            step="0.1"
            value={safesWithProRata}
            onChange={(e) => setSafesWithProRata(parseFloat(e.target.value) || 0)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-gray-500">
            The total ownership percentage of SAFEs that have pro rata rights
          </p>
        </div>
      </div>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-purple-900 mb-4">Pro Rata Calculation</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-purple-700">Pro Rata Allocation %</span>
            <span className="text-xl font-bold text-purple-900">
              {formatPercentage(proRataAllocation)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-purple-700">Series A New Investors %</span>
            <span className="text-xl font-bold text-purple-900">
              {formatPercentage(seriesANewInvestors)}
            </span>
          </div>
          <div className="pt-3 border-t border-purple-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-purple-700">Total Series A %</span>
              <span className="text-2xl font-bold text-purple-900">
                {formatPercentage(totalSeriesA)}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 p-4 bg-white rounded-lg">
          <p className="text-xs font-mono text-gray-600">
            Formula: Pro Rata % = (Series A New Investors % / (100% - Safes with Pro Rata %)) - Series A New Investors %
          </p>
          <p className="text-xs font-mono text-gray-600 mt-2">
            = ({seriesANewInvestors}% / (100% - {safesWithProRata}%)) - {seriesANewInvestors}%
          </p>
          <p className="text-xs font-mono text-gray-600 mt-1">
            = ({seriesANewInvestors}% / {100 - safesWithProRata}%) - {seriesANewInvestors}%
          </p>
          <p className="text-xs font-mono text-gray-600 mt-1">
            = {formatPercentage(proRataAllocation)}
          </p>
        </div>
      </div>
    </div>
  );
}
