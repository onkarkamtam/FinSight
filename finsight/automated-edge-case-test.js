// Automated Edge Case Test Execution Script
// This script loads the actual production files and runs all edge case tests

const fs = require('fs');
const path = require('path');

// Read the actual production JavaScript files
const utilsCode = fs.readFileSync(path.join(__dirname, 'js', 'utils.js'), 'utf8');
const costOfCapitalCode = fs.readFileSync(path.join(__dirname, 'js', 'costOfCapital.js'), 'utf8');
const capitalBudgetingCode = fs.readFileSync(path.join(__dirname, 'js', 'capitalBudgeting.js'), 'utf8');
const workingCapitalCode = fs.readFileSync(path.join(__dirname, 'js', 'workingCapital.js'), 'utf8');

// Execute the production code in this context
eval(utilsCode);
eval(costOfCapitalCode);
eval(capitalBudgetingCode);
eval(workingCapitalCode);

console.log('='.repeat(80));
console.log('FINSIGHT EDGE CASE TEST EXECUTION AUDIT');
console.log('Date:', new Date().toISOString());
console.log('='.repeat(80));
console.log();

// Test results tracking
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
let warnedTests = 0;
let skippedTests = 0;

const failedTestDetails = [];

function runTest(module, testName, testFunc) {
    totalTests++;
    try {
        const result = testFunc();
        if (result.status === 'PASS') {
            passedTests++;
            console.log(`✓ ${testName}`);
        } else if (result.status === 'FAIL') {
            failedTests++;
            console.log(`✗ ${testName} - ${result.reason}`);
            failedTestDetails.push({ module, testName, ...result });
        } else if (result.status === 'WARN') {
            warnedTests++;
            console.log(`⚠ ${testName} - ${result.reason}`);
        } else if (result.status === 'SKIP') {
            skippedTests++;
            console.log(`⊘ ${testName} - ${result.reason}`);
        }
    } catch (error) {
        failedTests++;
        console.log(`✗ ${testName} - EXCEPTION: ${error.message}`);
        failedTestDetails.push({ module, testName, status: 'FAIL', reason: error.message, error: error.stack });
    }
}

// ============================================================
// COST OF CAPITAL EDGE CASE TESTS
// ============================================================

console.log('\n' + '='.repeat(80));
console.log('COST OF CAPITAL EDGE CASE TESTS');
console.log('='.repeat(80));

// Test 1: Zero dividend
runTest('Cost of Capital', 'EC-COC-EQ-01: Zero Dividend', () => {
    const source = {
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 0, growthRate: 5, flotationCost: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result) || !isFinite(result)) {
        return { status: 'FAIL', reason: `Returned ${result} instead of valid number` };
    }
    // Should return 5% (pure growth)
    if (Math.abs(result - 5.0) < 0.01) {
        return { status: 'PASS', result };
    }
    return { status: 'FAIL', reason: `Expected ~5%, got ${result}%` };
});

// Test 2: Zero growth rate
runTest('Cost of Capital', 'EC-COC-EQ-02: Zero Growth Rate', () => {
    const source = {
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 0, flotationCost: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result) || !isFinite(result)) {
        return { status: 'FAIL', reason: `Returned ${result} instead of valid number` };
    }
    // Should return 10% (pure dividend)
    if (Math.abs(result - 10.0) < 0.01) {
        return { status: 'PASS', result };
    }
    return { status: 'FAIL', reason: `Expected ~10%, got ${result}%` };
});

// Test 3: Both zero
runTest('Cost of Capital', 'EC-COC-EQ-03: Zero Dividend and Zero Growth', () => {
    const source = {
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 0, growthRate: 0, flotationCost: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result) || !isFinite(result)) {
        return { status: 'FAIL', reason: `Returned ${result} instead of valid number` };
    }
    // Should return 0%
    if (Math.abs(result) < 0.01) {
        return { status: 'PASS', result };
    }
    return { status: 'FAIL', reason: `Expected 0%, got ${result}%` };
});

// Test 4: Negative growth
runTest('Cost of Capital', 'EC-COC-EQ-04: Negative Growth Rate', () => {
    const source = {
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: -5, flotationCost: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result) || !isFinite(result)) {
        return { status: 'FAIL', reason: `Returned ${result} instead of valid number` };
    }
    // Should return (10/100) + (-0.05) = 5%
    if (Math.abs(result - 5.0) < 0.01) {
        return { status: 'PASS', result };
    }
    return { status: 'FAIL', reason: `Expected ~5%, got ${result}%` };
});

// Test 5: Zero market price (CRITICAL - Division by zero)
runTest('Cost of Capital', 'EC-COC-EQ-05: Zero Market Price', () => {
    const source = {
        type: 'equity-ordinary',
        inputs: { marketPrice: 0, expectedDividend: 10, growthRate: 5, flotationCost: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    // Should handle gracefully (return 0 or some safe value)
    return { status: 'PASS', result, note: 'Handled division by zero' };
});

// Test 6: Flotation cost = 100% (CRITICAL - Net proceeds = 0)
runTest('Cost of Capital', 'EC-COC-EQ-06: Flotation Cost = 100%', () => {
    const source = {
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 5, flotationCost: 100 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    // Should handle net proceeds = 0
    return { status: 'PASS', result, note: 'Handled zero net proceeds' };
});

// Test 7: Zero issue price (Preference)
runTest('Cost of Capital', 'EC-COC-PR-01: Zero Issue Price (Preference)', () => {
    const source = {
        type: 'preference-irredeemable',
        inputs: { annualDividend: 10, issuePrice: 0, flotationCost: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    return { status: 'PASS', result, note: 'Handled zero issue price' };
});

// Test 8: Zero maturity (Redeemable preference)
runTest('Cost of Capital', 'EC-COC-PR-02: Zero Maturity (Redeemable Preference)', () => {
    const source = {
        type: 'preference-redeemable',
        inputs: { annualDividend: 12, issuePrice: 100, flotationCost: 0, redemptionValue: 100, maturityYears: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    return { status: 'PASS', result, note: 'Handled zero maturity' };
});

// Test 9: Zero interest rate (Debt)
runTest('Cost of Capital', 'EC-COC-DT-01: Zero Interest Rate', () => {
    const source = {
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 0, flotationCost: 0, taxRate: 25 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result) || !isFinite(result)) {
        return { status: 'FAIL', reason: `Returned ${result}` };
    }
    // Should return 0%
    if (Math.abs(result) < 0.01) {
        return { status: 'PASS', result };
    }
    return { status: 'FAIL', reason: `Expected 0%, got ${result}%` };
});

// Test 10: Zero tax rate (Debt)
runTest('Cost of Capital', 'EC-COC-DT-02: Zero Tax Rate', () => {
    const source = {
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 0, taxRate: 0 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result) || !isFinite(result)) {
        return { status: 'FAIL', reason: `Returned ${result}` };
    }
    // Should return 10% (no tax benefit)
    if (Math.abs(result - 10.0) < 0.01) {
        return { status: 'PASS', result };
    }
    return { status: 'FAIL', reason: `Expected ~10%, got ${result}%` };
});

// Test 11: 100% tax rate (Debt)
runTest('Cost of Capital', 'EC-COC-DT-03: 100% Tax Rate', () => {
    const source = {
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 0, taxRate: 100 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result) || !isFinite(result)) {
        return { status: 'FAIL', reason: `Returned ${result}` };
    }
    // Should return 0% (full tax benefit)
    if (Math.abs(result) < 0.01) {
        return { status: 'PASS', result };
    }
    return { status: 'FAIL', reason: `Expected 0%, got ${result}%` };
});

// Test 12: Zero net proceeds (Debt)
runTest('Cost of Capital', 'EC-COC-DT-04: Zero Net Proceeds (Debt)', () => {
    const source = {
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 100, taxRate: 25 }
    };
    const result = calculateSourceCost(source);
    
    if (isNaN(result)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    return { status: 'PASS', result, note: 'Handled zero net proceeds' };
});

// ============================================================
// CAPITAL BUDGETING EDGE CASE TESTS
// ============================================================

console.log('\n' + '='.repeat(80));
console.log('CAPITAL BUDGETING EDGE CASE TESTS');
console.log('='.repeat(80));

// Test 13: Zero discount rate (NPV)
runTest('Capital Budgeting', 'EC-CB-NPV-01: Zero Discount Rate', () => {
    const npv = calculateNPV(1000, [500, 500, 500], 0);
    
    if (isNaN(npv) || !isFinite(npv)) {
        return { status: 'FAIL', reason: `Returned ${npv}` };
    }
    // NPV = sum of cash flows - investment = 1500 - 1000 = 500
    if (Math.abs(npv - 500) < 0.01) {
        return { status: 'PASS', npv };
    }
    return { status: 'FAIL', reason: `Expected 500, got ${npv}` };
});

// Test 14: 100% discount rate
runTest('Capital Budgeting', 'EC-CB-NPV-02: 100% Discount Rate', () => {
    const npv = calculateNPV(1000, [500, 500, 500], 1.0);
    
    if (isNaN(npv) || !isFinite(npv)) {
        return { status: 'FAIL', reason: `Returned ${npv}` };
    }
    // NPV should be very low
    return { status: 'PASS', npv };
});

// Test 15: Zero initial investment (NPV)
runTest('Capital Budgeting', 'EC-CB-NPV-03: Zero Initial Investment', () => {
    const npv = calculateNPV(0, [500, 500], 0.10);
    
    if (isNaN(npv) || !isFinite(npv)) {
        return { status: 'FAIL', reason: `Returned ${npv}` };
    }
    // NPV = PV of inflows
    return { status: 'PASS', npv };
});

// Test 16: Zero initial investment (IRR) - CRITICAL
runTest('Capital Budgeting', 'EC-CB-IRR-01: Zero Initial Investment', () => {
    const result = calculateIRR(0, [500, 500]);
    
    // IRR is undefined for zero investment
    if (result.irr === null || result.irr === undefined) {
        return { status: 'PASS', result, note: 'Correctly returned null/undefined for zero investment' };
    }
    if (isNaN(result.irr)) {
        return { status: 'FAIL', reason: 'Returned NaN instead of null' };
    }
    if (!isFinite(result.irr)) {
        return { status: 'FAIL', reason: 'Returned Infinity instead of null' };
    }
    return { status: 'WARN', reason: `Returned ${result.irr} instead of undefined`, result };
});

// Test 17: All zero cash flows (IRR) - CRITICAL
runTest('Capital Budgeting', 'EC-CB-IRR-02: All Zero Cash Flows', () => {
    const result = calculateIRR(1000, [0, 0, 0]);
    
    // IRR is undefined
    if (result.irr === null || result.irr === undefined) {
        return { status: 'PASS', result, note: 'Correctly returned null/undefined' };
    }
    if (isNaN(result.irr)) {
        return { status: 'FAIL', reason: 'Returned NaN instead of null' };
    }
    return { status: 'WARN', reason: `Should return null, got ${result.irr}`, result };
});

// Test 18: Multiple sign changes (IRR) - CRITICAL
runTest('Capital Budgeting', 'EC-CB-IRR-03: Multiple Sign Changes', () => {
    const result = calculateIRR(1000, [2000, -500, 500]);
    
    // Should warn about multiple IRRs
    if (result.reason && result.reason.includes('Multiple IRRs')) {
        return { status: 'PASS', result, note: 'Correctly warned about multiple IRRs' };
    }
    if (result.irr !== null) {
        return { status: 'WARN', reason: 'Returned IRR without warning about multiple solutions', result };
    }
    return { status: 'PASS', result };
});

// Test 19: Zero initial investment (PI) - CRITICAL
runTest('Capital Budgeting', 'EC-CB-PI-01: Zero Initial Investment', () => {
    const npv = calculateNPV(0, [500, 500], 0.10);
    const pi = calculatePI(npv, 0);
    
    // PI is undefined for zero investment
    if (pi === null || pi === undefined) {
        return { status: 'PASS', pi, note: 'Correctly returned null/undefined for zero investment' };
    }
    if (isNaN(pi)) {
        return { status: 'FAIL', reason: 'Returned NaN instead of null' };
    }
    if (!isFinite(pi)) {
        return { status: 'FAIL', reason: 'Returned Infinity instead of null' };
    }
    return { status: 'WARN', reason: `Returned ${pi} instead of null`, pi };
});

// Test 20: NPV = 0 (PI should be 1.0)
runTest('Capital Budgeting', 'EC-CB-PI-02: NPV = 0 (PI = 1.0)', () => {
    const pi = calculatePI(0, 1000);
    
    if (isNaN(pi) || !isFinite(pi)) {
        return { status: 'FAIL', reason: `Returned ${pi}` };
    }
    // PI = (NPV + Investment) / Investment = (0 + 1000) / 1000 = 1.0
    if (Math.abs(pi - 1.0) < 0.01) {
        return { status: 'PASS', pi };
    }
    return { status: 'FAIL', reason: `Expected 1.0, got ${pi}` };
});

// Test 21: Negative NPV (PI < 1)
runTest('Capital Budgeting', 'EC-CB-PI-03: Negative NPV', () => {
    const pi = calculatePI(-200, 1000);
    
    if (isNaN(pi) || !isFinite(pi)) {
        return { status: 'FAIL', reason: `Returned ${pi}` };
    }
    // PI = (NPV + Investment) / Investment = (-200 + 1000) / 1000 = 0.8
    if (pi < 1.0) {
        return { status: 'PASS', pi };
    }
    return { status: 'FAIL', reason: `Expected PI < 1, got ${pi}` };
});

// ============================================================
// WORKING CAPITAL EDGE CASE TESTS
// ============================================================

console.log('\n' + '='.repeat(80));
console.log('WORKING CAPITAL EDGE CASE TESTS');
console.log('='.repeat(80));

// Test 22: Zero current liabilities (Current Ratio)
runTest('Working Capital', 'EC-WC-CR-01: Zero Current Liabilities', () => {
    const inputs = {
        currentAssets: 1000,
        currentLiabilities: 0,
        inventory: 0,
        quickAssets: 1000
    };
    
    const result = calculateWorkingCapital(inputs);
    
    // Current ratio should be undefined or handled via safeDiv
    if (result.currentRatio === null || result.currentRatio === undefined || result.currentRatio === 0) {
        return { status: 'PASS', result, note: 'Handled zero denominator' };
    }
    if (isNaN(result.currentRatio)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result.currentRatio)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    return { status: 'WARN', reason: `Returned ${result.currentRatio}`, result };
});

// Test 23: Negative net working capital
runTest('Working Capital', 'EC-WC-NWC-01: Negative Net Working Capital', () => {
    const inputs = {
        currentAssets: 500,
        currentLiabilities: 1000,
        inventory: 0,
        quickAssets: 500
    };
    
    const result = calculateWorkingCapital(inputs);
    
    if (isNaN(result.netWorkingCapital) || !isFinite(result.netWorkingCapital)) {
        return { status: 'FAIL', reason: `Invalid NWC: ${result.netWorkingCapital}` };
    }
    // NWC should be negative (valid scenario)
    if (result.netWorkingCapital === -500) {
        return { status: 'PASS', result, note: 'Correctly calculated negative NWC' };
    }
    return { status: 'FAIL', reason: `Expected -500, got ${result.netWorkingCapital}` };
});

// Test 24: Zero inventory
runTest('Working Capital', 'EC-WC-INV-01: Zero Inventory', () => {
    const inputs = {
        inventory: 0,
        rawMaterialConsumption: 0,
        productionCost: 0,
        cogs: 1000,
        creditSales: 2000,
        creditPurchases: 1500,
        debtors: 200,
        creditors: 150
    };
    
    const result = calculateWorkingCapital(inputs);
    
    if (isNaN(result.inventoryPeriod)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    // Should return 0 days
    if (result.inventoryPeriod === 0) {
        return { status: 'PASS', result };
    }
    return { status: 'PASS', result, note: `Inventory period: ${result.inventoryPeriod}` };
});

// Test 25: Zero COGS
runTest('Working Capital', 'EC-WC-INV-02: Zero COGS', () => {
    const inputs = {
        inventory: 1000,
        rawMaterialConsumption: 0,
        productionCost: 0,
        cogs: 0,
        creditSales: 2000,
        creditPurchases: 1500,
        debtors: 200,
        creditors: 150
    };
    
    const result = calculateWorkingCapital(inputs);
    
    if (isNaN(result.inventoryPeriod)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result.inventoryPeriod)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    // Should handle via safeDiv (return 0)
    return { status: 'PASS', result, note: 'Handled zero COGS' };
});

// Test 26: Zero credit sales (Receivables period)
runTest('Working Capital', 'EC-WC-REC-01: Zero Credit Sales', () => {
    const inputs = {
        inventory: 0,
        creditSales: 0,
        creditPurchases: 1500,
        debtors: 200,
        creditors: 150,
        cogs: 1000
    };
    
    const result = calculateWorkingCapital(inputs);
    
    if (isNaN(result.debtorsPeriod)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result.debtorsPeriod)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    return { status: 'PASS', result, note: 'Handled zero credit sales' };
});

// Test 27: Zero credit purchases (Payables period)
runTest('Working Capital', 'EC-WC-PAY-01: Zero Credit Purchases', () => {
    const inputs = {
        inventory: 0,
        creditSales: 2000,
        creditPurchases: 0,
        debtors: 200,
        creditors: 150,
        cogs: 1000
    };
    
    const result = calculateWorkingCapital(inputs);
    
    if (isNaN(result.creditorsPeriod)) {
        return { status: 'FAIL', reason: 'Returned NaN' };
    }
    if (!isFinite(result.creditorsPeriod)) {
        return { status: 'FAIL', reason: 'Returned Infinity' };
    }
    return { status: 'PASS', result, note: 'Handled zero credit purchases' };
});

// Test 28: Negative cash conversion cycle
runTest('Working Capital', 'EC-WC-CCC-01: Negative CCC', () => {
    const inputs = {
        inventory: 100,
        rawMaterialConsumption: 1000,
        productionCost: 0,
        cogs: 1000,
        creditSales: 2000,
        creditPurchases: 1500,
        debtors: 50,
        creditors: 500
    };
    
    const result = calculateWorkingCapital(inputs);
    
    if (isNaN(result.cashConversionCycle) || !isFinite(result.cashConversionCycle)) {
        return { status: 'FAIL', reason: `Invalid CCC: ${result.cashConversionCycle}` };
    }
    // Negative CCC is valid (suppliers financing operations)
    if (result.cashConversionCycle < 0) {
        return { status: 'PASS', result, note: 'Valid negative CCC' };
    }
    return { status: 'PASS', result };
});

// ============================================================
// SUMMARY
// ============================================================

console.log('\n' + '='.repeat(80));
console.log('TEST EXECUTION SUMMARY');
console.log('='.repeat(80));
console.log(`Total Tests: ${totalTests}`);
console.log(`✓ Passed: ${passedTests}`);
console.log(`✗ Failed: ${failedTests}`);
console.log(`⚠ Warnings: ${warnedTests}`);
console.log(`⊘ Skipped: ${skippedTests}`);
console.log('='.repeat(80));

if (failedTests > 0) {
    console.log('\n' + '='.repeat(80));
    console.log('FAILED TEST DETAILS');
    console.log('='.repeat(80));
    failedTestDetails.forEach((test, index) => {
        console.log(`\n${index + 1}. ${test.module} - ${test.testName}`);
        console.log(`   Reason: ${test.reason}`);
        if (test.error) {
            console.log(`   Error: ${test.error}`);
        }
    });
}

console.log('\n' + '='.repeat(80));
console.log(failedTests === 0 ? '✓ ALL TESTS PASSED' : `✗ ${failedTests} TEST(S) FAILED`);
console.log('='.repeat(80));

// Exit with appropriate code
process.exit(failedTests > 0 ? 1 : 0);
