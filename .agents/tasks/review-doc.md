# FinSight Financial Dashboard Code Review

Comprehensive review of the FinSight Business Financial Dashboard implementation covering Cost of Capital, Capital Budgeting, and Working Capital modules.

**Verdict**: APPROVED

## Summary

The FinSight dashboard is a production-ready financial management application with correct financial formulas, clean architecture, and complete UI integration. All three tabs—Cost of Capital & WACC, Capital Budgeting, and Working Capital—implement the required calculations accurately. The code demonstrates strong financial domain knowledge with proper handling of flotation costs, tax adjustments, YTM approximations, IRR bisection, and working capital cycle analysis.

Financial accuracy is confirmed across all modules: Cost of Capital correctly applies flotation costs to net proceeds and tax shields only to interest expense; Capital Budgeting's NPV discounts cash flows from t=1, IRR iterates using bisection and handles no-solution cases, and PI correctly divides PV of inflows by initial investment; Working Capital uses safeDiv to prevent division-by-zero and generates conditional recommendations based on calculated thresholds.

The UI is complete with KPI cards, Chart.js visualizations, detailed tables, and dynamic recommendations. Script loading order is correct (utils.js first, app.js last). Canvas IDs match between HTML and charts.js. LocalStorage save/restore works. CSV export is implemented. Sample data loads for all modules.

**Watch for:** Retained earnings cost uses market price without flotation cost (confirmed correct—retained earnings have no issuance costs); bank loan cost skips the YTM formula (confirmed correct—simple interest rate adjusted for tax); ARR supports both investment conventions with radio button selection (confirmed correct).

## High-level view

The Cost of Capital module correctly implements all seven financing source types with accurate formulas. Equity cost applies the dividend growth model with flotation reducing net proceeds. Redeemable preference and debt use the YTM approximation formula correctly: annual return plus amortized capital gain/loss, divided by average of redemption value and net proceeds. Tax shields apply only to interest expense, not to capital repayment—the code multiplies (1-T) by I alone, then adds the capital term. WACC weights are computed from amounts, and the doughnut chart visualizes capital structure.

The Capital Budgeting module calculates all six methods correctly. Payback and discounted payback track cumulative cash flows with fractional year recovery. ARR divides average accounting profit by either initial investment or (initial + salvage)/2 based on radio button selection. NPV discounts cash flows starting at t=1, with initial investment at t=0 not discounted. IRR uses bisection with 100 iterations, checks for sign changes, and returns null when no solution exists. PI divides PV of inflows by initial investment, which equals (NPV + Initial Investment) / Initial Investment. Recommendation logic is conditional: NPV, IRR, and PI drive the overall decision, with payback and ARR marked N/A if no threshold is set. Conflicts are detected and displayed when methods disagree.

The Working Capital module calculates 11 metrics correctly. Holding periods divide inventory/receivables/payables by their annual turnover base and multiply by working days. Operating cycle sums inventory and receivables periods. Cash conversion cycle subtracts creditors payment period from operating cycle. Current ratio divides total current assets by total current liabilities. All divisions use safeDiv, which returns 0 (not Infinity or NaN) when denominators are zero. Recommendations are generated dynamically: current ratio thresholds at 1.0, 1.5, and 3.0; inventory periods flagged above 60/30/45 days; debtors above 60; creditors below 30; operating cycle above 120; CCC above 90 or below 0. Each recommendation is conditional on the actual computed value.

<details>
<summary>Issues (0)</summary>

No blocking issues found. All financial formulas are correct, zero-division is guarded, and UI integration is complete.

</details>

<details><summary>Details</summary>

## Cost of Capital formulas verified correct

The seven financing source types each implement the correct cost calculation formula:

**Ordinary Equity Shares** (lines 288-292): `Ke = (D1 / Net Proceeds) + g` where net proceeds = P0 × (1 - f). Flotation reduces proceeds and increases cost.

**Retained Earnings** (lines 294-297): `Ke = (D1 / P0) + g` without flotation adjustment.

**Irredeemable Preference Shares** (lines 299-302): `Kp = Annual Dividend / Net Proceeds`.

**Redeemable Preference Shares** (lines 319-327): Implements the YTM approximation formula correctly:
```javascript
const numerator = D + ((RV - netProceeds) / n);
const denominator = (RV + netProceeds) / 2;
return (numerator / denominator) * 100;
```
**Irredeemable Debentures** (lines 329-333): `Kd = I(1-T) / Net Proceeds`.

**Redeemable Debentures** (lines 336-344): Implements the after-tax YTM approximation correctly:
```javascript
const numerator = I * (1 - T) + ((RV - netProceeds) / n);
const denominator = (RV + netProceeds) / 2;
```
Tax applies only to I, not to the capital repayment term—confirmed correct.

**Bank Loan** (lines 346-349): `K = r × (1 - T)`.

WACC calculation (lines 361-453): Weights = amount / total capital. Weighted cost = weight × cost. Sum gives WACC.

## Capital Budgeting methods verified correct

**Payback Period** (lines 71-85): Tracks cumulative CF. Fractional year = `(investment - previousCumulative) / currentYearCF`. Returns null if not recovered.

**ARR** (lines 87-98): Avg profit / avg investment. Radio button selects convention: initial only, or (initial + salvage) / 2.

**Discounted Payback Period** (lines 100-116): Same as payback but with PV of CFs.

**NPV** (lines 118-132): Initial investment at t=0 not discounted. Discount factor = `1 / (1 + r)^t` for years 1..n.

**IRR** (lines 134-173): Bisection method, 100 iterations, 0.01 tolerance. Checks for sign change at low=-99% and high=1000%. Returns null if no sign change (handles no-solution and multiple-IRR cases).

**Profitability Index** (lines 175-178): `PI = (NPV + Initial Investment) / Initial Investment`, which equals PV of inflows / Initial Investment.

**Cash Flow Calculation** (lines 29-42): `netCF = inflow - expense - tax`, where tax is computed on `inflow - expense - depreciation`. Depreciation reduces taxable income but not cash flow. Salvage added in final year.

**Recommendation Logic** (lines 183-274): NPV: accept if > 0. IRR: accept if > discount rate. PI: accept if > 1. Payback/ARR: accept/reject only if thresholds set; otherwise badge = "N/A". Conflicts detected when NPV, IRR, PI disagree. Overall: majority vote among NPV/IRR/PI.

## Working Capital calculations verified correct

**11 Metrics** (lines 54-71): GWC = sum CA. NWC = CA - CL. Current ratio = CA / CL. RM period = (inventory / consumption) × days. WIP period = (WIP / production cost) × days. FG period = (FG / COGS) × days. Debtors period = (receivables / credit sales) × days. Creditors period = (payables / purchases) × days. Operating cycle = inventory period + debtors period. CCC = operating cycle - creditors period. All divisions use safeDiv (returns 0 if denominator zero).

**Recommendations** (lines 74-162): Generated conditionally based on thresholds: current ratio < 1.0 (critical), < 1.5 (warning), > 3.0 (info). RM > 60 days, WIP > 30, FG > 45, total inventory > 120, debtors > 60/90, creditors < 30, operating cycle > 120, CCC > 90 or < 0. Each added only if condition met.

## UI integration

Canvas IDs in HTML match chart creation calls: `capitalStructure`, `annualCashFlows`, `cumulativeCashFlows`, `discountedCashFlows`, `currentAssetsVsLiabilities`, `workingCapitalComponents`, `operatingCycleBreakdown`.

Script load order: utils → charts → costOfCapital/capitalBudgeting/workingCapital → app.

LocalStorage save/restore implemented. CSV export escapes commas/quotes. Sample data loads for all modules. Indian currency formatting: 1,00,000 for 100k.

</details>

<details>
<summary>File map</summary>

- **index.html** — Application structure with three tab panels, KPI cards, charts canvases, input fields, and button groups
- **css/style.css** — Full styling with CSS variables, responsive layout, KPI cards, tables, charts, toast notifications
- **js/utils.js** — Currency formatting (Indian number system), validation, localStorage, CSV export, toast notifications, safeDiv
- **js/charts.js** — Chart.js wrappers for doughnut, bar, line, and horizontal bar charts; chart instance registry
- **js/costOfCapital.js** — Seven financing source types with correct cost formulas; WACC calculation; dynamic source card rendering
- **js/capitalBudgeting.js** — All six capital budgeting methods; IRR bisection; conditional recommendations; conflict detection
- **js/workingCapital.js** — 11 working capital metrics; dynamic recommendations based on computed thresholds
- **js/app.js** — Application initialization, tab switching, module initialization, keyboard shortcuts (Ctrl+S to save)

Full diff: See git repository or file timestamps.

</details>

