import { useRef, useState } from 'react';
import { Printer, FileText } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { formatCurrency, formatPercentage } from '../utils/calculations';

export default function Templates() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Templates</h1>
        <p className="mt-2 text-sm text-gray-600">
          Generate and print SAFE documents, forms, and reports
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <TemplateCard
          title="Ownership Target Calculator"
          description="Calculate Post-Money Valuation Cap for target ownership"
          component={<OwnershipTargetTemplate />}
        />
        <TemplateCard
          title="SAFE Agreement Summary"
          description="Printable summary of SAFE terms"
          component={<SAFESummaryTemplate />}
        />
        <TemplateCard
          title="Cap Table Report"
          description="Printable cap table for investors"
          component={<CapTableTemplate />}
        />
      </div>
    </div>
  );
}

function TemplateCard({
  title,
  description,
  component,
}: {
  title: string;
  description: string;
  component: React.ReactElement;
}) {
  const componentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
        <FileText className="h-8 w-8 text-blue-600" />
      </div>
      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 mb-4 overflow-auto" style={{ minHeight: '200px', maxHeight: '400px' }}>
        <div ref={componentRef} className="min-w-full">{component}</div>
      </div>
      <button
        onClick={handlePrint}
        className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Printer className="mr-2 h-4 w-4" />
        Print Template
      </button>
    </div>
  );
}

function OwnershipTargetTemplate() {
  const [data, setData] = useState({
    targetRaise: 0,
    targetOwnership: 0,
  });

  const requiredCap = data.targetOwnership > 0 ? data.targetRaise / (data.targetOwnership / 100) : 0;

  return (
    <div className="p-6 bg-white">
      <h2 className="text-2xl font-bold mb-4">Ownership Target Calculator</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Target Raise Amount ($)</label>
          <input
            type="number"
            value={data.targetRaise || ''}
            onChange={(e) => setData({ ...data, targetRaise: Number(e.target.value) })}
            placeholder="e.g. 1000000"
            className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none pb-2 text-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Target Ownership Sold (%)</label>
          <input
            type="number"
            value={data.targetOwnership || ''}
            onChange={(e) => setData({ ...data, targetOwnership: Number(e.target.value) })}
            placeholder="e.g. 10"
            className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none pb-2 text-lg"
          />
        </div>
        <div className="mt-6 p-4 bg-blue-50 rounded">
          <p className="text-sm font-medium text-blue-900">Required Post-Money Valuation Cap</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">
            {requiredCap > 0 ? formatCurrency(requiredCap) : '$0.00'}
          </p>
          <p className="text-xs text-blue-700 mt-2">
            Formula: Post-Money Valuation Cap = Target Raise / Target Ownership %
          </p>
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium mb-2">Ownership at Different Raise Amounts:</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Amount ($)</th>
                <th className="text-right py-2">Ownership %</th>
              </tr>
            </thead>
            <tbody>
              {[0.5, 0.8, 1, 1.2].map((multiplier) => {
                const amount = data.targetRaise * multiplier;
                const ownership = requiredCap > 0 ? (amount / requiredCap) * 100 : 0;
                return (
                  <tr key={multiplier} className="border-b">
                    <td className="py-2">{formatCurrency(amount)} ({multiplier * 100}% of target)</td>
                    <td className="text-right py-2">{formatPercentage(ownership)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SAFESummaryTemplate() {
  const [data, setData] = useState({
    investorName: '',
    date: new Date().toISOString().split('T')[0],
    purchaseAmount: 0,
    valuationCap: 0,
    ownership: 0,
    hasProRata: false,
    notes: '',
  });

  return (
    <div className="p-6 bg-white">
      <h2 className="text-2xl font-bold mb-4">SAFE Agreement Summary</h2>
      <div className="space-y-4 text-left">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Investor Name</label>
            <input
              type="text"
              value={data.investorName}
              onChange={(e) => setData({ ...data, investorName: e.target.value })}
              placeholder="Enter investor name"
              className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none pb-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Date</label>
            <input
              type="date"
              value={data.date}
              onChange={(e) => setData({ ...data, date: e.target.value })}
              className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none pb-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Purchase Amount ($)</label>
            <input
              type="number"
              value={data.purchaseAmount || ''}
              onChange={(e) => setData({ ...data, purchaseAmount: Number(e.target.value) })}
              placeholder="50000"
              className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none pb-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Post-Money Valuation Cap ($)</label>
            <input
              type="number"
              value={data.valuationCap || ''}
              onChange={(e) => setData({ ...data, valuationCap: Number(e.target.value) })}
              placeholder="5000000"
              className="w-full border-b-2 border-gray-300 focus:border-blue-500 outline-none pb-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">Estimated Ownership %</label>
          <div className="border-b-2 border-gray-300 pb-2 text-lg font-medium">
            {data.valuationCap > 0 
              ? formatPercentage((data.purchaseAmount / data.valuationCap) * 100) 
              : '0.00%'}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <input 
            type="checkbox" 
            checked={data.hasProRata}
            onChange={(e) => setData({ ...data, hasProRata: e.target.checked })}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" 
          />
          <label className="text-sm font-medium text-gray-700">Has Pro Rata Rights</label>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">Notes</label>
          <textarea
            value={data.notes}
            onChange={(e) => setData({ ...data, notes: e.target.value })}
            placeholder="Add any additional terms or notes..."
            className="w-full border-2 border-gray-300 rounded p-2 min-h-[100px] focus:border-blue-500 outline-none"
          />
        </div>
      </div>
    </div>
  );
}

function CapTableTemplate() {
  const [rows, setRows] = useState([
    { name: '', shares: 0, type: 'Common' },
    { name: '', shares: 0, type: 'Preferred' },
    { name: '', shares: 0, type: 'SAFE' },
  ]);

  const updateRow = (index: number, field: string, value: string | number) => {
    const newRows = [...rows];
    newRows[index] = { ...newRows[index], [field]: value };
    setRows(newRows);
  };

  const addRow = () => {
    setRows([...rows, { name: '', shares: 0, type: 'Common' }]);
  };

  const totalShares = rows.reduce((sum, row) => sum + (row.shares || 0), 0);

  return (
    <div className="p-4 bg-white" style={{ minWidth: '600px' }}>
      <h2 className="text-xl font-bold mb-3">Cap Table Report</h2>
      <div className="mb-4">
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Report Date</label>
        <input 
          type="date" 
          defaultValue={new Date().toISOString().split('T')[0]} 
          className="border-b border-gray-300 outline-none text-sm"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-800">
              <th className="text-left py-2 px-2">Stakeholder Name</th>
              <th className="text-right py-2 px-2">Total Shares</th>
              <th className="text-right py-2 px-2">Ownership %</th>
              <th className="text-left py-2 px-2">Security Type</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b">
                <td className="py-2 px-2">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => updateRow(i, 'name', e.target.value)}
                    placeholder="Enter name"
                    className="w-full outline-none bg-transparent"
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    type="number"
                    value={row.shares || ''}
                    onChange={(e) => updateRow(i, 'shares', Number(e.target.value))}
                    className="w-full text-right outline-none bg-transparent"
                    placeholder="0"
                  />
                </td>
                <td className="text-right py-2 px-2 font-medium">
                  {totalShares > 0 
                    ? formatPercentage((row.shares / totalShares) * 100) 
                    : '0.00%'}
                </td>
                <td className="py-2 px-2">
                   <select
                    value={row.type}
                    onChange={(e) => updateRow(i, 'type', e.target.value)}
                    className="w-full outline-none bg-transparent cursor-pointer"
                  >
                    <option value="Common">Common</option>
                    <option value="Preferred">Preferred</option>
                    <option value="SAFE">SAFE</option>
                    <option value="Option">Option</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-800 font-bold bg-gray-50">
              <td className="py-2 px-2">Total Capitalization</td>
              <td className="text-right py-2 px-2">{totalShares.toLocaleString()}</td>
              <td className="text-right py-2 px-2">100.00%</td>
              <td className="py-2 px-2 text-right">
                <button 
                  onClick={addRow}
                  className="text-blue-600 hover:text-blue-800 font-medium print:hidden"
                >
                  + Add Row
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
