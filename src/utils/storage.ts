import type { SAFE, Shareholder, FundingRound, OptionPool, LiquidityEvent } from '../types';

const STORAGE_KEYS = {
  safes: 'safe-dashboard-safes',
  shareholders: 'safe-dashboard-shareholders',
  fundingRounds: 'safe-dashboard-funding-rounds',
  optionPool: 'safe-dashboard-option-pool',
  liquidityEvents: 'safe-dashboard-liquidity-events',
};

export function saveSafes(safes: SAFE[]): void {
  localStorage.setItem(STORAGE_KEYS.safes, JSON.stringify(safes));
}

export function loadSafes(): SAFE[] {
  const data = localStorage.getItem(STORAGE_KEYS.safes);
  return data ? JSON.parse(data) : [];
}

export function saveShareholders(shareholders: Shareholder[]): void {
  localStorage.setItem(STORAGE_KEYS.shareholders, JSON.stringify(shareholders));
}

export function loadShareholders(): Shareholder[] {
  const data = localStorage.getItem(STORAGE_KEYS.shareholders);
  return data ? JSON.parse(data) : [];
}

export function saveFundingRounds(rounds: FundingRound[]): void {
  localStorage.setItem(STORAGE_KEYS.fundingRounds, JSON.stringify(rounds));
}

export function loadFundingRounds(): FundingRound[] {
  const data = localStorage.getItem(STORAGE_KEYS.fundingRounds);
  return data ? JSON.parse(data) : [];
}

export function saveOptionPool(pool: OptionPool): void {
  localStorage.setItem(STORAGE_KEYS.optionPool, JSON.stringify(pool));
}

export function loadOptionPool(): OptionPool | null {
  const data = localStorage.getItem(STORAGE_KEYS.optionPool);
  return data ? JSON.parse(data) : null;
}

export function saveLiquidityEvents(events: LiquidityEvent[]): void {
  localStorage.setItem(STORAGE_KEYS.liquidityEvents, JSON.stringify(events));
}

export function loadLiquidityEvents(): LiquidityEvent[] {
  const data = localStorage.getItem(STORAGE_KEYS.liquidityEvents);
  return data ? JSON.parse(data) : [];
}

export function initializeDefaultData(): void {
  // Initialize option pool if it doesn't exist
  if (!loadOptionPool()) {
    saveOptionPool({
      totalPoolSize: 1000000,
      outstandingOptions: 300000,
      promisedOptions: 350000,
      unissuedOptions: 100000,
      reservedForFuture: 250000,
    });
  }

  // Don't initialize default shareholders - let the onboarding wizard handle it
  // This allows the wizard to show for new users
}
