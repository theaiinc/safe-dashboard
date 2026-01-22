import { useState } from 'react';
import { BookOpen, ChevronRight, ChevronDown, HelpCircle } from 'lucide-react';

const guides = [
  {
    id: 'what-is-safe',
    title: 'What is a Post-Money SAFE?',
    content: `A Post-Money SAFE (Simple Agreement for Future Equity) is a convertible security that allows startups to raise capital quickly and efficiently.

Key Features:
• Post-Money Valuation Cap: The valuation cap is stated in post-money terms, making ownership calculations transparent
• No Expiration: SAFEs don't have maturity dates
• Automatic Conversion: SAFEs convert to equity in an Equity Financing, Liquidity Event, or Dissolution Event
• Simple Structure: One document, minimal negotiation

The biggest advantage of the post-money SAFE is that the amount of ownership sold is immediately transparent and calculable for both the founder and the investor.`,
  },
  {
    id: 'ownership-calculation',
    title: 'How to Calculate Ownership',
    content: `Ownership percentage for a Post-Money SAFE is calculated using a simple formula:

Ownership % = Purchase Amount / Post-Money Valuation Cap

Example:
• If you raise $500,000 at a $5 million Post-Money Valuation Cap
• Ownership = $500,000 / $5,000,000 = 10%

This means the investor will own 10% of the company (before dilution from future rounds).

Multiple SAFEs:
If you raise $500k at a $5.5M cap and $500k at an $8.3M cap:
• First SAFE: $500k / $5.5M = ~9%
• Second SAFE: $500k / $8.3M = ~6%
• Total ownership sold: ~15%`,
  },
  {
    id: 'target-ownership',
    title: 'Planning Your Fundraise',
    content: `To plan your fundraise with a target ownership percentage:

1. Determine your target raise amount (e.g., $1 million)
2. Decide how much ownership you want to sell (e.g., 15%)
3. Calculate the required Post-Money Valuation Cap:
   Post-Money Valuation Cap = Target Raise / Target Ownership %
   Example: $1M / 15% = $6.7M

4. Use this cap when issuing SAFEs

If you raise different amounts:
• $500k → 7.5% ownership (0.5 / 6.7)
• $800k → 12% ownership (0.8 / 6.7)
• $1M → 15% ownership (1 / 6.7)`,
  },
  {
    id: 'conversion',
    title: 'How SAFEs Convert',
    content: `SAFEs convert automatically in one of three events:

1. Equity Financing (e.g., Series A)
   • SAFEs convert to preferred stock
   • Conversion uses the method that gives MORE shares:
     - Safe Price (Post-Money Valuation Cap / Company Capitalization)
     - OR Standard Preferred Stock price (whichever is better for investor)

2. Liquidity Event (acquisition, merger, IPO)
   • Investor receives greater of:
     - Purchase Amount (1x return)
     - As-converted proceeds based on Post-Money Valuation Cap

3. Dissolution Event (company shuts down)
   • Investor receives Purchase Amount back
   • Junior to creditors and debt

The conversion is automatic - the SAFE holder doesn't have a choice (except in certain Liquidity Events).`,
  },
  {
    id: 'company-capitalization',
    title: 'Understanding Company Capitalization',
    content: `Company Capitalization is used to calculate the Safe Price:

Company Capitalization includes:
• Capital Stock Issued and Outstanding
• Issued, Outstanding, and Promised Options
• Unissued Option Pool
• Converting Securities (other SAFEs converting)

Company Capitalization EXCLUDES:
• Equity Financing option pool increase
• New money shares from the Equity Financing

This ensures that SAFEs are treated as an independent financing round, and the dilution calculation is straightforward and predictable.`,
  },
  {
    id: 'pro-rata',
    title: 'Pro Rata Rights',
    content: `Pro Rata Rights allow SAFE holders to participate in future funding rounds.

Key Points:
• Pro Rata Rights are NOT included in the standard SAFE
• They are provided via an optional side letter
• The right applies to the round in which the SAFE converts (e.g., Series A)
• Not the round after (e.g., Series B)

Calculating Pro Rata Allocation:
Pro Rata % = (Series A New Investors % / (100% - Safes with Pro Rata %)) - Series A New Investors %

Example:
• Series A new investors want 25%
• SAFEs with pro rata represent 15% ownership
• Pro Rata Allocation = (25% / (100% - 15%)) - 25% = 4.41%
• Total Series A dilution = 25% + 4.41% = 29.41%

Consider carefully before granting pro rata rights, as they can increase dilution.`,
  },
  {
    id: 'safe-vs-kiss',
    title: 'SAFE vs. KISS: Which One to Choose?',
    content: `In startup fundraising, SAFE and KISS are both “lightweight” early-stage investment contracts (faster + cheaper than doing a priced equity round).

Here’s the practical difference 👇

⸻

1) What they are

SAFE (Y Combinator)
• Stands for Simple Agreement for Future Equity
• Investor gives money now → gets equity later when you raise a priced round (or other trigger)

✅ Most common today (especially US/global).

⸻

KISS (500 Startups)
• Stands for Keep It Simple Security
• Similar idea: money now → equity later
• Comes in two versions:
1. KISS Equity (like SAFE)
2. KISS Debt (acts more like convertible note)

✅ More flexible / more “investor friendly”.

⸻

2) Biggest real-world differences

A) Debt vs non-debt
• SAFE = NOT debt
• No interest
• No maturity date
• KISS Debt = DEBT
• Has interest
• Has maturity date (pressure if no next round)

👉 Founder-friendly: SAFE
👉 Investor-friendly: KISS Debt

⸻

B) How they convert

Both usually include:
• Valuation cap
• Discount
• Conversion at next priced round

But:
• SAFE tends to be simpler and founder-sided in standard form.
• KISS often includes extra protections/clauses.

⸻

C) “What if no priced round happens?”

This is important.

SAFE:
• If you never raise again, investor might get stuck unless there’s a liquidity event clause.
• Some SAFE versions define outcomes for acquisition/IPO.

KISS (especially debt):
• Investor has stronger enforcement due to maturity/repayment rights.

⸻

3) Which should you choose?

Choose SAFE if:

✅ You want the most founder-friendly, simplest structure
✅ You expect a priced round later
✅ You want to avoid debt + maturity pressure
✅ You want a standard that lawyers/investors accept quickly

Most startups today choose SAFE.

⸻

Choose KISS if:

✅ Your investors are pushing for stronger protection
✅ You’re raising from traditional angels / funds that dislike SAFE
✅ You want flexibility (equity or debt style)

⸻

4) Quick decision cheat-sheet
• Fast & founder-friendly: ✅ SAFE
• Investor stronger position: ✅ KISS (especially Debt KISS)
• Avoid future repayment risk: ✅ SAFE
• Need investor confidence / stricter terms: ✅ KISS`,
  },
  {
    id: 'best-practices',
    title: 'Best Practices',
    content: `1. Plan Your Fundraise
   • Set a target raise amount and ownership percentage
   • Calculate the required Post-Money Valuation Cap
   • Track all SAFEs to ensure you don't exceed your target

2. Keep Accurate Records
   • Maintain a detailed cap table
   • Track all SAFEs, their terms, and conversion status
   • Document all funding rounds and conversions

3. Understand Dilution
   • SAFEs will be diluted by future funding rounds
   • Option pool increases also cause dilution
   • Plan for pro rata rights if granted

4. Corporate Formalities
   • Board must approve SAFE issuances
   • Keep all SAFE documents organized
   • Consult with legal counsel when needed

5. Communication
   • Be transparent with investors about your fundraising plans
   • Keep investors informed about conversion events
   • Respond promptly to pro rata requests`,
  },
];

export default function Guides() {
  const [expandedId, setExpandedId] = useState<string | null>(guides[0]?.id || null);

  const toggleGuide = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Guides & Tutorials</h1>
        <p className="mt-2 text-sm text-gray-600">
          Learn about SAFEs, calculations, and best practices
        </p>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <BookOpen className="h-5 w-5 text-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">SAFE User Guide</h2>
          </div>
        </div>
        <div className="divide-y divide-gray-200">
          {guides.map((guide) => (
            <div key={guide.id}>
              <button
                onClick={() => toggleGuide(guide.id)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center">
                  <HelpCircle className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="font-medium text-gray-900">{guide.title}</span>
                </div>
                {expandedId === guide.id ? (
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-gray-500" />
                )}
              </button>
              {expandedId === guide.id && (
                <div className="px-6 pb-4">
                  <div className="prose max-w-none text-sm text-gray-700 whitespace-pre-line">
                    {guide.content}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Need More Help?</h3>
        <p className="text-sm text-blue-800 mb-4">
          This guide is based on the Y Combinator Post-Money SAFE User Guide. For legal advice,
          please consult with a qualified attorney.
        </p>
        <p className="text-xs text-blue-700">
          Note: This dashboard is for educational and planning purposes only. It does not constitute
          legal, financial, or tax advice.
        </p>
      </div>
    </div>
  );
}
