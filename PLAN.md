# SAFE Capital Tracking Dashboard - Implementation Plan

## Overview
A comprehensive, fast, and intuitive dashboard for tracking SAFE (Simple Agreement for Future Equity) agreements, shares, and all capital process components with built-in guides, visualizations, and printing capabilities.

## Core Requirements

### 1. Dashboard Features
- **Fast Performance**: Optimized rendering, lazy loading, efficient data management
- **Intuitive UI**: Clean, modern interface with clear navigation
- **Easy to Use**: Guided workflows, tooltips, contextual help
- **Visualizations**: Charts, graphs, and visual representations of capital data
- **Tracking**: Complete tracking of shares, SAFE agreements, and capital processes

### 2. Key Components to Track
- **SAFE Agreements**: All active and historical SAFE documents (Post-Money and Pre-Money)
- **Share Ownership**: Current share distribution and ownership percentages (outstanding and fully-diluted)
- **Funding Rounds**: Track different funding rounds (Equity Financings) and their details
- **Valuation Caps**: Monitor Post-Money Valuation Caps and conversion triggers
- **Conversion Events**: Track when SAFEs convert to equity (Equity Financing, Liquidity Events, Dissolution)
- **Investors**: Manage investor information and their SAFE holdings
- **Option Pool**: Track outstanding, promised, and unissued options
- **Company Capitalization**: Accurate calculation including all components per SAFE guide
- **Pro Rata Rights**: Track and calculate pro rata allocations for Equity Financings
- **Capital Processes**: End-to-end capital raising workflow

### 3. Visualization Features
- **Dashboard Overview**: High-level metrics and KPIs
  - Total SAFEs issued, total capital raised
  - Current ownership percentages (outstanding and fully-diluted)
  - Upcoming conversion events
- **Timeline View**: Visual timeline of funding rounds and conversions
- **Ownership Charts**: Pie/bar charts showing share distribution
  - Pre-conversion vs post-conversion ownership
  - Founder vs investor vs employee breakdown
- **Valuation Tracking**: Graphs showing company valuation over time
- **Funding Flow**: Visual representation of capital flow
- **Conversion Scenarios**: Interactive calculators for different conversion scenarios
  - "What if" scenarios for Equity Financing valuations
  - Safe Price vs Standard Preferred Stock price comparisons
  - Dilution impact visualizations
- **Cap Table Visualization**: Interactive cap table showing all shareholders
- **Pro Rata Calculator**: Visual tool to calculate pro rata allocations

### 4. Guide & Demonstration Features
- **Interactive Tutorials**: Step-by-step guides for key features
- **Contextual Help**: Tooltips and help panels throughout the app
- **Video Demos**: Embedded video demonstrations (optional)
- **Feature Highlights**: Guided tours for new users
- **Best Practices**: Tips and best practices for SAFE management

### 5. Printing & Templates
- **Field Templates**: Printable templates for new funding routes
  - Post-Money Valuation Cap calculator template
  - Ownership target calculator (e.g., "I want to sell 15% for $1M")
  - Multiple valuation cap calculator
- **SAFE Agreement Templates**: Printable SAFE document templates
  - Standard Post-Money Valuation Cap SAFE
  - Discount-only SAFE
  - MFN-only SAFE
  - Pro Rata Side Letter template
- **Cap Table Reports**: Printable cap table for investors, board meetings
- **Conversion Reports**: Detailed reports showing SAFE conversions
- **Custom Forms**: Generate and print custom forms as needed

## Technical Architecture

### Technology Stack
- **Frontend Framework**: React with TypeScript (for type safety and modern development)
- **UI Library**: 
  - Tailwind CSS (for styling)
  - Shadcn/ui or similar component library (for consistent, beautiful components)
  - Recharts or Chart.js (for visualizations)
- **State Management**: React Context API or Zustand (lightweight state management)
- **Routing**: React Router
- **Data Persistence**: 
  - LocalStorage for demo data
  - JSON file storage (can be upgraded to database later)
- **Print Functionality**: React-to-Print library
- **Build Tool**: Vite (for fast development and builds)

### Project Structure
```
safe/
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── charts/
│   │   ├── forms/
│   │   ├── guides/
│   │   └── common/
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── SAFEs.tsx
│   │   ├── Shares.tsx
│   │   ├── FundingRounds.tsx
│   │   ├── Templates.tsx
│   │   └── Guides.tsx
│   ├── hooks/
│   ├── utils/
│   ├── types/
│   ├── data/
│   └── App.tsx
├── public/
├── docs/
└── package.json
```

## Implementation Phases

### Phase 1: Foundation & Core Setup
1. Initialize React + TypeScript + Vite project
2. Set up Tailwind CSS and component library
3. Create basic routing structure
4. Set up data models/types for SAFE, shares, investors
5. Create mock data structure

### Phase 2: Dashboard Core Features
1. Main dashboard page with overview metrics
2. SAFE agreements list and detail views
   - Create/edit SAFE with Post-Money Valuation Cap
   - Calculate estimated ownership percentage automatically
   - Track conversion status
3. Share tracking and ownership visualization
   - Cap table management
   - Outstanding vs fully-diluted ownership calculations
4. Funding rounds management (Equity Financings)
   - Create funding rounds
   - Trigger SAFE conversions
   - Calculate Company Capitalization
   - Generate Safe Preferred Stock vs Standard Preferred Stock
5. Option pool management
   - Track outstanding, promised, and unissued options
6. Basic CRUD operations for all entities

### Phase 3: Visualizations & Calculators
1. Ownership distribution charts
   - Pre-conversion ownership breakdown
   - Post-conversion ownership breakdown
   - Fully-diluted ownership visualization
2. Valuation timeline graphs
3. Funding flow diagrams
4. Conversion scenario calculators
   - "What if" Equity Financing valuation calculator
   - Safe Price calculator (Post-Money Valuation Cap / Company Capitalization)
   - Comparison: Safe Preferred Stock vs Standard Preferred Stock
   - Dilution impact calculator
5. Pro Rata Calculator
   - Calculate pro rata allocation percentage
   - Formula: Series A New Investors % / (100% - Safes with Pro Rata %) - Series A New Investors %
6. Ownership Target Calculator
   - "I want to raise $X and sell Y% ownership"
   - Calculate required Post-Money Valuation Cap
   - Show ownership at different raise amounts
7. Interactive charts with filtering

### Phase 4: Guides & Demonstrations
1. Interactive tutorial system
   - "What is a Post-Money SAFE?" tutorial
   - "How to calculate ownership" tutorial
   - "Understanding Company Capitalization" tutorial
   - "Pro Rata Rights explained" tutorial
2. Contextual help tooltips
   - Explain Post-Money vs Pre-Money valuation
   - Help with Company Capitalization components
   - Clarify Safe Preferred Stock vs Standard Preferred Stock
3. Feature highlight overlays
4. Step-by-step guides for key workflows
   - "Raising money with Post-Money Valuation Cap"
   - "Calculating ownership sold"
   - "Handling multiple valuation caps"
   - "Estimating dilutive impact of pro rata rights"
   - "Converting SAFEs in Equity Financing"
   - "Handling Liquidity Events"
5. Best practices documentation
   - Based on Y Combinator's User Guide
   - Common mistakes to avoid
   - Planning your fundraise

### Phase 5: Templates & Printing
1. Field template generator for funding routes
2. SAFE agreement template printer
3. Report generation and printing
4. Custom form builder
5. Print preview functionality

### Phase 6: Polish & Optimization
1. Performance optimization
2. Responsive design refinement
3. Accessibility improvements
4. Error handling and validation
5. User testing and feedback integration

## Data Models (Based on Post-Money SAFE User Guide)

### SAFE Agreement
```typescript
interface SAFE {
  id: string;
  investorName: string;
  purchaseAmount: number; // Investment amount
  postMoneyValuationCap?: number; // Post-money valuation cap
  preMoneyValuationCap?: number; // For legacy pre-money safes
  discountRate?: number; // e.g., 20% = 0.20
  mfnClause: boolean; // Most Favored Nation clause
  safeType: 'post-money-cap' | 'pre-money-cap' | 'discount-only' | 'mfn-only' | 'cap-and-discount';
  issueDate: string;
  conversionDate?: string;
  status: 'active' | 'converted' | 'cancelled';
  
  // Conversion details
  sharesConverted?: number;
  safePreferredStockSeries?: string; // e.g., "Series A-1", "Series A-2"
  conversionPrice?: number;
  
  // Pro rata rights
  hasProRataRights: boolean;
  proRataOwnershipPercentage?: number;
  
  // Calculated fields
  estimatedOwnershipPercentage?: number; // Purchase Amount / Post-Money Valuation Cap
  notes?: string;
}
```

### Company Capitalization (Critical for SAFE calculations)
```typescript
interface CompanyCapitalization {
  capitalStockIssued: number; // Outstanding shares of Capital Stock
  outstandingOptions: number; // Issued and outstanding options
  promisedOptions: number; // Promised but ungranted options
  unissuedOptionPool: number; // Unissued and available option pool
  convertingSecurities: number; // SAFEs and convertible notes converting
  // Note: Excludes Equity Financing option pool increase
}
```

### Share Ownership
```typescript
interface Shareholder {
  id: string;
  name: string;
  shares: number;
  ownershipPercentage: number; // Outstanding ownership
  fullyDilutedOwnershipPercentage: number; // Fully diluted ownership
  type: 'founder' | 'investor' | 'employee' | 'safe-holder' | 'other';
  entryDate: string;
  stockType?: 'common' | 'preferred' | 'safe-preferred';
  stockSeries?: string; // e.g., "Series A", "Series A-1", "Series A-2"
}
```

### Funding Round (Equity Financing)
```typescript
interface FundingRound {
  id: string;
  roundName: string;
  roundType: 'seed' | 'series-a' | 'series-b' | 'series-c' | 'bridge' | 'other';
  preMoneyValuation: number;
  postMoneyValuation: number;
  totalRaised: number;
  date: string;
  leadInvestor?: string;
  participants: string[];
  
  // Option pool details
  targetOptionPoolPercentage: number; // e.g., 10%
  optionPoolIncrease: number; // Shares added to option pool
  
  // Pricing
  pricePerShare: number;
  standardPreferredStockSeries: string; // e.g., "Series A"
  
  // Conversion impact
  safesConverted: string[]; // IDs of SAFEs that converted
  conversionDetails?: {
    safeId: string;
    sharesIssued: number;
    series: string;
    pricePerShare: number;
  }[];
}
```

### Option Pool
```typescript
interface OptionPool {
  totalPoolSize: number;
  outstandingOptions: number;
  promisedOptions: number;
  unissuedOptions: number;
  reservedForFuture: number;
}
```

### Liquidity Event
```typescript
interface LiquidityEvent {
  id: string;
  eventType: 'acquisition' | 'merger' | 'ipo' | 'dissolution';
  date: string;
  totalProceeds: number;
  considerationType: 'cash' | 'stock' | 'mixed';
  
  // SAFE conversion in liquidity event
  safeConversions: {
    safeId: string;
    conversionAmount: number; // Shares of common stock
    cashOutAmount: number; // Purchase Amount
    proceedsReceived: number; // Greater of cash-out or conversion
    choseConversion: boolean;
  }[];
}
```

## Critical Calculations (From Post-Money SAFE User Guide)

### 1. Ownership Percentage Calculation
```
Ownership % = Purchase Amount / Post-Money Valuation Cap
```
Example: $500k investment at $5M Post-Money Valuation Cap = 10% ownership

### 2. Company Capitalization (for Safe Price calculation)
```
Company Capitalization = 
  Capital Stock Issued and Outstanding +
  Issued, Outstanding, and Promised Options +
  Unissued Option Pool +
  Converting Securities (other SAFEs converting)
```
Note: Excludes Equity Financing option pool increase

### 3. Safe Price Calculation
```
Safe Price = Post-Money Valuation Cap / Company Capitalization
```

### 4. Conversion Shares Calculation
For each SAFE, calculate shares using the method that results in MORE shares:
- Method 1: Purchase Amount / Safe Price
- Method 2: Purchase Amount / Standard Preferred Stock Price Per Share

Choose the method that gives more shares.

### 5. Pro Rata Allocation Formula
```
Safe Pro Rata Allocation % = 
  (Series A New Investors % / (100% - Safes with Pro Rata %)) - Series A New Investors %
```

### 6. Ownership Target Calculator
If targeting $X raise and Y% ownership sold:
```
Post-Money Valuation Cap = $X / Y%
```

### 7. Liquidity Event Calculations
```
Liquidity Capitalization = 
  Capital Stock Issued and Outstanding +
  Issued, Outstanding Options +
  (Promised Options receiving Proceeds) +
  Converting Securities (excluding those taking Cash-Out Amounts)
```
Note: Excludes Unissued Option Pool

```
Liquidity Price = Post-Money Valuation Cap / Liquidity Capitalization
Conversion Amount = Purchase Amount / Liquidity Price
```
Safe holder receives greater of: Purchase Amount OR proceeds from Conversion Amount

## User Experience Flow

1. **Landing/Dashboard**: Overview with key metrics and quick actions
2. **SAFE Management**: List view → Detail view → Edit/Create
3. **Share Tracking**: Visual ownership chart → Individual shareholder details
4. **Funding Rounds**: Timeline view → Round details → Add new round → Trigger conversions
5. **Calculators**: 
   - Ownership target calculator
   - Conversion scenario calculator
   - Pro rata calculator
6. **Templates**: Browse templates → Fill form → Print/Export
7. **Guides**: Access help from any page → Interactive tutorials

## Success Metrics
- Fast page load times (< 2 seconds)
- Intuitive navigation (users can find features without training)
- Complete data tracking (all capital processes visible)
- Helpful guides (users can self-serve for common tasks)
- Reliable printing (templates print correctly)

## Next Steps
1. Review and approve this plan
2. Begin Phase 1 implementation
3. Iterate based on feedback
4. Continue through phases with regular checkpoints
