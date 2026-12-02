// Browser-based Edge Case Test Executor using Puppeteer
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
    console.log('='.repeat(80));
    console.log('FINSIGHT EDGE CASE TEST EXECUTION AUDIT - BROWSER MODE');
    console.log('Date:', new Date().toISOString());
    console.log('='.repeat(80));
    console.log();

    // Launch headless browser
    console.log('Launching browser...');
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // Set console message handler
    page.on('console', msg => {
        const text = msg.text();
        if (text.includes('WARN:') || text.includes('warn')) {
            console.log(`  ⚠ Browser Console: ${text}`);
        }
    });

    // Navigate to test page
    const testFilePath = 'file:///' + path.resolve(__dirname, 'edge-case-test-suite.html').replace(/\\/g, '/');
    console.log('Loading test suite:', testFilePath);
    
    await page.goto(testFilePath, { waitUntil: 'networkidle0' });

    // Wait a moment for scripts to load
    await page.waitForTimeout(1000);

    // Run all edge case tests
    console.log('Executing edge case tests...\n');
    
    const results = await page.evaluate(() => {
        // Run the test suite
        runAllEdgeCaseTests();
        
        // Wait for tests to complete
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    testResults: window.testResults || [],
                    bugsFound: window.bugsFound || []
                });
            }, 2000);
        });
    });

    console.log('='.repeat(80));
    console.log('TEST RESULTS SUMMARY');
    console.log('='.repeat(80));
    
    const totalTests = results.testResults.length;
    const passedTests = results.testResults.filter(t => t.status === 'PASS').length;
    const failedTests = results.testResults.filter(t => t.status === 'FAIL').length;
    const warnedTests = results.testResults.filter(t => t.status === 'WARN').length;
    const undefinedTests = results.testResults.filter(t => t.status === 'UNDEFINED').length;

    console.log(`Total Tests Executed: ${totalTests}`);
    console.log(`✓ Passed: ${passedTests}`);
    console.log(`✗ Failed: ${failedTests}`);
    console.log(`⚠ Warnings: ${warnedTests}`);
    console.log(`⊘ Undefined: ${undefinedTests}`);
    console.log('='.repeat(80));

    // Group by module
    const byModule = results.testResults.reduce((acc, test) => {
        if (!acc[test.module]) {
            acc[test.module] = { total: 0, passed: 0, failed: 0, warned: 0 };
        }
        acc[test.module].total++;
        if (test.status === 'PASS') acc[test.module].passed++;
        if (test.status === 'FAIL') acc[test.module].failed++;
        if (test.status === 'WARN') acc[test.module].warned++;
        return acc;
    }, {});

    console.log('\nRESULTS BY MODULE:');
    console.log('='.repeat(80));
    Object.entries(byModule).forEach(([module, stats]) => {
        console.log(`${module}:`);
        console.log(`  Total: ${stats.total} | ✓ ${stats.passed} | ✗ ${stats.failed} | ⚠ ${stats.warned}`);
    });

    // Show failed tests
    if (failedTests > 0) {
        console.log('\n' + '='.repeat(80));
        console.log('FAILED TESTS DETAILS');
        console.log('='.repeat(80));
        
        results.testResults
            .filter(t => t.status === 'FAIL')
            .forEach((test, index) => {
                console.log(`\n${index + 1}. ${test.id}: ${test.testName}`);
                console.log(`   Module: ${test.module}`);
                console.log(`   Expected: ${test.expected}`);
                console.log(`   Actual: ${test.actual}`);
                console.log(`   Notes: ${test.notes}`);
            });
    }

    // Show warned tests
    if (warnedTests > 0) {
        console.log('\n' + '='.repeat(80));
        console.log('WARNED TESTS DETAILS');
        console.log('='.repeat(80));
        
        results.testResults
            .filter(t => t.status === 'WARN')
            .forEach((test, index) => {
                console.log(`\n${index + 1}. ${test.id}: ${test.testName}`);
                console.log(`   Module: ${test.module}`);
                console.log(`   Notes: ${test.notes}`);
            });
    }

    // Critical Edge Cases Report
    console.log('\n' + '='.repeat(80));
    console.log('CRITICAL EDGE CASES VERIFICATION');
    console.log('='.repeat(80));

    const criticalTests = [
        { id: 'EC-COC-EQ-05', name: 'Zero Market Price (Division by Zero)' },
        { id: 'EC-COC-EQ-06', name: 'Flotation Cost = 100% (Zero Net Proceeds)' },
        { id: 'EC-CB-IRR-01', name: 'Zero Initial Investment (IRR Undefined)' },
        { id: 'EC-CB-IRR-02', name: 'All Zero Cash Flows (IRR Undefined)' },
        { id: 'EC-CB-IRR-03', name: 'Multiple IRRs Warning' },
        { id: 'EC-CB-PI-01', name: 'Zero Initial Investment (PI Undefined)' },
    ];

    criticalTests.forEach(critical => {
        const test = results.testResults.find(t => t.id === critical.id);
        if (test) {
            const icon = test.status === 'PASS' ? '✓' : (test.status === 'FAIL' ? '✗' : '⚠');
            console.log(`${icon} ${critical.name}: ${test.status}`);
            if (test.status !== 'PASS') {
                console.log(`    ${test.notes}`);
            }
        } else {
            console.log(`⊘ ${critical.name}: NOT FOUND`);
        }
    });

    // Export results to CSV
    console.log('\n' + '='.repeat(80));
    console.log('EXPORTING RESULTS TO CSV');
    console.log('='.repeat(80));
    
    const csvHeader = 'ID,Module,Test Name,Expected,Actual,Status,Notes\n';
    const csvRows = results.testResults.map(test => {
        return `"${test.id}","${test.module}","${test.testName}","${test.expected}","${test.actual}","${test.status}","${test.notes}"`;
    }).join('\n');
    
    const csvContent = csvHeader + csvRows;
    const csvPath = path.join(__dirname, 'EDGE_CASE_TEST_EXECUTION_RESULTS.csv');
    fs.writeFileSync(csvPath, csvContent);
    console.log(`Results exported to: ${csvPath}`);

    // Final verdict
    console.log('\n' + '='.repeat(80));
    console.log('FINAL VERDICT');
    console.log('='.repeat(80));
    
    if (failedTests === 0) {
        console.log('✓ ALL EDGE CASE TESTS PASSED');
        console.log('✓ Application is ready for faculty evaluation with unusual inputs');
    } else {
        console.log(`✗ ${failedTests} TEST(S) FAILED`);
        console.log('⚠ Additional fixes required before faculty demonstration');
    }
    
    console.log('='.repeat(80));

    await browser.close();
    
    process.exit(failedTests > 0 ? 1 : 0);
})();
