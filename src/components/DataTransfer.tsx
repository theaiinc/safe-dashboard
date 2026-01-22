import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Download, Upload, Check, AlertCircle, Trash2 } from 'lucide-react';
import { getTransferData, compressTransferData, decompressTransferData, applyTransferData, TransferData } from '../utils/transfer';

interface DataTransferProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export default function DataTransfer({ isOpen, onClose, onImportComplete }: DataTransferProps) {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [qrContent, setQrContent] = useState('');
  const [scanResult, setScanResult] = useState<TransferData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen && activeTab === 'export') {
      const data = getTransferData();
      const compressed = compressTransferData(data);
      setQrContent(compressed);
    }
  }, [isOpen, activeTab]);

  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;

    if (isOpen && activeTab === 'import' && !scanResult && !isSuccess) {
      scanner = new Html5QrcodeScanner(
        'reader',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );

      scanner.render((decodedText) => {
        const decodedData = decompressTransferData(decodedText);
        if (decodedData) {
          setScanResult(decodedData);
          if (scanner) scanner.clear();
        } else {
          setError('Invalid QR code format. Please try again.');
        }
      }, () => {
        // Validation errors during scanning are common, ignore them
      });
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(err => console.error('Failed to clear scanner', err));
      }
    };
  }, [isOpen, activeTab, scanResult, isSuccess]);

  if (!isOpen) return null;

  const handleApplyImport = () => {
    if (scanResult) {
      applyTransferData(scanResult);
      setIsSuccess(true);
      setTimeout(() => {
        onImportComplete();
        onClose();
        // Reset state after closing
        setIsSuccess(false);
        setScanResult(null);
        setError(null);
      }, 2000);
    }
  };

  const clearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.clear();
      onImportComplete();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900 bg-opacity-75">
      <div className="flex items-center justify-center min-h-screen px-4 py-12">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Transfer Data</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => { setActiveTab('export'); setError(null); }}
              className={`flex-1 py-3 text-sm font-medium ${activeTab === 'export' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Download className="inline-block w-4 h-4 mr-2" />
              Export
            </button>
            <button
              onClick={() => { setActiveTab('import'); setError(null); }}
              className={`flex-1 py-3 text-sm font-medium ${activeTab === 'import' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Upload className="inline-block w-4 h-4 mr-2" />
              Import
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'export' ? (
              <div className="text-center space-y-4">
                <p className="text-sm text-gray-600">
                  Scan this QR code from your other device to transfer your data instantly.
                </p>
                <div className="bg-gray-50 p-4 rounded-lg inline-block border border-gray-100 shadow-sm">
                  {qrContent && (
                    <QRCodeSVG 
                      value={qrContent} 
                      size={256}
                      level="L" // Low error correction to allow more data
                      includeMargin={true}
                    />
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  <p>Includes SAFEs, Shareholders, and Funding Rounds.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {isSuccess ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                      <Check className="h-10 w-10 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Import Successful!</h3>
                    <p className="text-sm text-gray-600">Your dashboard is updating...</p>
                  </div>
                ) : scanResult ? (
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <h3 className="font-semibold text-blue-900 mb-2">Data Found:</h3>
                      <ul className="text-sm text-blue-800 space-y-1">
                        <li>• {scanResult.safes.length} SAFEs</li>
                        <li>• {scanResult.shareholders.length} Shareholders</li>
                        <li>• {scanResult.fundingRounds.length} Funding Rounds</li>
                      </ul>
                      <p className="text-xs text-blue-600 mt-3">
                        Exported on: {new Date(scanResult.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <p className="text-sm text-red-600 font-medium">
                      Warning: This will overwrite all current data on this device.
                    </p>
                    <button
                      onClick={handleApplyImport}
                      className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                    >
                      Apply and Overwrite Data
                    </button>
                    <button
                      onClick={() => setScanResult(null)}
                      className="w-full bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                    >
                      Scan Again
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600 text-center">
                      Grant camera access to scan the export QR code from your other device.
                    </p>
                    <div id="reader" className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50"></div>
                    {error && (
                      <div className="flex items-center p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        {error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
            <button
              onClick={clearData}
              className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Clear All Local Data
            </button>
            <button
              onClick={onClose}
              className="text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
