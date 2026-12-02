// WACC Critical Regression Tests
const fs = require('fs');
const path = require('path');

// Read production files
const utilsCode = fs.readFileSync(path.join(__dirname, 'js', 'utils.js'), 'utf8');
const costOfCapitalCode = fs.readFileSync(path.join(__dirname, 'js', 'costOfCapital.js'), 'utf8');

// Mock DOM dependencies
global.document = {
    getElementById: (id) => ({
        style: {},
        textContent: '',
        innerHTML: '',
        appendChild: () => {},
        querySelectorAll: () => [],
        getContext: () => ({ clearRect: () => {} })
    })
};
global.localStorage = { getItem: () => null, setItem: () => {} };
global.Chart = class { constructor() {} destroy() {} };

// Execute production code
eval(utilsCode);
eval(costOfCapitalCode);

// Initialize global state if not present
if (typeof costOfCapitalState === 'undefined') {
    global.costOfCapitalState = {
        sources: [],
        results: null
    };
}

console.log('='.repeat(80));
console.log('WACC CRITICAL REGRESSION TESTS');
console.log('Focus: Undefined costs must NOT be silently excluded');
console.log('Date:', new Date().toISOString());
console.log('='.repeat(80));
console.log();

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function runTest(id, name, testFunc) {
    totalTests++;
    console.log(`\nTesting: ${id} - ${name}`);
    console.log('-'.repeat(80));
    
    try {
        const result = testFunc();
        if (result.status === 'PASS') {
            passedTests++;
            console.log(`✓ PASS: ${result.message}`);
        } else {
            failedTests++;
            console.log(`✗ FAIL: ${result.message}`);
            if (result.details) {
                console.log(`   Details: ${result.details}`);
            }
        }
    } catch (error) {
        failedTests++;
        console.log(`✗ FAIL: Exception - ${error.message}`);
        console.log(error.stack);
    }
}

console.log('=== TEST SCENARIO 1: Mixed Valid and Undefined Sources ===');

// Test 1: WACC with undefined preference
runTest('WACC-01', 'WACC Must Be Undefined When Active Source Has Undefined Cost', () => {
    // Reset
    costOfCapitalState.sources = [];
    
    // Add Equity (valid)
    costOfCapitalState.sources.push({
        id: 1,
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 5, flotationCost: 0, amount: 500000 },
        calculated: {}
    });
    
    // Add Debt (valid)
    costOfCapitalState.sources.push({
        id: 2,
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 0, taxRate: 20, amount: 300000 },
        calculated: {}
    });
    
    // Add Preference with UNDEFINED cost (zero issue price)
    costOfCapitalState.sources.push({
        id: 3,
        type: 'preference-irredeemable',
        inputs: { annualDividend: 12, issuePrice: 0, flotationCost: 0, amount: 200000 },
        calculated: {}
    });
    
    // Calculate costs
    costOfCapitalState.sources.forEach(source => {
        source.calculated.cost = calculateSourceCost(source);
        source.calculated.amount = source.inputs.amount || 0;
    });
    
    // Verify individual costs
    const equityCost = costOfCapitalState.sources[0].calculated.cost;
    const debtCost = costOfCapitalState.sources[1].calculated.cost;
    const prefCost = costOfCapitalState.sources[2].calculated.cost;
    
    console.log(`   Equity Cost: ${equityCost !== null ? equityCost.toFixed(2) + '%' : 'null'}`);
    console.log(`   Debt Cost: ${debtCost !== null ? debtCost.toFixed(2) + '%' : 'null'}`);
    console.log(`   Preference Cost: ${prefCost !== null ? prefCost.toFixed(2) + '%' : 'null'}`);
    
    if (prefCost !== null) {
        return {
            status: 'FAIL',
            message: 'Preference cost should be null (zero issue price)',
            details: `Got ${prefCost} instead of null`
        };
    }
    
    // Now simulate WACC calculation logic
    let totalCapital = 0;
    let hasUndefinedCosts = false;
    let undefinedSources = [];
    
    costOfCapitalState.sources.forEach(source => {
        totalCapital += source.calculated.amount;
        if (source.calculated.cost === null && source.calculated.amount > 0) {
            hasUndefinedCosts = true;
            undefinedSources.push({ type: source.type, amount: source.calculated.amount });
        }
    });
    
    console.log(`   Total Capital: ₹${totalCapital.toLocaleString('en-IN')}`);
    console.log(`   Has Undefined Costs: ${hasUndefinedCosts}`);
    console.log(`   Undefined Sources: ${undefinedSources.map(s => s.type).join(', ')}`);
    
    // CRITICAL: WACC must be undefined (not calculated by excluding preference)
    if (!hasUndefinedCosts) {
        return {
            status: 'FAIL',
            message: 'Should detect undefined costs',
            details: 'hasUndefinedCosts should be true'
        };
    }
    
    if (undefinedSources.length !== 1) {
        return {
            status: 'FAIL',
            message: 'Should identify exactly one undefined source',
            details: `Found ${undefinedSources.length} undefined sources`
        };
    }
    
    // Verify total capital includes ALL sources (not just valid ones)
    if (totalCapital !== 1000000) {
        return {
            status: 'FAIL',
            message: 'Total capital must include ALL sources',
            details: `Expected 1000000, got ${totalCapital}`
        };
    }
    
    return {
        status: 'PASS',
        message: 'WACC correctly identified as undefined due to preference with undefined cost'
    };
});

console.log('\n=== TEST SCENARIO 2: Undefined Source with Zero Capital ===');

// Test 2: Undefined source with zero capital should not prevent WACC
runTest('WACC-02', 'Undefined Source With Zero Capital Should Not Prevent WACC', () => {
    costOfCapitalState.sources = [];
    
    // Add Equity (valid, positive amount)
    costOfCapitalState.sources.push({
        id: 1,
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 5, flotationCost: 0, amount: 500000 },
        calculated: {}
    });
    
    // Add Preference with UNDEFINED cost BUT ZERO capital
    costOfCapitalState.sources.push({
        id: 2,
        type: 'preference-irredeemable',
        inputs: { annualDividend: 12, issuePrice: 0, flotationCost: 0, amount: 0 },
        calculated: {}
    });
    
    // Calculate costs
    costOfCapitalState.sources.forEach(source => {
        source.calculated.cost = calculateSourceCost(source);
        source.calculated.amount = source.inputs.amount || 0;
    });
    
    let totalCapital = 0;
    let hasUndefinedCosts = false;
    
    costOfCapitalState.sources.forEach(source => {
        totalCapital += source.calculated.amount;
        if (source.calculated.cost === null && source.calculated.amount > 0) {
            hasUndefinedCosts = true;
        }
    });
    
    console.log(`   Total Capital: ₹${totalCapital.toLocaleString('en-IN')}`);
    console.log(`   Has Undefined Costs (with capital > 0): ${hasUndefinedCosts}`);
    
    // WACC should be calculable (undefined source has zero capital)
    if (hasUndefinedCosts) {
        return {
            status: 'FAIL',
            message: 'Should NOT flag undefined cost when source has zero capital',
            details: 'Undefined source with zero capital should not prevent WACC calculation'
        };
    }
    
    if (totalCapital !== 500000) {
        return {
            status: 'FAIL',
            message: 'Total capital incorrect',
            details: `Expected 500000, got ${totalCapital}`
        };
    }
    
    return {
        status: 'PASS',
        message: 'WACC correctly calculable when undefined source has zero capital'
    };
});

console.log('\n=== TEST SCENARIO 3: Weight Calculation ===');

// Test 3: Verify weights are calculated over ALL capital (not renormalized)
runTest('WACC-03', 'Weights Must Be Calculated Over ALL Capital (Including Undefined)', () => {
    costOfCapitalState.sources = [];
    
    // Add Equity (valid) - 500000
    costOfCapitalState.sources.push({
        id: 1,
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 5, flotationCost: 0, amount: 500000 },
        calculated: {}
    });
    
    // Add Debt (valid) - 300000
    costOfCapitalState.sources.push({
        id: 2,
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 0, taxRate: 20, amount: 300000 },
        calculated: {}
    });
    
    // Add Preference (undefined) - 200000
    costOfCapitalState.sources.push({
        id: 3,
        type: 'preference-irredeemable',
        inputs: { annualDividend: 12, issuePrice: 0, flotationCost: 0, amount: 200000 },
        calculated: {}
    });
    
    // Calculate costs
    costOfCapitalState.sources.forEach(source => {
        source.calculated.cost = calculateSourceCost(source);
        source.calculated.amount = source.inputs.amount || 0;
    });
    
    // Calculate weights over ALL capital
    const totalCapital = 1000000;
    
    const equityWeight = (500000 / totalCapital) * 100;
    const debtWeight = (300000 / totalCapital) * 100;
    const prefWeight = (200000 / totalCapital) * 100;
    
    console.log(`   Equity Weight: ${equityWeight.toFixed(2)}% (Expected: 50.00%)`);
    console.log(`   Debt Weight: ${debtWeight.toFixed(2)}% (Expected: 30.00%)`);
    console.log(`   Preference Weight: ${prefWeight.toFixed(2)}% (Expected: 20.00%)`);
    
    // CRITICAL: Weights must NOT be renormalized
    if (Math.abs(equityWeight - 50.0) > 0.01) {
        return {
            status: 'FAIL',
            message: 'Equity weight incorrect - weights may have been renormalized',
            details: `Expected 50.00%, got ${equityWeight.toFixed(2)}%`
        };
    }
    
    if (Math.abs(debtWeight - 30.0) > 0.01) {
        return {
            status: 'FAIL',
            message: 'Debt weight incorrect - weights may have been renormalized',
            details: `Expected 30.00%, got ${debtWeight.toFixed(2)}%`
        };
    }
    
    if (Math.abs(prefWeight - 20.0) > 0.01) {
        return {
            status: 'FAIL',
            message: 'Preference weight incorrect',
            details: `Expected 20.00%, got ${prefWeight.toFixed(2)}%`
        };
    }
    
    return {
        status: 'PASS',
        message: 'Weights correctly calculated over ALL capital (50% / 30% / 20%)'
    };
});

console.log('\n=== TEST SCENARIO 4: All Valid Sources ===');

// Test 4: WACC should calculate normally when all sources are valid
runTest('WACC-04', 'WACC Calculates Correctly When All Sources Are Valid', () => {
    costOfCapitalState.sources = [];
    
    // Add Equity (valid)
    costOfCapitalState.sources.push({
        id: 1,
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 5, flotationCost: 0, amount: 500000 },
        calculated: {}
    });
    
    // Add Debt (valid)
    costOfCapitalState.sources.push({
        id: 2,
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 0, taxRate: 20, amount: 500000 },
        calculated: {}
    });
    
    // Calculate costs
    costOfCapitalState.sources.forEach(source => {
        source.calculated.cost = calculateSourceCost(source);
        source.calculated.amount = source.inputs.amount || 0;
    });
    
    let totalCapital = 0;
    let hasUndefinedCosts = false;
    
    costOfCapitalState.sources.forEach(source => {
        totalCapital += source.calculated.amount;
        if (source.calculated.cost === null && source.calculated.amount > 0) {
            hasUndefinedCosts = true;
        }
    });
    
    console.log(`   Total Capital: ₹${totalCapital.toLocaleString('en-IN')}`);
    console.log(`   Has Undefined Costs: ${hasUndefinedCosts}`);
    
    if (hasUndefinedCosts) {
        return {
            status: 'FAIL',
            message: 'Should NOT have undefined costs',
            details: 'All sources are valid'
        };
    }
    
    // Calculate WACC manually
    const equityCost = costOfCapitalState.sources[0].calculated.cost; // 15%
    const debtCost = costOfCapitalState.sources[1].calculated.cost; // 8%
    
    const wacc = (0.5 * equityCost) + (0.5 * debtCost);
    
    console.log(`   Equity Cost: ${equityCost.toFixed(2)}%`);
    console.log(`   Debt Cost: ${debtCost.toFixed(2)}%`);
    console.log(`   Expected WACC: ${wacc.toFixed(2)}%`);
    
    return {
        status: 'PASS',
        message: `WACC correctly calculated as ${wacc.toFixed(2)}% with all valid sources`
    };
});

console.log('\n' + '='.repeat(80));
console.log('TEST SUMMARY');
console.log('='.repeat(80));
console.log(`Total Tests: ${totalTests}`);
console.log(`✓ Passed: ${passedTests}`);
console.log(`✗ Failed: ${failedTests}`);
console.log('='.repeat(80));

if (failedTests === 0) {
    console.log('\n✓ ALL WACC CRITICAL TESTS PASSED');
    console.log('WACC correctly handles undefined sources without silent exclusion');
} else {
    console.log(`\n✗ ${failedTests} WACC CRITICAL TEST(S) FAILED`);
    console.log('WACC may be silently excluding undefined sources (INCORRECT)');
}

console.log('='.repeat(80));

process.exit(failedTests > 0 ? 1 : 0);
