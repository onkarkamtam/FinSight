// FinSight - Working Capital Module

const workingCapitalState = {
    inputs: {
        // Current Assets
        rawMaterialInventory: 0,
        wip: 0,
        finishedGoods: 0,
        tradeReceivables: 0,
        cash: 0,
        otherCA: 0,
        // Current Liabilities
        tradePayables: 0,
        outstandingWages: 0,
        outstandingExpenses: 0,
        shortTermBorrowings: 0,
        otherCL: 0,
        // Operating Information
        annualRMConsumption: 0,
        annualProductionCost: 0,
        annualCOGS: 0,
        annualCreditSales: 0,
        annualCreditPurchases: 0,
        workingDays: 365
    },
    results: null
};

// Initialize Working Capital Module
function initWorkingCapital() {
    // Load saved data
    const savedData = loadFromStorage(STORAGE_KEYS.WORKING_CAPITAL);
    if (savedData) {
        workingCapitalState.inputs = savedData.inputs || workingCapitalState.inputs;
    }
    
    // Event Listeners
    document.getElementById('calculate-wc-btn')?.addEventListener('click', calculateWorkingCapital);
    document.getElementById('load-sample-wc')?.addEventListener('click', loadSampleDataWC);
    document.getElementById('reset-wc')?.addEventListener('click', resetWorkingCapital);
    document.getElementById('export-wc-csv')?.addEventListener('click', exportWCToCSV);
}

// Calculate Working Capital Metrics
function calculateWorkingCapital() {
    try {
        // Collect all inputs
        const inputs = {
            rawMaterialInventory: getInputValue('#rm-inventory'),
            wip: getInputValue('#wip'),
            finishedGoods: getInputValue('#finished-goods'),
            tradeReceivables: getInputValue('#trade-receivables'),
            cash: getInputValue('#cash'),
            otherCA: getInputValue('#other-ca'),
            tradePayables: getInputValue('#trade-payables'),
            outstandingWages: getInputValue('#outstanding-wages'),
            outstandingExpenses: getInputValue('#outstanding-expenses'),
            shortTermBorrowings: getInputValue('#short-term-borrowings'),
            otherCL: getInputValue('#other-cl'),
            annualRMConsumption: getInputValue('#annual-rm-consumption'),
            annualProductionCost: getInputValue('#annual-production-cost'),
            annualCOGS: getInputValue('#annual-cogs'),
            annualCreditSales: getInputValue('#annual-credit-sales'),
            annualCreditPurchases: getInputValue('#annual-credit-purchases'),
            workingDays: getInputValue('#working-days') || 365
        };
        
        workingCapitalState.inputs = inputs;
        
        // Calculate totals
        const totalCA = inputs.rawMaterialInventory + inputs.wip + inputs.finishedGoods + 
                       inputs.tradeReceivables + inputs.cash + inputs.otherCA;
        
        const totalCL = inputs.tradePayables + inputs.outstandingWages + 
                       inputs.outstandingExpenses + inputs.shortTermBorrowings + inputs.otherCL;
        
        // Calculate key metrics
        const gwc = totalCA;
        const nwc = totalCA - totalCL;
        const currentRatio = safeDiv(totalCA, totalCL, 0);
        
        // Calculate holding periods
        // If separate denominators are provided, calculate individual periods
        // Otherwise, calculate total inventory period using COGS
        let rmHoldingPeriod = 0;
        let wipHoldingPeriod = 0;
        let fgHoldingPeriod = 0;
        let totalInventoryHP = 0;
        
        // Check if separate annual costs are provided
        const hasRMConsumption = inputs.annualRMConsumption > 0;
        const hasProductionCost = inputs.annualProductionCost > 0;
        const hasCOGS = inputs.annualCOGS > 0;
        
        if (hasRMConsumption || hasProductionCost || hasCOGS) {
            if (hasRMConsumption) {
                rmHoldingPeriod = safeDiv(inputs.rawMaterialInventory, inputs.annualRMConsumption, 0) * inputs.workingDays;
            }
            if (hasProductionCost) {
                wipHoldingPeriod = safeDiv(inputs.wip, inputs.annualProductionCost, 0) * inputs.workingDays;
            }
            if (hasCOGS) {
                fgHoldingPeriod = safeDiv(inputs.finishedGoods, inputs.annualCOGS, 0) * inputs.workingDays;
            }
            
            // If separate costs not provided, use combined inventory / COGS
            if (!hasRMConsumption && !hasProductionCost && hasCOGS) {
                const totalInventory = inputs.rawMaterialInventory + inputs.wip + inputs.finishedGoods;
                totalInventoryHP = safeDiv(totalInventory, inputs.annualCOGS, 0) * inputs.workingDays;
            } else {
                totalInventoryHP = rmHoldingPeriod + wipHoldingPeriod + fgHoldingPeriod;
            }
        }
        
        const debtorsCollectionPeriod = safeDiv(inputs.tradeReceivables, inputs.annualCreditSales, 0) * inputs.workingDays;
        const creditorsPaymentPeriod = safeDiv(inputs.tradePayables, inputs.annualCreditPurchases, 0) * inputs.workingDays;
        
        const operatingCycle = totalInventoryHP + debtorsCollectionPeriod;
        const cashConversionCycle = operatingCycle - creditorsPaymentPeriod;
        
        // Build results object
        const results = {
            totalCA,
            totalCL,
            gwc,
            nwc,
            currentRatio,
            rmHoldingPeriod,
            wipHoldingPeriod,
            fgHoldingPeriod,
            totalInventoryHP,
            debtorsCollectionPeriod,
            creditorsPaymentPeriod,
            operatingCycle,
            cashConversionCycle,
            recommendations: generateWCRecommendations({
                currentRatio,
                rmHoldingPeriod,
                wipHoldingPeriod,
                fgHoldingPeriod,
                totalInventoryHP,
                debtorsCollectionPeriod,
                creditorsPaymentPeriod,
                cashConversionCycle,
                nwc
            })
        };
        
        workingCapitalState.results = results;
        displayWCResults(results);
        saveWCState();
        showSuccess('Working capital metrics calculated successfully');
        
    } catch (error) {
        console.error('Error calculating working capital:', error);
        showError('Error calculating working capital: ' + error.message);
    }
}

// Generate Recommendations
function generateWCRecommendations(metrics) {
    const recommendations = [];
    
    // Current Ratio Analysis
    if (metrics.currentRatio < 1.0) {
        recommendations.push({
            type: 'critical',
            icon: 'alert-triangle',
            message: 'Critical: Current ratio is below 1.0, indicating negative working capital. Immediate action required to improve liquidity.'
        });
    } else if (metrics.currentRatio < 1.5) {
        recommendations.push({
            type: 'warning',
            icon: 'alert-circle',
            message: 'Warning: Current ratio is below 1.5. Consider improving short-term liquidity position.'
        });
    } else if (metrics.currentRatio > 3.0) {
        recommendations.push({
            type: 'info',
            icon: 'info',
            message: 'Current ratio is very high. Consider utilizing excess liquidity for profitable investments.'
        });
    }
    
    // Inventory Management
    if (metrics.rmHoldingPeriod > 60) {
        recommendations.push({
            type: 'warning',
            icon: 'package',
            message: `Raw material holding period is ${metrics.rmHoldingPeriod.toFixed(0)} days. Consider implementing JIT inventory management and improving supplier relationships.`
        });
    }
    
    if (metrics.wipHoldingPeriod > 30) {
        recommendations.push({
            type: 'info',
            icon: 'settings',
            message: `Work-in-progress period is ${metrics.wipHoldingPeriod.toFixed(0)} days. Review production processes for efficiency improvements.`
        });
    }
    
    if (metrics.fgHoldingPeriod > 45) {
        recommendations.push({
            type: 'warning',
            icon: 'box',
            message: `Finished goods holding period is ${metrics.fgHoldingPeriod.toFixed(0)} days. Improve demand forecasting and sales strategies to reduce inventory holding time.`
        });
    }
    
    if (metrics.totalInventoryHP > 120) {
        recommendations.push({
            type: 'warning',
            icon: 'trending-down',
            message: 'Total inventory holding period exceeds 120 days. Implement comprehensive inventory optimization strategies.'
        });
    }
    
    // Receivables Management
    if (metrics.debtorsCollectionPeriod > 60) {
        recommendations.push({
            type: 'warning',
            icon: 'users',
            message: `Debtors collection period is ${metrics.debtorsCollectionPeriod.toFixed(0)} days. Tighten credit policies, improve collection procedures, and consider early payment discounts.`
        });
    } else if (metrics.debtorsCollectionPeriod > 90) {
        recommendations.push({
            type: 'critical',
            icon: 'alert-octagon',
            message: `Debtors collection period exceeds 90 days. Immediate action needed to improve receivables management and reduce bad debt risk.`
        });
    }
    
    // Payables Management
    if (metrics.creditorsPaymentPeriod < 30) {
        recommendations.push({
            type: 'info',
            icon: 'credit-card',
            message: `Creditors payment period is only ${metrics.creditorsPaymentPeriod.toFixed(0)} days. Negotiate extended payment terms with suppliers to improve cash flow.`
        });
    }
    
    // Operating Cycle
    if (metrics.operatingCycle > 120) {
        recommendations.push({
            type: 'warning',
            icon: 'repeat',
            message: `Operating cycle is ${metrics.operatingCycle.toFixed(0)} days. Focus on reducing inventory holding periods and improving collection efficiency.`
        });
    }
    
    // Cash Conversion Cycle
    if (metrics.cashConversionCycle > 90) {
        recommendations.push({
            type: 'warning',
            icon: 'dollar-sign',
            message: `Cash conversion cycle is ${metrics.cashConversionCycle.toFixed(0)} days. Working capital is tied up for extended periods. Optimize inventory, receivables, and payables management.`
        });
    } else if (metrics.cashConversionCycle < 0) {
        recommendations.push({
            type: 'success',
            icon: 'check-circle',
            message: 'Negative cash conversion cycle indicates suppliers are financing operations. This is a strong position, but ensure supplier relationships remain healthy.'
        });
    } else if (metrics.cashConversionCycle < 30) {
        recommendations.push({
            type: 'success',
            icon: 'thumbs-up',
            message: `Cash conversion cycle of ${metrics.cashConversionCycle.toFixed(0)} days is excellent. Continue maintaining efficient working capital management.`
        });
    }
    
    // Net Working Capital
    if (metrics.nwc < 0) {
        recommendations.push({
            type: 'critical',
            icon: 'alert-triangle',
            message: 'Negative net working capital. The company may face difficulties meeting short-term obligations. Consider raising additional capital or improving collections.'
        });
    }
    
    // If no issues found
    if (recommendations.length === 0) {
        recommendations.push({
            type: 'success',
            icon: 'check-circle',
            message: 'Working capital metrics are healthy. Continue monitoring key ratios and maintain current management practices.'
        });
    }
    
    return recommendations;
}

// Display Results
function displayWCResults(results) {
    // Update KPI Cards
    document.getElementById('gwc-value').textContent = formatCurrency(results.gwc);
    document.getElementById('nwc-value').textContent = formatCurrency(results.nwc);
    document.getElementById('current-ratio-value').textContent = results.currentRatio.toFixed(2);
    document.getElementById('ccc-value').textContent = `${results.cashConversionCycle.toFixed(1)} days`;
    
    // Update detailed metrics
    document.getElementById('rm-holding-period').textContent = `${results.rmHoldingPeriod.toFixed(1)} days`;
    document.getElementById('wip-holding-period').textContent = `${results.wipHoldingPeriod.toFixed(1)} days`;
    document.getElementById('fg-holding-period').textContent = `${results.fgHoldingPeriod.toFixed(1)} days`;
    document.getElementById('total-inventory-period').textContent = `${results.totalInventoryHP.toFixed(1)} days`;
    document.getElementById('debtors-period').textContent = `${results.debtorsCollectionPeriod.toFixed(1)} days`;
    document.getElementById('creditors-period').textContent = `${results.creditorsPaymentPeriod.toFixed(1)} days`;
    document.getElementById('operating-cycle').textContent = `${results.operatingCycle.toFixed(1)} days`;
    
    // Update recommendations
    const recommendationsContainer = document.getElementById('wc-recommendations');
    recommendationsContainer.innerHTML = '';
    
    results.recommendations.forEach(rec => {
        const recDiv = document.createElement('div');
        recDiv.className = `recommendation-item recommendation-${rec.type}`;
        recDiv.innerHTML = `
            <i data-lucide="${rec.icon}"></i>
            <span>${rec.message}</span>
        `;
        recommendationsContainer.appendChild(recDiv);
    });
    
    // Initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }
    
    // Update detailed metrics table
    const tbody = document.getElementById('wc-metrics-table-body');
    tbody.innerHTML = `
        <tr>
            <td>Gross Working Capital</td>
            <td class="text-right">${formatCurrency(results.gwc)}</td>
        </tr>
        <tr>
            <td>Net Working Capital</td>
            <td class="text-right">${formatCurrency(results.nwc)}</td>
        </tr>
        <tr>
            <td>Current Ratio</td>
            <td class="text-right">${results.currentRatio.toFixed(2)}</td>
        </tr>
        <tr>
            <td>Raw Material Holding Period</td>
            <td class="text-right">${results.rmHoldingPeriod.toFixed(1)} days</td>
        </tr>
        <tr>
            <td>Work-in-Progress Period</td>
            <td class="text-right">${results.wipHoldingPeriod.toFixed(1)} days</td>
        </tr>
        <tr>
            <td>Finished Goods Holding Period</td>
            <td class="text-right">${results.fgHoldingPeriod.toFixed(1)} days</td>
        </tr>
        <tr>
            <td>Total Inventory Holding Period</td>
            <td class="text-right font-bold">${results.totalInventoryHP.toFixed(1)} days</td>
        </tr>
        <tr>
            <td>Debtors Collection Period</td>
            <td class="text-right">${results.debtorsCollectionPeriod.toFixed(1)} days</td>
        </tr>
        <tr>
            <td>Creditors Payment Period</td>
            <td class="text-right">${results.creditorsPaymentPeriod.toFixed(1)} days</td>
        </tr>
        <tr>
            <td>Operating Cycle</td>
            <td class="text-right font-bold">${results.operatingCycle.toFixed(1)} days</td>
        </tr>
        <tr>
            <td>Cash Conversion Cycle</td>
            <td class="text-right font-bold">${results.cashConversionCycle.toFixed(1)} days</td>
        </tr>
    `;
    
    // Update Charts
    createWCCharts(results);
    
    // Show results section
    document.getElementById('wc-results').style.display = 'block';
}

// Create Charts
function createWCCharts(results) {
    const inputs = workingCapitalState.inputs;
    
    // Current Assets vs Liabilities
    createBarChart('currentAssetsVsLiabilities', 
        ['Current Assets', 'Current Liabilities'], 
        [{
            label: 'Amount',
            data: [results.totalCA, results.totalCL],
            backgroundColor: ['#2563eb', '#ef4444']
        }], 
        'Current Assets vs Current Liabilities'
    );
    
    // Working Capital Components (CA breakdown)
    const caLabels = ['Raw Material', 'WIP', 'Finished Goods', 'Receivables', 'Cash', 'Other'];
    const caData = [
        inputs.rawMaterialInventory,
        inputs.wip,
        inputs.finishedGoods,
        inputs.tradeReceivables,
        inputs.cash,
        inputs.otherCA
    ].filter(value => value > 0);
    
    const filteredCALabels = caLabels.filter((_, index) => [
        inputs.rawMaterialInventory,
        inputs.wip,
        inputs.finishedGoods,
        inputs.tradeReceivables,
        inputs.cash,
        inputs.otherCA
    ][index] > 0);
    
    createDoughnutChart('workingCapitalComponents', filteredCALabels, caData, 'Current Assets Composition');
    
    // Operating Cycle Breakdown
    const cycleLabels = ['RM Period', 'WIP Period', 'FG Period', 'Collection Period', 'Payment Period (-)'];
    const cycleData = [
        results.rmHoldingPeriod,
        results.wipHoldingPeriod,
        results.fgHoldingPeriod,
        results.debtorsCollectionPeriod,
        results.creditorsPaymentPeriod
    ];
    
    createHorizontalBarChart('operatingCycleBreakdown', cycleLabels, cycleData, 'Operating Cycle Components');
}

// Load Sample Data
function loadSampleDataWC() {
    // Set sample values
    setInputValue('#rm-inventory', 500000);
    setInputValue('#wip', 300000);
    setInputValue('#finished-goods', 800000);
    setInputValue('#trade-receivables', 1200000);
    setInputValue('#cash', 400000);
    setInputValue('#other-ca', 100000);
    
    setInputValue('#trade-payables', 900000);
    setInputValue('#outstanding-wages', 150000);
    setInputValue('#outstanding-expenses', 100000);
    setInputValue('#short-term-borrowings', 500000);
    setInputValue('#other-cl', 50000);
    
    setInputValue('#annual-rm-consumption', 6000000);
    setInputValue('#annual-production-cost', 8000000);
    setInputValue('#annual-cogs', 10000000);
    setInputValue('#annual-credit-sales', 15000000);
    setInputValue('#annual-credit-purchases', 7000000);
    setInputValue('#working-days', 365);
    
    showSuccess('Sample data loaded');
}

// Reset Module
function resetWorkingCapital() {
    if (confirm('Are you sure you want to reset all data?')) {
        workingCapitalState.inputs = {
            rawMaterialInventory: 0,
            wip: 0,
            finishedGoods: 0,
            tradeReceivables: 0,
            cash: 0,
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
        };
        workingCapitalState.results = null;
        
        // Clear all inputs
        document.querySelectorAll('#tab-working-capital input').forEach(input => {
            if (input.id === 'working-days') {
                input.value = 365;
            } else {
                input.value = '';
            }
        });
        
        document.getElementById('wc-results').style.display = 'none';
        destroyChart('currentAssetsVsLiabilities');
        destroyChart('workingCapitalComponents');
        destroyChart('operatingCycleBreakdown');
        clearStorage(STORAGE_KEYS.WORKING_CAPITAL);
        showSuccess('Data reset');
    }
}

// Export to CSV
function exportWCToCSV() {
    if (!workingCapitalState.results) {
        showError('Please calculate working capital metrics first');
        return;
    }
    
    const results = workingCapitalState.results;
    const data = [
        { Metric: 'Gross Working Capital', Value: results.gwc.toFixed(2) },
        { Metric: 'Net Working Capital', Value: results.nwc.toFixed(2) },
        { Metric: 'Current Ratio', Value: results.currentRatio.toFixed(2) },
        { Metric: 'Raw Material Holding Period (days)', Value: results.rmHoldingPeriod.toFixed(1) },
        { Metric: 'WIP Period (days)', Value: results.wipHoldingPeriod.toFixed(1) },
        { Metric: 'Finished Goods Period (days)', Value: results.fgHoldingPeriod.toFixed(1) },
        { Metric: 'Total Inventory Period (days)', Value: results.totalInventoryHP.toFixed(1) },
        { Metric: 'Debtors Collection Period (days)', Value: results.debtorsCollectionPeriod.toFixed(1) },
        { Metric: 'Creditors Payment Period (days)', Value: results.creditorsPaymentPeriod.toFixed(1) },
        { Metric: 'Operating Cycle (days)', Value: results.operatingCycle.toFixed(1) },
        { Metric: 'Cash Conversion Cycle (days)', Value: results.cashConversionCycle.toFixed(1) }
    ];
    
    exportToCSV(data, 'working-capital-analysis.csv');
}

// Save State
function saveWCState() {
    saveToStorage(STORAGE_KEYS.WORKING_CAPITAL, {
        inputs: workingCapitalState.inputs
    });
}
