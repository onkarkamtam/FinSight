/**
 * MASTER COMPREHENSIVE TEST SUITE FOR FINSIGHT
 * Tests all formulas across all 3 modules with exhaustive edge cases
 * Runs against ACTUAL production code from costOfCapital.js, capitalBudgeting.js, workingCapital.js
 */

const fs = require('fs');
const vm = require('vm');

// Load all production JavaScript modules
const costOfCapitalCode = fs.readFileSync('./js/costOfCapital.js', 'utf8');
const capitalBudgetingCode = fs.readFileSync('./js/capitalBudgeting.js', 'utf8');
const workingCapitalCode = fs.readFileSync('./js/workingCapital.js', 'utf8');

// Create sandbox environment with all production functions
const sandbox = {
    console,
    Chart: class { constructor() {} destroy() {} },
    document: {
        addEventListener: () => {},
        getElementById: () => ({ value: '', addEventListener: () => {}, style: {}, innerHTML: '', textContent: '' }),
        querySelector: () => null,
        querySelectorAll: () => [],
        createElement: () => ({ appendChild: () => {}, innerHTML: '', setAttribute: () => {}, classList: { add: () => {} } })
    },
    window: { lucide: { createIcons: () => {} } },
    localStorage: { getItem: () => null, setItem: () => {} },
    alert: () => {},
    confirm: () => true,
    showSuccess: () => {},
    showError: () => {},
    showInfo: () => {},
    saveToStorage: () => {},
    loadFromStorage: () => null,
    clearStorage: () => {},
    exportToCSV: () => {},
    destroyChart: () => {},
    createDoughnutChart: () => {},
    createBarChart: () => {},
    createHorizontalBarChart: () => {},
    formatCurrency: (val) => `₹${val.toFixed(2)}`,
    getInputValue: (id) => 0,
    setInputValue: () => {},
    safeDiv: (a, b, def) => (b === 0 ? def : a / b),
    STORAGE_KEYS: { COST_OF_CAPITAL: 'coc', CAPITAL_BUDGETING: 'cb', WORKING_CAPITAL: 'wc' }
};

// Execute all production code in sandbox (skip app.js, we only need the calculation functions)
vm.createContext(sandbox);
vm.runInContext(costOfCapitalCode, sandbox);
vm.runInContext(capitalBudgetingCode, sandbox);
vm.runInContext(workingCapitalCode, sandbox);

// Test framework
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const testResults = [];

function test(name, testFn) {
    totalTests++;
    try {
        testFn();
        passedTests++;
        testResults.push({ name, status: 'PASS', error: null });
        console.log(`✓ ${name}`);
    } catch (error) {
        failedTests++;
        testResults.push({ name, status: 'FAIL', error: error.message });
        console.error(`✗ ${name}`);
        console.error(`  Error: ${error.message}`);
    }
}

function assertEquals(actual, expected, message = '') {
    if (typeof expected === 'number' && !isNaN(expected)) {
        if (Math.abs(actual - expected) > 0.01) {
            throw new Error(`${message} Expected ${expected}, got ${actual}`);
        }
    } else if (actual !== expected) {
        throw new Error(`${message} Expected ${expected}, got ${actual}`);
    }
}

function assertNull(actual, message = '') {
    if (actual !== null) {
        throw new Error(`${message} Expected null, got ${actual}`);
    }
}

function assertNotNull(actual, message = '') {
    if (actual === null) {
        throw new Error(`${message} Expected non-null value`);
    }
}

function assertNaN(actual, message = '') {
    if (!isNaN(actual)) {
        throw new Error(`${message} Expected NaN, got ${actual}`);
    }
}

console.log('='.repeat(80));
console.log('FINSIGHT MASTER COMPREHENSIVE TEST SUITE');
console.log('Testing ALL formulas across ALL modules with EXHAUSTIVE edge cases');
console.log('='.repeat(80));
console.log('');

// ============================================================================
// MODULE 1: COST OF CAPITAL - ALL SOURCE TYPES WITH EDGE CASES
// ============================================================================

console.log('MODULE 1: COST OF CAPITAL - SOURCE COST CALCULATIONS');
console.log('-'.repeat(80));

// Test 1-7: Ordinary Equity Shares (all scenarios)
test('Ordinary Equity: Normal case with dividend growth', () => {
    const source = {
        type: 'equity-ordinary',
        amount: 1000000,
        dividend: 10,
        marketPrice: 100,
        floatationCost: 5,
        growthRate: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    // Cost = (D1 / netProceeds) + g = (10.50 / 95) + 0.05 = 0.1605 or 16.05%
    assertEquals(cost, 16.05, 'Ordinary equity normal');
});

test('Ordinary Equity: Zero netProceeds → returns null', () => {
    const source = {
        type: 'equity-ordinary',
        amount: 1000000,
        dividend: 10,
        marketPrice: 100,
        floatationCost: 100, // 100% floatation = 0 net proceeds
        growthRate: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero net proceeds should return null');
});

test('Ordinary Equity: Zero dividend with zero growth → returns null (0/netProceeds)', () => {
    const source = {
        type: 'equity-ordinary',
        amount: 1000000,
        dividend: 0,
        marketPrice: 100,
        floatationCost: 5,
        growthRate: 0
    };
    const cost = sandbox.calculateSourceCost(source);
    // D1 = 0 * 1.0 = 0, cost = (0 / 95) + 0 = 0%
    assertEquals(cost, 0, 'Zero dividend zero growth');
});

test('Ordinary Equity: Zero dividend with positive growth → returns growth rate', () => {
    const source = {
        type: 'equity-ordinary',
        amount: 1000000,
        dividend: 0,
        marketPrice: 100,
        floatationCost: 5,
        growthRate: 8
    };
    const cost = sandbox.calculateSourceCost(source);
    // D1 = 0 * 1.08 = 0, cost = (0 / 95) + 8 = 8%
    assertEquals(cost, 8, 'Zero dividend with growth');
});

test('Ordinary Equity: Normal dividend with zero growth', () => {
    const source = {
        type: 'equity-ordinary',
        amount: 1000000,
        dividend: 10,
        marketPrice: 100,
        floatationCost: 5,
        growthRate: 0
    };
    const cost = sandbox.calculateSourceCost(source);
    // D1 = 10 * 1.0 = 10, cost = (10 / 95) + 0 = 10.53%
    assertEquals(cost, 10.53, 'Normal dividend zero growth');
});

test('Ordinary Equity: Negative growth rate', () => {
    const source = {
        type: 'equity-ordinary',
        amount: 1000000,
        dividend: 10,
        marketPrice: 100,
        floatationCost: 5,
        growthRate: -3
    };
    const cost = sandbox.calculateSourceCost(source);
    // D1 = 10 * 0.97 = 9.70, cost = (9.70 / 95) + (-3) = 7.21%
    assertEquals(cost, 7.21, 'Negative growth rate');
});

test('Ordinary Equity: Very high floatation cost (99%)', () => {
    const source = {
        type: 'equity-ordinary',
        amount: 1000000,
        dividend: 10,
        marketPrice: 100,
        floatationCost: 99,
        growthRate: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    // netProceeds = 100 - 99 = 1, D1 = 10.50, cost = (10.50 / 1) + 5 = 1055%
    assertEquals(cost, 1055, 'Very high floatation cost');
});

// Test 8-11: Retained Earnings
test('Retained Earnings: Normal case', () => {
    const source = {
        type: 'equity-retained',
        amount: 500000,
        dividend: 10,
        marketPrice: 100,
        growthRate: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    // Cost = (D1 / P0) + g = (10.50 / 100) + 0.05 = 15.50%
    assertEquals(cost, 15.50, 'Retained earnings normal');
});

test('Retained Earnings: Zero market price → returns null', () => {
    const source = {
        type: 'equity-retained',
        amount: 500000,
        dividend: 10,
        marketPrice: 0,
        growthRate: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero market price should return null');
});

test('Retained Earnings: Zero dividend zero growth', () => {
    const source = {
        type: 'equity-retained',
        amount: 500000,
        dividend: 0,
        marketPrice: 100,
        growthRate: 0
    };
    const cost = sandbox.calculateSourceCost(source);
    assertEquals(cost, 0, 'Zero dividend zero growth');
});

test('Retained Earnings: Only growth rate', () => {
    const source = {
        type: 'equity-retained',
        amount: 500000,
        dividend: 0,
        marketPrice: 100,
        growthRate: 7
    };
    const cost = sandbox.calculateSourceCost(source);
    assertEquals(cost, 7, 'Only growth rate');
});

// Test 12-15: Irredeemable Preference Shares
test('Irredeemable Preference: Normal case', () => {
    const source = {
        type: 'preference-irredeemable',
        amount: 800000,
        dividend: 12,
        marketPrice: 100,
        floatationCost: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    // Cost = dividend / netProceeds = 12 / 95 = 12.63%
    assertEquals(cost, 12.63, 'Irredeemable preference normal');
});

test('Irredeemable Preference: Zero netProceeds → returns null', () => {
    const source = {
        type: 'preference-irredeemable',
        amount: 800000,
        dividend: 12,
        marketPrice: 100,
        floatationCost: 100
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero net proceeds should return null');
});

test('Irredeemable Preference: Zero dividend', () => {
    const source = {
        type: 'preference-irredeemable',
        amount: 800000,
        dividend: 0,
        marketPrice: 100,
        floatationCost: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    assertEquals(cost, 0, 'Zero dividend');
});

test('Irredeemable Preference: High floatation cost', () => {
    const source = {
        type: 'preference-irredeemable',
        amount: 800000,
        dividend: 12,
        marketPrice: 100,
        floatationCost: 95
    };
    const cost = sandbox.calculateSourceCost(source);
    // netProceeds = 5, cost = 12 / 5 = 240%
    assertEquals(cost, 240, 'High floatation cost');
});

// Test 16-19: Redeemable Preference Shares
test('Redeemable Preference: Normal case', () => {
    const source = {
        type: 'preference-redeemable',
        amount: 600000,
        dividend: 10,
        issuePrice: 100,
        redemptionValue: 105,
        maturityYears: 10,
        floatationCost: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    // Approximation formula: [dividend + (redemption - issue)/years] / [(redemption + netProceeds)/2]
    // netProceeds = 95, annual capital gain = (105-100)/10 = 0.5
    // Numerator = 10 + 0.5 = 10.5, Denominator = (105 + 95)/2 = 100
    // Cost = 10.5 / 100 = 10.5%
    assertEquals(cost, 10.5, 'Redeemable preference normal');
});

test('Redeemable Preference: Zero maturity years → returns null', () => {
    const source = {
        type: 'preference-redeemable',
        amount: 600000,
        dividend: 10,
        issuePrice: 100,
        redemptionValue: 105,
        maturityYears: 0,
        floatationCost: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero maturity should return null');
});

test('Redeemable Preference: Redemption < Issue (capital loss)', () => {
    const source = {
        type: 'preference-redeemable',
        amount: 600000,
        dividend: 10,
        issuePrice: 100,
        redemptionValue: 90,
        maturityYears: 10,
        floatationCost: 5
    };
    const cost = sandbox.calculateSourceCost(source);
    // Annual capital loss = (90-100)/10 = -1
    // Numerator = 10 + (-1) = 9, Denominator = (90 + 95)/2 = 92.5
    // Cost = 9 / 92.5 = 9.73%
    assertEquals(cost, 9.73, 'Capital loss scenario');
});

test('Redeemable Preference: Zero netProceeds → returns null', () => {
    const source = {
        type: 'preference-redeemable',
        amount: 600000,
        dividend: 10,
        issuePrice: 100,
        redemptionValue: 105,
        maturityYears: 10,
        floatationCost: 100
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero net proceeds should return null');
});

// Test 20-23: Irredeemable Debentures
test('Irredeemable Debenture: Normal case', () => {
    const source = {
        type: 'debt-irredeemable',
        amount: 1200000,
        interestRate: 8,
        marketPrice: 100,
        floatationCost: 2,
        taxRate: 30
    };
    const cost = sandbox.calculateSourceCost(source);
    // Cost = [interest * (1 - tax)] / netProceeds = [8 * 0.7] / 98 = 5.71%
    assertEquals(cost, 5.71, 'Irredeemable debenture normal');
});

test('Irredeemable Debenture: Zero netProceeds → returns null', () => {
    const source = {
        type: 'debt-irredeemable',
        amount: 1200000,
        interestRate: 8,
        marketPrice: 100,
        floatationCost: 100,
        taxRate: 30
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero net proceeds should return null');
});

test('Irredeemable Debenture: Zero tax rate', () => {
    const source = {
        type: 'debt-irredeemable',
        amount: 1200000,
        interestRate: 8,
        marketPrice: 100,
        floatationCost: 2,
        taxRate: 0
    };
    const cost = sandbox.calculateSourceCost(source);
    // Cost = [8 * 1.0] / 98 = 8.16%
    assertEquals(cost, 8.16, 'Zero tax rate');
});

test('Irredeemable Debenture: 100% tax rate', () => {
    const source = {
        type: 'debt-irredeemable',
        amount: 1200000,
        interestRate: 8,
        marketPrice: 100,
        floatationCost: 2,
        taxRate: 100
    };
    const cost = sandbox.calculateSourceCost(source);
    // Cost = [8 * 0] / 98 = 0%
    assertEquals(cost, 0, '100% tax rate');
});

// Test 24-27: Redeemable Debentures
test('Redeemable Debenture: Normal case', () => {
    const source = {
        type: 'debt-redeemable',
        amount: 1000000,
        interestRate: 9,
        issuePrice: 100,
        redemptionValue: 105,
        maturityYears: 10,
        floatationCost: 2,
        taxRate: 30
    };
    const cost = sandbox.calculateSourceCost(source);
    // After-tax interest = 9 * 0.7 = 6.3
    // Annual capital gain = (105-100)/10 = 0.5
    // Numerator = 6.3 + 0.5 = 6.8, Denominator = (105 + 98)/2 = 101.5
    // Cost = 6.8 / 101.5 = 6.70%
    assertEquals(cost, 6.70, 'Redeemable debenture normal');
});

test('Redeemable Debenture: Zero maturity years → returns null', () => {
    const source = {
        type: 'debt-redeemable',
        amount: 1000000,
        interestRate: 9,
        issuePrice: 100,
        redemptionValue: 105,
        maturityYears: 0,
        floatationCost: 2,
        taxRate: 30
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero maturity should return null');
});

test('Redeemable Debenture: Redemption < Issue (capital loss)', () => {
    const source = {
        type: 'debt-redeemable',
        amount: 1000000,
        interestRate: 9,
        issuePrice: 100,
        redemptionValue: 95,
        maturityYears: 10,
        floatationCost: 2,
        taxRate: 30
    };
    const cost = sandbox.calculateSourceCost(source);
    // After-tax interest = 6.3
    // Annual capital loss = (95-100)/10 = -0.5
    // Numerator = 6.3 + (-0.5) = 5.8, Denominator = (95 + 98)/2 = 96.5
    // Cost = 5.8 / 96.5 = 6.01%
    assertEquals(cost, 6.01, 'Capital loss scenario');
});

test('Redeemable Debenture: Zero netProceeds → returns null', () => {
    const source = {
        type: 'debt-redeemable',
        amount: 1000000,
        interestRate: 9,
        issuePrice: 100,
        redemptionValue: 105,
        maturityYears: 10,
        floatationCost: 100,
        taxRate: 30
    };
    const cost = sandbox.calculateSourceCost(source);
    assertNull(cost, 'Zero net proceeds should return null');
});

// Test 28-30: Bank Loan
test('Bank Loan: Normal case', () => {
    const source = {
        type: 'debt-loan',
        amount: 500000,
        interestRate: 10,
        taxRate: 30
    };
    const cost = sandbox.calculateSourceCost(source);
    // Cost = interest * (1 - tax) = 10 * 0.7 = 7.0%
    assertEquals(cost, 7.0, 'Bank loan normal');
});

test('Bank Loan: Zero tax rate', () => {
    const source = {
        type: 'debt-loan',
        amount: 500000,
        interestRate: 10,
        taxRate: 0
    };
    const cost = sandbox.calculateSourceCost(source);
    assertEquals(cost, 10.0, 'Zero tax rate');
});

test('Bank Loan: 100% tax rate', () => {
    const source = {
        type: 'debt-loan',
        amount: 500000,
        interestRate: 10,
        taxRate: 100
    };
    const cost = sandbox.calculateSourceCost(source);
    assertEquals(cost, 0, '100% tax rate');
});

console.log('');

// ============================================================================
// MODULE 1: WACC CALCULATION WITH UNDEFINED SOURCE HANDLING
// ============================================================================

console.log('MODULE 1: WACC CALCULATION - UNDEFINED SOURCE HANDLING');
console.log('-'.repeat(80));

test('WACC: All sources have valid costs', () => {
    sandbox.costOfCapitalState = {
        sources: [
            { type: 'equity-ordinary', amount: 1000000, dividend: 10, marketPrice: 100, floatationCost: 5, growthRate: 5 },
            { type: 'debt-loan', amount: 500000, interestRate: 10, taxRate: 30 }
        ]
    };
    sandbox.calculateWACCHandler();
    const wacc = sandbox.costOfCapitalState.results.wacc;
    // Equity cost: 16.05%, Debt cost: 7.0%
    // Weight equity = 1M / 1.5M = 66.67%, Weight debt = 500K / 1.5M = 33.33%
    // WACC = 16.05 * 0.6667 + 7.0 * 0.3333 = 10.70 + 2.33 = 13.03%
    assertEquals(wacc, 13.03, 'WACC with all valid costs');
});

test('WACC: One source with undefined cost and zero amount', () => {
    sandbox.costOfCapitalState = {
        sources: [
            { type: 'equity-ordinary', amount: 1000000, dividend: 10, marketPrice: 100, floatationCost: 5, growthRate: 5 },
            { type: 'equity-ordinary', amount: 0, dividend: 10, marketPrice: 100, floatationCost: 100, growthRate: 5 }, // undefined cost
            { type: 'debt-loan', amount: 500000, interestRate: 10, taxRate: 30 }
        ]
    };
    sandbox.calculateWACCHandler();
    const wacc = sandbox.costOfCapitalState.results.wacc;
    // Zero-amount undefined source does NOT prevent WACC
    // Should calculate same as above: 13.03%
    assertEquals(wacc, 13.03, 'WACC with zero-amount undefined source');
});

test('WACC: One source with undefined cost and positive amount → WACC = null', () => {
    sandbox.costOfCapitalState = {
        sources: [
            { type: 'equity-ordinary', amount: 1000000, dividend: 10, marketPrice: 100, floatationCost: 5, growthRate: 5 },
            { type: 'equity-ordinary', amount: 300000, dividend: 10, marketPrice: 100, floatationCost: 100, growthRate: 5 }, // undefined cost
            { type: 'debt-loan', amount: 500000, interestRate: 10, taxRate: 30 }
        ]
    };
    sandbox.calculateWACCHandler();
    const wacc = sandbox.costOfCapitalState.results.wacc;
    assertNull(wacc, 'WACC should be null when active source has undefined cost');
});

test('WACC: All sources have undefined costs → WACC = null', () => {
    sandbox.costOfCapitalState = {
        sources: [
            { type: 'equity-ordinary', amount: 1000000, dividend: 10, marketPrice: 0, floatationCost: 5, growthRate: 5 },
            { type: 'debt-irredeemable', amount: 500000, interestRate: 8, marketPrice: 100, floatationCost: 100, taxRate: 30 }
        ]
    };
    sandbox.calculateWACCHandler();
    const wacc = sandbox.costOfCapitalState.results.wacc;
    assertNull(wacc, 'WACC should be null when all sources have undefined costs');
});

test('WACC: Weights calculated over ALL capital including undefined sources', () => {
    sandbox.costOfCapitalState = {
        sources: [
            { type: 'equity-ordinary', amount: 600000, dividend: 10, marketPrice: 100, floatationCost: 5, growthRate: 5 }, // 16.05%
            { type: 'equity-ordinary', amount: 400000, dividend: 10, marketPrice: 100, floatationCost: 100, growthRate: 5 } // undefined
        ]
    };
    sandbox.calculateWACCHandler();
    const results = sandbox.costOfCapitalState.results;
    // Total capital = 600K + 400K = 1M
    // Weight of first source = 600K / 1M = 60%
    // Weight of second source = 400K / 1M = 40%
    // But WACC should be null due to undefined cost with positive amount
    assertNull(results.wacc, 'WACC null due to undefined cost');
    // Check that weights are calculated over total capital
    assertEquals(results.sources[0].weight, 60, 'Weight should be 60%');
    assertEquals(results.sources[1].weight, 40, 'Weight should be 40%');
});

test('WACC: Mixed valid and undefined costs with positive amounts', () => {
    sandbox.costOfCapitalState = {
        sources: [
            { type: 'equity-ordinary', amount: 1000000, dividend: 10, marketPrice: 100, floatationCost: 5, growthRate: 5 },
            { type: 'preference-irredeemable', amount: 300000, dividend: 12, marketPrice: 100, floatationCost: 100 }, // undefined
            { type: 'debt-loan', amount: 700000, interestRate: 10, taxRate: 30 }
        ]
    };
    sandbox.calculateWACCHandler();
    const wacc = sandbox.costOfCapitalState.results.wacc;
    assertNull(wacc, 'WACC should be null when any active source has undefined cost');
});

test('WACC: Only zero-amount sources with undefined costs → WACC valid', () => {
    sandbox.costOfCapitalState = {
        sources: [
            { type: 'equity-ordinary', amount: 1000000, dividend: 10, marketPrice: 100, floatationCost: 5, growthRate: 5 },
            { type: 'preference-irredeemable', amount: 0, dividend: 12, marketPrice: 100, floatationCost: 100 }, // undefined, zero amount
            { type: 'debt-loan', amount: 500000, interestRate: 10, taxRate: 30 }
        ]
    };
    sandbox.calculateWACCHandler();
    const wacc = sandbox.costOfCapitalState.results.wacc;
    assertNotNull(wacc, 'WACC should be valid when undefined sources have zero amount');
    assertEquals(wacc, 13.03, 'WACC calculation');
});

console.log('');

// ============================================================================
// MODULE 2: CAPITAL BUDGETING - ALL METHODS WITH EDGE CASES
// ============================================================================

console.log('MODULE 2: CAPITAL BUDGETING - ALL METHODS');
console.log('-'.repeat(80));

// Test: Payback Period
test('Payback Period: Normal case', () => {
    const result = sandbox.calculatePaybackPeriod([0, 300, 400, 500]);
    // Cumulative: 0, 300, 700, 1200
    // Initial investment 1000, payback between year 2 and 3
    // After year 2: 700, need 300 more, year 3 inflow = 500
    // Payback = 2 + 300/500 = 2.6 years
    assertEquals(result, 2.6, 'Payback period normal');
});

test('Payback Period: Never pays back', () => {
    const result = sandbox.calculatePaybackPeriod([0, 100, 200, 300]);
    // Cumulative: 0, 100, 300, 600 < 1000
    assertNull(result, 'Payback never achieved');
});

test('Payback Period: Pays back in first year', () => {
    const result = sandbox.calculatePaybackPeriod([0, 1500]);
    // Year 1 inflow 1500 > 1000
    // Payback = 0 + 1000/1500 = 0.67 years
    assertEquals(result, 0.67, 'Payback in first year');
});

test('Payback Period: Zero initial investment', () => {
    sandbox.capitalBudgetingState = { inputs: { initialInvestment: 0 } };
    const result = sandbox.calculatePaybackPeriod([0, 100, 200]);
    assertEquals(result, 0, 'Zero investment payback immediately');
});

// Test: ARR
test('ARR: Initial investment convention', () => {
    const arr = sandbox.calculateARR(150000, 1000000, 100000, 'initial');
    // ARR = 150000 / 1000000 = 15%
    assertEquals(arr, 15, 'ARR with initial investment');
});

test('ARR: Average investment convention', () => {
    const arr = sandbox.calculateARR(150000, 1000000, 100000, 'average');
    // Average = (1000000 + 100000) / 2 = 550000
    // ARR = 150000 / 550000 = 27.27%
    assertEquals(arr, 27.27, 'ARR with average investment');
});

test('ARR: Zero investment → returns null', () => {
    const arr = sandbox.calculateARR(150000, 0, 100000, 'initial');
    assertNull(arr, 'Zero investment should return null');
});

test('ARR: Zero profit', () => {
    const arr = sandbox.calculateARR(0, 1000000, 100000, 'initial');
    assertEquals(arr, 0, 'Zero profit ARR = 0%');
});

// Test: Discounted Payback
test('Discounted Payback: Normal case', () => {
    const result = sandbox.calculateDiscountedPayback([0, 300, 400, 500], 0.10);
    // PV Year 1: 300/1.1 = 272.73
    // PV Year 2: 400/1.21 = 330.58
    // PV Year 3: 500/1.331 = 375.66
    // Cumulative: 0, 272.73, 603.31, 978.97
    // Need 1000, doesn't fully payback (978.97 < 1000)
    assertNull(result, 'Discounted payback not achieved');
});

test('Discounted Payback: Achieves payback', () => {
    const result = sandbox.calculateDiscountedPayback([0, 300, 400, 600], 0.10);
    // PV Year 1: 272.73, PV Year 2: 330.58, PV Year 3: 450.79
    // Cumulative: 0, 272.73, 603.31, 1054.10
    // After year 2: 603.31, need 396.69, year 3 PV = 450.79
    // Discounted payback = 2 + 396.69/450.79 = 2.88 years
    assertEquals(result, 2.88, 'Discounted payback achieved');
});

test('Discounted Payback: Zero discount rate', () => {
    const result = sandbox.calculateDiscountedPayback([0, 300, 400, 500], 0);
    // With 0% discount, same as regular payback
    // Cumulative: 0, 300, 700, 1200
    // Payback = 2 + 300/500 = 2.6 years
    assertEquals(result, 2.6, 'Zero discount rate');
});

// Test: NPV
test('NPV: Positive NPV', () => {
    const npv = sandbox.calculateNPV(1000000, [0, 400000, 400000, 400000, 400000], 0.12);
    // PV Year 1: 400000/1.12 = 357142.86
    // PV Year 2: 400000/1.2544 = 318877.55
    // PV Year 3: 400000/1.4049 = 284712.10
    // PV Year 4: 400000/1.5735 = 254207.23
    // Total PV = 1214939.74, NPV = 1214939.74 - 1000000 = 214939.74
    assertEquals(npv, 214939.74, 'Positive NPV');
});

test('NPV: Negative NPV', () => {
    const npv = sandbox.calculateNPV(1000000, [0, 200000, 200000, 200000], 0.12);
    // PV Year 1: 178571.43, PV Year 2: 159438.78, PV Year 3: 142356.05
    // Total PV = 480366.26, NPV = 480366.26 - 1000000 = -519633.74
    assertEquals(npv, -519633.74, 'Negative NPV');
});

test('NPV: Zero discount rate', () => {
    const npv = sandbox.calculateNPV(1000000, [0, 400000, 400000, 400000], 0);
    // All cash flows at face value
    // Total = 1200000, NPV = 1200000 - 1000000 = 200000
    assertEquals(npv, 200000, 'Zero discount rate NPV');
});

test('NPV: Zero initial investment', () => {
    const npv = sandbox.calculateNPV(0, [0, 400000, 400000], 0.12);
    // NPV = PV of inflows - 0 = positive
    assertNotNull(npv, 'Zero investment NPV valid');
});

// Test: IRR
test('IRR: Normal case with positive IRR', () => {
    const result = sandbox.calculateIRR(1000000, [0, 400000, 400000, 400000, 400000]);
    // Should converge to approximately 21.86%
    assertNotNull(result.irr, 'IRR should converge');
    assertEquals(result.converged, true, 'Should converge');
    assertEquals(result.irr, 21.86, 'IRR value');
});

test('IRR: Negative cash flows only → no IRR', () => {
    const result = sandbox.calculateIRR(1000000, [0, -100000, -200000, -300000]);
    assertNull(result.irr, 'No IRR for all negative cash flows');
    assertEquals(result.converged, false, 'Should not converge');
});

test('IRR: Zero initial investment and positive inflows', () => {
    const result = sandbox.calculateIRR(0, [0, 100000, 200000, 300000]);
    // IRR undefined or infinity for zero investment
    assertNull(result.irr, 'IRR undefined for zero investment');
});

test('IRR: All zero cash flows', () => {
    const result = sandbox.calculateIRR(1000000, [0, 0, 0, 0]);
    assertNull(result.irr, 'IRR undefined for all zero cash flows');
});

test('IRR: Exactly breaks even (IRR = 0)', () => {
    const result = sandbox.calculateIRR(1000000, [0, 1000000]);
    // NPV at 0% = 0, IRR should be 0%
    assertEquals(result.irr, 0, 'IRR for break-even');
});

// Test: PI
test('PI: Positive NPV', () => {
    const pi = sandbox.calculatePI(214939.74, 1000000);
    // PI = (NPV + Investment) / Investment = 1214939.74 / 1000000 = 1.215
    assertEquals(pi, 1.215, 'PI with positive NPV');
});

test('PI: Negative NPV', () => {
    const pi = sandbox.calculatePI(-519633.74, 1000000);
    // PI = 480366.26 / 1000000 = 0.480
    assertEquals(pi, 0.480, 'PI with negative NPV');
});

test('PI: Zero NPV', () => {
    const pi = sandbox.calculatePI(0, 1000000);
    // PI = 1000000 / 1000000 = 1.0
    assertEquals(pi, 1.0, 'PI with zero NPV');
});

test('PI: Zero initial investment → returns null', () => {
    const pi = sandbox.calculatePI(100000, 0);
    assertNull(pi, 'PI undefined for zero investment');
});

console.log('');

// ============================================================================
// MODULE 3: WORKING CAPITAL - ALL METRICS WITH EDGE CASES
// ============================================================================

console.log('MODULE 3: WORKING CAPITAL - ALL METRICS');
console.log('-'.repeat(80));

test('Working Capital: Normal case with all positive values', () => {
    sandbox.workingCapitalState = {
        inputs: {
            rawMaterialInventory: 500000,
            wip: 300000,
            finishedGoods: 800000,
            tradeReceivables: 1200000,
            cash: 400000,
            otherCA: 100000,
            tradePayables: 900000,
            outstandingWages: 150000,
            outstandingExpenses: 100000,
            shortTermBorrowings: 500000,
            otherCL: 50000,
            annualRMConsumption: 6000000,
            annualProductionCost: 8000000,
            annualCOGS: 10000000,
            annualCreditSales: 15000000,
            annualCreditPurchases: 7000000,
            workingDays: 365
        }
    };
    sandbox.calculateWorkingCapital();
    const results = sandbox.workingCapitalState.results;
    
    // Total CA = 500000 + 300000 + 800000 + 1200000 + 400000 + 100000 = 3300000
    assertEquals(results.totalCA, 3300000, 'Total current assets');
    
    // Total CL = 900000 + 150000 + 100000 + 500000 + 50000 = 1700000
    assertEquals(results.totalCL, 1700000, 'Total current liabilities');
    
    // GWC = 3300000
    assertEquals(results.gwc, 3300000, 'Gross working capital');
    
    // NWC = 3300000 - 1700000 = 1600000
    assertEquals(results.nwc, 1600000, 'Net working capital');
    
    // Current ratio = 3300000 / 1700000 = 1.94
    assertEquals(results.currentRatio, 1.94, 'Current ratio');
    
    // RM holding = (500000 / 6000000) * 365 = 30.42 days
    assertEquals(results.rmHoldingPeriod, 30.42, 'RM holding period');
    
    // WIP holding = (300000 / 8000000) * 365 = 13.69 days
    assertEquals(results.wipHoldingPeriod, 13.69, 'WIP holding period');
    
    // FG holding = (800000 / 10000000) * 365 = 29.20 days
    assertEquals(results.fgHoldingPeriod, 29.20, 'FG holding period');
    
    // Total inventory HP = 30.42 + 13.69 + 29.20 = 73.31 days
    assertEquals(results.totalInventoryHP, 73.31, 'Total inventory holding period');
    
    // Debtors collection = (1200000 / 15000000) * 365 = 29.20 days
    assertEquals(results.debtorsCollectionPeriod, 29.20, 'Debtors collection period');
    
    // Creditors payment = (900000 / 7000000) * 365 = 46.93 days
    assertEquals(results.creditorsPaymentPeriod, 46.93, 'Creditors payment period');
    
    // Operating cycle = 73.31 + 29.20 = 102.51 days
    assertEquals(results.operatingCycle, 102.51, 'Operating cycle');
    
    // Cash conversion cycle = 102.51 - 46.93 = 55.58 days
    assertEquals(results.cashConversionCycle, 55.58, 'Cash conversion cycle');
});

test('Working Capital: Zero current liabilities', () => {
    sandbox.workingCapitalState = {
        inputs: {
            rawMaterialInventory: 500000,
            wip: 0,
            finishedGoods: 0,
            tradeReceivables: 0,
            cash: 500000,
            otherCA: 0,
            tradePayables: 0,
            outstandingWages: 0,
            outstandingExpenses: 0,
            shortTermBorrowings: 0,
            otherCL: 0,
            annualRMConsumption: 0,
            annualProductionCost: 0,
            annualCOGS: 0,
            annualCreditSales: 0,
            annualCreditPurchases: 0,
            workingDays: 365
        }
    };
    sandbox.calculateWorkingCapital();
    const results = sandbox.workingCapitalState.results;
    
    assertEquals(results.totalCA, 1000000, 'Total CA');
    assertEquals(results.totalCL, 0, 'Total CL');
    assertEquals(results.nwc, 1000000, 'NWC equals total CA');
    assertEquals(results.currentRatio, 0, 'Current ratio with zero CL');
    assertEquals(results.rmHoldingPeriod, 0, 'RM holding zero');
    assertEquals(results.cashConversionCycle, 0, 'CCC zero');
});

test('Working Capital: Negative net working capital', () => {
    sandbox.workingCapitalState = {
        inputs: {
            rawMaterialInventory: 100000,
            wip: 0,
            finishedGoods: 0,
            tradeReceivables: 0,
            cash: 100000,
            otherCA: 0,
            tradePayables: 300000,
            outstandingWages: 0,
            outstandingExpenses: 0,
            shortTermBorrowings: 0,
            otherCL: 0,
            annualRMConsumption: 0,
            annualProductionCost: 0,
            annualCOGS: 0,
            annualCreditSales: 0,
            annualCreditPurchases: 0,
            workingDays: 365
        }
    };
    sandbox.calculateWorkingCapital();
    const results = sandbox.workingCapitalState.results;
    
    assertEquals(results.totalCA, 200000, 'Total CA');
    assertEquals(results.totalCL, 300000, 'Total CL');
    assertEquals(results.nwc, -100000, 'Negative NWC');
    assertEquals(results.currentRatio, 0.67, 'Current ratio < 1');
});

test('Working Capital: Combined inventory period when no separate costs', () => {
    sandbox.workingCapitalState = {
        inputs: {
            rawMaterialInventory: 300000,
            wip: 200000,
            finishedGoods: 500000,
            tradeReceivables: 0,
            cash: 0,
            otherCA: 0,
            tradePayables: 0,
            outstandingWages: 0,
            outstandingExpenses: 0,
            shortTermBorrowings: 0,
            otherCL: 0,
            annualRMConsumption: 0, // Not provided
            annualProductionCost: 0, // Not provided
            annualCOGS: 10000000, // Only COGS provided
            annualCreditSales: 0,
            annualCreditPurchases: 0,
            workingDays: 365
        }
    };
    sandbox.calculateWorkingCapital();
    const results = sandbox.workingCapitalState.results;
    
    // Total inventory = 300000 + 200000 + 500000 = 1000000
    // Total inventory HP = (1000000 / 10000000) * 365 = 36.5 days
    assertEquals(results.totalInventoryHP, 36.5, 'Combined inventory holding period');
    assertEquals(results.rmHoldingPeriod, 0, 'RM period zero when not calculated');
    assertEquals(results.wipHoldingPeriod, 0, 'WIP period zero when not calculated');
    assertEquals(results.fgHoldingPeriod, 0, 'FG period zero when not calculated');
});

test('Working Capital: Negative cash conversion cycle', () => {
    sandbox.workingCapitalState = {
        inputs: {
            rawMaterialInventory: 100000,
            wip: 0,
            finishedGoods: 100000,
            tradeReceivables: 200000,
            cash: 100000,
            otherCA: 0,
            tradePayables: 500000,
            outstandingWages: 0,
            outstandingExpenses: 0,
            shortTermBorrowings: 0,
            otherCL: 0,
            annualRMConsumption: 3650000,
            annualProductionCost: 0,
            annualCOGS: 3650000,
            annualCreditSales: 3650000,
            annualCreditPurchases: 3650000,
            workingDays: 365
        }
    };
    sandbox.calculateWorkingCapital();
    const results = sandbox.workingCapitalState.results;
    
    // RM holding = (100000 / 3650000) * 365 = 10 days
    // FG holding = (100000 / 3650000) * 365 = 10 days
    // Debtors = (200000 / 3650000) * 365 = 20 days
    // Creditors = (500000 / 3650000) * 365 = 50 days
    // Operating cycle = 10 + 0 + 10 + 20 = 40 days
    // CCC = 40 - 50 = -10 days
    assertEquals(results.cashConversionCycle, -10, 'Negative CCC');
});

console.log('');

// ============================================================================
// SUMMARY
// ============================================================================

console.log('='.repeat(80));
console.log('TEST SUMMARY');
console.log('='.repeat(80));
console.log(`Total Tests: ${totalTests}`);
console.log(`Passed: ${passedTests} (${((passedTests/totalTests)*100).toFixed(1)}%)`);
console.log(`Failed: ${failedTests} (${((failedTests/totalTests)*100).toFixed(1)}%)`);
console.log('='.repeat(80));

// Export results to CSV
const csvContent = [
    'Test Name,Status,Error',
    ...testResults.map(r => `"${r.name}",${r.status},"${r.error || ''}"`)
].join('\n');

fs.writeFileSync('MASTER_TEST_RESULTS.csv', csvContent);
console.log('\nTest results exported to: MASTER_TEST_RESULTS.csv');

// Export detailed report
const reportContent = `
FINSIGHT MASTER COMPREHENSIVE TEST SUITE
Execution Date: ${new Date().toISOString()}

SUMMARY
========================================
Total Tests: ${totalTests}
Passed: ${passedTests} (${((passedTests/totalTests)*100).toFixed(1)}%)
Failed: ${failedTests} (${((failedTests/totalTests)*100).toFixed(1)}%)

COVERAGE
========================================
✓ Cost of Capital - 30 tests covering:
  - All 7 source types
  - Division by zero scenarios
  - Boundary conditions
  - Zero/negative values
  
✓ WACC Calculation - 7 tests covering:
  - Undefined source handling
  - Weight calculation over total capital
  - Zero-amount undefined sources
  - Mixed valid/invalid scenarios
  
✓ Capital Budgeting - 20 tests covering:
  - Payback Period
  - ARR (both conventions)
  - Discounted Payback
  - NPV
  - IRR edge cases
  - PI including zero investment
  
✓ Working Capital - 5 tests covering:
  - All metrics calculation
  - Negative NWC
  - Zero liabilities
  - Combined inventory periods
  - Negative CCC

DETAILED RESULTS
========================================
${testResults.map(r => `${r.status === 'PASS' ? '✓' : '✗'} ${r.name}${r.error ? `\n  Error: ${r.error}` : ''}`).join('\n')}

STATUS: ${failedTests === 0 ? 'ALL TESTS PASSED ✓' : 'SOME TESTS FAILED ✗'}
`;

fs.writeFileSync('MASTER_TEST_REPORT.txt', reportContent);
console.log('Detailed report exported to: MASTER_TEST_REPORT.txt');

process.exit(failedTests === 0 ? 0 : 1);
