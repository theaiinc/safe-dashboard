import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  FileText, 
  X, 
  Save, 
  Eye 
} from 'lucide-react';
import { loadSafes, saveSafes, loadShareholders } from '../utils/storage';
import { 
  calculateOwnershipPercentage,
  calculateSafePrice,
  formatCurrency,
  formatPercentage
} from '../utils/calculations';
import type { SAFE, SAFEType } from '../types';
import HelpTooltip from '../components/HelpTooltip';

export default function SAFEs() {
  const [safes, setSafes] = useState<SAFE[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSafe, setEditingSafe] = useState<SAFE | null>(null);
  const [formData, setFormData] = useState<Partial<SAFE>>({
    investorName: '',
    purchaseAmount: 0,
    postMoneyValuationCap: undefined,
    preMoneyValuationCap: undefined,
    discountRate: undefined,
    mfnClause: false,
    safeType: 'post-money-cap',
    hasProRataRights: false,
    status: 'active',
    issueDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    setSafes(loadSafes());
  }, []);

  // Calculate preview data
  const previewData = useMemo(() => {
    // Only show preview for new SAFEs (not editing) with post-money cap and valid purchase amount
    if (editingSafe) {
      return null;
    }
    
    // Need post-money valuation cap for preview
    const hasPostMoneyCap = formData.postMoneyValuationCap && formData.postMoneyValuationCap > 0;
    if (!hasPostMoneyCap) {
      return null;
    }
    
    // Need valid purchase amount
    const hasPurchaseAmount = formData.purchaseAmount && formData.purchaseAmount > 0;
    if (!hasPurchaseAmount) {
      return null;
    }
    
    // Only show for post-money cap types
    const isPostMoneyType = formData.safeType === 'post-money-cap' || formData.safeType === 'cap-and-discount';
    if (!isPostMoneyType) {
      return null;
    }

    const shareholders = loadShareholders();
    const allSafes: SAFE[] = loadSafes();
    const existingSafes = allSafes.filter(s => s.status === 'active');
    
    // Calculate current ownership
    const totalCurrentOwnership = shareholders.reduce((sum, sh) => sum + sh.ownershipPercentage, 0);
    const currentSafeOwnership = existingSafes.reduce((sum, safe) => {
      if (safe.postMoneyValuationCap) {
        return sum + calculateOwnershipPercentage(safe.purchaseAmount, safe.postMoneyValuationCap);
      }
      return sum;
    }, 0);
    const currentFounderOwnership = totalCurrentOwnership - currentSafeOwnership;

    // Calculate new ownership with this SAFE
    const purchaseAmount = formData.purchaseAmount || 0;
    const postMoneyValuationCap = formData.postMoneyValuationCap || 0;

    const newSafeOwnership = calculateOwnershipPercentage(
      purchaseAmount,
      postMoneyValuationCap
    );

    // Calculate dilution: when new SAFE owns X%, everyone else is diluted by (100 - X) / 100
    // But we need to account for the fact that SAFEs don't dilute each other in post-money
    // For preview, we'll show the impact on founders and existing SAFEs
    const dilutionFactor = (100 - newSafeOwnership) / 100;
    const newFounderOwnership = currentFounderOwnership * dilutionFactor;
    const dilutedExistingSafeOwnership = currentSafeOwnership * dilutionFactor;

    // Calculate estimated share price
    // For preview, we'll use a simplified calculation
    const estimatedCompanyCapitalization = 10000000; // Default 10M shares
    const safePrice = calculateSafePrice(postMoneyValuationCap, estimatedCompanyCapitalization);

    return {
      current: {
        founders: currentFounderOwnership,
        existingSafes: currentSafeOwnership,
        total: totalCurrentOwnership,
      },
      new: {
        founders: newFounderOwnership,
        existingSafes: dilutedExistingSafeOwnership,
        newSafe: newSafeOwnership,
        total: newFounderOwnership + dilutedExistingSafeOwnership + newSafeOwnership,
      },
      safePrice,
      estimatedShares: purchaseAmount / safePrice,
    };
  }, [formData.postMoneyValuationCap, formData.purchaseAmount, formData.safeType, editingSafe]);

  const handleOpenModal = (safe?: SAFE) => {
    if (safe) {
      setEditingSafe(safe);
      setFormData(safe);
    } else {
      setEditingSafe(null);
      setFormData({
        investorName: '',
        purchaseAmount: 0,
        postMoneyValuationCap: undefined,
        preMoneyValuationCap: undefined,
        discountRate: undefined,
        mfnClause: false,
        safeType: 'post-money-cap',
        hasProRataRights: false,
        status: 'active',
        issueDate: new Date().toISOString().split('T')[0],
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSafe(null);
  };

  const handleSave = () => {
    if (!formData.investorName || !formData.purchaseAmount) {
      alert('Please fill in all required fields');
      return;
    }

    let estimatedOwnership = undefined;
    if (formData.postMoneyValuationCap && formData.purchaseAmount) {
      estimatedOwnership = calculateOwnershipPercentage(
        formData.purchaseAmount,
        formData.postMoneyValuationCap
      );
    }

    const safeData: SAFE = {
      id: editingSafe?.id || `safe-${Date.now()}`,
      investorName: formData.investorName!,
      purchaseAmount: formData.purchaseAmount!,
      postMoneyValuationCap: formData.postMoneyValuationCap,
      preMoneyValuationCap: formData.preMoneyValuationCap,
      discountRate: formData.discountRate,
      mfnClause: formData.mfnClause || false,
      safeType: formData.safeType || 'post-money-cap',
      hasProRataRights: formData.hasProRataRights || false,
      status: formData.status || 'active',
      issueDate: formData.issueDate || new Date().toISOString(),
      estimatedOwnershipPercentage: estimatedOwnership,
      notes: formData.notes,
    };

    const updatedSafes = editingSafe
      ? safes.map((s) => (s.id === editingSafe.id ? safeData : s))
      : [...safes, safeData];

    setSafes(updatedSafes);
    saveSafes(updatedSafes);
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this SAFE?')) {
      const updatedSafes = safes.filter((s) => s.id !== id);
      setSafes(updatedSafes);
      saveSafes(updatedSafes);
    }
  };

  const totalCapital = safes.reduce((sum, safe) => sum + safe.purchaseAmount, 0);
  const activeSafes = safes.filter((s) => s.status === 'active');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">SAFE Agreements</h1>
          <p className="mt-2 text-sm text-gray-600">
            Manage your Simple Agreements for Future Equity
          </p>
          {safes.length === 0 && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                <strong>New to SAFEs?</strong> A SAFE is a simple way to raise money from investors. 
                When you create a SAFE, you're agreeing to give the investor ownership in your company 
                when you raise your next funding round. Click "New SAFE" to get started!
              </p>
            </div>
          )}
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="mr-2 h-4 w-4" />
          New SAFE
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Total Capital Raised</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalCapital)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Active SAFEs</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{activeSafes.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Total SAFEs</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{safes.length}</p>
        </div>
      </div>

      {/* SAFEs List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">All SAFEs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Investor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valuation Cap
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ownership
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {safes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <FileText className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-4 text-sm text-gray-600">No SAFEs yet</p>
                    <button
                      onClick={() => handleOpenModal()}
                      className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create your first SAFE
                    </button>
                  </td>
                </tr>
              ) : (
                safes.map((safe) => (
                  <tr key={safe.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{safe.investorName}</div>
                      <div className="text-sm text-gray-500">
                        {new Date(safe.issueDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(safe.purchaseAmount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {safe.postMoneyValuationCap
                        ? formatCurrency(safe.postMoneyValuationCap)
                        : safe.preMoneyValuationCap
                        ? formatCurrency(safe.preMoneyValuationCap) + ' (pre)'
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {safe.estimatedOwnershipPercentage
                        ? formatPercentage(safe.estimatedOwnershipPercentage)
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                        {safe.safeType.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          safe.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : safe.status === 'converted'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {safe.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenModal(safe)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(safe.id)}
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
              onClick={handleCloseModal}
            ></div>

            {/* This element is to trick the browser into centering the modal contents. */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full max-h-[90vh] flex flex-col">
              <div className="bg-white px-6 pt-6 pb-4 overflow-y-auto flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {editingSafe ? 'Edit SAFE' : 'New SAFE'}
                  </h3>
                  <button
                    onClick={handleCloseModal}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Investor Name *
                    </label>
                    <input
                      type="text"
                      value={formData.investorName || ''}
                      onChange={(e) => setFormData({ ...formData, investorName: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Purchase Amount ($) *
                      </label>
                      <HelpTooltip 
                        title="Purchase Amount"
                        content="This is how much money the investor is investing in your company. For example, if an investor gives you $500,000, enter 500000."
                      />
                    </div>
                    <input
                      type="number"
                      value={formData.purchaseAmount || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, purchaseAmount: parseFloat(e.target.value) || 0 })
                      }
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="e.g., 500000"
                    />
                  </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        SAFE Type *
                      </label>
                      <select
                        value={formData.safeType || 'post-money-cap'}
                        onChange={(e) =>
                          setFormData({ ...formData, safeType: e.target.value as SAFEType })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="post-money-cap">Post-Money Valuation Cap</option>
                        <option value="pre-money-cap">Pre-Money Valuation Cap</option>
                        <option value="discount-only">Discount Only</option>
                        <option value="mfn-only">MFN Only</option>
                        <option value="cap-and-discount">Cap & Discount</option>
                      </select>
                    </div>
                  </div>

                  {(formData.safeType === 'post-money-cap' ||
                    formData.safeType === 'cap-and-discount') && (
                    <div>
                      <div className="flex items-center gap-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Post-Money Valuation Cap ($)
                        </label>
                        <HelpTooltip 
                          title="Post-Money Valuation Cap"
                          content="This is the maximum valuation at which the SAFE will convert. If you want to raise $1M and sell 15% ownership, your Post-Money Valuation Cap should be $6.7M ($1M ÷ 15% = $6.7M). Use the Calculators page to help figure this out!"
                        />
                      </div>
                      <input
                        type="number"
                        value={formData.postMoneyValuationCap || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            postMoneyValuationCap: parseFloat(e.target.value) || undefined,
                          })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="e.g., 6700000"
                      />
                      {formData.postMoneyValuationCap && formData.purchaseAmount && (
                        <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-sm text-green-900">
                            <strong>Estimated ownership:</strong>{' '}
                            {formatPercentage(
                              calculateOwnershipPercentage(
                                formData.purchaseAmount,
                                formData.postMoneyValuationCap
                              )
                            )}
                          </p>
                          <p className="text-xs text-green-700 mt-1">
                            This investor will own this percentage of your company (before future dilution)
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {formData.safeType === 'pre-money-cap' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Pre-Money Valuation Cap ($)
                      </label>
                      <input
                        type="number"
                        value={formData.preMoneyValuationCap || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            preMoneyValuationCap: parseFloat(e.target.value) || undefined,
                          })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  )}

                  {(formData.safeType === 'discount-only' ||
                    formData.safeType === 'cap-and-discount') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Discount Rate (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.discountRate ? formData.discountRate * 100 : ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            discountRate: parseFloat(e.target.value) / 100 || undefined,
                          })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Issue Date</label>
                      <input
                        type="date"
                        value={formData.issueDate || ''}
                        onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        value={formData.status || 'active'}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value as SAFE['status'] })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="active">Active</option>
                        <option value="converted">Converted</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="proRata"
                      checked={formData.hasProRataRights || false}
                      onChange={(e) =>
                        setFormData({ ...formData, hasProRataRights: e.target.checked })
                      }
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="proRata" className="ml-2 block text-sm text-gray-700">
                      Has Pro Rata Rights
                    </label>
                    <span className="ml-2">
                      <HelpTooltip 
                        title="Pro Rata Rights"
                        content="Pro Rata Rights allow the investor to participate in future funding rounds (like Series A) to maintain their ownership percentage. For example, if they own 10% and you raise a $5M Series A, they can invest $500k to keep their 10% ownership. This is optional and provided via a side letter. Be careful - granting pro rata rights can increase dilution in future rounds. Use the Pro Rata Calculator to see the impact."
                        position="top"
                      />
                    </span>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <textarea
                      value={formData.notes || ''}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Preview Section */}
              {!editingSafe && (
                <div className="border-t border-gray-200 px-6 py-4 flex-shrink-0">
                  {previewData ? (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg px-6 py-4">
                      <div className="flex items-center mb-4">
                        <Eye className="h-5 w-5 text-blue-600 mr-2" />
                        <h3 className="text-lg font-semibold text-gray-900">Preview: Impact of This SAFE</h3>
                      </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    {/* Ownership Distribution */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Ownership Distribution</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 bg-white rounded">
                          <span className="text-sm text-gray-600">Founders</span>
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-500 line-through">
                              {formatPercentage(previewData.current.founders)}
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              {formatPercentage(previewData.new.founders)}
                            </span>
                          </div>
                        </div>
                        {previewData.current.existingSafes > 0 && (
                          <div className="flex items-center justify-between p-2 bg-white rounded">
                            <span className="text-sm text-gray-600">Existing SAFEs</span>
                            <div className="flex items-center gap-3">
                              <span className="text-sm text-gray-500 line-through">
                                {formatPercentage(previewData.current.existingSafes)}
                              </span>
                              <span className="text-sm font-semibold text-gray-900">
                                {formatPercentage(previewData.new.existingSafes)}
                              </span>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded">
                          <span className="text-sm font-medium text-green-900">This New SAFE</span>
                          <span className="text-sm font-bold text-green-900">
                            {formatPercentage(previewData.new.newSafe)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gray-100 rounded border-t-2 border-gray-300">
                          <span className="text-sm font-semibold text-gray-900">Total Ownership</span>
                          <span className="text-sm font-bold text-gray-900">
                            {formatPercentage(previewData.new.total)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Share Price & Details */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Estimated Share Price</h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-white rounded border border-gray-200">
                          <p className="text-xs text-gray-600 mb-1">Safe Price (estimated)</p>
                          <p className="text-xl font-bold text-gray-900">
                            ${previewData.safePrice.toFixed(4)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Based on Post-Money Valuation Cap ÷ Company Capitalization
                          </p>
                        </div>
                        <div className="p-3 bg-white rounded border border-gray-200">
                          <p className="text-xs text-gray-600 mb-1">Estimated Shares</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {previewData.estimatedShares.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatCurrency(formData.purchaseAmount || 0)} ÷ ${previewData.safePrice.toFixed(4)}
                          </p>
                        </div>
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                          <p className="text-xs text-yellow-800">
                            <strong>Note:</strong> Actual share price will be calculated at conversion based on 
                            the Equity Financing terms and Company Capitalization at that time.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-white rounded border border-blue-200">
                    <p className="text-xs text-gray-700">
                      <strong>What this means:</strong> After adding this SAFE, your founders' ownership will 
                      be diluted from {formatPercentage(previewData.current.founders)} to{' '}
                      {formatPercentage(previewData.new.founders)}. The new investor will own{' '}
                      {formatPercentage(previewData.new.newSafe)} of the company (before future dilution from 
                      additional funding rounds).
                    </p>
                  </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg px-6 py-4">
                      <div className="flex items-center">
                        <Eye className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Preview will appear here once you enter:
                          </p>
                          <ul className="text-xs text-gray-600 mt-1 list-disc list-inside">
                            <li>Purchase Amount (greater than $0)</li>
                            <li>Post-Money Valuation Cap (for Post-Money Valuation Cap SAFE type)</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 flex-shrink-0 border-t border-gray-200">
                <button
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  <Save className="mr-2 h-4 w-4" />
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
