// Execute Regression Tests in Node.js
const fs = require('fs');
const path = require('path');

// Read production files
const utilsCode = fs.readFileSync(path.join(__dirname, 'js', 'utils.js'), 'utf8');
const costOfCapitalCode = fs.readFileSync(path.join(__dirname, 'js', 'costOfCapital.js'), 'utf8');

// Mock DOM dependencies
global.document = { getElementById: () => ({ style: {}, textContent: '', appendChild: () => {}, querySelectorAll: () => [] }) };
global.localStorage = { getItem: () => null, setItem: () => {} };

// Execute production code
eval(utilsCode);
eval(costOfCapitalCode);

console.log('='.repeat(80));
console.log('FINSIGHT REGRESSION TESTS - FINANCIAL CORRECTNESS AUDIT');
console.log('Date:', new Date().toISOString());
console.log('='.repeat(80));
console.log();

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
let criticalFailed = 0;

function runTest(id, category, name, testFunc) {
    totalTests++;
    try {
        const result = testFunc();
        if (result.status === 'PASS') {
            passedTests++;
            console.log(`✓ ${id}: ${name}`);
        } else {
            failedTests++;
            if (category === 'Critical') criticalFailed++;
            console.log(`✗ ${id}: ${name}`);
            console.log(`    Expected: ${result.expected}`);
            console.log(`    Actual: ${result.actual}`);
            console.log(`    Reason: ${result.reason}`);
        }
    } catch (error) {
        failedTests++;
        if (category === 'Critical') criticalFailed++;
        console.log(`✗ ${id}: ${name} - EXCEPTION: ${error.message}`);
    }
}

console.log('=== CRITICAL TESTS: Undefined Must Return null (Not 0%) ===\n');

// Test 1: Zero market price
runTest('REG-01', 'Critical', 'Zero Market Price (Equity-Ordinary)', () => {
    const result = calculateSourceCost({
        type: 'equity-ordinary',
        inputs: { marketPrice: 0, expectedDividend: 10, growthRate: 5, flotationCost: 0 }
    });
    return {
        status: result === null ? 'PASS' : 'FAIL',
        expected: 'null',
        actual: result === null ? 'null' : String(result),
        reason: result === null ? 'Correctly returns null' : `Returned ${result} instead of null`
    };
});

// Test 2: 100% flotation cost
runTest('REG-02', 'Critical', '100% Flotation Cost (Net Proceeds = 0)', () => {
    const result = calculateSourceCost({
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 5, flotationCost: 100 }
    });
    return {
        status: result === null ? 'PASS' : 'FAIL',
        expected: 'null',
        actual: result === null ? 'null' : String(result),
        reason: result === null ? 'Correctly returns null for zero net proceeds' : `Returned ${result} instead of null`
    };
});

// Test 3: Zero market price (equity-retained)
runTest('REG-03', 'Critical', 'Zero Market Price (Equity-Retained)', () => {
    const result = calculateSourceCost({
        type: 'equity-retained',
        inputs: { marketPrice: 0, expectedDividend: 10, growthRate: 5 }
    });
    return {
        status: result === null ? 'PASS' : 'FAIL',
        expected: 'null',
        actual: result === null ? 'null' : String(result),
        reason: result === null ? 'Correctly returns null' : `Returned ${result} instead of null`
    };
});

// Test 4: Zero issue price (preference-irredeemable)
runTest('REG-04', 'Critical', 'Zero Issue Price (Preference-Irredeemable)', () => {
    const result = calculateSourceCost({
        type: 'preference-irredeemable',
        inputs: { annualDividend: 12, issuePrice: 0, flotationCost: 0 }
    });
    return {
        status: result === null ? 'PASS' : 'FAIL',
        expected: 'null',
        actual: result === null ? 'null' : String(result),
        reason: result === null ? 'Correctly returns null' : `Returned ${result} instead of null`
    };
});

// Test 5: Zero maturity years (preference-redeemable)
runTest('REG-05', 'Critical', 'Zero Maturity Years (Preference-Redeemable)', () => {
    const result = calculateSourceCost({
        type: 'preference-redeemable',
        inputs: { annualDividend: 12, issuePrice: 100, flotationCost: 0, redemptionValue: 100, maturityYears: 0 }
    });
    return {
        status: result === null ? 'PASS' : 'FAIL',
        expected: 'null',
        actual: result === null ? 'null' : String(result),
        reason: result === null ? 'Correctly returns null' : `Returned ${result} instead of null`
    };
});

// Test 6: Zero net proceeds (debt-irredeemable)
runTest('REG-06', 'Critical', 'Zero Net Proceeds (Debt-Irredeemable)', () => {
    const result = calculateSourceCost({
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 100, taxRate: 25 }
    });
    return {
        status: result === null ? 'PASS' : 'FAIL',
        expected: 'null',
        actual: result === null ? 'null' : String(result),
        reason: result === null ? 'Correctly returns null' : `Returned ${result} instead of null`
    };
});

// Test 7: Zero maturity years (debt-redeemable)
runTest('REG-07', 'Critical', 'Zero Maturity Years (Debt-Redeemable)', () => {
    const result = calculateSourceCost({
        type: 'debt-redeemable',
        inputs: { faceValue: 1000, issuePrice: 980, interestRate: 10, flotationCost: 0, redemptionValue: 1000, maturityYears: 0, taxRate: 25 }
    });
    return {
        status: result === null ? 'PASS' : 'FAIL',
        expected: 'null',
        actual: result === null ? 'null' : String(result),
        reason: result === null ? 'Correctly returns null' : `Returned ${result} instead of null`
    };
});

console.log('\n=== ACCEPTANCE TESTS: Legitimate Zero Values Must Be Accepted ===\n');

// Test 8: Zero dividend with positive growth
runTest('REG-08', 'Acceptance', 'Zero Dividend with Positive Growth', () => {
    const result = calculateSourceCost({
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 0, growthRate: 5, flotationCost: 0 }
    });
    return {
        status: (result !== null && Math.abs(result - 5.0) < 0.01) ? 'PASS' : 'FAIL',
        expected: '5%',
        actual: result !== null ? result.toFixed(2) + '%' : 'null',
        reason: result !== null ? 'Correctly calculates pure growth rate' : 'Should accept zero dividend'
    };
});

// Test 9: Zero growth with positive dividend
runTest('REG-09', 'Acceptance', 'Zero Growth with Positive Dividend', () => {
    const result = calculateSourceCost({
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: 0, flotationCost: 0 }
    });
    return {
        status: (result !== null && Math.abs(result - 10.0) < 0.01) ? 'PASS' : 'FAIL',
        expected: '10%',
        actual: result !== null ? result.toFixed(2) + '%' : 'null',
        reason: result !== null ? 'Correctly calculates pure dividend yield' : 'Should accept zero growth'
    };
});

// Test 10: Both zero
runTest('REG-10', 'Acceptance', 'Zero Dividend and Zero Growth', () => {
    const result = calculateSourceCost({
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 0, growthRate: 0, flotationCost: 0 }
    });
    return {
        status: (result !== null && Math.abs(result) < 0.01) ? 'PASS' : 'FAIL',
        expected: '0%',
        actual: result !== null ? result.toFixed(2) + '%' : 'null',
        reason: result !== null ? 'Correctly calculates 0% cost' : 'Should accept both zero'
    };
});

// Test 11: Zero interest rate
runTest('REG-11', 'Acceptance', 'Zero Interest Rate', () => {
    const result = calculateSourceCost({
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 0, flotationCost: 0, taxRate: 25 }
    });
    return {
        status: (result !== null && Math.abs(result) < 0.01) ? 'PASS' : 'FAIL',
        expected: '0%',
        actual: result !== null ? result.toFixed(2) + '%' : 'null',
        reason: result !== null ? 'Correctly calculates 0% cost' : 'Should accept zero interest'
    };
});

// Test 12: Zero tax rate
runTest('REG-12', 'Acceptance', 'Zero Tax Rate', () => {
    const result = calculateSourceCost({
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 0, taxRate: 0 }
    });
    return {
        status: (result !== null && Math.abs(result - 10.0) < 0.01) ? 'PASS' : 'FAIL',
        expected: '10%',
        actual: result !== null ? result.toFixed(2) + '%' : 'null',
        reason: result !== null ? 'Correctly accepts zero tax' : 'Should accept zero tax'
    };
});

// Test 13: 100% tax rate
runTest('REG-13', 'Acceptance', '100% Tax Rate', () => {
    const result = calculateSourceCost({
        type: 'debt-irredeemable',
        inputs: { faceValue: 1000, issuePrice: 1000, interestRate: 10, flotationCost: 0, taxRate: 100 }
    });
    return {
        status: (result !== null && Math.abs(result) < 0.01) ? 'PASS' : 'FAIL',
        expected: '0%',
        actual: result !== null ? result.toFixed(2) + '%' : 'null',
        reason: result !== null ? 'Correctly accepts 100% tax' : 'Should accept 100% tax'
    };
});

// Test 14: Negative growth
runTest('REG-14', 'Acceptance', 'Negative Growth Rate', () => {
    const result = calculateSourceCost({
        type: 'equity-ordinary',
        inputs: { marketPrice: 100, expectedDividend: 10, growthRate: -5, flotationCost: 0 }
    });
    return {
        status: (result !== null && Math.abs(result - 5.0) < 0.01) ? 'PASS' : 'FAIL',
        expected: '5%',
        actual: result !== null ? result.toFixed(2) + '%' : 'null',
        reason: result !== null ? 'Correctly handles negative growth' : 'Should accept negative growth'
    };
});

console.log('\n' + '='.repeat(80));
console.log('REGRESSION TEST SUMMARY');
console.log('='.repeat(80));
console.log(`Total Tests: ${totalTests}`);
console.log(`✓ Passed: ${passedTests}`);
console.log(`✗ Failed: ${failedTests}`);
console.log(`🚨 Critical Failed: ${criticalFailed}`);
console.log('='.repeat(80));

if (criticalFailed > 0) {
    console.log('\n' + '='.repeat(80));
    console.log('🚨 CRITICAL FAILURES DETECTED');
    console.log('='.repeat(80));
    console.log(`${criticalFailed} critical test(s) failed.`);
    console.log('These tests verify that undefined calculations return null (not 0%).');
    console.log('Returning 0% for an undefined calculation is FINANCIALLY INCORRECT.');
    console.log('The application must NOT be demonstrated until these are fixed.');
    console.log('='.repeat(80));
}

console.log('\n' + '='.repeat(80));
if (failedTests === 0) {
    console.log('✓ ALL REGRESSION TESTS PASSED');
    console.log('Application is financially correct and ready for demonstration');
} else {
    console.log(`✗ ${failedTests} REGRESSION TEST(S) FAILED`);
    console.log('Application requires fixes before demonstration');
}
console.log('='.repeat(80));

process.exit(failedTests > 0 ? 1 : 0);
