import LZString from 'lz-string';

const STORAGE_KEYS = {
  safes: 'safe-dashboard-safes',
  shareholders: 'safe-dashboard-shareholders',
  fundingRounds: 'safe-dashboard-funding-rounds',
  optionPool: 'safe-dashboard-option-pool',
  liquidityEvents: 'safe-dashboard-liquidity-events',
};

export interface TransferData {
  safes: any[];
  shareholders: any[];
  fundingRounds: any[];
  optionPool: any | null;
  liquidityEvents: any[];
  timestamp: string;
  version: string;
}

export function getTransferData(): TransferData {
  return {
    safes: JSON.parse(localStorage.getItem(STORAGE_KEYS.safes) || '[]'),
    shareholders: JSON.parse(localStorage.getItem(STORAGE_KEYS.shareholders) || '[]'),
    fundingRounds: JSON.parse(localStorage.getItem(STORAGE_KEYS.fundingRounds) || '[]'),
    optionPool: JSON.parse(localStorage.getItem(STORAGE_KEYS.optionPool) || 'null'),
    liquidityEvents: JSON.parse(localStorage.getItem(STORAGE_KEYS.liquidityEvents) || '[]'),
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  };
}

export function compressTransferData(data: TransferData): string {
  const jsonString = JSON.stringify(data);
  return LZString.compressToEncodedURIComponent(jsonString);
}

export function decompressTransferData(compressed: string): TransferData | null {
  try {
    const jsonString = LZString.decompressFromEncodedURIComponent(compressed);
    if (!jsonString) return null;
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Failed to decompress transfer data:', error);
    return null;
  }
}

export function applyTransferData(data: TransferData): void {
  if (data.safes) localStorage.setItem(STORAGE_KEYS.safes, JSON.stringify(data.safes));
  if (data.shareholders) localStorage.setItem(STORAGE_KEYS.shareholders, JSON.stringify(data.shareholders));
  if (data.fundingRounds) localStorage.setItem(STORAGE_KEYS.fundingRounds, JSON.stringify(data.fundingRounds));
  if (data.optionPool) localStorage.setItem(STORAGE_KEYS.optionPool, JSON.stringify(data.optionPool));
  if (data.liquidityEvents) localStorage.setItem(STORAGE_KEYS.liquidityEvents, JSON.stringify(data.liquidityEvents));
}
