import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  FileText, 
  ArrowRight,
  Plus,
  Calculator,
  BookOpen,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { loadSafes, loadShareholders, loadFundingRounds } from '../utils/storage';
import { 
  calculateTotalCapitalRaised, 
  calculateTotalOwnershipSold,
  formatCurrency,
  formatPercentage
} from '../utils/calculations';
import type { SAFE } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import OnboardingWizard from '../components/OnboardingWizard';
import DataTransfer from '../components/DataTransfer';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const [safes, setSafes] = useState<SAFE[]>([]);
  const [shareholders, setShareholders] = useState(loadShareholders());
  const [fundingRounds, setFundingRounds] = useState(loadFundingRounds());
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  const reloadData = () => {
    setSafes(loadSafes());
    setShareholders(loadShareholders());
    setFundingRounds(loadFundingRounds());
  };

  useEffect(() => {
    reloadData();
    
    // Show onboarding if no data exists or only has placeholder data
    const shareholdersData = loadShareholders();
    const safesData = loadSafes();
    const hasPlaceholderData = shareholdersData.length === 1 && 
      shareholdersData[0]?.name === 'Founder' && 
      shareholdersData[0]?.id === 'founder-1';
    
    if ((safesData.length === 0 && shareholdersData.length === 0) || 
        (safesData.length === 0 && hasPlaceholderData)) {
      // Don't auto-show, but make it easy to access
      // User can click "Get Started" button
    }
  }, []);

  const totalCapital = calculateTotalCapitalRaised(safes);
  const totalOwnership = calculateTotalOwnershipSold(safes);
  const activeSafes = safes.filter(s => s.status === 'active').length;
  const convertedSafes = safes.filter(s => s.status === 'converted').length;

  // Prepare ownership chart data
  const ownershipData = shareholders.map(sh => ({
    name: sh.name,
    value: sh.ownershipPercentage,
    type: sh.type,
  }));

  // Prepare funding timeline data
  const timelineData = fundingRounds.map(round => ({
    name: round.roundName,
    amount: round.totalRaised,
    date: new Date(round.date).getFullYear(),
  }));

  return (
    <div className="space-y-8">
      <OnboardingWizard 
        isOpen={showOnboarding} 
        onComplete={() => {
          setShowOnboarding(false);
          // Reload data after onboarding
          setSafes(loadSafes());
          setShareholders(loadShareholders());
        }} 
      />
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">
            Overview of your SAFE agreements, capital, and ownership
          </p>
        </div>
        <div className="flex gap-3">
          {(safes.length === 0 && (shareholders.length === 0 || 
            (shareholders.length === 1 && shareholders[0]?.name === 'Founder'))) && (
            <button
              onClick={() => setShowOnboarding(true)}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Get Started
            </button>
          )}
          <button
            onClick={() => setShowTransfer(true)}
            className="inline-flex items-center px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
            title="Transfer data to another device"
          >
            <Smartphone className="mr-2 h-4 w-4" />
            Transfer
          </button>
          <button
            onClick={() => setShowOnboarding(true)}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Setup Wizard
          </button>
          <Link
            to="/safes"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="mr-2 h-4 w-4" />
            New SAFE
          </Link>
        </div>
      </div>

      <DataTransfer 
        isOpen={showTransfer} 
        onClose={() => setShowTransfer(false)} 
        onImportComplete={reloadData}
      />

      {/* Getting Started Guide */}
      {(safes.length === 0 && (shareholders.length === 0 || 
        (shareholders.length === 1 && shareholders[0]?.name === 'Founder'))) && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <Sparkles className="h-8 w-8 text-blue-600 mr-4 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Welcome to Your SAFE Dashboard!</h3>
              <p className="text-sm text-gray-700 mb-4">
                This dashboard helps you track and manage your SAFE agreements, ownership, and fundraising. 
                Let's get you started with a quick setup.
              </p>
              <div className="space-y-2 mb-4">
                <p className="text-sm font-medium text-gray-900">You'll need to know:</p>
                <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
                  <li>Your estimated company valuation</li>
                  <li>Initial founder ownership percentages</li>
                  <li>Your fundraising goals (optional for now)</li>
                </ul>
              </div>
              <button
                onClick={() => setShowOnboarding(true)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Start Setup Wizard
                <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Capital Raised</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalCapital)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Ownership Sold</p>
              <p className="text-2xl font-bold text-gray-900">{formatPercentage(totalOwnership)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <FileText className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active SAFEs</p>
              <p className="text-2xl font-bold text-gray-900">{activeSafes}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Converted SAFEs</p>
              <p className="text-2xl font-bold text-gray-900">{convertedSafes}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ownership Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ownership Distribution</h2>
          {ownershipData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={ownershipData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {ownershipData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatPercentage(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No ownership data available
            </div>
          )}
        </div>

        {/* Funding Timeline */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Funding Timeline</h2>
          {timelineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timelineData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="amount" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No funding rounds yet
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/calculators"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Calculator className="h-5 w-5 text-blue-600 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Use Calculators</p>
              <p className="text-sm text-gray-600">Calculate ownership, conversions, and more</p>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400 ml-auto" />
          </Link>

          <Link
            to="/templates"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FileText className="h-5 w-5 text-green-600 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Print Templates</p>
              <p className="text-sm text-gray-600">Generate SAFE documents and forms</p>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400 ml-auto" />
          </Link>

          <Link
            to="/guides"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-5 w-5 text-purple-600 mr-3" />
            <div>
              <p className="font-medium text-gray-900">View Guides</p>
              <p className="text-sm text-gray-600">Learn about SAFEs and best practices</p>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400 ml-auto" />
          </Link>

          <button
            onClick={() => setShowTransfer(true)}
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
          >
            <Smartphone className="h-5 w-5 text-indigo-600 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Transfer Data</p>
              <p className="text-sm text-gray-600">Scan QR to move data between devices</p>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400 ml-auto" />
          </button>
        </div>
      </div>

      {/* Getting Started Guide for Existing Users */}
      {safes.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">What's Next?</h2>
          <div className="space-y-3">
            <div className="flex items-start p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                1
              </div>
              <div>
                <p className="font-medium text-gray-900">Create Your First SAFE</p>
                <p className="text-sm text-gray-600">
                  Go to the SAFEs page and create a SAFE agreement. You'll need the investor name, 
                  investment amount, and Post-Money Valuation Cap (use the Calculators page if you're not sure).
                </p>
              </div>
            </div>
            <div className="flex items-start p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                2
              </div>
              <div>
                <p className="font-medium text-gray-900">Track Your Cap Table</p>
                <p className="text-sm text-gray-600">
                  Keep your Cap Table up to date with all shareholders. The dashboard will automatically 
                  calculate ownership percentages.
                </p>
              </div>
            </div>
            <div className="flex items-start p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                3
              </div>
              <div>
                <p className="font-medium text-gray-900">Use Calculators for Planning</p>
                <p className="text-sm text-gray-600">
                  Before raising money, use the Ownership Target calculator to figure out what 
                  Post-Money Valuation Cap you need for your target ownership percentage.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent SAFEs */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent SAFEs</h2>
            <Link
              to="/safes"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              View all
            </Link>
          </div>
        </div>
        <div className="p-6">
          {safes.length > 0 ? (
            <div className="space-y-4">
              {safes.slice(0, 5).map((safe) => (
                <div
                  key={safe.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{safe.investorName}</p>
                    <p className="text-sm text-gray-600">
                      {formatCurrency(safe.purchaseAmount)} • {safe.safeType}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        safe.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : safe.status === 'converted'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {safe.status}
                    </span>
                    {safe.estimatedOwnershipPercentage && (
                      <p className="text-sm text-gray-600 mt-1">
                        {formatPercentage(safe.estimatedOwnershipPercentage)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-4 text-sm text-gray-600">No SAFEs yet</p>
              <Link
                to="/safes"
                className="mt-2 inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
              >
                Create your first SAFE
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
