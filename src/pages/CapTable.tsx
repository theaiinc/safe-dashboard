import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users } from 'lucide-react';
import { loadShareholders, saveShareholders } from '../utils/storage';
import { formatPercentage } from '../utils/calculations';
import type { Shareholder, ShareholderType } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function CapTable() {
  const [shareholders, setShareholders] = useState<Shareholder[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShareholder, setEditingShareholder] = useState<Shareholder | null>(null);
  const [formData, setFormData] = useState<Partial<Shareholder>>({
    name: '',
    shares: 0,
    ownershipPercentage: 0,
    fullyDilutedOwnershipPercentage: 0,
    type: 'founder',
    entryDate: new Date().toISOString().split('T')[0],
    stockType: 'common',
  });

  useEffect(() => {
    setShareholders(loadShareholders());
  }, []);

  const totalShares = shareholders.reduce((sum, sh) => sum + sh.shares, 0);

  useEffect(() => {
    // Recalculate ownership percentages when shares change
    const updated = shareholders.map((sh) => ({
      ...sh,
      ownershipPercentage: totalShares > 0 ? (sh.shares / totalShares) * 100 : 0,
      fullyDilutedOwnershipPercentage: totalShares > 0 ? (sh.shares / totalShares) * 100 : 0,
    }));
    if (JSON.stringify(updated) !== JSON.stringify(shareholders)) {
      setShareholders(updated);
      saveShareholders(updated);
    }
  }, [totalShares]);

  const handleOpenModal = (shareholder?: Shareholder) => {
    if (shareholder) {
      setEditingShareholder(shareholder);
      setFormData(shareholder);
    } else {
      setEditingShareholder(null);
      setFormData({
        name: '',
        shares: 0,
        ownershipPercentage: 0,
        fullyDilutedOwnershipPercentage: 0,
        type: 'founder',
        entryDate: new Date().toISOString().split('T')[0],
        stockType: 'common',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.shares) {
      alert('Please fill in all required fields');
      return;
    }

    const newTotalShares = editingShareholder
      ? totalShares - editingShareholder.shares + formData.shares!
      : totalShares + formData.shares!;

    const ownershipPercentage = (formData.shares! / newTotalShares) * 100;

    const shareholderData: Shareholder = {
      id: editingShareholder?.id || `sh-${Date.now()}`,
      name: formData.name!,
      shares: formData.shares!,
      ownershipPercentage,
      fullyDilutedOwnershipPercentage: ownershipPercentage,
      type: formData.type || 'founder',
      entryDate: formData.entryDate || new Date().toISOString(),
      stockType: formData.stockType,
      stockSeries: formData.stockSeries,
    };

    const updated = editingShareholder
      ? shareholders.map((s) => (s.id === editingShareholder.id ? shareholderData : s))
      : [...shareholders, shareholderData];

    // Recalculate all ownership percentages
    const newTotal = updated.reduce((sum, sh) => sum + sh.shares, 0);
    const recalculated = updated.map((sh) => ({
      ...sh,
      ownershipPercentage: newTotal > 0 ? (sh.shares / newTotal) * 100 : 0,
      fullyDilutedOwnershipPercentage: newTotal > 0 ? (sh.shares / newTotal) * 100 : 0,
    }));

    setShareholders(recalculated);
    saveShareholders(recalculated);
    setIsModalOpen(false);
    setEditingShareholder(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this shareholder?')) {
      const updated = shareholders.filter((s) => s.id !== id);
      const newTotal = updated.reduce((sum, sh) => sum + sh.shares, 0);
      const recalculated = updated.map((sh) => ({
        ...sh,
        ownershipPercentage: newTotal > 0 ? (sh.shares / newTotal) * 100 : 0,
        fullyDilutedOwnershipPercentage: newTotal > 0 ? (sh.shares / newTotal) * 100 : 0,
      }));
      setShareholders(recalculated);
      saveShareholders(recalculated);
    }
  };

  const chartData = shareholders.map((sh) => ({
    name: sh.name,
    value: sh.ownershipPercentage,
    type: sh.type,
  }));

  const groupedByType = shareholders.reduce((acc, sh) => {
    acc[sh.type] = (acc[sh.type] || 0) + sh.ownershipPercentage;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cap Table</h1>
          <p className="mt-2 text-sm text-gray-600">
            Track share ownership and capitalization
          </p>
          {shareholders.length === 0 && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                <strong>What's a Cap Table?</strong> This shows who owns what percentage of your company. 
                Start by adding the founders and their ownership percentages. The dashboard will automatically 
                calculate percentages as you add more shareholders.
              </p>
            </div>
          )}
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Shareholder
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Total Shares</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {totalShares.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Total Shareholders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{shareholders.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Total Ownership</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {formatPercentage(
              shareholders.reduce((sum, sh) => sum + sh.ownershipPercentage, 0)
            )}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ownership Distribution</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatPercentage(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No data available
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ownership by Type</h2>
          <div className="space-y-3">
            {Object.entries(groupedByType).map(([type, percentage], index) => (
              <div key={type}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 capitalize">{type}</span>
                  <span className="text-sm text-gray-900">{formatPercentage(percentage)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: COLORS[index % COLORS.length],
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cap Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Shareholders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Shares
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ownership %
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fully Diluted %
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {shareholders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Users className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-4 text-sm text-gray-600">No shareholders yet</p>
                  </td>
                </tr>
              ) : (
                shareholders.map((shareholder) => (
                  <tr key={shareholder.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{shareholder.name}</div>
                      <div className="text-sm text-gray-500">
                        {new Date(shareholder.entryDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {shareholder.shares.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPercentage(shareholder.ownershipPercentage)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPercentage(shareholder.fullyDilutedOwnershipPercentage)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 capitalize">
                        {shareholder.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {shareholder.stockType || 'N/A'}
                      {shareholder.stockSeries && ` (${shareholder.stockSeries})`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenModal(shareholder)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(shareholder.id)}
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

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-6 pt-6 pb-4">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {editingShareholder ? 'Edit Shareholder' : 'Add Shareholder'}
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name *</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Shares *</label>
                      <input
                        type="number"
                        value={formData.shares || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, shares: parseFloat(e.target.value) || 0 })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Type *</label>
                      <select
                        value={formData.type || 'founder'}
                        onChange={(e) =>
                          setFormData({ ...formData, type: e.target.value as ShareholderType })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="founder">Founder</option>
                        <option value="investor">Investor</option>
                        <option value="employee">Employee</option>
                        <option value="safe-holder">SAFE Holder</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Stock Type</label>
                      <select
                        value={formData.stockType || 'common'}
                        onChange={(e) =>
                          setFormData({ ...formData, stockType: e.target.value as Shareholder['stockType'] })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="common">Common</option>
                        <option value="preferred">Preferred</option>
                        <option value="safe-preferred">SAFE Preferred</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Entry Date</label>
                      <input
                        type="date"
                        value={formData.entryDate || ''}
                        onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {formData.stockType === 'preferred' || formData.stockType === 'safe-preferred' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Stock Series</label>
                      <input
                        type="text"
                        value={formData.stockSeries || ''}
                        onChange={(e) => setFormData({ ...formData, stockSeries: e.target.value })}
                        placeholder="e.g., Series A, Series A-1"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  ) : null}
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
