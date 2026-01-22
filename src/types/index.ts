// SAFE Agreement Types
export type SAFEType = 'post-money-cap' | 'pre-money-cap' | 'discount-only' | 'mfn-only' | 'cap-and-discount';
export type SAFEStatus = 'active' | 'converted' | 'cancelled';
export type LiquidityEventType = 'acquisition' | 'merger' | 'ipo' | 'dissolution';
export type RoundType = 'seed' | 'series-a' | 'series-b' | 'series-c' | 'bridge' | 'other';
export type ShareholderType = 'founder' | 'investor' | 'employee' | 'safe-holder' | 'other';
export type StockType = 'common' | 'preferred' | 'safe-preferred';

export interface SAFE {
  id: string;
  investorName: string;
  purchaseAmount: number;
  postMoneyValuationCap?: number;
  preMoneyValuationCap?: number;
  discountRate?: number;
  mfnClause: boolean;
  safeType: SAFEType;
  issueDate: string;
  conversionDate?: string;
  status: SAFEStatus;
  sharesConverted?: number;
  safePreferredStockSeries?: string;
  conversionPrice?: number;
  hasProRataRights: boolean;
  proRataOwnershipPercentage?: number;
  estimatedOwnershipPercentage?: number;
  notes?: string;
}

export interface CompanyCapitalization {
  capitalStockIssued: number;
  outstandingOptions: number;
  promisedOptions: number;
  unissuedOptionPool: number;
  convertingSecurities: number;
}

export interface Shareholder {
  id: string;
  name: string;
  shares: number;
  ownershipPercentage: number;
  fullyDilutedOwnershipPercentage: number;
  type: ShareholderType;
  entryDate: string;
  stockType?: StockType;
  stockSeries?: string;
}

export interface FundingRound {
  id: string;
  roundName: string;
  roundType: RoundType;
  preMoneyValuation: number;
  postMoneyValuation: number;
  totalRaised: number;
  date: string;
  leadInvestor?: string;
  participants: string[];
  targetOptionPoolPercentage: number;
  optionPoolIncrease: number;
  pricePerShare: number;
  standardPreferredStockSeries: string;
  safesConverted: string[];
  conversionDetails?: {
    safeId: string;
    sharesIssued: number;
    series: string;
    pricePerShare: number;
  }[];
}

export interface OptionPool {
  totalPoolSize: number;
  outstandingOptions: number;
  promisedOptions: number;
  unissuedOptions: number;
  reservedForFuture: number;
}

export interface LiquidityEvent {
  id: string;
  eventType: LiquidityEventType;
  date: string;
  totalProceeds: number;
  considerationType: 'cash' | 'stock' | 'mixed';
  safeConversions: {
    safeId: string;
    conversionAmount: number;
    cashOutAmount: number;
    proceedsReceived: number;
    choseConversion: boolean;
  }[];
}
