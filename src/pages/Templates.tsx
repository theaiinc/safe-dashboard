import { useRef } from 'react';
import { Printer, FileText, Download } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { formatCurrency } from '../utils/calculations';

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
  return (
    <div className="p-6 bg-white">
      <h2 className="text-2xl font-bold mb-4">Ownership Target Calculator</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Target Raise Amount</label>
          <div className="border-b-2 border-gray-300 pb-2">$_________________</div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Target Ownership Sold (%)</label>
          <div className="border-b-2 border-gray-300 pb-2">_______%</div>
        </div>
        <div className="mt-6 p-4 bg-blue-50 rounded">
          <p className="text-sm font-medium text-blue-900">Required Post-Money Valuation Cap</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">$_________________</p>
          <p className="text-xs text-blue-700 mt-2">
            Formula: Post-Money Valuation Cap = Target Raise / Target Ownership %
          </p>
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium mb-2">Ownership at Different Raise Amounts:</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Amount</th>
                <th className="text-right py-2">Ownership %</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2">50% of target</td>
                <td className="text-right py-2">_______%</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">80% of target</td>
                <td className="text-right py-2">_______%</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">100% of target</td>
                <td className="text-right py-2">_______%</td>
              </tr>
              <tr>
                <td className="py-2">120% of target</td>
                <td className="text-right py-2">_______%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SAFESummaryTemplate() {
  return (
    <div className="p-6 bg-white">
      <h2 className="text-2xl font-bold mb-4">SAFE Agreement Summary</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Investor Name</label>
            <div className="border-b-2 border-gray-300 pb-2">_________________</div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <div className="border-b-2 border-gray-300 pb-2">_________________</div>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Purchase Amount</label>
          <div className="border-b-2 border-gray-300 pb-2">$_________________</div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Post-Money Valuation Cap</label>
          <div className="border-b-2 border-gray-300 pb-2">$_________________</div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Estimated Ownership %</label>
          <div className="border-b-2 border-gray-300 pb-2">_______%</div>
        </div>
        <div className="flex items-center space-x-2">
          <input type="checkbox" className="h-4 w-4" />
          <label className="text-sm">Has Pro Rata Rights</label>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Notes</label>
          <div className="border-2 border-gray-300 rounded p-2 min-h-[100px]">_________________</div>
        </div>
      </div>
    </div>
  );
}

function CapTableTemplate() {
  return (
    <div className="p-4 bg-white" style={{ minWidth: '500px' }}>
      <h2 className="text-xl font-bold mb-3">Cap Table Report</h2>
      <p className="text-xs text-gray-600 mb-3">Date: _________________</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse" style={{ minWidth: '450px' }}>
          <thead>
            <tr className="border-b-2 border-gray-800">
              <th className="text-left py-1.5 px-2">Name</th>
              <th className="text-right py-1.5 px-2">Shares</th>
              <th className="text-right py-1.5 px-2">Ownership %</th>
              <th className="text-left py-1.5 px-2">Type</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} className="border-b">
                <td className="py-1.5 px-2">_________________</td>
                <td className="text-right py-1.5 px-2">_________________</td>
                <td className="text-right py-1.5 px-2">_______%</td>
                <td className="py-1.5 px-2">_________________</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-800 font-bold">
              <td className="py-1.5 px-2">Total</td>
              <td className="text-right py-1.5 px-2">_________________</td>
              <td className="text-right py-1.5 px-2">100%</td>
              <td className="py-1.5 px-2"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
