// FinSight - Capital Budgeting Module

const capitalBudgetingState = {
    inputs: {
        initialInvestment: 0,
        projectDuration: 5,
        discountRate: 0,
        taxRate: 0,
        salvageValue: 0,
        arrConvention: 'initial',
        maxAcceptablePayback: 0,
        minAcceptableARR: 0,
        avgAnnualProfit: 0
    },
    cashFlows: [],
    results: null
};

// Initialize Capital Budgeting Module
function initCapitalBudgeting() {
    // Load saved data
    const savedData = loadFromStorage(STORAGE_KEYS.CAPITAL_BUDGETING);
    if (savedData) {
        capitalBudgetingState.inputs = savedData.inputs || capitalBudgetingState.inputs;
        capitalBudgetingState.cashFlows = savedData.cashFlows || [];
    }
    
    // Event Listeners
    document.getElementById('project-duration')?.addEventListener('change', generateCashFlowInputs);
    document.getElementById('calculate-cb-btn')?.addEventListener('click', calculateAllMetrics);
    document.getElementById('load-sample-cb')?.addEventListener('click', loadSampleDataCB);
    document.getElementById('reset-cb')?.addEventListener('click', resetCapitalBudgeting);
    document.getElementById('export-cb-csv')?.addEventListener('click', exportCBToCSV);
    
    // Generate initial cash flow inputs
    if (capitalBudgetingState.cashFlows.length > 0) {
        generateCashFlowInputs();
    }
}

// Generate Cash Flow Input Fields
function generateCashFlowInputs() {
    const duration = parseInt(document.getElementById('project-duration')?.value || 5);
    const container = document.getElementById('cash-flow-inputs');
    
    if (!container) return;
    
    // Store existing values
    const existingFlows = {};
    capitalBudgetingState.cashFlows.forEach((cf, index) => {
        existingFlows[index] = cf;
    });
    
    container.innerHTML = '';
    capitalBudgetingState.cashFlows = [];
    
    for (let year = 1; year <= duration; year++) {
        const existing = existingFlows[year - 1] || { inflow: 0, expense: 0, depreciation: 0 };
        
        const yearDiv = document.createElement('div');
        yearDiv.className = 'cash-flow-year';
        yearDiv.innerHTML = `
            <h4>Year ${year}</h4>
            <div class="input-row">
                <div class="input-group">
                    <label>Cash Inflow</label>
                    <input type="number" class="form-input" data-year="${year}" data-field="inflow" 
                           value="${existing.inflow || ''}" min="0" step="1000">
                </div>
                <div class="input-group">
                    <label>Operating Expenses</label>
                    <input type="number" class="form-input" data-year="${year}" data-field="expense" 
                           value="${existing.expense || ''}" min="0" step="1000">
                </div>
                <div class="input-group">
                    <label>Depreciation</label>
                    <input type="number" class="form-input" data-year="${year}" data-field="depreciation" 
                           value="${existing.depreciation || ''}" min="0" step="1000">
                </div>
            </div>
        `;
        
        container.appendChild(yearDiv);
        
        capitalBudgetingState.cashFlows.push({
            year: year,
            inflow: existing.inflow || 0,
            expense: existing.expense || 0,
            depreciation: existing.depreciation || 0
        });
    }
    
    // Add event listeners
    container.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            const year = parseInt(input.dataset.year);
            const field = input.dataset.field;
            const value = parseFloat(input.value) || 0;
            
            const cashFlow = capitalBudgetingState.cashFlows.find(cf => cf.year === year);
            if (cashFlow) {
                cashFlow[field] = value;
            }
            saveCBState();
        });
    });
}

// Calculate Net Cash Flows (after tax)
function calculateNetCashFlows() {
    const taxRate = getInputValue('#tax-rate') / 100;
    const salvageValue = getInputValue('#salvage-value');
    const duration = capitalBudgetingState.cashFlows.length;
    
    return capitalBudgetingState.cashFlows.map((cf, index) => {
        const netInflow = cf.inflow - cf.expense;
        const taxableIncome = netInflow - cf.depreciation;
        const tax = taxableIncome * taxRate;
        let netCashFlow = netInflow - tax;
        
        // Add salvage value in final year
        if (index === duration - 1) {
            netCashFlow += salvageValue;
        }
        
        return netCashFlow;
    });
}

// Calculate Payback Period
function calculatePaybackPeriod(initialInvestment, cashFlows) {
    let cumulative = 0;
    
    for (let i = 0; i < cashFlows.length; i++) {
        cumulative += cashFlows[i];
        
        if (cumulative >= initialInvestment) {
            const previousCumulative = cumulative - cashFlows[i];
            const fraction = (initialInvestment - previousCumulative) / cashFlows[i];
            return {
                years: i + fraction,
                recoveredInYear: i + 1,
                fraction: fraction
            };
        }
    }
    
    return { years: null, recoveredInYear: null, fraction: 0 };
}

// Calculate ARR
function calculateARR(avgProfit, initialInvestment, salvageValue, convention) {
    let avgInvestment;
    
    if (convention === 'initial') {
        avgInvestment = initialInvestment;
    } else {
        avgInvestment = (initialInvestment + salvageValue) / 2;
    }
    
    const arr = (avgProfit / avgInvestment) * 100;
    return { arr, avgInvestment };
}

// Calculate Discounted Payback Period
function calculateDiscountedPaybackPeriod(initialInvestment, cashFlows, discountRate) {
    let cumulative = 0;
    
    for (let i = 0; i < cashFlows.length; i++) {
        const pv = cashFlows[i] / Math.pow(1 + discountRate, i + 1);
        cumulative += pv;
        
        if (cumulative >= initialInvestment) {
            const previousCumulative = cumulative - pv;
            const fraction = (initialInvestment - previousCumulative) / pv;
            return {
                years: i + fraction,
                recoveredInYear: i + 1,
                fraction: fraction
            };
        }
    }
    
    return { years: null, recoveredInYear: null, fraction: 0 };
}

// Calculate NPV
function calculateNPV(initialInvestment, cashFlows, discountRate) {
    let npv = -initialInvestment;
    const pvs = [];
    const factors = [];
    
    cashFlows.forEach((cf, index) => {
        const factor = 1 / Math.pow(1 + discountRate, index + 1);
        const pv = cf * factor;
        npv += pv;
        pvs.push(pv);
        factors.push(factor);
    });
    
    return { npv, pvs, factors };
}

// Calculate NPV for a given rate (helper for IRR)
function calculateNPVForRate(initialInvestment, cashFlows, rate) {
    let npv = -initialInvestment;
    
    for (let i = 0; i < cashFlows.length; i++) {
        npv += cashFlows[i] / Math.pow(1 + rate, i + 1);
    }
    
    return npv;
}

// Calculate IRR using bisection method
function calculateIRR(initialInvestment, cashFlows) {
    // Edge case: Zero or negative initial investment
    if (initialInvestment <= 0) {
        console.warn('IRR undefined: Initial investment must be positive');
        return { irr: null, converged: false, iterations: 0, reason: 'Zero or negative initial investment' };
    }
    
    // Edge case: All zero cash flows
    const hasNonZeroCF = cashFlows.some(cf => cf !== 0);
    if (!hasNonZeroCF) {
        console.warn('IRR undefined: All cash flows are zero');
        return { irr: null, converged: false, iterations: 0, reason: 'All zero cash flows' };
    }
    
    let low = -0.99;
    let high = 10.0;
    let mid, npv;
    let iterations = 0;
    const maxIterations = 100;
    const tolerance = Math.abs(initialInvestment) * 0.00001; // Relative tolerance (0.001% of investment)
    
    // Check if IRR exists (at least one sign change in cash flows)
    const npvAtLow = calculateNPVForRate(initialInvestment, cashFlows, low);
    const npvAtHigh = calculateNPVForRate(initialInvestment, cashFlows, high);
    
    // Check for invalid NPV results
    if (!isFinite(npvAtLow) || !isFinite(npvAtHigh) || isNaN(npvAtLow) || isNaN(npvAtHigh)) {
        console.warn('IRR calculation failed: Invalid NPV values');
        return { irr: null, converged: false, iterations: 0, reason: 'Invalid NPV calculation' };
    }
    
    if (npvAtLow * npvAtHigh > 0) {
        // No sign change, IRR may not exist or multiple IRRs possible
        // Check for multiple sign changes (unconventional cash flows)
        let signChanges = 0;
        let previousCF = -initialInvestment;
        for (let i = 0; i < cashFlows.length; i++) {
            if ((previousCF < 0 && cashFlows[i] > 0) || (previousCF > 0 && cashFlows[i] < 0)) {
                signChanges++;
            }
            previousCF = cashFlows[i];
        }
        
        if (signChanges > 1) {
            return { irr: null, converged: false, iterations: 0, reason: 'Multiple IRRs may exist (unconventional cash flows)' };
        }
        
        return { irr: null, converged: false, iterations: 0, reason: 'No IRR found in range' };
    }
    
    while (iterations < maxIterations) {
        mid = (low + high) / 2;
        npv = calculateNPVForRate(initialInvestment, cashFlows, mid);
        
        // Check for invalid NPV
        if (!isFinite(npv) || isNaN(npv)) {
            return { irr: null, converged: false, iterations: iterations + 1, reason: 'NPV calculation failed' };
        }
        
        if (Math.abs(npv) < tolerance) {
            return { irr: mid * 100, converged: true, iterations: iterations + 1 };
        }
        
        if (npv > 0) {
            low = mid;
        } else {
            high = mid;
        }
        
        if (Math.abs(high - low) < 0.0001) {
            return { irr: mid * 100, converged: true, iterations: iterations + 1 };
        }
        
        iterations++;
    }
    
    return { irr: mid * 100, converged: false, iterations, reason: 'Maximum iterations reached' };
}

// Calculate Profitability Index
function calculatePI(npv, initialInvestment) {
    // Edge case: Zero initial investment
    if (initialInvestment === 0) {
        console.warn('PI undefined: Initial investment is zero');
        return null; // PI is undefined when investment is zero
    }
    
    const pvOfInflows = npv + initialInvestment;
    const pi = pvOfInflows / initialInvestment;
    
    // Check for invalid results
    if (!isFinite(pi) || isNaN(pi)) {
        console.warn('PI calculation resulted in invalid value');
        return null;
    }
    
    return pi;
}

// Calculate All Metrics
function calculateAllMetrics() {
    try {
        // Collect inputs
        const initialInvestment = getInputValue('#initial-investment');
        const discountRate = getInputValue('#discount-rate') / 100;
        const taxRate = getInputValue('#tax-rate') / 100;
        const salvageValue = getInputValue('#salvage-value');
        const avgProfit = getInputValue('#avg-annual-profit');
        const arrConvention = document.querySelector('input[name="arr-convention"]:checked')?.value || 'initial';
        const maxPayback = getInputValue('#max-acceptable-payback');
        const minARR = getInputValue('#min-acceptable-arr');
        
        // Validate
        if (initialInvestment <= 0) {
            showError('Initial investment must be greater than zero');
            return;
        }
        
        if (capitalBudgetingState.cashFlows.length === 0) {
            showError('Please generate cash flow inputs first');
            return;
        }
        
        // Calculate net cash flows
        const netCashFlows = calculateNetCashFlows();
        
        // Calculate all metrics
        const payback = calculatePaybackPeriod(initialInvestment, netCashFlows);
        const arr = calculateARR(avgProfit, initialInvestment, salvageValue, arrConvention);
        const discountedPayback = calculateDiscountedPaybackPeriod(initialInvestment, netCashFlows, discountRate);
        const npvResult = calculateNPV(initialInvestment, netCashFlows, discountRate);
        const irrResult = calculateIRR(initialInvestment, netCashFlows);
        const pi = calculatePI(npvResult.npv, initialInvestment);
        
        // Build results object
        const results = {
            netCashFlows: netCashFlows,
            paybackPeriod: payback.years,
            arr: arr.arr,
            arrAvgInvestment: arr.avgInvestment,
            discountedPaybackPeriod: discountedPayback.years,
            npv: npvResult.npv,
            irr: irrResult.irr,
            irrConverged: irrResult.converged,
            pi: pi,
            pvFactors: npvResult.factors,
            pvs: npvResult.pvs,
            recommendations: generateRecommendations({
                payback: payback.years,
                discountedPayback: discountedPayback.years,
                arr: arr.arr,
                npv: npvResult.npv,
                irr: irrResult.irr,
                pi: pi
            }, {
                maxPayback,
                minARR,
                discountRate: discountRate * 100
            })
        };
        
        capitalBudgetingState.results = results;
        displayCBResults(results);
        saveCBState();
        showSuccess('Capital budgeting metrics calculated successfully');
        
    } catch (error) {
        console.error('Error calculating metrics:', error);
        showError('Error calculating metrics: ' + error.message);
    }
}

// Generate Recommendations
function generateRecommendations(metrics, thresholds) {
    const recommendations = {
        payback: { accept: false, hasThreshold: false, reason: '' },
        arr: { accept: false, hasThreshold: false, reason: '' },
        npv: { accept: false, reason: '' },
        irr: { accept: false, reason: '' },
        pi: { accept: false, reason: '' },
        discountedPayback: { accept: false, hasThreshold: false, reason: '' },
        overall: { accept: false, reason: '', conflicts: [] }
    };
    
    // NPV
    if (metrics.npv > 0) {
        recommendations.npv.accept = true;
        recommendations.npv.reason = `NPV is positive (${formatCurrency(metrics.npv)})`;
    } else {
        recommendations.npv.reason = `NPV is negative (${formatCurrency(metrics.npv)})`;
    }
    
    // IRR
    if (metrics.irr !== null) {
        if (metrics.irr > thresholds.discountRate) {
            recommendations.irr.accept = true;
            recommendations.irr.reason = `IRR (${formatPercentage(metrics.irr)}) > Required Rate (${formatPercentage(thresholds.discountRate)})`;
        } else {
            recommendations.irr.reason = `IRR (${formatPercentage(metrics.irr)}) < Required Rate (${formatPercentage(thresholds.discountRate)})`;
        }
    } else {
        recommendations.irr.reason = 'IRR could not be calculated (no convergence)';
    }
    
    // PI
    if (metrics.pi !== null) {
        if (metrics.pi > 1) {
            recommendations.pi.accept = true;
            recommendations.pi.reason = `PI (${metrics.pi.toFixed(2)}) > 1`;
        } else {
            recommendations.pi.reason = `PI (${metrics.pi.toFixed(2)}) < 1`;
        }
    } else {
        recommendations.pi.reason = 'PI undefined (zero initial investment)';
    }
    
    // Payback
    if (metrics.payback !== null) {
        if (thresholds.maxPayback > 0) {
            recommendations.payback.hasThreshold = true;
            if (metrics.payback <= thresholds.maxPayback) {
                recommendations.payback.accept = true;
                recommendations.payback.reason = `Payback (${metrics.payback.toFixed(2)} years) ≤ Maximum acceptable (${thresholds.maxPayback} years)`;
            } else {
                recommendations.payback.reason = `Payback (${metrics.payback.toFixed(2)} years) > Maximum acceptable (${thresholds.maxPayback} years)`;
            }
        } else {
            recommendations.payback.reason = `Payback: ${metrics.payback.toFixed(2)} years (no threshold set)`;
        }
    } else {
        recommendations.payback.reason = 'Investment not recovered within project duration';
    }
    
    // ARR
    if (thresholds.minARR > 0) {
        recommendations.arr.hasThreshold = true;
        if (metrics.arr >= thresholds.minARR) {
            recommendations.arr.accept = true;
            recommendations.arr.reason = `ARR (${formatPercentage(metrics.arr)}) ≥ Minimum acceptable (${formatPercentage(thresholds.minARR)})`;
        } else {
            recommendations.arr.reason = `ARR (${formatPercentage(metrics.arr)}) < Minimum acceptable (${formatPercentage(thresholds.minARR)})`;
        }
    } else {
        recommendations.arr.reason = `ARR: ${formatPercentage(metrics.arr)} (no threshold set)`;
    }
    
    // Discounted Payback
    if (metrics.discountedPayback !== null) {
        recommendations.discountedPayback.reason = `Discounted Payback: ${metrics.discountedPayback.toFixed(2)} years`;
        recommendations.discountedPayback.hasThreshold = recommendations.payback.hasThreshold;
        recommendations.discountedPayback.accept = recommendations.payback.accept;
    } else {
        recommendations.discountedPayback.reason = 'Investment not recovered (discounted basis)';
    }
    
    // Overall recommendation
    const acceptCount = [
        recommendations.npv.accept,
        recommendations.irr.accept,
        recommendations.pi.accept
    ].filter(Boolean).length;
    
    // Check for conflicts
    if (recommendations.npv.accept !== recommendations.irr.accept) {
        recommendations.overall.conflicts.push('NPV and IRR give conflicting recommendations');
    }
    if (recommendations.npv.accept !== recommendations.pi.accept) {
        recommendations.overall.conflicts.push('NPV and PI give conflicting recommendations');
    }
    
    // Overall decision (prioritize NPV, IRR, PI)
    if (acceptCount >= 2) {
        recommendations.overall.accept = true;
        recommendations.overall.reason = 'Project is financially viable based on majority of discounted methods';
    } else {
        recommendations.overall.reason = 'Project is not recommended based on discounted cash flow analysis';
    }
    
    return recommendations;
}

// Display Results
function displayCBResults(results) {
    // Update KPI Cards
    document.getElementById('payback-value').textContent = 
        results.paybackPeriod !== null ? `${results.paybackPeriod.toFixed(2)} years` : 'Not recovered';
    
    // Payback badge - show neutral if no threshold set
    if (!results.recommendations.payback.hasThreshold) {
        document.getElementById('payback-badge').className = 'badge badge-neutral';
        document.getElementById('payback-badge').textContent = 'N/A';
    } else {
        document.getElementById('payback-badge').className = 
            `badge ${results.recommendations.payback.accept ? 'badge-accept' : 'badge-reject'}`;
        document.getElementById('payback-badge').textContent = 
            results.recommendations.payback.accept ? 'ACCEPT' : 'REJECT';
    }
    
    document.getElementById('arr-value').textContent = formatPercentage(results.arr);
    
    // ARR badge - show neutral if no threshold set
    if (!results.recommendations.arr.hasThreshold) {
        document.getElementById('arr-badge').className = 'badge badge-neutral';
        document.getElementById('arr-badge').textContent = 'N/A';
    } else {
        document.getElementById('arr-badge').className = 
            `badge ${results.recommendations.arr.accept ? 'badge-accept' : 'badge-reject'}`;
        document.getElementById('arr-badge').textContent = 
            results.recommendations.arr.accept ? 'ACCEPT' : 'REJECT';
    }
    
    document.getElementById('disc-payback-value').textContent = 
        results.discountedPaybackPeriod !== null ? `${results.discountedPaybackPeriod.toFixed(2)} years` : 'Not recovered';
    
    // Discounted Payback badge - show neutral if no threshold set
    if (!results.recommendations.discountedPayback.hasThreshold) {
        document.getElementById('disc-payback-badge').className = 'badge badge-neutral';
        document.getElementById('disc-payback-badge').textContent = 'N/A';
    } else {
        document.getElementById('disc-payback-badge').className = 
            `badge ${results.recommendations.discountedPayback.accept ? 'badge-accept' : 'badge-reject'}`;
        document.getElementById('disc-payback-badge').textContent = 
            results.recommendations.discountedPayback.accept ? 'ACCEPT' : 'REJECT';
    }
    
    document.getElementById('npv-value').textContent = formatCurrency(results.npv);
    document.getElementById('npv-badge').className = 
        `badge ${results.recommendations.npv.accept ? 'badge-accept' : 'badge-reject'}`;
    document.getElementById('npv-badge').textContent = 
        results.recommendations.npv.accept ? 'ACCEPT' : 'REJECT';
    
    document.getElementById('irr-value').textContent = 
        results.irr !== null ? formatPercentage(results.irr) : 'N/A';
    document.getElementById('irr-badge').className = 
        `badge ${results.recommendations.irr.accept ? 'badge-accept' : 'badge-reject'}`;
    document.getElementById('irr-badge').textContent = 
        results.recommendations.irr.accept ? 'ACCEPT' : 'REJECT';
    
    document.getElementById('pi-value').textContent = results.pi !== null ? results.pi.toFixed(3) : 'N/A';
    document.getElementById('pi-badge').className = results.pi !== null 
        ? `badge ${results.recommendations.pi.accept ? 'badge-accept' : 'badge-reject'}`
        : 'badge badge-neutral';
    document.getElementById('pi-badge').textContent = results.pi !== null
        ? (results.recommendations.pi.accept ? 'ACCEPT' : 'REJECT')
        : 'N/A';
    
    // Overall Recommendation
    const overallCard = document.getElementById('overall-recommendation');
    overallCard.className = results.recommendations.overall.accept ? 'recommendation-accept' : 'recommendation-reject';
    document.getElementById('overall-decision').textContent = 
        results.recommendations.overall.accept ? 'ACCEPT PROJECT' : 'REJECT PROJECT';
    document.getElementById('overall-reason').textContent = results.recommendations.overall.reason;
    
    // Conflicts
    const conflictsDiv = document.getElementById('recommendation-conflicts');
    if (results.recommendations.overall.conflicts.length > 0) {
        conflictsDiv.innerHTML = '<strong>Conflicts:</strong> ' + 
            results.recommendations.overall.conflicts.join('; ');
        conflictsDiv.style.display = 'block';
    } else {
        conflictsDiv.style.display = 'none';
    }
    
    // Update Table
    const tbody = document.getElementById('cb-table-body');
    tbody.innerHTML = '';
    
    let cumulativeCF = 0;
    let cumulativeDiscountedCF = 0;
    
    results.netCashFlows.forEach((cf, index) => {
        cumulativeCF += cf;
        cumulativeDiscountedCF += results.pvs[index];
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td class="text-right">${formatCurrency(cf)}</td>
            <td class="text-right">${results.pvFactors[index].toFixed(4)}</td>
            <td class="text-right">${formatCurrency(results.pvs[index])}</td>
            <td class="text-right">${formatCurrency(cumulativeCF)}</td>
            <td class="text-right">${formatCurrency(cumulativeDiscountedCF)}</td>
        `;
        tbody.appendChild(row);
    });
    
    // Update Charts
    createCBCharts(results);
    
    // Show results section
    document.getElementById('cb-results').style.display = 'block';
}

// Create Charts
function createCBCharts(results) {
    const years = results.netCashFlows.map((_, i) => `Year ${i + 1}`);
    
    // Annual Cash Flows
    createBarChart('annualCashFlows', years, [{
        label: 'Net Cash Flow',
        data: results.netCashFlows
    }], 'Annual Cash Flows');
    
    // Cumulative Cash Flows
    const cumulativeCFs = [];
    let cumulative = 0;
    results.netCashFlows.forEach(cf => {
        cumulative += cf;
        cumulativeCFs.push(cumulative);
    });
    
    createLineChart('cumulativeCashFlows', years, [{
        label: 'Cumulative Cash Flow',
        data: cumulativeCFs,
        fill: true
    }], 'Cumulative Cash Flows');
    
    // Discounted Cash Flows
    createBarChart('discountedCashFlows', years, [{
        label: 'Present Value',
        data: results.pvs,
        backgroundColor: '#10b981'
    }], 'Discounted Cash Flows');
}

// Load Sample Data
function loadSampleDataCB() {
    // Set inputs
    setInputValue('#initial-investment', 1000000);
    setInputValue('#project-duration', 5);
    setInputValue('#discount-rate', 12);
    setInputValue('#tax-rate', 30);
    setInputValue('#salvage-value', 100000);
    setInputValue('#avg-annual-profit', 150000);
    setInputValue('#max-acceptable-payback', 3);
    setInputValue('#min-acceptable-arr', 15);
    
    // Set ARR convention
    const conventionRadio = document.querySelector('input[name="arr-convention"][value="average"]');
    if (conventionRadio) conventionRadio.checked = true;
    
    // Generate cash flows
    generateCashFlowInputs();
    
    // Set sample cash flows
    const sampleFlows = [
        { inflow: 500000, expense: 150000, depreciation: 180000 },
        { inflow: 550000, expense: 150000, depreciation: 180000 },
        { inflow: 600000, expense: 160000, depreciation: 180000 },
        { inflow: 550000, expense: 160000, depreciation: 180000 },
        { inflow: 500000, expense: 160000, depreciation: 180000 }
    ];
    
    sampleFlows.forEach((flow, index) => {
        const year = index + 1;
        document.querySelector(`input[data-year="${year}"][data-field="inflow"]`).value = flow.inflow;
        document.querySelector(`input[data-year="${year}"][data-field="expense"]`).value = flow.expense;
        document.querySelector(`input[data-year="${year}"][data-field="depreciation"]`).value = flow.depreciation;
        
        capitalBudgetingState.cashFlows[index] = {
            year: year,
            inflow: flow.inflow,
            expense: flow.expense,
            depreciation: flow.depreciation
        };
    });
    
    saveCBState();
    showSuccess('Sample data loaded');
}

// Reset Module
function resetCapitalBudgeting() {
    if (confirm('Are you sure you want to reset all data?')) {
        capitalBudgetingState.inputs = {
            initialInvestment: 0,
            projectDuration: 5,
            discountRate: 0,
            taxRate: 0,
            salvageValue: 0,
            arrConvention: 'initial',
            maxAcceptablePayback: 0,
            minAcceptableARR: 0,
            avgAnnualProfit: 0
        };
        capitalBudgetingState.cashFlows = [];
        capitalBudgetingState.results = null;
        
        clearContainer('#cash-flow-inputs');
        document.getElementById('cb-results').style.display = 'none';
        destroyChart('annualCashFlows');
        destroyChart('cumulativeCashFlows');
        destroyChart('discountedCashFlows');
        clearStorage(STORAGE_KEYS.CAPITAL_BUDGETING);
        showSuccess('Data reset');
    }
}

// Export to CSV
function exportCBToCSV() {
    if (!capitalBudgetingState.results) {
        showError('Please calculate metrics first');
        return;
    }
    
    const results = capitalBudgetingState.results;
    const data = results.netCashFlows.map((cf, index) => {
        let cumCF = 0;
        let cumDiscCF = 0;
        for (let i = 0; i <= index; i++) {
            cumCF += results.netCashFlows[i];
            cumDiscCF += results.pvs[i];
        }
        
        return {
            'Year': index + 1,
            'Net Cash Flow': cf.toFixed(2),
            'Discount Factor': results.pvFactors[index].toFixed(4),
            'Present Value': results.pvs[index].toFixed(2),
            'Cumulative CF': cumCF.toFixed(2),
            'Cumulative Discounted CF': cumDiscCF.toFixed(2)
        };
    });
    
    exportToCSV(data, 'capital-budgeting-analysis.csv');
}

// Save State
function saveCBState() {
    saveToStorage(STORAGE_KEYS.CAPITAL_BUDGETING, {
        inputs: capitalBudgetingState.inputs,
        cashFlows: capitalBudgetingState.cashFlows
    });
}
