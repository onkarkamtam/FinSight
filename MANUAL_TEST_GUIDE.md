# FinSight Dashboard - Manual Testing Guide

This guide provides step-by-step instructions to manually verify all calculations in the browser.

---

## 🧪 Test Environment Setup

1. Open `c:\Users\lenovo\Downloads\project-finance\finsight\index.html` in your browser
2. Open Browser Console (F12) for any error checking
3. Have a calculator ready for verification
4. Follow tests in order

---

## Test Suite 1: COST OF CAPITAL & WACC

### Test 1.1: Ordinary Equity Shares (Dividend Growth Model)

**Steps:**
1. Click "Cost of Capital & WACC" tab
2. Click "Add Source" dropdown → Select "Ordinary Equity Shares"
3. Enter values:
   - Current Market Price (P₀): `100`
   - Expected Dividend (D₁): `5`
   - Dividend Growth Rate (g): `8`
   - Flotation Cost: `2`
   - Amount Raised: `1000000`
4. Click "Calculate WACC"

**Expected Result:**
- Cost of Equity: **13.10%** (approximately)
- Calculation: (5 / 98) + 0.08 = 0.051 + 0.08 = 0.131 = 13.10%
- Net Proceeds = 100 × (1 - 0.02) = 98

**✅ PASS if:** Cost shown is 13.10% ± 0.05%

---

### Test 1.2: Redeemable Debentures (Critical Tax Shield Test)

**Steps:**
1. Add new source: "Redeemable Debentures"
2. Enter values:
   - Face Value: `1000`
   - Issue Price: `980`
   - Annual Interest Rate: `10`
   - Flotation Cost: `2`
   - Redemption Value: `1000`
   - Maturity (Years): `10`
   - Corporate Tax Rate: `30`
   - Amount Raised: `1500000`

**Expected Result:**
- After-Tax Cost of Debt: **7.54%** (approximately)
- Manual calculation:
  - Net Proceeds = 980 × 0.98 = 960.4
  - Interest = 1000 × 0.10 = 100
  - After-tax interest = 100 × 0.7 = 70
  - Capital gain = (1000 - 960.4) / 10 = 3.96
  - Numerator = 70 + 3.96 = 73.96
  - Denominator = (1000 + 960.4) / 2 = 980.2
  - Kd = 73.96 / 980.2 = 7.545%

**✅ PASS if:** Cost shown is 7.54% ± 0.05%

**🔍 Key Check:** Tax shield (30%) applies ONLY to interest (100 → 70), NOT to capital repayment (3.96 stays as is)

---

### Test 1.3: Complete WACC

**Steps:**
1. Keep the two sources above
2. Add "Irredeemable Preference Shares":
   - Annual Preference Dividend: `12`
   - Issue Price: `100`
   - Flotation Cost: `1`
   - Amount Raised: `500000`
3. Click "Calculate WACC"

**Expected Results:**
- Total Capital: **₹30,00,000**
- Cost of Equity: **~4.37%** (weighted)
- Cost of Preference: **~2.02%** (weighted)
- Cost of Debt: **~3.77%** (weighted)
- **WACC: ~10.16%**

**Manual Verification:**
- Equity weight: 1M / 3M = 33.33%
- Preference weight: 0.5M / 3M = 16.67%
- Debt weight: 1.5M / 3M = 50%
- WACC = (0.3333 × 13.10) + (0.1667 × 12.12) + (0.50 × 7.54) = 10.16%

**✅ PASS if:** WACC is between 10.00% - 10.30%

---

## Test Suite 2: CAPITAL BUDGETING

### Test 2.1: Use Sample Data

**Steps:**
1. Click "Capital Budgeting" tab
2. Click "Load Sample Data" button
3. Click "Calculate All Metrics"

**Expected Results:**
| Metric | Expected Value | Tolerance |
|--------|---------------|-----------|
| Payback Period | ~2.9 years | ±0.1 |
| ARR | 27.27% | ±0.5% |
| Discounted Payback | ~3.9 years | ±0.2 |
| NPV | ₹200,000 - ₹300,000 | ±50K |
| IRR | 20% - 24% | ±2% |
| PI | 1.20 - 1.30 | ±0.05 |

**✅ PASS if:** All values within tolerance

---

### Test 2.2: Manual Payback Calculation

**Steps:**
1. Reset Capital Budgeting (clear sample data)
2. Enter:
   - Initial Investment: `1000000`
   - Project Duration: `5`
   - Discount Rate: `12`
   - Tax Rate: `30`
3. Set cash flows for each year:
   - Year 1: Inflow: `300000`, Expense: `0`, Depreciation: `0`
   - Year 2: Inflow: `350000`, Expense: `0`, Depreciation: `0`
   - Year 3: Inflow: `400000`, Expense: `0`, Depreciation: `0`
   - Year 4: Inflow: `350000`, Expense: `0`, Depreciation: `0`
   - Year 5: Inflow: `300000`, Expense: `0`, Depreciation: `0`
4. Leave other fields at 0
5. Click "Calculate All Metrics"

**Expected Payback:**
- Cumulative Year 1: 300,000
- Cumulative Year 2: 650,000
- Cumulative Year 3: 1,050,000 (recovered!)
- Fraction in Year 3: (1,000,000 - 650,000) / 400,000 = 0.875
- **Payback Period: 2.875 years**

**✅ PASS if:** Displayed payback is 2.87 or 2.88 years

---

### Test 2.3: IRR Verification

**Using same data as Test 2.2 above:**

**Expected IRR:** Between 22% - 24%

**Manual Check at 22%:**
- PV Year 1: 300,000 / 1.22 = 245,902
- PV Year 2: 350,000 / 1.22² = 235,243
- PV Year 3: 400,000 / 1.22³ = 220,074
- PV Year 4: 350,000 / 1.22⁴ = 158,088
- PV Year 5: 300,000 / 1.22⁵ = 112,139
- Total PV: 971,446
- NPV @ 22%: 971,446 - 1,000,000 = **-28,554** (negative)

**Manual Check at 20%:**
- Total PV @ 20%: ~1,020,000
- NPV @ 20%: **+20,000** (positive)

**IRR is between 20% and 22%, closer to 20%**

**✅ PASS if:** IRR shown is between 19% - 23%

---

### Test 2.4: NPV Calculation

**Using same data:**

**Manual NPV @ 12%:**
- PV Year 1: 300,000 / 1.12 = 267,857
- PV Year 2: 350,000 / 1.12² = 279,134
- PV Year 3: 400,000 / 1.12³ = 284,710
- PV Year 4: 350,000 / 1.12⁴ = 222,479
- PV Year 5: 300,000 / 1.12⁵ = 170,235
- Total PV: 1,224,415
- **NPV: 1,224,415 - 1,000,000 = ₹224,415**

**✅ PASS if:** NPV displayed is ₹220,000 - ₹230,000

---

### Test 2.5: ARR with Both Conventions

**Steps:**
1. Keep same data as above
2. Add: Average Annual Profit: `150000`
3. Add: Salvage Value: `100000`
4. Test Convention 1: Select "Initial Investment" radio button
5. Calculate
6. Note ARR value
7. Test Convention 2: Select "Average Investment" radio button
8. Calculate again

**Expected Results:**
- **Convention 1 (Initial):** 150,000 / 1,000,000 = **15.00%**
- **Convention 2 (Average):** 150,000 / 550,000 = **27.27%**
  - Average Investment = (1,000,000 + 100,000) / 2 = 550,000

**✅ PASS if:** Both values match expected ±0.5%

---

### Test 2.6: Recommendation Logic

**Steps:**
1. Using data from Test 2.2
2. Set thresholds:
   - Max Acceptable Payback: `3` years
   - Min Acceptable ARR: `15` %
3. Calculate

**Expected Recommendations:**
- Payback (2.875 < 3): **ACCEPT** ✓
- ARR (depends on convention): If >15%, **ACCEPT** ✓
- NPV (positive): **ACCEPT** ✓
- IRR (>12%): **ACCEPT** ✓
- PI (>1): **ACCEPT** ✓
- Overall: **ACCEPT PROJECT** ✓

**✅ PASS if:** All badges show ACCEPT, overall recommendation is ACCEPT

---

### Test 2.7: No Threshold Behavior

**Steps:**
1. Reset form
2. Enter data WITHOUT setting max payback or min ARR (leave at 0)
3. Calculate

**Expected:**
- Payback badge: **N/A** (neutral, not REJECT)
- ARR badge: **N/A** (neutral, not REJECT)
- NPV, IRR, PI badges: Show ACCEPT or REJECT based on values

**✅ PASS if:** Payback and ARR show N/A badges, not REJECT

---

## Test Suite 3: WORKING CAPITAL MANAGEMENT

### Test 3.1: Use Sample Data

**Steps:**
1. Click "Working Capital" tab
2. Click "Load Sample Data"
3. Click "Calculate Working Capital"

**Expected Results:**
| Metric | Expected Range |
|--------|---------------|
| Gross WC | ₹32,00,000 - ₹34,00,000 |
| Net WC | ₹15,00,000 - ₹17,00,000 |
| Current Ratio | 1.90 - 2.00 |
| RM Holding Period | 28 - 32 days |
| Debtors Collection | 28 - 32 days |
| Creditors Payment | 45 - 50 days |
| Operating Cycle | 100 - 105 days |
| Cash Conversion Cycle | 50 - 60 days |

**✅ PASS if:** All values within ranges

---

### Test 3.2: Manual Working Capital Calculation

**Steps:**
1. Reset Working Capital
2. Enter Current Assets:
   - Raw Material Inventory: `500000`
   - WIP: `300000`
   - Finished Goods: `800000`
   - Trade Receivables: `1200000`
   - Cash: `400000`
   - Other CA: `100000`
3. Enter Current Liabilities:
   - Trade Payables: `900000`
   - Outstanding Wages: `150000`
   - Outstanding Expenses: `100000`
   - Short-term Borrowings: `500000`
   - Other CL: `50000`
4. Calculate

**Manual Verification:**
- **Total CA:** 500K + 300K + 800K + 1200K + 400K + 100K = **₹33,00,000**
- **Total CL:** 900K + 150K + 100K + 500K + 50K = **₹17,00,000**
- **GWC:** ₹33,00,000
- **NWC:** 33,00,000 - 17,00,000 = **₹16,00,000**
- **Current Ratio:** 33,00,000 / 17,00,000 = **1.94**

**✅ PASS if:** All three values match exactly

---

### Test 3.3: Holding Period Calculations

**Using same data, add Operating Information:**
- Annual RM Consumption: `6000000`
- Annual Production Cost: `8000000`
- Annual COGS: `10000000`
- Annual Credit Sales: `15000000`
- Annual Credit Purchases: `7000000`
- Working Days: `365`

**Manual Calculations:**

**RM Holding Period:**
- Formula: (500,000 / 6,000,000) × 365
- = 0.0833 × 365 = **30.42 days**

**WIP Period:**
- Formula: (300,000 / 8,000,000) × 365
- = 0.0375 × 365 = **13.69 days**

**FG Period:**
- Formula: (800,000 / 10,000,000) × 365
- = 0.08 × 365 = **29.20 days**

**Debtors Collection:**
- Formula: (1,200,000 / 15,000,000) × 365
- = 0.08 × 365 = **29.20 days**

**Creditors Payment:**
- Formula: (900,000 / 7,000,000) × 365
- = 0.1286 × 365 = **46.93 days**

**Operating Cycle:**
- 30.42 + 13.69 + 29.20 + 29.20 = **102.51 days**

**Cash Conversion Cycle:**
- 102.51 - 46.93 = **55.58 days**

**✅ PASS if:** All values match ±0.5 days

---

### Test 3.4: Zero Division Safety

**Steps:**
1. Reset Working Capital
2. Enter Current Assets: `1000000`
3. Enter Current Liabilities: `0` (all fields)
4. Enter Operating Info with zeros:
   - Annual RM Consumption: `0`
   - Annual COGS: `0`
   - etc.
5. Click Calculate

**Expected Behavior:**
- Current Ratio: **0.00** (not Infinity or error)
- All holding periods: **0.0 days** (not NaN or Infinity)
- No JavaScript errors in console
- Application remains functional

**✅ PASS if:** 
- No error messages
- No NaN or Infinity displayed
- No console errors
- Reset button still works

---

### Test 3.5: Recommendation Triggers

**Test High Debtors Period:**
1. Set Trade Receivables: `5000000`
2. Set Annual Credit Sales: `15000000`
3. Calculate
4. Expected Debtors Period: (5M / 15M) × 365 = **121.67 days**
5. Should trigger warning: "Debtors collection period is 122 days..."

**Test Low Current Ratio:**
1. Set CA Total: `800000`
2. Set CL Total: `1000000`
3. Calculate
4. Expected Current Ratio: **0.80**
5. Should trigger critical alert: "Current ratio is below 1.0"

**Test Negative CCC:**
1. Set very high Trade Payables relative to other values
2. Make Creditors Payment Period > Operating Cycle
3. Should trigger success message: "Negative cash conversion cycle indicates suppliers are financing operations"

**✅ PASS if:** Appropriate recommendation messages appear for each scenario

---

## Test Suite 4: APPLICATION FEATURES

### Test 4.1: LocalStorage Persistence

**Steps:**
1. Enter data in Cost of Capital module
2. Add 2-3 financing sources with values
3. Close browser tab
4. Reopen `index.html`
5. Navigate to Cost of Capital tab

**Expected:** All financing sources and their values are restored

**✅ PASS if:** Data persists across browser sessions

---

### Test 4.2: CSV Export

**Steps:**
1. Calculate WACC (with data)
2. Click "Export to CSV"
3. Check downloaded file

**Expected:**
- File named: `wacc-calculation.csv`
- Contains headers: Source Type, Amount, Cost (%), Weight (%), Weighted Cost (%)
- Contains all financing sources
- Values are properly formatted

**✅ PASS if:** CSV file opens in Excel/Calc with proper data

---

### Test 4.3: Reset Functionality

**Steps:**
1. Enter data in any module
2. Calculate results
3. Click "Reset" button
4. Confirm dialog

**Expected:**
- All input fields cleared
- All result cards show 0 or empty
- Charts destroyed/hidden
- LocalStorage cleared
- Ready for new data

**✅ PASS if:** Complete reset with no residual data

---

### Test 4.4: Chart Rendering

**Steps:**
1. Load sample data for each module
2. Calculate
3. Scroll to charts section

**Expected Charts:**
- **Cost of Capital:** Doughnut chart showing capital structure
- **Capital Budgeting:** 3 charts (annual, cumulative, discounted cash flows)
- **Working Capital:** 3 charts (CA vs CL, composition, cycle breakdown)

**✅ PASS if:** 
- All charts render without errors
- Charts are visible and properly labeled
- Colors are distinct
- Legends are readable

---

### Test 4.5: Responsive Design

**Steps:**
1. Open application in browser
2. Press F12, toggle device toolbar
3. Test various screen sizes:
   - Desktop: 1920×1080
   - Tablet: 768×1024
   - Mobile: 375×667
4. Check all three tabs

**✅ PASS if:**
- Layout adapts to screen size
- No horizontal scrolling (unless intentional)
- All buttons accessible
- Text readable
- Charts resize appropriately

---

### Test 4.6: Input Validation

**Test Negative Values:**
1. Try entering negative number in "Initial Investment"
2. Expected: Either prevented or shows error message

**Test Invalid Percentages:**
1. Try entering 150 in a percentage field
2. Expected: Validation error or capped at 100

**Test Empty Required Fields:**
1. Leave required fields empty
2. Click Calculate
3. Expected: Error message like "Please enter all required fields"

**✅ PASS if:** Appropriate validation for each scenario

---

## 🎯 Final Checklist

After completing all tests, verify:

- [ ] All 3 modules calculate correctly
- [ ] All formulas produce expected results (within tolerance)
- [ ] No JavaScript errors in console
- [ ] Charts render properly
- [ ] Sample data loads correctly
- [ ] Reset clears all data
- [ ] LocalStorage saves/restores data
- [ ] CSV export works
- [ ] Responsive on mobile
- [ ] Input validation prevents errors
- [ ] Recommendations are dynamic and appropriate
- [ ] Tax shield correctly applied only to interest
- [ ] IRR uses bisection method (not hardcoded)
- [ ] Division by zero handled safely
- [ ] No NaN or Infinity in outputs

---

## 📊 Expected Success Rate

**Target:** 100% of manual tests should pass

**If any test fails:**
1. Note the specific calculation or feature
2. Check browser console for errors
3. Verify input values match test specification
4. Compare expected vs actual output
5. Report discrepancy for investigation

---

## 📝 Notes for Testers

1. **Tolerance:** Financial calculations may have small rounding differences (±0.01% typically acceptable)
2. **Browser:** Tested in Chrome, Edge, Firefox - should work in all modern browsers
3. **Console:** Keep F12 console open during testing to catch JavaScript errors
4. **Calculator:** Use calculator app for manual verification of complex formulas
5. **Timing:** Complete all tests should take 30-45 minutes

---

**Manual Testing Guide Version:** 1.0  
**Last Updated:** December 1, 2026  
**Compatible with:** FinSight Dashboard v1.0
