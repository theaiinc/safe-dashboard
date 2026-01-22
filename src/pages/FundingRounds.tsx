import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, TrendingUp } from 'lucide-react';
import HelpTooltip from '../components/HelpTooltip';
import { loadFundingRounds, saveFundingRounds } from '../utils/storage';
import { formatCurrency } from '../utils/calculations';
import type { FundingRound, RoundType } from '../types';

export default function FundingRounds() {
  const [rounds, setRounds] = useState<FundingRound[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRound, setEditingRound] = useState<FundingRound | null>(null);
  const [formData, setFormData] = useState<Partial<FundingRound>>({
    roundName: '',
    roundType: 'series-a',
    preMoneyValuation: 0,
    postMoneyValuation: 0,
    totalRaised: 0,
    date: new Date().toISOString().split('T')[0],
    targetOptionPoolPercentage: 10,
    optionPoolIncrease: 0,
    pricePerShare: 0,
    standardPreferredStockSeries: '',
    participants: [],
    safesConverted: [],
  });

  useEffect(() => {
    setRounds(loadFundingRounds());
  }, []);

  const handleOpenModal = (round?: FundingRound) => {
    if (round) {
      setEditingRound(round);
      setFormData(round);
    } else {
      setEditingRound(null);
      setFormData({
        roundName: '',
        roundType: 'series-a',
        preMoneyValuation: 0,
        postMoneyValuation: 0,
        totalRaised: 0,
        date: new Date().toISOString().split('T')[0],
        targetOptionPoolPercentage: 10,
        optionPoolIncrease: 0,
        pricePerShare: 0,
        standardPreferredStockSeries: '',
        participants: [],
        safesConverted: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.roundName || !formData.totalRaised) {
      alert('Please fill in all required fields');
      return;
    }

    const roundData: FundingRound = {
      id: editingRound?.id || `round-${Date.now()}`,
      roundName: formData.roundName!,
      roundType: formData.roundType || 'series-a',
      preMoneyValuation: formData.preMoneyValuation || 0,
      postMoneyValuation: formData.postMoneyValuation || formData.preMoneyValuation! + formData.totalRaised!,
      totalRaised: formData.totalRaised!,
      date: formData.date || new Date().toISOString(),
      leadInvestor: formData.leadInvestor,
      participants: formData.participants || [],
      targetOptionPoolPercentage: formData.targetOptionPoolPercentage || 10,
      optionPoolIncrease: formData.optionPoolIncrease || 0,
      pricePerShare: formData.pricePerShare || 0,
      standardPreferredStockSeries: formData.standardPreferredStockSeries || '',
      safesConverted: formData.safesConverted || [],
      conversionDetails: formData.conversionDetails,
    };

    const updated = editingRound
      ? rounds.map((r) => (r.id === editingRound.id ? roundData : r))
      : [...rounds, roundData];

    setRounds(updated);
    saveFundingRounds(updated);
    setIsModalOpen(false);
    setEditingRound(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this funding round?')) {
      const updated = rounds.filter((r) => r.id !== id);
      setRounds(updated);
      saveFundingRounds(updated);
    }
  };

  const totalRaised = rounds.reduce((sum, round) => sum + round.totalRaised, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Funding Rounds</h1>
          <p className="mt-2 text-sm text-gray-600">
            Track equity financings and SAFE conversions
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Round
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Total Raised</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalRaised)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Total Rounds</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{rounds.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Average Round Size</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {rounds.length > 0 ? formatCurrency(totalRaised / rounds.length) : '$0'}
          </p>
        </div>
      </div>

      {/* Rounds List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">All Rounds</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Round
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pre-Money
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Post-Money
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rounds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-4 text-sm text-gray-600">No funding rounds yet</p>
                  </td>
                </tr>
              ) : (
                rounds.map((round) => (
                  <tr key={round.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{round.roundName}</div>
                      {round.leadInvestor && (
                        <div className="text-sm text-gray-500">Lead: {round.leadInvestor}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 capitalize">
                        {round.roundType.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(round.totalRaised)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(round.preMoneyValuation)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(round.postMoneyValuation)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(round.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenModal(round)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(round.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setIsModalOpen(false)}
            ></div>

            {/* This element is to trick the browser into centering the modal contents. */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
              <div className="bg-white px-6 pt-6 pb-4 max-h-[80vh] overflow-y-auto">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {editingRound ? 'Edit Funding Round' : 'New Funding Round'}
                </h3>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Round Name *</label>
                      <input
                        type="text"
                        value={formData.roundName || ''}
                        onChange={(e) => setFormData({ ...formData, roundName: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-1">
                        <label className="block text-sm font-medium text-gray-700">Round Type *</label>
                        <HelpTooltip 
                          content="The stage of the funding round (e.g., Seed, Series A)."
                          title="Round Type"
                        />
                      </div>
                      <select
                        value={formData.roundType || 'series-a'}
                        onChange={(e) =>
                          setFormData({ ...formData, roundType: e.target.value as RoundType })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="seed">Seed</option>
                        <option value="series-a">Series A</option>
                        <option value="series-b">Series B</option>
                        <option value="series-c">Series C</option>
                        <option value="bridge">Bridge</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="flex items-center gap-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Total Raised ($) *
                        </label>
                        <HelpTooltip 
                          content="The total amount of capital invested in this round, including SAFE conversions."
                          title="Total Raised"
                        />
                      </div>
                      <input
                        type="number"
                        value={formData.totalRaised || ''}
                        onChange={(e) => {
                          const raised = parseFloat(e.target.value) || 0;
                          const preMoney = formData.preMoneyValuation || 0;
                          setFormData({
                            ...formData,
                            totalRaised: raised,
                            postMoneyValuation: preMoney + raised,
                          });
                        }}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Pre-Money Valuation ($)
                        </label>
                        <HelpTooltip 
                          content="The agreed-upon value of the company before the new investment and SAFE conversions are added."
                          title="Pre-Money Valuation"
                        />
                      </div>
                      <input
                        type="number"
                        value={formData.preMoneyValuation || ''}
                        onChange={(e) => {
                          const preMoney = parseFloat(e.target.value) || 0;
                          const raised = formData.totalRaised || 0;
                          setFormData({
                            ...formData,
                            preMoneyValuation: preMoney,
                            postMoneyValuation: preMoney + raised,
                          });
                        }}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Post-Money Valuation ($)
                        </label>
                        <HelpTooltip 
                          content="The value of the company after the new investment. This is automatically calculated as Pre-Money Valuation + Total Raised."
                          title="Post-Money Valuation"
                        />
                      </div>
                      <input
                        type="number"
                        value={formData.postMoneyValuation || ''}
                        readOnly
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Date</label>
                      <input
                        type="date"
                        value={formData.date || ''}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-1">
                        <label className="block text-sm font-medium text-gray-700">
                          Option Pool Target (%)
                        </label>
                        <HelpTooltip 
                          content="The target percentage of the post-money cap table that should be reserved for the employee option pool after this round."
                          title="Option Pool Target"
                        />
                      </div>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.targetOptionPoolPercentage || 10}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            targetOptionPoolPercentage: parseFloat(e.target.value) || 10,
                          })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Lead Investor</label>
                    <input
                      type="text"
                      value={formData.leadInvestor || ''}
                      onChange={(e) => setFormData({ ...formData, leadInvestor: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Standard Preferred Stock Series
                    </label>
                    <input
                      type="text"
                      value={formData.standardPreferredStockSeries || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, standardPreferredStockSeries: e.target.value })
                      }
                      placeholder="e.g., Series A"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
