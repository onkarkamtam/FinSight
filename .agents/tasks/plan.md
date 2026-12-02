# FinSight – Business Financial Dashboard Implementation Plan

## Project Overview
Build a complete, fully functional financial management web application using HTML5, CSS3, and Vanilla JavaScript. No frameworks. Chart.js for visualizations, Lucide Icons for UI elements, LocalStorage for data persistence.

**Target Directory:** `c:\Users\lenovo\Downloads\project-finance\finsight\`

---

## File Structure

```
c:\Users\lenovo\Downloads\project-finance\finsight\
├── index.html                    # Main application shell
├── README.md                     # Project documentation
├── css\
│   └── style.css                 # All application styles
└── js\
    ├── app.js                    # Main application controller, navigation, initialization
    ├── costOfCapital.js          # Cost of Capital & WACC module
    ├── capitalBudgeting.js       # Capital Budgeting module
    ├── workingCapital.js         # Working Capital module
    ├── charts.js                 # Chart.js wrapper and configurations
    └── utils.js                  # Utility functions (formatting, validation, storage, export)
```

---

## Implementation Steps

- [ ] 1. **Create the main HTML structure (index.html)**
      
      Build the application shell with:
      - DOCTYPE, meta tags, viewport configuration
      - CDN links for Chart.js (v4.4.0+), Lucide Icons (v0.263.0+)
      - Semantic HTML5 structure
      - Header with app title "FinSight – Business Financial Dashboard" and subtitle
      - Sidebar navigation with three nav items: "Cost of Capital", "Capital Budgeting", "Working Capital"
      - Main content area with three tab panel containers (initially all hidden except first)
      - Script tags loading JS modules in order: utils.js, charts.js, costOfCapital.js, capitalBudgeting.js, workingCapital.js, app.js
      
      **HTML Structure:**
      ```
      <div class="app-container">
        <aside class="sidebar">
          <div class="logo">FinSight</div>
          <nav>
            <button data-tab="tab-cost-capital" class="nav-item active">
              <i data-lucide="calculator"></i> Cost of Capital
            </button>
            <button data-tab="tab-capital-budgeting" class="nav-item">
              <i data-lucide="trending-up"></i> Capital Budgeting
            </button>
            <button data-tab="tab-working-capital" class="nav-item">
              <i data-lucide="wallet"></i> Working Capital
            </button>
          </nav>
        </aside>
        <main class="main-content">
          <header class="app-header">
            <h1>FinSight – Business Financial Dashboard</h1>
            <p>Financial Planning, Investment Analysis & Working Capital Management</p>
          </header>
          <div id="tab-cost-capital" class="tab-panel active">...</div>
          <div id="tab-capital-budgeting" class="tab-panel">...</div>
          <div id="tab-working-capital" class="tab-panel">...</div>
        </main>
      </div>
      ```
      
      **Tab 1 HTML (Cost of Capital):**
      - Section header with description
      - "Add Financing Source" dropdown (8 options) + Add button
      - Container for dynamically added source cards
      - Weighting method selector (Book Value / Market Value)
      - "Calculate WACC" button
      - Results section with KPI cards (Total Capital, Cost of Equity, Cost of Preference, After-tax Cost of Debt, WACC)
      - Detailed calculation table (empty until calculated)
      - Capital structure doughnut chart canvas
      - Action buttons: Load Sample Data, Reset, Export CSV
      
      **Tab 2 HTML (Capital Budgeting):**
      - Input section: Initial Investment, Project Duration (1-20), Discount Rate, Tax Rate, Salvage Value
      - ARR configuration: Average Investment Convention radio buttons
      - Feasibility criteria inputs: Max Acceptable Payback, Min Acceptable ARR
      - "Generate Cash Flow Inputs" button
      - Dynamic yearly cash flow container (generated based on duration)
      - "Calculate All Metrics" button
      - Results grid with 6 KPI cards (Payback, ARR, Discounted Payback, NPV, IRR, PI)
      - Overall recommendation card
      - Three chart canvases: Annual Cash Flows, Cumulative Cash Flows, Discounted Cash Flows
      - Detailed yearly calculation table
      - Action buttons: Load Sample Data, Reset, Export CSV
      
      **Tab 3 HTML (Working Capital):**
      - Two-column input layout
      - Current Assets section: Raw Material Inventory, WIP, Finished Goods, Trade Receivables, Cash, Other
      - Current Liabilities section: Trade Payables, Outstanding Wages, Outstanding Expenses, Short-term Borrowings, Other
      - Operating Information section: Annual Raw Material Consumption, Annual Production Cost, Annual COGS, Annual Credit Sales, Annual Credit Purchases, Working Days per Year (default 365)
      - "Calculate Working Capital" button
      - Results with 11 KPI cards (Gross WC, Net WC, Current Ratio, Raw Material Period, WIP Period, Finished Goods Period, Debtors Period, Creditors Period, Operating Cycle, Cash Conversion Cycle, Inventory Holding Period)
      - Recommendations panel (dynamic based on calculations)
      - Three chart canvases: Current Assets vs Liabilities, Working Capital Components, Operating Cycle Breakdown
      - Detailed metrics table
      - Action buttons: Load Sample Data, Reset, Export CSV
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\index.html`
      
      Verify: Open index.html in browser, confirm structure renders without console errors (JS files don't exist yet, so expect those errors).

- [ ] 2. **Create the CSS stylesheet (css/style.css)**
      
      Implement a modern, professional financial dashboard design:
      
      **CSS Variables:**
      ```css
      :root {
        --primary-blue: #2563eb;
        --primary-dark: #1e40af;
        --primary-light: #dbeafe;
        --success-green: #10b981;
        --danger-red: #ef4444;
        --warning-orange: #f59e0b;
        --neutral-50: #f9fafb;
        --neutral-100: #f3f4f6;
        --neutral-200: #e5e7eb;
        --neutral-300: #d1d5db;
        --neutral-700: #374151;
        --neutral-800: #1f2937;
        --neutral-900: #111827;
        --sidebar-width: 280px;
        --header-height: 100px;
        --border-radius: 8px;
        --box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        --box-shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
        --transition: all 0.3s ease;
      }
      ```
      
      **Layout System:**
      - `.app-container`: CSS Grid with sidebar + main content
      - `.sidebar`: Fixed width (280px), full height, navy background, white text
      - `.main-content`: Remaining width, overflow-y scroll
      - `.tab-panel`: Display none by default, block when `.active`
      
      **Component Styles:**
      - `.nav-item`: Flex layout, padding, hover effect, active state with blue accent
      - `.kpi-card`: White background, shadow, padding, border-radius, flex layout for icon + data
      - `.input-group`: Label + input styling, margin bottom
      - `.source-card`: Border, padding, margin, with remove button positioned top-right
      - `.btn-primary`, `.btn-secondary`, `.btn-danger`: Consistent button styles
      - `.table`: Full-width, striped rows, header background
      - `.recommendation-item`: Icon + text layout, color-coded by severity
      - `.chart-container`: Max height, responsive canvas wrapper
      
      **Responsive Design:**
      - Media query at 768px: Collapse sidebar to icons only or toggle menu
      - Stack two-column layouts vertically on mobile
      - Reduce font sizes and padding appropriately
      
      **Typography:**
      - Font family: system-ui, -apple-system, 'Segoe UI', sans-serif
      - Headers: 600-700 weight, appropriate sizes (h1: 2rem, h2: 1.5rem, h3: 1.25rem)
      - Body text: 0.875rem, line-height 1.5
      - Currency formatting: Tabular nums font-variant
      
      **Animations:**
      - Smooth transitions on hover states
      - Fade-in for tab panels (opacity + transform)
      - Button active states with scale transform
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\css\style.css`
      
      Verify: Open index.html, confirm layout renders correctly, sidebar and navigation are styled, responsive breakpoints work.

- [ ] 3. **Create utility functions (js/utils.js)**
      
      Implement reusable helper functions:
      
      **Currency Formatting:**
      ```javascript
      function formatCurrency(value) {
        // Return ₹ formatted number with 2 decimals and Indian number system
        // Example: 1234567.89 → ₹12,34,567.89
        // Handle null, undefined, NaN → return '₹0.00'
      }
      
      function formatPercentage(value, decimals = 2) {
        // Return percentage with specified decimals
        // Example: 0.1523 → 15.23%
      }
      
      function formatNumber(value, decimals = 2) {
        // Return formatted number with comma separators
      }
      ```
      
      **Validation:**
      ```javascript
      function validatePositiveNumber(value, fieldName) {
        // Return { valid: boolean, error: string }
        // Check if value is numeric and > 0
      }
      
      function validatePercentage(value, fieldName) {
        // Validate 0-100 range
      }
      
      function validateNonNegative(value, fieldName) {
        // Check if value is numeric and >= 0
      }
      
      function showError(message) {
        // Display error toast/alert at top of screen
        // Auto-dismiss after 4 seconds
      }
      
      function showSuccess(message) {
        // Display success toast
      }
      ```
      
      **LocalStorage:**
      ```javascript
      const STORAGE_KEYS = {
        COST_OF_CAPITAL: 'finsight_cost_of_capital',
        CAPITAL_BUDGETING: 'finsight_capital_budgeting',
        WORKING_CAPITAL: 'finsight_working_capital'
      };
      
      function saveToStorage(key, data) {
        // JSON.stringify and save to localStorage
        // Wrap in try-catch, return success boolean
      }
      
      function loadFromStorage(key) {
        // Load and JSON.parse from localStorage
        // Return null if not found or parse error
      }
      
      function clearStorage(key) {
        // Remove item from localStorage
      }
      ```
      
      **CSV Export:**
      ```javascript
      function exportToCSV(data, filename) {
        // Convert array of objects to CSV string
        // Create blob and trigger download
        // data format: [{ col1: val, col2: val }, ...]
      }
      
      function downloadFile(content, filename, mimeType) {
        // Create blob URL and trigger download
      }
      ```
      
      **Math Utilities:**
      ```javascript
      function roundTo(value, decimals) {
        // Precise rounding to avoid floating point errors
        // Use Math.round(value * 10^decimals) / 10^decimals
      }
      
      function safeDiv(numerator, denominator, defaultValue = 0) {
        // Safe division, return defaultValue if denominator is 0
        // Also handle NaN, Infinity
      }
      
      function isValidNumber(value) {
        // Check if value is a valid, finite number
        return typeof value === 'number' && isFinite(value);
      }
      ```
      
      **DOM Utilities:**
      ```javascript
      function getInputValue(selector, defaultValue = 0) {
        // Get numeric value from input, return defaultValue if invalid
      }
      
      function setInputValue(selector, value) {
        // Set input value, handling null/undefined
      }
      
      function clearContainer(selector) {
        // Remove all children from container
      }
      ```
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\js\utils.js`
      
      Verify: Open browser console, test functions manually (e.g., `formatCurrency(1234567.89)` should return '₹12,34,567.89').

- [ ] 4. **Create Chart.js wrapper (js/charts.js)**
      
      Implement chart creation and update functions:
      
      **Chart Registry:**
      ```javascript
      const chartInstances = {
        capitalStructure: null,
        annualCashFlows: null,
        cumulativeCashFlows: null,
        discountedCashFlows: null,
        currentAssetsVsLiabilities: null,
        workingCapitalComponents: null,
        operatingCycleBreakdown: null
      };
      ```
      
      **Chart Functions:**
      ```javascript
      function createDoughnutChart(canvasId, labels, data, title) {
        // Destroy existing chart if exists
        // Create Chart.js doughnut chart
        // Config: responsive, maintainAspectRatio: false
        // Plugins: legend (bottom), tooltip with currency formatting
        // Colors: use predefined palette (blues, greens, purples)
        // Return chart instance
      }
      
      function createBarChart(canvasId, labels, datasets, title, options = {}) {
        // Create Chart.js bar chart
        // Support multiple datasets
        // Y-axis: currency formatting for ticks
        // Return chart instance
      }
      
      function createLineChart(canvasId, labels, datasets, title, options = {}) {
        // Create Chart.js line chart
        // Fill area under line
        // Return chart instance
      }
      
      function updateChart(chartInstance, labels, data) {
        // Update existing chart data
        // chartInstance.data.labels = labels
        // chartInstance.data.datasets[0].data = data
        // chartInstance.update()
      }
      
      function destroyChart(chartKey) {
        // Destroy chart instance if exists
        // Set to null in registry
      }
      
      function destroyAllCharts() {
        // Destroy all chart instances
      }
      ```
      
      **Capital Structure Chart (Doughnut):**
      - Labels: Equity, Preference, Debt (or specific source names)
      - Data: Amounts or weights
      - Colors: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
      
      **Cash Flow Charts (Bar/Line):**
      - Annual: Bar chart, x-axis years, y-axis amounts
      - Cumulative: Line chart with area fill
      - Discounted: Line chart
      
      **Working Capital Charts:**
      - Current Assets vs Liabilities: Grouped bar chart
      - Components: Horizontal bar chart showing breakdown
      - Operating Cycle: Stacked bar or waterfall-style visualization
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\js\charts.js`
      
      Verify: Create a test chart in browser console to confirm Chart.js integration works.

- [ ] 5. **Implement Cost of Capital module (js/costOfCapital.js)**
      
      **State Management:**
      ```javascript
      const costOfCapitalState = {
        sources: [], // Array of source objects
        weightingMethod: 'book', // 'book' or 'market'
        results: null
      };
      ```
      
      **Source Object Structure:**
      ```javascript
      {
        id: unique_id,
        type: 'equity_ordinary' | 'equity_retained' | 'preference_irredeemable' | 
              'preference_redeemable' | 'debt_irredeemable' | 'debt_redeemable' | 'debt_loan',
        inputs: { /* type-specific fields */ },
        calculated: {
          cost: 0, // Percentage
          amount: 0,
          weight: 0,
          weightedCost: 0
        }
      }
      ```
      
      **Input Fields by Type:**
      
      Ordinary Equity:
      - marketPrice (P0)
      - expectedDividend (D1)
      - growthRate (g) - as decimal
      - flotationCost - as decimal
      - amount
      
      Retained Earnings:
      - expectedReturn - as decimal (or calculate same as ordinary equity)
      - amount
      
      Irredeemable Preference:
      - annualDividend
      - issuePrice
      - flotationCost - as decimal
      - amount
      
      Redeemable Preference:
      - annualDividend
      - issuePrice
      - flotationCost - as decimal
      - redemptionValue
      - maturityYears
      - amount
      
      Irredeemable Debt:
      - faceValue
      - issuePrice
      - annualInterestRate - as decimal
      - flotationCost - as decimal
      - taxRate - as decimal
      - amount
      
      Redeemable Debt:
      - faceValue
      - issuePrice
      - annualInterestRate - as decimal
      - flotationCost - as decimal
      - redemptionValue
      - maturityYears
      - taxRate - as decimal
      - amount
      
      Bank Loan:
      - loanAmount (amount)
      - interestRate - as decimal
      - taxRate - as decimal
      
      **Calculation Functions:**
      ```javascript
      function calculateEquityCost(source) {
        // Ke = (D1 / Net Proceeds) + g
        // Net Proceeds = P0 * (1 - flotationCost)
        const netProceeds = source.inputs.marketPrice * (1 - source.inputs.flotationCost);
        const cost = (source.inputs.expectedDividend / netProceeds) + source.inputs.growthRate;
        return cost * 100; // Return as percentage
      }
      
      function calculateRetainedEarningsCost(source) {
        // Same as equity but no flotation cost
        // Or use user-provided expected return
        return source.inputs.expectedReturn * 100;
      }
      
      function calculateIrredeemablePreferenceCost(source) {
        // Kp = Annual Dividend / Net Proceeds
        const netProceeds = source.inputs.issuePrice * (1 - source.inputs.flotationCost);
        return (source.inputs.annualDividend / netProceeds) * 100;
      }
      
      function calculateRedeemablePreferenceCost(source) {
        // Approximate formula:
        // Kp = [D + (RV - NP) / n] / [(RV + NP) / 2]
        const netProceeds = source.inputs.issuePrice * (1 - source.inputs.flotationCost);
        const D = source.inputs.annualDividend;
        const RV = source.inputs.redemptionValue;
        const n = source.inputs.maturityYears;
        const numerator = D + ((RV - netProceeds) / n);
        const denominator = (RV + netProceeds) / 2;
        return (numerator / denominator) * 100;
      }
      
      function calculateIrredeemableDebtCost(source) {
        // Kd = I(1-T) / Net Proceeds
        const netProceeds = source.inputs.issuePrice * (1 - source.inputs.flotationCost);
        const I = source.inputs.faceValue * source.inputs.annualInterestRate;
        const T = source.inputs.taxRate;
        return (I * (1 - T) / netProceeds) * 100;
      }
      
      function calculateRedeemableDebtCost(source) {
        // Kd = [I + (RV - NP) / n] × (1-T) / [(RV + NP) / 2]
        const netProceeds = source.inputs.issuePrice * (1 - source.inputs.flotationCost);
        const I = source.inputs.faceValue * source.inputs.annualInterestRate;
        const RV = source.inputs.redemptionValue;
        const n = source.inputs.maturityYears;
        const T = source.inputs.taxRate;
        const numerator = (I + ((RV - netProceeds) / n)) * (1 - T);
        const denominator = (RV + netProceeds) / 2;
        return (numerator / denominator) * 100;
      }
      
      function calculateBankLoanCost(source) {
        // Kd = Interest Rate × (1 - Tax Rate)
        return source.inputs.interestRate * (1 - source.inputs.taxRate) * 100;
      }
      
      function calculateSourceCost(source) {
        // Route to appropriate function based on type
        // Return cost as percentage
        // Handle errors, return 0 if calculation fails
      }
      ```
      
      **WACC Calculation:**
      ```javascript
      function calculateWACC() {
        // 1. Calculate cost for each source
        // 2. Calculate total capital
        // 3. Calculate weights for each source (amount / total)
        // 4. Validate weights sum to ~100% (allow small floating point variance)
        // 5. Calculate weighted cost for each source (weight × cost)
        // 6. Sum weighted costs to get WACC
        // 7. Calculate aggregate costs by category:
        //    - Cost of Equity (weighted average of equity sources)
        //    - Cost of Preference (weighted average of preference sources)
        //    - After-tax Cost of Debt (weighted average of debt sources)
        // 8. Store results in costOfCapitalState.results
        // 9. Return results object
        
        const results = {
          totalCapital: 0,
          wacc: 0,
          costOfEquity: 0,
          costOfPreference: 0,
          costOfDebt: 0,
          sources: [] // Array of calculated sources with cost, amount, weight, weightedCost
        };
        
        // ... calculation logic
        
        return results;
      }
      ```
      
      **UI Functions:**
      ```javascript
      function initCostOfCapital() {
        // Set up event listeners
        // Load data from localStorage
        // Render initial UI
      }
      
      function addFinancingSource() {
        // Get selected type from dropdown
        // Create source object with unique ID
        // Add to state.sources
        // Render source card in DOM
        // Attach remove handler
      }
      
      function removeFinancingSource(sourceId) {
        // Remove from state.sources
        // Remove card from DOM
      }
      
      function renderSourceCard(source) {
        // Create HTML for source card based on type
        // Include all input fields for that source type
        // Add remove button
        // Append to sources container
      }
      
      function collectSourceInputs() {
        // Loop through DOM and update state.sources with current input values
      }
      
      function displayResults(results) {
        // Update KPI cards
        // Populate calculation table
        // Create/update capital structure chart
      }
      
      function loadSampleData() {
        // Clear existing sources
        // Add 3-4 sample sources:
        //   - Ordinary Equity: P0=100, D1=5, g=0.08, flotation=0.02, amount=1000000
        //   - Irredeemable Preference: dividend=12, issue=100, flotation=0.01, amount=500000
        //   - Redeemable Debt: face=1000, issue=980, rate=0.10, RV=1000, n=10, flotation=0.02, tax=0.30, amount=1500000
        //   - Bank Loan: amount=800000, rate=0.09, tax=0.30
        // Render all cards
        // Trigger calculation
      }
      
      function resetModule() {
        // Clear state.sources
        // Clear DOM
        // Clear localStorage
        // Destroy chart
      }
      
      function exportCSV() {
        // Create CSV with columns: Source Type, Amount, Cost (%), Weight (%), Weighted Cost (%)
        // Add summary rows: Total Capital, WACC
        // Trigger download
      }
      ```
      
      **Event Handlers:**
      - Add Source button click → addFinancingSource()
      - Remove button click → removeFinancingSource(id)
      - Calculate WACC button → collectSourceInputs(), calculateWACC(), displayResults(), saveToStorage()
      - Weighting method change → recalculate if results exist
      - Load Sample Data button → loadSampleData()
      - Reset button → resetModule()
      - Export CSV button → exportCSV()
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\js\costOfCapital.js`
      
      Verify: Open browser, navigate to Cost of Capital tab, add sources, enter data, calculate WACC, verify all formulas produce correct results, check chart renders.

- [ ] 6. **Implement Capital Budgeting module (js/capitalBudgeting.js)**
      
      **State Management:**
      ```javascript
      const capitalBudgetingState = {
        inputs: {
          initialInvestment: 0,
          projectDuration: 5,
          discountRate: 0,
          taxRate: 0,
          salvageValue: 0,
          arrConvention: 'initial', // 'initial' or 'average'
          maxAcceptablePayback: 0,
          minAcceptableARR: 0
        },
        cashFlows: [], // Array of { year, inflow, expense, depreciation }
        results: null
      };
      ```
      
      **Input Generation:**
      ```javascript
      function generateCashFlowInputs() {
        // Get project duration from input
        // Clear existing cash flow inputs container
        // Create input fields for each year (1 to duration)
        // Each year: Inflow, Operating Expense, Depreciation
        // Store in state.cashFlows
      }
      ```
      
      **Calculation Functions:**
      ```javascript
      function calculateNetCashFlows() {
        // For each year: Net CF = Inflow - Expense
        // After-tax CF = (Net CF - Depreciation) × (1 - Tax Rate) + Depreciation
        // For final year: Add Salvage Value
        // Return array of net cash flows
      }
      
      function calculatePaybackPeriod(initialInvestment, cashFlows) {
        // Calculate cumulative cash flows
        // Find year where cumulative >= initial investment
        // Calculate fractional year:
        //   Fraction = (Investment - Cumulative at previous year) / Cash flow in recovery year
        // Return payback period as decimal years
        // If never recovered, return null
      }
      
      function calculateARR(inputs, cashFlows) {
        // Average Annual Accounting Profit (user provides or calculate from cash flows)
        // If 'initial' convention: Average Investment = Initial Investment
        // If 'average' convention: Average Investment = (Initial + Salvage) / 2
        // ARR = (Average Annual Profit / Average Investment) × 100
        // Return percentage
      }
      
      function calculateDiscountedPaybackPeriod(initialInvestment, cashFlows, discountRate) {
        // Discount each cash flow: PV = CF / (1 + r)^t
        // Calculate cumulative discounted cash flows
        // Find recovery period
        // Return discounted payback period as decimal years or null
      }
      
      function calculateNPV(initialInvestment, cashFlows, discountRate) {
        // NPV = Σ [CFt / (1 + r)^t] - Initial Investment
        // t from 1 to n
        // Return NPV value
      }
      
      function calculateIRR(initialInvestment, cashFlows) {
        // Use bisection method or Newton-Raphson
        // Find rate where NPV = 0
        // Search range: -0.99 to 10.0 (allowing for unusual cases)
        // Tolerance: 0.0001
        // Max iterations: 100
        // If convergence fails, return null
        // Handle multiple sign changes (warn user if detected)
        
        // Bisection implementation:
        let low = -0.99, high = 10.0;
        let mid, npv;
        for (let i = 0; i < 100; i++) {
          mid = (low + high) / 2;
          npv = calculateNPVForRate(initialInvestment, cashFlows, mid);
          if (Math.abs(npv) < 0.01) return mid * 100; // Return as percentage
          if (npv > 0) low = mid;
          else high = mid;
          if (Math.abs(high - low) < 0.0001) return mid * 100;
        }
        return null; // No convergence
      }
      
      function calculateNPVForRate(initialInvestment, cashFlows, rate) {
        // Helper for IRR calculation
        let npv = -initialInvestment;
        for (let t = 0; t < cashFlows.length; t++) {
          npv += cashFlows[t] / Math.pow(1 + rate, t + 1);
        }
        return npv;
      }
      
      function calculatePI(initialInvestment, cashFlows, discountRate) {
        // Calculate PV of future cash inflows
        let pvInflows = 0;
        for (let t = 0; t < cashFlows.length; t++) {
          pvInflows += cashFlows[t] / Math.pow(1 + discountRate, t + 1);
        }
        // PI = PV of Inflows / Initial Investment
        return pvInflows / initialInvestment;
      }
      
      function calculateAllMetrics() {
        // 1. Collect inputs from DOM
        // 2. Calculate net cash flows
        // 3. Calculate all 6 metrics
        // 4. Generate recommendations
        // 5. Store in state.results
        // 6. Return results object
        
        const results = {
          cashFlows: [], // Net cash flows array
          paybackPeriod: 0,
          arr: 0,
          discountedPaybackPeriod: 0,
          npv: 0,
          irr: 0,
          pi: 0,
          recommendations: {
            payback: { accept: false, reason: '' },
            arr: { accept: false, reason: '' },
            npv: { accept: false, reason: '' },
            irr: { accept: false, reason: '' },
            pi: { accept: false, reason: '' },
            overall: { accept: false, reason: '', conflicts: [] }
          },
          yearlyDetails: [] // For table display
        };
        
        // ... calculation logic
        
        return results;
      }
      ```
      
      **Recommendation Logic:**
      ```javascript
      function generateRecommendations(results, inputs) {
        // NPV: Accept if > 0
        // IRR: Accept if > Discount Rate
        // PI: Accept if > 1
        // Payback: Accept if <= Max Acceptable Payback (if provided)
        // ARR: Accept if >= Min Acceptable ARR (if provided)
        
        // Check for conflicts:
        // If NPV, IRR, PI disagree, flag conflicts
        // Overall: Accept if majority accept AND no major red flags
        
        // Return recommendations object with reasons
      }
      ```
      
      **UI Functions:**
      ```javascript
      function initCapitalBudgeting() {
        // Set up event listeners
        // Load from localStorage if exists
      }
      
      function displayResults(results) {
        // Update 6 KPI cards with color coding (green=accept, red=reject)
        // Display overall recommendation prominently
        // Populate yearly details table with:
        //   - Year
        //   - Cash Inflow
        //   - Discount Factor (1 / (1+r)^t)
        //   - Present Value
        //   - Cumulative Cash Flow
        //   - Cumulative Discounted Cash Flow
        // Create/update 3 charts
      }
      
      function createCapitalBudgetingCharts(results) {
        // Chart 1: Annual Cash Flows (Bar chart)
        //   X: Years, Y: Cash Flow amounts
        // Chart 2: Cumulative Cash Flows (Line chart)
        //   Show recovery point
        // Chart 3: Discounted Cash Flows (Line chart)
        //   Compare discounted vs undiscounted cumulative
      }
      
      function loadSampleData() {
        // Sample project:
        //   Initial Investment: 500000
        //   Duration: 5 years
        //   Discount Rate: 12%
        //   Tax Rate: 30%
        //   Salvage Value: 50000
        //   Cash Inflows: [150000, 180000, 200000, 180000, 150000]
        //   Expenses: [30000, 35000, 40000, 35000, 30000]
        //   Depreciation: [90000, 90000, 90000, 90000, 90000]
        //   Max Payback: 4 years
        //   Min ARR: 15%
        // Populate inputs
        // Generate cash flow fields
        // Calculate
      }
      
      function resetModule() {
        // Clear all inputs
        // Clear state
        // Clear localStorage
        // Destroy charts
      }
      
      function exportCSV() {
        // Export yearly details table
        // Add summary section with all metrics
        // Add recommendation
      }
      ```
      
      **Event Handlers:**
      - Generate Cash Flow Inputs button → generateCashFlowInputs()
      - Calculate All Metrics button → calculateAllMetrics(), displayResults(), saveToStorage()
      - Load Sample Data → loadSampleData()
      - Reset → resetModule()
      - Export CSV → exportCSV()
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\js\capitalBudgeting.js`
      
      Verify: Open browser, go to Capital Budgeting tab, load sample data, verify all 6 metrics calculate correctly (manually check NPV, IRR), verify charts render, verify recommendations logic.

- [ ] 7. **Implement Working Capital module (js/workingCapital.js)**
      
      **State Management:**
      ```javascript
      const workingCapitalState = {
        currentAssets: {
          rawMaterial: 0,
          wip: 0,
          finishedGoods: 0,
          tradeReceivables: 0,
          cash: 0,
          other: 0
        },
        currentLiabilities: {
          tradePayables: 0,
          outstandingWages: 0,
          outstandingExpenses: 0,
          shortTermBorrowings: 0,
          other: 0
        },
        operatingInfo: {
          annualRawMaterialConsumption: 0,
          annualProductionCost: 0,
          annualCOGS: 0,
          annualCreditSales: 0,
          annualCreditPurchases: 0,
          workingDaysPerYear: 365
        },
        results: null
      };
      ```
      
      **Calculation Functions:**
      ```javascript
      function calculateWorkingCapital() {
        // 1. Calculate totals
        const totalCurrentAssets = sum(Object.values(state.currentAssets));
        const totalCurrentLiabilities = sum(Object.values(state.currentLiabilities));
        
        // 2. Gross Working Capital = Total Current Assets
        const grossWC = totalCurrentAssets;
        
        // 3. Net Working Capital = Current Assets - Current Liabilities
        const netWC = totalCurrentAssets - totalCurrentLiabilities;
        
        // 4. Current Ratio = Current Assets / Current Liabilities
        const currentRatio = safeDiv(totalCurrentAssets, totalCurrentLiabilities);
        
        // 5. Holding Periods (in days):
        
        // Raw Material Holding Period = (Raw Material Inventory / Annual Raw Material Consumption) × Working Days
        const rawMaterialPeriod = (state.currentAssets.rawMaterial / state.operatingInfo.annualRawMaterialConsumption) * state.operatingInfo.workingDaysPerYear;
        
        // WIP Holding Period = (WIP / Annual Production Cost) × Working Days
        const wipPeriod = (state.currentAssets.wip / state.operatingInfo.annualProductionCost) * state.operatingInfo.workingDaysPerYear;
        
        // Finished Goods Holding Period = (Finished Goods / Annual COGS) × Working Days
        const finishedGoodsPeriod = (state.currentAssets.finishedGoods / state.operatingInfo.annualCOGS) * state.operatingInfo.workingDaysPerYear;
        
        // Total Inventory Holding Period
        const inventoryHoldingPeriod = rawMaterialPeriod + wipPeriod + finishedGoodsPeriod;
        
        // Debtors Collection Period = (Trade Receivables / Annual Credit Sales) × Working Days
        const debtorsCollectionPeriod = (state.currentAssets.tradeReceivables / state.operatingInfo.annualCreditSales) * state.operatingInfo.workingDaysPerYear;
        
        // Creditors Payment Period = (Trade Payables / Annual Credit Purchases) × Working Days
        const creditorsPaymentPeriod = (state.currentLiabilities.tradePayables / state.operatingInfo.annualCreditPurchases) * state.operatingInfo.workingDaysPerYear;
        
        // 6. Operating Cycle = Inventory Holding Period + Debtors Collection Period
        const operatingCycle = inventoryHoldingPeriod + debtorsCollectionPeriod;
        
        // 7. Cash Conversion Cycle = Operating Cycle - Creditors Payment Period
        const cashConversionCycle = operatingCycle - creditorsPaymentPeriod;
        
        const results = {
          grossWC,
          netWC,
          currentRatio,
          rawMaterialPeriod,
          wipPeriod,
          finishedGoodsPeriod,
          inventoryHoldingPeriod,
          debtorsCollectionPeriod,
          creditorsPaymentPeriod,
          operatingCycle,
          cashConversionCycle,
          totalCurrentAssets,
          totalCurrentLiabilities,
          recommendations: []
        };
        
        return results;
      }
      ```
      
      **Recommendation Engine:**
      ```javascript
      function generateRecommendations(results) {
        const recommendations = [];
        
        // Current Ratio Analysis
        if (results.currentRatio < 1) {
          recommendations.push({
            severity: 'critical',
            metric: 'Current Ratio',
            value: results.currentRatio,
            message: 'Current ratio is below 1.0, indicating potential liquidity issues. Consider increasing current assets or reducing short-term liabilities.',
            icon: 'alert-triangle'
          });
        } else if (results.currentRatio < 1.5) {
          recommendations.push({
            severity: 'warning',
            metric: 'Current Ratio',
            value: results.currentRatio,
            message: 'Current ratio is below the ideal range (1.5-2.0). Monitor liquidity closely.',
            icon: 'alert-circle'
          });
        } else if (results.currentRatio > 3) {
          recommendations.push({
            severity: 'info',
            metric: 'Current Ratio',
            value: results.currentRatio,
            message: 'Current ratio is very high, suggesting excess liquidity. Consider deploying idle assets productively.',
            icon: 'info'
          });
        }
        
        // Inventory Holding Period
        if (results.inventoryHoldingPeriod > 90) {
          recommendations.push({
            severity: 'warning',
            metric: 'Inventory Holding Period',
            value: results.inventoryHoldingPeriod,
            message: 'High inventory holding period. Consider implementing Just-In-Time (JIT) inventory management and reviewing slow-moving stock.',
            icon: 'package'
          });
        }
        
        // Debtors Collection Period
        if (results.debtorsCollectionPeriod > 60) {
          recommendations.push({
            severity: 'warning',
            metric: 'Debtors Collection Period',
            value: results.debtorsCollectionPeriod,
            message: 'Debtors are taking too long to pay. Tighten credit policies, follow up on overdue accounts, and consider early payment discounts.',
            icon: 'users'
          });
        } else if (results.debtorsCollectionPeriod < 15) {
          recommendations.push({
            severity: 'info',
            metric: 'Debtors Collection Period',
            value: results.debtorsCollectionPeriod,
            message: 'Excellent collection efficiency. Ensure credit policies support sales growth.',
            icon: 'check-circle'
          });
        }
        
        // Creditors Payment Period
        if (results.creditorsPaymentPeriod < 30) {
          recommendations.push({
            severity: 'info',
            metric: 'Creditors Payment Period',
            value: results.creditorsPaymentPeriod,
            message: 'Short creditor payment period. Negotiate extended payment terms with suppliers to improve cash flow.',
            icon: 'briefcase'
          });
        }
        
        // Cash Conversion Cycle
        if (results.cashConversionCycle > 90) {
          recommendations.push({
            severity: 'critical',
            metric: 'Cash Conversion Cycle',
            value: results.cashConversionCycle,
            message: 'Long cash conversion cycle. Focus on reducing inventory, speeding up collections, and extending payables.',
            icon: 'clock'
          });
        } else if (results.cashConversionCycle < 30) {
          recommendations.push({
            severity: 'success',
            metric: 'Cash Conversion Cycle',
            value: results.cashConversionCycle,
            message: 'Efficient cash conversion cycle. Maintain current working capital management practices.',
            icon: 'thumbs-up'
          });
        }
        
        // Net Working Capital
        if (results.netWC < 0) {
          recommendations.push({
            severity: 'critical',
            metric: 'Net Working Capital',
            value: results.netWC,
            message: 'Negative net working capital indicates potential insolvency risk. Urgent action required to improve liquidity position.',
            icon: 'x-circle'
          });
        }
        
        return recommendations;
      }
      ```
      
      **UI Functions:**
      ```javascript
      function initWorkingCapital() {
        // Set up event listeners
        // Load from localStorage
      }
      
      function displayResults(results) {
        // Update 11 KPI cards
        // Display recommendations with color-coded severity
        // Populate metrics table
        // Create/update 3 charts
      }
      
      function createWorkingCapitalCharts(results, state) {
        // Chart 1: Current Assets vs Current Liabilities (Grouped Bar)
        //   Two bars side by side showing totals
        //   Or breakdown by component
        
        // Chart 2: Working Capital Components (Horizontal Bar)
        //   Show breakdown of current assets and liabilities
        
        // Chart 3: Operating Cycle Breakdown (Stacked Bar or Waterfall)
        //   Show: Raw Material Period + WIP Period + Finished Goods Period + Debtors Period - Creditors Period = CCC
        //   Visual representation of cycle components
      }
      
      function loadSampleData() {
        // Sample working capital scenario:
        // Current Assets:
        //   Raw Material: 200000
        //   WIP: 150000
        //   Finished Goods: 300000
        //   Trade Receivables: 500000
        //   Cash: 100000
        //   Other: 50000
        // Current Liabilities:
        //   Trade Payables: 350000
        //   Outstanding Wages: 50000
        //   Outstanding Expenses: 30000
        //   Short-term Borrowings: 200000
        //   Other: 20000
        // Operating Info:
        //   Annual Raw Material Consumption: 2400000
        //   Annual Production Cost: 3600000
        //   Annual COGS: 4800000
        //   Annual Credit Sales: 6000000
        //   Annual Credit Purchases: 2800000
        //   Working Days: 365
        // Populate all inputs
        // Calculate
      }
      
      function resetModule() {
        // Clear all inputs
        // Clear state
        // Clear localStorage
        // Destroy charts
      }
      
      function exportCSV() {
        // Export all metrics
        // Export current assets and liabilities breakdown
        // Export recommendations
      }
      ```
      
      **Event Handlers:**
      - Calculate Working Capital button → collectInputs(), calculateWorkingCapital(), generateRecommendations(), displayResults(), saveToStorage()
      - Load Sample Data → loadSampleData()
      - Reset → resetModule()
      - Export CSV → exportCSV()
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\js\workingCapital.js`
      
      Verify: Open browser, go to Working Capital tab, load sample data, verify all 11 calculations are correct, verify recommendations appear dynamically based on thresholds, verify charts render correctly.

- [ ] 8. **Implement main app controller (js/app.js)**
      
      This is the application entry point that orchestrates all modules.
      
      **Functions:**
      ```javascript
      // Tab Navigation
      function initNavigation() {
        const navButtons = document.querySelectorAll('.nav-item');
        const tabPanels = document.querySelectorAll('.tab-panel');
        
        navButtons.forEach(button => {
          button.addEventListener('click', () => {
            // Remove active class from all buttons and panels
            navButtons.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));
            
            // Add active to clicked button
            button.classList.add('active');
            
            // Show corresponding panel
            const targetTab = button.getAttribute('data-tab');
            document.getElementById(targetTab).classList.add('active');
            
            // Save current tab to localStorage
            saveToStorage('finsight_active_tab', targetTab);
          });
        });
        
        // Load last active tab
        const lastTab = loadFromStorage('finsight_active_tab');
        if (lastTab) {
          const targetButton = document.querySelector(`[data-tab="${lastTab}"]`);
          if (targetButton) targetButton.click();
        }
      }
      
      // Initialize all modules
      function initializeApp() {
        console.log('FinSight Dashboard initializing...');
        
        // Initialize Lucide icons
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
        
        // Initialize navigation
        initNavigation();
        
        // Initialize each module
        if (typeof initCostOfCapital === 'function') {
          initCostOfCapital();
        }
        if (typeof initCapitalBudgeting === 'function') {
          initCapitalBudgeting();
        }
        if (typeof initWorkingCapital === 'function') {
          initWorkingCapital();
        }
        
        console.log('FinSight Dashboard ready.');
      }
      
      // Run on DOM ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeApp);
      } else {
        initializeApp();
      }
      ```
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\js\app.js`
      
      Verify: Open index.html, verify tab navigation works, verify all modules initialize without errors, verify localStorage persists active tab.

- [ ] 9. **Create README documentation (README.md)**
      
      Write comprehensive project documentation:
      
      **Sections:**
      1. Project Title and Description
      2. Features Overview (list all 3 modules)
      3. Technologies Used
      4. Project Structure (file tree)
      5. Installation Instructions (just open index.html)
      6. Usage Guide:
         - How to use Cost of Capital calculator
         - How to use Capital Budgeting calculator
         - How to use Working Capital calculator
         - How to use Load Sample Data
         - How to export CSV
      7. Financial Formulas Reference:
         - Document all formulas used in each module
         - Explain calculation methodology
      8. LocalStorage Schema
      9. Browser Compatibility (Chrome, Firefox, Edge, Safari)
      10. Future Enhancements (optional)
      11. License (MIT or appropriate for college project)
      12. Credits
      
      Files: `c:\Users\lenovo\Downloads\project-finance\finsight\README.md`
      
      Verify: Read through README, ensure it accurately describes the application and provides clear usage instructions.

- [ ] 10. **Final integration testing and bug fixes**
      
      Perform comprehensive testing:
      
      **Test Cases:**
      1. Load each module, verify UI renders correctly
      2. Test Cost of Capital:
         - Add all 7 source types
         - Enter various input combinations
         - Verify cost calculations match manual calculations
         - Verify WACC formula
         - Test with zero/negative values (should show errors)
         - Verify chart updates
         - Test CSV export
         - Test LocalStorage persistence (refresh page)
      3. Test Capital Budgeting:
         - Test with different project durations (1, 5, 10, 20 years)
         - Verify all 6 metrics calculate correctly
         - Manually verify NPV calculation
         - Verify IRR converges (test with known IRR scenarios)
         - Test edge cases: all positive cash flows, all negative, mixed
         - Verify recommendation logic handles conflicts
         - Test charts render correctly
         - Test CSV export
         - Test LocalStorage
      4. Test Working Capital:
         - Enter various working capital scenarios
         - Verify all 11 calculations
         - Test recommendation engine with different threshold crossings
         - Verify charts
         - Test CSV export
         - Test LocalStorage
      5. Cross-browser testing (Chrome, Firefox, Edge)
      6. Responsive design testing (desktop, tablet, mobile)
      7. Error handling:
         - Invalid inputs (negative, non-numeric)
         - Division by zero scenarios
         - Empty required fields
      8. Performance:
         - Large number of sources in Cost of Capital
         - Long project durations in Capital Budgeting
         - Chart rendering performance
      
      **Fix any issues found:**
      - NaN/Infinity display bugs
      - Formula errors
      - UI glitches
      - Chart rendering issues
      - LocalStorage bugs
      - Export CSV formatting
      
      Files: All files may need adjustments based on testing findings
      
      Verify: Complete all test cases, document any known limitations, ensure application is production-ready for college project submission.

---

## Technical Specifications

### CSS Architecture Details

**Layout:**
- CSS Grid for app-container: `grid-template-columns: var(--sidebar-width) 1fr`
- Flexbox for components: nav items, KPI cards, forms
- Sticky header: `position: sticky; top: 0;`
- Scrollable main content: `overflow-y: auto; height: calc(100vh - var(--header-height))`

**Component Classes:**
- `.kpi-card`: White card with shadow, padding 1.5rem, border-radius 8px
- `.source-card`, `.cash-flow-row`: Similar card styling with borders
- `.btn-primary`: Blue background, white text, hover darker
- `.btn-secondary`: Gray background
- `.btn-danger`: Red background
- `.input-group`: Margin bottom 1rem, label font-weight 500
- `.table`: Striped rows (nth-child even), border-collapse, full width
- `.recommendation-item`: Flex with icon, severity color (green/yellow/red)
- `.chart-container`: Max height 400px, padding, background white

**Responsive Breakpoints:**
- 1024px: Adjust padding
- 768px: Stack two-column layouts, collapse sidebar
- 480px: Reduce font sizes, stack KPI cards

### JavaScript Module Structure

**utils.js:**
- Formatting functions (currency, percentage, number)
- Validation functions
- LocalStorage wrapper
- CSV export utility
- DOM helpers
- Math utilities

**charts.js:**
- Chart.js wrapper functions
- Chart registry (store instances)
- Create/update/destroy methods for each chart type
- Consistent color palette

**costOfCapital.js:**
- State object
- Source management (add/remove/render)
- Cost calculation functions (one per source type)
- WACC calculation
- UI rendering
- Event handlers
- Sample data loader

**capitalBudgeting.js:**
- State object
- Cash flow input generation
- Six calculation functions (Payback, ARR, Discounted Payback, NPV, IRR, PI)
- IRR bisection method
- Recommendation engine
- UI rendering
- Chart creation
- Event handlers
- Sample data loader

**workingCapital.js:**
- State object
- Working capital calculation (11 metrics)
- Recommendation engine with dynamic thresholds
- UI rendering
- Chart creation
- Event handlers
- Sample data loader

**app.js:**
- Navigation controller
- Module initialization orchestration
- Lucide icon initialization
- Global error handler (optional)

### Chart.js Configurations

**All Charts Common Config:**
```javascript
{
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' },
    tooltip: { callbacks: { label: formatCurrencyCallback } }
  }
}
```

**Doughnut Chart (Capital Structure):**
- Type: 'doughnut'
- Colors: 6-color palette
- Cutout: 60%
- Data: amounts or weights

**Bar Chart (Annual Cash Flows):**
- Type: 'bar'
- X-axis: Years
- Y-axis: Currency ticks
- Single dataset

**Line Chart (Cumulative/Discounted CF):**
- Type: 'line'
- Fill: true (area under line)
- Tension: 0.4 (smooth curves)
- Two datasets for comparison

**Grouped Bar (Assets vs Liabilities):**
- Type: 'bar'
- Two datasets side by side
- Different colors

**Horizontal Bar (WC Components):**
- Type: 'bar'
- indexAxis: 'y'
- Multiple bars for each component

**Stacked Bar (Operating Cycle):**
- Type: 'bar'
- Stacked: true
- Show build-up of cycle components

### LocalStorage Schema

**Keys:**
- `finsight_active_tab`: String (tab ID)
- `finsight_cost_of_capital`: JSON object with sources, weightingMethod
- `finsight_capital_budgeting`: JSON object with inputs, cashFlows
- `finsight_working_capital`: JSON object with currentAssets, currentLiabilities, operatingInfo

**Save Triggers:**
- After successful calculation
- On module-specific actions (add/remove source)
- On tab switch

**Load Triggers:**
- On module initialization
- On page load

### Sample Data Values

**Cost of Capital:**
- Ordinary Equity: P0=100, D1=5, g=8%, flotation=2%, amount=1000000
- Irredeemable Preference: dividend=12, issue=100, flotation=1%, amount=500000
- Redeemable Debt: face=1000, issue=980, rate=10%, RV=1000, n=10, flotation=2%, tax=30%, amount=1500000
- Bank Loan: amount=800000, rate=9%, tax=30%
- Expected WACC: ~9.5% (approximate)

**Capital Budgeting:**
- Initial Investment: 500000
- Duration: 5 years
- Discount Rate: 12%
- Tax Rate: 30%
- Salvage: 50000
- Cash Inflows: [150000, 180000, 200000, 180000, 150000]
- Expenses: [30000, 35000, 40000, 35000, 30000]
- Depreciation: [90000, 90000, 90000, 90000, 90000]
- Expected NPV: Positive (project acceptable)
- Expected IRR: ~16-18%

**Working Capital:**
- Current Assets: Total ~1300000
- Current Liabilities: Total ~650000
- Net WC: 650000
- Current Ratio: 2.0
- Operating Cycle: ~90-120 days
- Cash Conversion Cycle: ~60-90 days

### CSV Export Formats

**Cost of Capital CSV:**
```
Source Type,Amount (₹),Cost (%),Weight (%),Weighted Cost (%)
Ordinary Equity,1000000,13.00,27.03,3.51
...
Total Capital,3700000,,,
WACC,,,9.47,
```

**Capital Budgeting CSV:**
```
Year,Cash Inflow (₹),Operating Expense (₹),Depreciation (₹),Net Cash Flow (₹),Discount Factor,Present Value (₹),Cumulative CF (₹),Cumulative Discounted CF (₹)
1,150000,30000,90000,120000,0.8929,107148,120000,107148
...
Summary,,,,,,,
NPV (₹),75234,,,,,
IRR (%),17.45,,,,,
```

**Working Capital CSV:**
```
Metric,Value
Gross Working Capital (₹),1300000
Net Working Capital (₹),650000
Current Ratio,2.00
...
Recommendations:
"Current ratio is healthy at 2.00..."
```

### Edge Cases and Error Handling

**General:**
- Always validate numeric inputs before calculations
- Display user-friendly error messages (not "NaN")
- Prevent division by zero (use safeDiv utility)
- Handle empty required fields (highlight in red)
- Validate percentage inputs (0-100 range)
- Validate that amounts are positive

**Cost of Capital:**
- Warn if total weights don't equal 100% (but allow small variance due to floating point)
- Handle flotation cost > 100% (error)
- Handle negative growth rate (possible, but warn user)

**Capital Budgeting:**
- IRR may not converge: Display "IRR could not be calculated" with explanation
- Multiple sign changes in cash flows: Warn user of potential multiple IRRs
- Payback never achieved: Display "Not recovered within project life"
- Negative NPV with positive IRR: Highlight the conflict in recommendations

**Working Capital:**
- Division by zero in period calculations: Show "N/A" or "Insufficient data"
- Negative working capital: Critical warning in recommendations
- Very high ratios (e.g., current ratio > 10): Flag as potential inefficiency

**Chart Rendering:**
- If no data, display "No data to display" message instead of empty chart
- Destroy old chart before creating new one (prevent memory leak)
- Handle very large numbers in charts (use abbreviated notation: K, M)

### Browser Compatibility

**Target Browsers:**
- Chrome 90+ (primary)
- Firefox 88+
- Edge 90+
- Safari 14+

**Features to Check:**
- CSS Grid and Flexbox: Fully supported
- LocalStorage: Fully supported
- Chart.js v4: Requires modern browser
- Lucide Icons: CDN with fallback
- ES6 syntax: Use const/let, arrow functions, template literals

**Polyfills:**
- Not required for target browsers
- If broader support needed, add polyfills for Promise, fetch

### Performance Considerations

- Debounce input changes if real-time calculation is added
- Limit project duration to 20 years (prevent excessive DOM elements)
- Destroy charts before recreating (prevent memory leaks)
- Use DocumentFragment for batch DOM updates (if adding many source cards)
- Minimize localStorage writes (only on explicit save/calculate actions)

### Accessibility (WCAG Compliance)

- Use semantic HTML (header, main, nav, aside, section)
- Label all form inputs with <label> and proper for attribute
- ARIA labels for icon-only buttons
- Keyboard navigation support (tab order, focus states)
- Color contrast ratios meet WCAG AA (4.5:1 for text)
- Don't rely solely on color for information (use icons + text)
- Alt text for any images (if added)

---

## Project Completion Checklist

- [ ] All 7 files created
- [ ] All financial formulas implemented and tested
- [ ] All 7+ charts rendering correctly
- [ ] LocalStorage persistence working
- [ ] CSV export functioning for all modules
- [ ] Sample data loads correctly in all modules
- [ ] Responsive design works on mobile and desktop
- [ ] Error handling prevents NaN/Infinity display
- [ ] All calculations verified against manual computation
- [ ] Cross-browser testing completed
- [ ] README documentation complete
- [ ] No console errors on page load
- [ ] Professional UI matches requirements (modern, clean, SaaS-style)
- [ ] All recommendations are dynamic and data-driven

---

## Implementation Notes

This is a comprehensive implementation plan for a production-ready financial dashboard. The application is fully self-contained (no backend required) and suitable for a college-level Financial Management project demonstration.

**Key Success Factors:**
1. Mathematical accuracy in all formulas
2. Robust error handling (never show NaN or Infinity)
3. Clear, professional UI with good UX
4. Complete functionality (no placeholders)
5. Proper data persistence
6. Comprehensive testing before submission

**Estimated Implementation Time:** 12-16 hours for a skilled developer

**Priority Order:**
1. HTML structure and CSS (steps 1-2)
2. Utilities and charts foundation (steps 3-4)
3. Individual modules (steps 5-7)
4. Integration and testing (steps 8-10)

The implementer should follow steps sequentially, verifying each step before proceeding to the next.
