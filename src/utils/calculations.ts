import type { SAFE, CompanyCapitalization, FundingRound } from '../types';

/**
 * Calculate ownership percentage for a Post-Money SAFE
 * Ownership % = Purchase Amount / Post-Money Valuation Cap
 */
export function calculateOwnershipPercentage(
  purchaseAmount: number,
  postMoneyValuationCap: number
): number {
  if (postMoneyValuationCap === 0) return 0;
  return (purchaseAmount / postMoneyValuationCap) * 100;
}

/**
 * Calculate Post-Money Valuation Cap from target ownership
 * Post-Money Valuation Cap = Purchase Amount / Target Ownership %
 */
export function calculatePostMoneyValuationCap(
  purchaseAmount: number,
  targetOwnershipPercentage: number
): number {
  if (targetOwnershipPercentage === 0) return 0;
  return purchaseAmount / (targetOwnershipPercentage / 100);
}

/**
 * Calculate Company Capitalization for Safe Price calculation
 */
export function calculateCompanyCapitalization(
  capitalStockIssued: number,
  outstandingOptions: number,
  promisedOptions: number,
  unissuedOptionPool: number,
  convertingSecurities: number
): number {
  return (
    capitalStockIssued +
    outstandingOptions +
    promisedOptions +
    unissuedOptionPool +
    convertingSecurities
  );
}

/**
 * Calculate Safe Price
 * Safe Price = Post-Money Valuation Cap / Company Capitalization
 */
export function calculateSafePrice(
  postMoneyValuationCap: number,
  companyCapitalization: number
): number {
  if (companyCapitalization === 0) return 0;
  return postMoneyValuationCap / companyCapitalization;
}

/**
 * Calculate conversion shares for a SAFE
 * Returns the method that gives MORE shares
 */
export function calculateConversionShares(
  safe: SAFE,
  safePrice: number,
  standardPreferredPrice: number
): { shares: number; method: 'safe-price' | 'standard-price'; price: number } {
  if (!safe.postMoneyValuationCap) {
    // For pre-money safes or safes without cap
    return {
      shares: safe.purchaseAmount / standardPreferredPrice,
      method: 'standard-price',
      price: standardPreferredPrice,
    };
  }

  const sharesViaSafePrice = safe.purchaseAmount / safePrice;
  const sharesViaStandardPrice = safe.purchaseAmount / standardPreferredPrice;

  if (sharesViaSafePrice >= sharesViaStandardPrice) {
    return {
      shares: sharesViaSafePrice,
      method: 'safe-price',
      price: safePrice,
    };
  } else {
    return {
      shares: sharesViaStandardPrice,
      method: 'standard-price',
      price: standardPreferredPrice,
    };
  }
}

/**
 * Calculate Pro Rata Allocation Percentage
 * Formula: (Series A New Investors % / (100% - Safes with Pro Rata %)) - Series A New Investors %
 */
export function calculateProRataAllocation(
  seriesANewInvestorsPercentage: number,
  safesWithProRataPercentage: number
): number {
  const denominator = 100 - safesWithProRataPercentage;
  if (denominator === 0) return 0;
  return (seriesANewInvestorsPercentage / denominator) * 100 - seriesANewInvestorsPercentage;
}

/**
 * Calculate total ownership sold from multiple SAFEs
 */
export function calculateTotalOwnershipSold(safes: SAFE[]): number {
  return safes.reduce((total, safe) => {
    if (safe.postMoneyValuationCap && safe.status === 'active') {
      return total + calculateOwnershipPercentage(safe.purchaseAmount, safe.postMoneyValuationCap);
    }
    return total;
  }, 0);
}

/**
 * Calculate total capital raised from active SAFEs
 */
export function calculateTotalCapitalRaised(safes: SAFE[]): number {
  return safes
    .filter((safe) => safe.status === 'active')
    .reduce((total, safe) => total + safe.purchaseAmount, 0);
}

/**
 * Calculate price per share for a funding round
 */
export function calculatePricePerShare(
  preMoneyValuation: number,
  totalFullyDilutedShares: number,
  optionPoolIncrease: number
): number {
  const denominator = totalFullyDilutedShares + optionPoolIncrease;
  if (denominator === 0) return 0;
  return preMoneyValuation / denominator;
}

/**
 * Format currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}
