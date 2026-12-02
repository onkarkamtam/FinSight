# Manual Integration Test Checklist - FinSight

**Purpose:** End-to-end verification of FinSight through actual browser UI  
**Time Required:** 20-30 minutes  
**Browser:** Any modern browser (Chrome, Firefox, Edge)

---

## PRE-TEST SETUP

☐ Open `c:\Users\lenovo\Downloads\project-finance\finsight\index.html` in browser  
☐ Open Browser Console (press F12) - keep open throughout testing  
☐ Note: Check console for errors after each test  

---

## TEST 1: COST OF CAPITAL - NORMAL CASE (5 minutes)

### Steps:
1. ☐ Navigate to "Cost of Capital & WACC" tab (should be default)
2. ☐ Click "Add Source" dropdown → Select "Ordinary Equity Shares"
3. ☐ Click "Add Source" button
4. ☐ Fill in Ordinary Equity form:
   - Expected Dividend (D₁): `10.5`
   - Market Price: `100`
   - Growth Rate: `5`
   - Flotation Cost: `5`
   - Amount: `1000000`
5. ☐ Click "Add Source" dropdown → Select "Bank Loan"
6. ☐ Click "Add Source" button
7. ☐ Fill in Bank Loan form:
   - Amount: `500000`
   - Interest Rate: `10`
   - Tax Rate: `30`
8. ☐ Click "Calculate WACC" button

### Expected Results:
```
Total Capital: ₹15,00,000
Cost of Equity: ~16.05%
Cost of Debt: 7.00%
WACC: ~13.03%

Table should show:
- Ordinary Equity: Amount ₹10,00,000, Cost 16.05%, Weight 66.67%
- Bank Loan: Amount ₹5,00,000, Cost 7.00%, Weight 33.33%

Capital Structure chart should display
Success message: "WACC calculated successfully"
```

### Verification:
☐ WACC displays between 12-14%  
☐ Weights sum to 100%  
☐ Chart renders  
☐ No console errors  

**Actual Results:**
```
WACC: _______________
Equity Cost: _______________
Debt Cost: _______________
Any Errors: _______________
```

---

## TEST 2: UNDEFINED COST HANDLING (3 minutes)

### Steps:
1. ☐ Continue from Test 1 (keep existing sources)
2. ☐ Click "Add Source" → Select "Irredeemable Preference Shares"
3. ☐ Fill in preference form:
   - Annual Dividend: `12`
   - Issue Price: `100`
   - Flotation Cost: `100` ← This causes zero net proceeds!
   - Amount: `300000`
4. ☐ Click "Calculate WACC"

### Expected Results:
```
Error message: "WACC is undefined: Irredeemable Preference Shares has undefined cost"
WACC: N/A (displayed in red or as "N/A")
Total Capital: ₹18,00,000 (includes the undefined source!)
Preference Share Cost: N/A (shown in red in table)
```

### Verification:
☐ WACC shows "N/A" or similar undefined indicator  
☐ Error message displays clearly  
☐ Preference source highlighted or shown with N/A cost  
☐ Total capital INCLUDES the ₹3,00,000 preference shares  
☐ No crash or console errors  

**Actual Results:**
```
WACC Display: _______________
Error Message: _______________
Total Capital: _______________
Preference Cost: _______________
Any Issues: _______________
```

**CRITICAL CHECK:** Total capital MUST be ₹18,00,000, not ₹15,00,000.  
If it shows ₹15,00,000, the application is EXCLUDING the undefined source (BUG!).

---

## TEST 3: WACC RECOVERY (2 minutes)

### Steps:
1. ☐ Continue from Test 2
2. ☐ Find the Preference Shares card
3. ☐ Change Flotation Cost: `100` → `5`
4. ☐ Click "Calculate WACC"

### Expected Results:
```
WACC: Valid number (around 12-13%)
Preference Share Cost: 12.63%
Total Capital: ₹18,00,000
No error messages
Success message: "WACC calculated successfully"
```

### Verification:
☐ WACC calculates successfully  
☐ All costs show valid numbers  
☐ No red highlighting  
☐ No console errors  

**Actual Results:**
```
WACC: _______________
Preference Cost: _______________
Success: Y / N
```

---

## TEST 4: WORKING CAPITAL - SAMPLE DATA (5 minutes)

### Steps:
1. ☐ Navigate to "Working Capital" tab
2. ☐ Click "Load Sample Data" button
3. ☐ Verify inputs populated (should see numbers in all fields)
4. ☐ Click "Calculate Working Capital" button

### Expected Results:
```
KPI Cards:
- Gross Working Capital: ₹33,00,000
- Net Working Capital: ₹16,00,000
- Current Ratio: 1.94
- Cash Conversion Cycle: ~55-56 days

Detailed Metrics:
- Raw Material Holding Period: ~30 days
- WIP Holding Period: ~14 days
- Finished Goods Holding Period: ~29 days
- Total Inventory Holding Period: ~73 days
- Debtors Collection Period: ~29 days
- Creditors Payment Period: ~47 days
- Operating Cycle: ~103 days

3 charts should display
Recommendations should display
```

### Verification:
☐ GWC = ₹33,00,000 (±1000)  
☐ NWC = ₹16,00,000 (±1000)  
☐ Current Ratio between 1.9-2.0  
☐ CCC between 50-60 days  
☐ All 3 charts render  
☐ Recommendations display  
☐ No console errors  

**Actual Results:**
```
GWC: _______________
NWC: _______________
Current Ratio: _______________
CCC: _______________
Charts Rendered: Y / N
Any Errors: _______________
```

---

## TEST 5: CAPITAL BUDGETING - IRR VERIFICATION (7 minutes)

### Steps:
1. ☐ Navigate to "Capital Budgeting" tab
2. ☐ Click "Reset" button to clear any existing data
3. ☐ Fill in Project Inputs:
   - Initial Investment: `1000000`
   - Project Duration: `4`
   - Discount Rate: `12`
   - Tax Rate: `30`
   - Salvage Value: `0`
   - Average Annual Accounting Profit: `150000`
   - ARR Convention: Initial Investment (default)
4. ☐ Fill in Yearly Cash Flows (all 4 years the same):
   - Year 1: Cash Inflow `400000`, Expenses `0`, Depreciation `0`
   - Year 2: Cash Inflow `400000`, Expenses `0`, Depreciation `0`
   - Year 3: Cash Inflow `400000`, Expenses `0`, Depreciation `0`
   - Year 4: Cash Inflow `400000`, Expenses `0`, Depreciation `0`
5. ☐ Click "Calculate All Metrics" button

### Expected Results:
```
Payback Period: 2.50 years (Accept if criteria set)
ARR: 15.00% (based on initial investment)
Discounted Payback: Valid value
NPV: ~₹2,14,940 (positive)
IRR: 21.86% (NOT 14.76% - this is the critical test!)
PI: 1.215

Overall Recommendation: ACCEPT (NPV > 0, IRR > discount rate, PI > 1)
3 charts should display
Yearly analysis table should show 4 years
```

### Verification - CRITICAL IRR CHECK:
☐ IRR displays between 20-23% (confirms bug fix)  
☐ NPV positive (~₹2,14,940)  
☐ PI > 1 (~1.215)  
☐ Recommendation: ACCEPT  
☐ All 6 methods calculate  
☐ 3 charts render  
☐ No console errors  

**Actual Results:**
```
Payback: _______________
ARR: _______________
NPV: _______________
IRR: _______________ ← CRITICAL: Should be ~21.86%
PI: _______________
Recommendation: _______________
Any Errors: _______________
```

**CRITICAL:** If IRR shows ~14.76%, the production bug fix did NOT apply correctly!

---

## TEST 6: CAPITAL BUDGETING - SAMPLE DATA (3 minutes)

### Steps:
1. ☐ Continue in Capital Budgeting tab
2. ☐ Click "Reset" button
3. ☐ Click "Load Sample Data" button
4. ☐ Click "Calculate All Metrics" button

### Expected Results:
```
All 6 methods display valid results
Accept/Reject badges show for each method
Overall recommendation displays
3 charts render
No console errors
```

### Verification:
☐ All 6 KPI cards populated  
☐ Badges show Accept/Reject  
☐ Overall recommendation clear  
☐ Charts render  
☐ No errors  

**Actual Results:**
```
All Metrics Calculated: Y / N
Recommendation Clear: Y / N
Any Issues: _______________
```

---

## TEST 7: UI FEATURES (5 minutes)

### A. CSV Export
1. ☐ Cost of Capital tab → Click "Export CSV" (should download)
2. ☐ Capital Budgeting tab → Click "Export CSV" (should download)
3. ☐ Working Capital tab → Click "Export CSV" (should download)

**Verification:**
☐ 3 CSV files downloaded  
☐ Files contain data  
☐ No console errors  

### B. Reset Functionality
1. ☐ Cost of Capital → Click "Reset" → Confirm
2. ☐ Verify all sources cleared and results hidden
3. ☐ Working Capital → Click "Reset" → Confirm
4. ☐ Verify all inputs cleared
5. ☐ Capital Budgeting → Click "Reset" → Confirm
6. ☐ Verify all inputs and cash flows cleared

**Verification:**
☐ Reset clears data  
☐ Confirmation dialog appears  
☐ No console errors  

### C. Navigation
1. ☐ Click each of the 3 tabs
2. ☐ Verify smooth transitions
3. ☐ Verify active tab highlighted

**Verification:**
☐ Navigation works  
☐ No console errors  

### D. LocalStorage Persistence
1. ☐ Enter some data in Cost of Capital
2. ☐ Reload page (F5 or Ctrl+R)
3. ☐ Verify data persists

**Verification:**
☐ Data survives reload  
☐ LocalStorage working  

---

## TEST 8: ZERO INPUT HANDLING (3 minutes)

### A. Zero Market Price in Cost of Capital
1. ☐ Cost of Capital → Reset if needed
2. ☐ Add Ordinary Equity with Market Price: `0`
3. ☐ Fill other fields with valid values
4. ☐ Calculate WACC

**Expected:** Cost shows N/A, appropriate handling

### B. Zero Investment in Capital Budgeting
1. ☐ Capital Budgeting → Reset
2. ☐ Set Initial Investment: `0`
3. ☐ Try to calculate

**Expected:** Some metrics undefined (PI should be N/A), no crash

### C. Zero Current Liabilities in Working Capital
1. ☐ Working Capital → Reset
2. ☐ Set all Current Liabilities to `0`
3. ☐ Set Current Assets to valid values
4. ☐ Calculate

**Expected:** Current Ratio = 0 or undefined, appropriate handling

**Verification:**
☐ No crashes  
☐ Appropriate N/A displays  
☐ Error messages clear  
☐ No console errors  

---

## TEST 9: BROWSER CONSOLE CHECK

### Steps:
1. ☐ Ensure Browser Console is open (F12)
2. ☐ Review all console messages
3. ☐ Check for:
   - Red errors
   - Yellow warnings
   - Failed network requests (Chart.js CDN)

### Expected Results:
```
No red errors
Warnings acceptable (if any)
Chart.js loads from CDN successfully
No 404 errors
```

**Actual Console Output:**
```
Errors: _______________
Warnings: _______________
Network Issues: _______________
Chart.js Loaded: Y / N
```

---

## FINAL VERIFICATION CHECKLIST

### Formula Correctness
☐ WACC calculates correctly with valid inputs  
☐ Undefined cost shows N/A, not 0%  
☐ WACC becomes N/A when source has undefined cost  
☐ Total capital includes ALL sources (even undefined)  
☐ IRR shows ~21.86% for test case (NOT 14.76%)  
☐ All working capital metrics calculate correctly  

### UI Functionality
☐ All buttons work (Calculate, Reset, Export, Load Sample)  
☐ Navigation between tabs works  
☐ Charts render (Chart.js from CDN)  
☐ Error messages display clearly  
☐ Success messages display  
☐ KPI cards populate correctly  
☐ Tables show detailed data  

### Data Persistence
☐ LocalStorage works (data survives reload)  
☐ CSV exports download successfully  
☐ Sample data loads correctly  

### Error Handling
☐ Zero inputs handled gracefully  
☐ Undefined scenarios show N/A  
☐ No browser crashes  
☐ No console errors  

---

## TEST RESULTS SUMMARY

**Date Tested:** _______________  
**Browser Used:** _______________  
**Tester Name:** _______________

### Overall Results

| Test | Status | Notes |
|------|--------|-------|
| Test 1: WACC Normal | ☐ PASS ☐ FAIL | _____________ |
| Test 2: Undefined Cost | ☐ PASS ☐ FAIL | _____________ |
| Test 3: WACC Recovery | ☐ PASS ☐ FAIL | _____________ |
| Test 4: Working Capital | ☐ PASS ☐ FAIL | _____________ |
| Test 5: IRR Verification | ☐ PASS ☐ FAIL | _____________ |
| Test 6: CB Sample Data | ☐ PASS ☐ FAIL | _____________ |
| Test 7: UI Features | ☐ PASS ☐ FAIL | _____________ |
| Test 8: Zero Inputs | ☐ PASS ☐ FAIL | _____________ |
| Test 9: Console Check | ☐ PASS ☐ FAIL | _____________ |

**Total Passed:** _____ / 9

---

## CRITICAL FINDINGS

**Production Bugs Found:**
```
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________
```

**UI Issues Found:**
```
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________
```

**Console Errors:**
```
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________
```

---

## FINAL ASSESSMENT

☐ **READY FOR DEMONSTRATION** - All tests passed, no critical issues  
☐ **READY WITH LIMITATIONS** - Minor issues documented  
☐ **NOT READY** - Critical bugs found, fixes required  

**Recommendation:**
```
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
```

**Signature:** _______________________  
**Date:** _______________

---

## NOTES

```
Additional observations, issues, or comments:

_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
```

