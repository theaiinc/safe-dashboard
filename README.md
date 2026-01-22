# SAFE Capital Tracking Dashboard

A comprehensive, fast, and intuitive dashboard for tracking SAFE (Simple Agreement for Future Equity) agreements, shareholders, and funding rounds. Built with a **privacy-first** approach, ensuring your sensitive financial data remains yours.

[**Live Demo**](https://safe-dashboard-three-tau.vercel.app/)

## 🛡️ Data Privacy & Safety

Data safety is the core of SAFE Dashboard. Unlike traditional equity management tools, your data is **never sent to or stored on our servers**.

- **Local-Only Storage**: All your cap table data is stored directly in your browser's `localStorage`.
- **Zero-Backend**: The application logic runs entirely in your browser. There is no database or API handling your private investment details.
- **Privacy by Design**: No tracking, no cookies, and no data mining.

## 📲 Data Transfer (New Device)

Since your data is stored locally, you need to manually move it if you switch browsers or devices. We've built a seamless **QR Transfer** system for this:

1. **On your current device**: 
   - Click the purple **Transfer** button in the dashboard header.
   - An "Export" QR code will appear, containing your encrypted and compressed project data.
2. **On your new device**:
   - Open SAFE Dashboard.
   - Click the **Transfer** button and switch to the **Import** tab.
   - Scan the QR code from your old device using your camera.
   - Your data will be instantly synced!

## ✨ Features

- **SAFE Management**: Create and track post-money and pre-money SAFEs.
- **Cap Table Visualizations**: Interactive pie charts showing founder vs. investor ownership.
- **Funding Round Modeling**: Track how SAFEs convert into preferred stock during equity financings.
- **Scenario Calculators**: 
  - **Ownership Target**: Find the valuation cap required for your target raise.
  - **Conversion Modeling**: View the dilutive impact of a priced round.
  - **Pro Rata**: Calculate side-letter participation rights.
- **Printable Templates**: Export your dashboard or funding summaries to PDF for board meetings.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+

### Installation
```bash
# Clone the repository
git clone https://github.com/theaiinc/safe-dashboard.git
cd safe-dashboard

# Install dependencies
npm install

# Start the dev server
npm run dev
```

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Graphics**: Recharts
- **Utilities**: `html5-qrcode` & `lz-string` (for compressed data transfers)

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## ⚖️ License

Distributed under the MIT License. See `LICENSE` for more information.

---
*Disclaimer: This dashboard is for educational and planning purposes only. It does not constitute legal, financial, or tax advice.*
