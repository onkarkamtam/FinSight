// FinSight - Cost of Capital & WACC Module

const costOfCapitalState = {
    sources: [],
    weightingMethod: 'book',
    results: null,
    nextId: 1
};

// Source Types Configuration
const SOURCE_TYPES = {
    'equity-ordinary': { label: 'Ordinary Equity Shares', category: 'equity' },
    'equity-retained': { label: 'Retained Earnings', category: 'equity' },
    'preference-irredeemable': { label: 'Irredeemable Preference Shares', category: 'preference' },
    'preference-redeemable': { label: 'Redeemable Preference Shares', category: 'preference' },
    'debt-irredeemable': { label: 'Irredeemable Debentures', category: 'debt' },
    'debt-redeemable': { label: 'Redeemable Debentures', category: 'debt' },
    'debt-loan': { label: 'Bank Loan', category: 'debt' }
};

// Initialize Cost of Capital Module
function initCostOfCapital() {
    // Load saved data
    const savedData = loadFromStorage(STORAGE_KEYS.COST_OF_CAPITAL);
    if (savedData) {
        costOfCapitalState.sources = savedData.sources || [];
        costOfCapitalState.weightingMethod = savedData.weightingMethod || 'book';
        costOfCapitalState.nextId = savedData.nextId || 1;
        
        // Render all saved sources
        costOfCapitalState.sources.forEach(source => renderSourceCard(source));
    }
    
    // Event Listeners
    document.getElementById('add-source-btn')?.addEventListener('click', () => {
        const select = document.getElementById('source-type-select');
        if (select && select.value) {
            addFinancingSource(select.value);
        }
    });
    
    document.getElementById('calculate-wacc-btn')?.addEventListener('click', calculateWACCHandler);
    document.getElementById('load-sample-wacc')?.addEventListener('click', loadSampleDataWACC);
    document.getElementById('reset-wacc')?.addEventListener('click', resetCostOfCapital);
    document.getElementById('export-wacc-csv')?.addEventListener('click', exportWACCToCSV);
}

// Add Financing Source
function addFinancingSource(type) {
    const source = {
        id: costOfCapitalState.nextId++,
        type: type,
        inputs: {},
        calculated: {
            cost: 0,
            amount: 0,
            weight: 0,
            weightedCost: 0
        }
    };
    
    costOfCapitalState.sources.push(source);
    renderSourceCard(source);
    saveState();
}

// Render Source Card
function renderSourceCard(source) {
    const container = document.getElementById('sources-container');
    if (!container) return;
    
    const card = document.createElement('div');
    card.className = 'source-card';
    card.id = `source-${source.id}`;
    
    const config = SOURCE_TYPES[source.type];
    
    let html = `
        <div class="source-card-header">
            <h3>${config.label}</h3>
            <button class="btn-icon btn-danger" onclick="removeFinancingSource(${source.id})">
                <i data-lucide="x"></i>
            </button>
        </div>
        <div class="source-inputs">
    `;
    
    // Type-specific input fields
    switch (source.type) {
        case 'equity-ordinary':
            html += `
                <div class="input-group">
                    <label>Current Market Price (P₀)</label>
                    <input type="number" class="form-input" data-field="marketPrice" value="${source.inputs.marketPrice || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Expected Dividend Next Year (D₁)</label>
                    <input type="number" class="form-input" data-field="expectedDividend" value="${source.inputs.expectedDividend || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Dividend Growth Rate (g) %</label>
                    <input type="number" class="form-input" data-field="growthRate" value="${source.inputs.growthRate || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Flotation Cost %</label>
                    <input type="number" class="form-input" data-field="flotationCost" value="${source.inputs.flotationCost || 0}" min="0" max="100" step="0.01">
                </div>
                <div class="input-group">
                    <label>Amount Raised</label>
                    <input type="number" class="form-input" data-field="amount" value="${source.inputs.amount || ''}" min="0" step="1000">
                </div>
            `;
            break;
            
        case 'equity-retained':
            html += `
                <div class="input-group">
                    <label>Current Market Price (P₀)</label>
                    <input type="number" class="form-input" data-field="marketPrice" value="${source.inputs.marketPrice || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Expected Dividend (D₁)</label>
                    <input type="number" class="form-input" data-field="expectedDividend" value="${source.inputs.expectedDividend || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Growth Rate (g) %</label>
                    <input type="number" class="form-input" data-field="growthRate" value="${source.inputs.growthRate || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Amount</label>
                    <input type="number" class="form-input" data-field="amount" value="${source.inputs.amount || ''}" min="0" step="1000">
                </div>
            `;
            break;
            
        case 'preference-irredeemable':
            html += `
                <div class="input-group">
                    <label>Annual Preference Dividend</label>
                    <input type="number" class="form-input" data-field="annualDividend" value="${source.inputs.annualDividend || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Issue Price</label>
                    <input type="number" class="form-input" data-field="issuePrice" value="${source.inputs.issuePrice || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Flotation Cost %</label>
                    <input type="number" class="form-input" data-field="flotationCost" value="${source.inputs.flotationCost || 0}" min="0" max="100" step="0.01">
                </div>
                <div class="input-group">
                    <label>Amount Raised</label>
                    <input type="number" class="form-input" data-field="amount" value="${source.inputs.amount || ''}" min="0" step="1000">
                </div>
            `;
            break;
            
        case 'preference-redeemable':
            html += `
                <div class="input-group">
                    <label>Annual Preference Dividend</label>
                    <input type="number" class="form-input" data-field="annualDividend" value="${source.inputs.annualDividend || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Issue Price</label>
                    <input type="number" class="form-input" data-field="issuePrice" value="${source.inputs.issuePrice || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Flotation Cost %</label>
                    <input type="number" class="form-input" data-field="flotationCost" value="${source.inputs.flotationCost || 0}" min="0" max="100" step="0.01">
                </div>
                <div class="input-group">
                    <label>Redemption Value</label>
                    <input type="number" class="form-input" data-field="redemptionValue" value="${source.inputs.redemptionValue || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Maturity (Years)</label>
                    <input type="number" class="form-input" data-field="maturityYears" value="${source.inputs.maturityYears || ''}" min="1" step="1">
                </div>
                <div class="input-group">
                    <label>Amount Raised</label>
                    <input type="number" class="form-input" data-field="amount" value="${source.inputs.amount || ''}" min="0" step="1000">
                </div>
            `;
            break;
            
        case 'debt-irredeemable':
            html += `
                <div class="input-group">
                    <label>Face Value</label>
                    <input type="number" class="form-input" data-field="faceValue" value="${source.inputs.faceValue || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Issue Price</label>
                    <input type="number" class="form-input" data-field="issuePrice" value="${source.inputs.issuePrice || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Annual Interest Rate %</label>
                    <input type="number" class="form-input" data-field="interestRate" value="${source.inputs.interestRate || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Flotation Cost %</label>
                    <input type="number" class="form-input" data-field="flotationCost" value="${source.inputs.flotationCost || 0}" min="0" max="100" step="0.01">
                </div>
                <div class="input-group">
                    <label>Corporate Tax Rate %</label>
                    <input type="number" class="form-input" data-field="taxRate" value="${source.inputs.taxRate || ''}" min="0" max="100" step="0.01">
                </div>
                <div class="input-group">
                    <label>Amount Raised</label>
                    <input type="number" class="form-input" data-field="amount" value="${source.inputs.amount || ''}" min="0" step="1000">
                </div>
            `;
            break;
            
        case 'debt-redeemable':
            html += `
                <div class="input-group">
                    <label>Face Value</label>
                    <input type="number" class="form-input" data-field="faceValue" value="${source.inputs.faceValue || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Issue Price</label>
                    <input type="number" class="form-input" data-field="issuePrice" value="${source.inputs.issuePrice || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Annual Interest Rate %</label>
                    <input type="number" class="form-input" data-field="interestRate" value="${source.inputs.interestRate || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Flotation Cost %</label>
                    <input type="number" class="form-input" data-field="flotationCost" value="${source.inputs.flotationCost || 0}" min="0" max="100" step="0.01">
                </div>
                <div class="input-group">
                    <label>Redemption Value</label>
                    <input type="number" class="form-input" data-field="redemptionValue" value="${source.inputs.redemptionValue || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Maturity (Years)</label>
                    <input type="number" class="form-input" data-field="maturityYears" value="${source.inputs.maturityYears || ''}" min="1" step="1">
                </div>
                <div class="input-group">
                    <label>Corporate Tax Rate %</label>
                    <input type="number" class="form-input" data-field="taxRate" value="${source.inputs.taxRate || ''}" min="0" max="100" step="0.01">
                </div>
                <div class="input-group">
                    <label>Amount Raised</label>
                    <input type="number" class="form-input" data-field="amount" value="${source.inputs.amount || ''}" min="0" step="1000">
                </div>
            `;
            break;
            
        case 'debt-loan':
            html += `
                <div class="input-group">
                    <label>Loan Amount</label>
                    <input type="number" class="form-input" data-field="amount" value="${source.inputs.amount || ''}" min="0" step="1000">
                </div>
                <div class="input-group">
                    <label>Interest Rate %</label>
                    <input type="number" class="form-input" data-field="interestRate" value="${source.inputs.interestRate || ''}" min="0" step="0.01">
                </div>
                <div class="input-group">
                    <label>Tax Rate %</label>
                    <input type="number" class="form-input" data-field="taxRate" value="${source.inputs.taxRate || ''}" min="0" max="100" step="0.01">
                </div>
            `;
            break;
    }
    
    html += '</div>';
    card.innerHTML = html;
    
    // Add input change listeners
    card.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            source.inputs[input.dataset.field] = parseFloat(input.value) || 0;
            saveState();
        });
    });
    
    container.appendChild(card);
    
    // Initialize Lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Remove Financing Source
function removeFinancingSource(sourceId) {
    costOfCapitalState.sources = costOfCapitalState.sources.filter(s => s.id !== sourceId);
    document.getElementById(`source-${sourceId}`)?.remove();
    saveState();
}

// Calculate Cost for a Single Source
function calculateSourceCost(source) {
    try {
        const inputs = source.inputs;
        const type = source.type;
        
        switch (type) {
            case 'equity-ordinary': {
                const netProceeds = inputs.marketPrice * (1 - inputs.flotationCost / 100);
                // Handle edge case: zero net proceeds
                if (netProceeds <= 0) {
                    console.warn('Cost of equity is undefined: net proceeds is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                const cost = (inputs.expectedDividend / netProceeds) + (inputs.growthRate / 100);
                // Check for invalid results
                if (!isFinite(cost) || isNaN(cost)) {
                    console.warn('Cost of equity calculation resulted in invalid value');
                    return null;
                }
                return cost * 100;
            }
            
            case 'equity-retained': {
                // Handle edge case: zero market price
                if (inputs.marketPrice <= 0) {
                    console.warn('Cost of retained earnings is undefined: market price is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                const cost = (inputs.expectedDividend / inputs.marketPrice) + (inputs.growthRate / 100);
                if (!isFinite(cost) || isNaN(cost)) {
                    console.warn('Cost of retained earnings calculation resulted in invalid value');
                    return null;
                }
                return cost * 100;
            }
            
            case 'preference-irredeemable': {
                const netProceeds = inputs.issuePrice * (1 - inputs.flotationCost / 100);
                // Handle edge case: zero net proceeds
                if (netProceeds <= 0) {
                    console.warn('Cost of preference shares is undefined: net proceeds is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                const cost = inputs.annualDividend / netProceeds;
                if (!isFinite(cost) || isNaN(cost)) {
                    console.warn('Cost of preference shares calculation resulted in invalid value');
                    return null;
                }
                return cost * 100;
            }
            
            case 'preference-redeemable': {
                const netProceeds = inputs.issuePrice * (1 - inputs.flotationCost / 100);
                const D = inputs.annualDividend;
                const RV = inputs.redemptionValue;
                const n = inputs.maturityYears;
                
                // Handle edge cases
                if (netProceeds <= 0) {
                    console.warn('Cost of redeemable preference is undefined: net proceeds is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                if (n <= 0) {
                    console.warn('Cost of redeemable preference is undefined: maturity years must be positive');
                    return null; // Cost is undefined, not zero
                }
                
                const numerator = D + ((RV - netProceeds) / n);
                const denominator = (RV + netProceeds) / 2;
                
                if (denominator <= 0) {
                    console.warn('Cost of redeemable preference is undefined: denominator is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                
                const cost = numerator / denominator;
                if (!isFinite(cost) || isNaN(cost)) {
                    console.warn('Cost of redeemable preference calculation resulted in invalid value');
                    return null;
                }
                return cost * 100;
            }
            
            case 'debt-irredeemable': {
                const netProceeds = inputs.issuePrice * (1 - inputs.flotationCost / 100);
                const I = inputs.faceValue * (inputs.interestRate / 100);
                const T = inputs.taxRate / 100;
                
                // Handle edge case: zero net proceeds
                if (netProceeds <= 0) {
                    console.warn('Cost of debt is undefined: net proceeds is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                
                const cost = (I * (1 - T)) / netProceeds;
                if (!isFinite(cost) || isNaN(cost)) {
                    console.warn('Cost of debt calculation resulted in invalid value');
                    return null;
                }
                return cost * 100;
            }
            
            case 'debt-redeemable': {
                const netProceeds = inputs.issuePrice * (1 - inputs.flotationCost / 100);
                const I = inputs.faceValue * (inputs.interestRate / 100);
                const RV = inputs.redemptionValue;
                const n = inputs.maturityYears;
                const T = inputs.taxRate / 100;
                
                // Handle edge cases
                if (netProceeds <= 0) {
                    console.warn('Cost of redeemable debt is undefined: net proceeds is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                if (n <= 0) {
                    console.warn('Cost of redeemable debt is undefined: maturity years must be positive');
                    return null; // Cost is undefined, not zero
                }
                
                const numerator = I * (1 - T) + ((RV - netProceeds) / n);
                const denominator = (RV + netProceeds) / 2;
                
                if (denominator <= 0) {
                    console.warn('Cost of redeemable debt is undefined: denominator is zero or negative');
                    return null; // Cost is undefined, not zero
                }
                
                const cost = numerator / denominator;
                if (!isFinite(cost) || isNaN(cost)) {
                    console.warn('Cost of redeemable debt calculation resulted in invalid value');
                    return null;
                }
                return cost * 100;
            }
            
            case 'debt-loan': {
                const T = inputs.taxRate / 100;
                const cost = inputs.interestRate * (1 - T);
                if (!isFinite(cost) || isNaN(cost)) {
                    console.warn('Cost of loan calculation resulted in invalid value');
                    return null;
                }
                return cost;
            }
            
            default:
                console.warn('Unknown source type:', type);
                return null;
        }
    } catch (error) {
        console.error('Error calculating cost:', error);
        return 0;
    }
}

// Calculate WACC
function calculateWACCHandler() {
    // Collect all source inputs
    costOfCapitalState.sources.forEach(source => {
        const card = document.getElementById(`source-${source.id}`);
        if (card) {
            card.querySelectorAll('input').forEach(input => {
                source.inputs[input.dataset.field] = parseFloat(input.value) || 0;
            });
        }
    });
    
    // Validate
    if (costOfCapitalState.sources.length === 0) {
        showError('Please add at least one financing source');
        return;
    }
    
    // Calculate cost and prepare results
    let totalCapital = 0;
    const results = {
        sources: [],
        totalCapital: 0,
        wacc: 0,
        costOfEquity: 0,
        costOfPreference: 0,
        costOfDebt: 0,
        equityTotal: 0,
        preferenceTotal: 0,
        debtTotal: 0,
        hasUndefinedCosts: false
    };
    
    // Calculate costs and amounts
    let undefinedSources = [];
    
    costOfCapitalState.sources.forEach(source => {
        const cost = calculateSourceCost(source);
        const amount = source.inputs.amount || 0;
        
        source.calculated.cost = cost;
        source.calculated.amount = amount;
        
        // Track ALL capital (including undefined sources)
        totalCapital += amount;
        
        // Track undefined sources with non-zero capital
        if (cost === null && amount > 0) {
            results.hasUndefinedCosts = true;
            undefinedSources.push({
                type: SOURCE_TYPES[source.type].label,
                amount: amount
            });
        }
        
        // Categorize by type
        const category = SOURCE_TYPES[source.type].category;
        if (category === 'equity') {
            results.equityTotal += amount;
        } else if (category === 'preference') {
            results.preferenceTotal += amount;
        } else if (category === 'debt') {
            results.debtTotal += amount;
        }
    });
    
    results.totalCapital = totalCapital;
    results.undefinedSources = undefinedSources;
    
    // CRITICAL: If any source with non-zero capital has undefined cost, WACC is undefined
    if (results.hasUndefinedCosts) {
        console.error('WACC is undefined: One or more active financing sources have undefined costs');
        
        // Set WACC and all results to null
        results.wacc = null;
        results.costOfEquity = null;
        results.costOfPreference = null;
        results.costOfDebt = null;
        
        // Still collect source info for display
        costOfCapitalState.sources.forEach(source => {
            source.calculated.weight = source.calculated.amount > 0 
                ? (source.calculated.amount / totalCapital) * 100 
                : 0;
            source.calculated.weightedCost = null;
            
            results.sources.push({
                type: SOURCE_TYPES[source.type].label,
                amount: source.calculated.amount,
                cost: source.calculated.cost,
                weight: source.calculated.weight,
                weightedCost: null
            });
        });
        
        costOfCapitalState.results = results;
        displayWACCResults(results);
        saveState();
        showError(`WACC is undefined: ${undefinedSources.map(s => s.type).join(', ')} has undefined cost`);
        return;
    }
    
    if (totalCapital === 0) {
        showError('Total capital cannot be zero');
        return;
    }
    
    // Calculate weights and WACC (all sources have defined costs at this point)
    let wacc = 0;
    let equityWeightedCost = 0;
    let preferenceWeightedCost = 0;
    let debtWeightedCost = 0;
    
    costOfCapitalState.sources.forEach(source => {
        const weight = (source.calculated.amount / totalCapital) * 100;
        const weightedCost = (weight / 100) * source.calculated.cost;
        
        source.calculated.weight = weight;
        source.calculated.weightedCost = weightedCost;
        
        wacc += weightedCost;
        
        const category = SOURCE_TYPES[source.type].category;
        if (category === 'equity') {
            equityWeightedCost += weightedCost;
        } else if (category === 'preference') {
            preferenceWeightedCost += weightedCost;
        } else if (category === 'debt') {
            debtWeightedCost += weightedCost;
        }
        
        results.sources.push({
            type: SOURCE_TYPES[source.type].label,
            amount: source.calculated.amount,
            cost: source.calculated.cost,
            weight: source.calculated.weight,
            weightedCost: source.calculated.weightedCost
        });
    });
    
    results.wacc = wacc;
    results.costOfEquity = results.equityTotal > 0 ? equityWeightedCost : 0;
    results.costOfPreference = results.preferenceTotal > 0 ? preferenceWeightedCost : 0;
    results.costOfDebt = results.debtTotal > 0 ? debtWeightedCost : 0;
    
    costOfCapitalState.results = results;
    displayWACCResults(results);
    saveState();
    showSuccess('WACC calculated successfully');
}

// Display WACC Results
function displayWACCResults(results) {
    // Update KPI Cards
    document.getElementById('total-capital-value').textContent = formatCurrency(results.totalCapital);
    
    // Handle null WACC and costs
    document.getElementById('cost-equity-value').textContent = 
        results.costOfEquity !== null ? formatPercentage(results.costOfEquity) : 'N/A';
    document.getElementById('cost-preference-value').textContent = 
        results.costOfPreference !== null ? formatPercentage(results.costOfPreference) : 'N/A';
    document.getElementById('cost-debt-value').textContent = 
        results.costOfDebt !== null ? formatPercentage(results.costOfDebt) : 'N/A';
    document.getElementById('wacc-value').textContent = 
        results.wacc !== null ? formatPercentage(results.wacc) : 'N/A';
    
    // Update Table
    const tbody = document.getElementById('wacc-table-body');
    tbody.innerHTML = '';
    
    results.sources.forEach(source => {
        const row = document.createElement('tr');
        const costDisplay = source.cost !== null ? formatPercentage(source.cost) : 'N/A (Undefined)';
        const weightDisplay = formatPercentage(source.weight);
        const weightedCostDisplay = source.weightedCost !== null ? formatPercentage(source.weightedCost) : 'N/A';
        
        // Highlight rows with undefined costs
        if (source.cost === null && source.amount > 0) {
            row.style.backgroundColor = 'rgba(248, 81, 73, 0.1)';
        }
        
        row.innerHTML = `
            <td>${source.type}</td>
            <td class="text-right">${formatCurrency(source.amount)}</td>
            <td class="text-right">${costDisplay}</td>
            <td class="text-right">${weightDisplay}</td>
            <td class="text-right">${weightedCostDisplay}</td>
        `;
        tbody.appendChild(row);
    });
    
    // Add total row
    const totalRow = document.createElement('tr');
    totalRow.className = 'font-bold';
    const waccDisplay = results.wacc !== null ? formatPercentage(results.wacc) : 'N/A';
    totalRow.innerHTML = `
        <td>Total / WACC</td>
        <td class="text-right">${formatCurrency(results.totalCapital)}</td>
        <td class="text-right">-</td>
        <td class="text-right">100.00%</td>
        <td class="text-right">${waccDisplay}</td>
    `;
    tbody.appendChild(totalRow);
    
    // Add critical error row if WACC is undefined
    if (results.hasUndefinedCosts && results.wacc === null) {
        const errorRow = document.createElement('tr');
        errorRow.className = 'error-row';
        errorRow.innerHTML = `
            <td colspan="5" style="background: #fef2f2; color: #991b1b; padding: 15px; font-weight: bold; border-left: 4px solid #ef4444;">
                ❌ ERROR: WACC is undefined. The following sources have undefined costs: ${results.undefinedSources.map(s => `${s.type} (₹${s.amount.toLocaleString('en-IN')})`).join(', ')}
                <br><small style="font-weight: normal; margin-top: 5px; display: block;">
                Fix the invalid inputs or remove these sources to calculate WACC. Sources with zero capital and undefined costs do not prevent calculation.
                </small>
            </td>
        `;
        tbody.appendChild(errorRow);
    }
    
    // Update Chart (only if WACC is valid)
    if (results.wacc !== null) {
        const labels = results.sources.map(s => s.type);
        const data = results.sources.map(s => s.amount);
        createDoughnutChart('capitalStructure', labels, data, 'Capital Structure');
    } else {
        // Clear chart if WACC is invalid
        const chartCanvas = document.getElementById('capitalStructure');
        if (chartCanvas) {
            const ctx = chartCanvas.getContext('2d');
            ctx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
        }
    }
    
    // Show results section
    document.getElementById('wacc-results').style.display = 'block';
}

// Load Sample Data
function loadSampleDataWACC() {
    // Clear existing
    costOfCapitalState.sources = [];
    costOfCapitalState.nextId = 1;
    clearContainer('#sources-container');
    
    // Add sample sources
    const samples = [
        {
            type: 'equity-ordinary',
            inputs: {
                marketPrice: 100,
                expectedDividend: 5,
                growthRate: 8,
                flotationCost: 2,
                amount: 1000000
            }
        },
        {
            type: 'preference-irredeemable',
            inputs: {
                annualDividend: 12,
                issuePrice: 100,
                flotationCost: 1,
                amount: 500000
            }
        },
        {
            type: 'debt-redeemable',
            inputs: {
                faceValue: 1000,
                issuePrice: 980,
                interestRate: 10,
                flotationCost: 2,
                redemptionValue: 1000,
                maturityYears: 10,
                taxRate: 30,
                amount: 1500000
            }
        },
        {
            type: 'debt-loan',
            inputs: {
                amount: 800000,
                interestRate: 9,
                taxRate: 30
            }
        }
    ];
    
    samples.forEach(sample => {
        const source = {
            id: costOfCapitalState.nextId++,
            type: sample.type,
            inputs: sample.inputs,
            calculated: { cost: 0, amount: 0, weight: 0, weightedCost: 0 }
        };
        costOfCapitalState.sources.push(source);
        renderSourceCard(source);
    });
    
    saveState();
    showSuccess('Sample data loaded');
}

// Reset Module
function resetCostOfCapital() {
    if (confirm('Are you sure you want to reset all data?')) {
        costOfCapitalState.sources = [];
        costOfCapitalState.results = null;
        costOfCapitalState.nextId = 1;
        clearContainer('#sources-container');
        document.getElementById('wacc-results').style.display = 'none';
        destroyChart('capitalStructure');
        clearStorage(STORAGE_KEYS.COST_OF_CAPITAL);
        showSuccess('Data reset');
    }
}

// Export to CSV
function exportWACCToCSV() {
    if (!costOfCapitalState.results) {
        showError('Please calculate WACC first');
        return;
    }
    
    const data = costOfCapitalState.results.sources.map(s => ({
        'Source Type': s.type,
        'Amount': s.amount,
        'Cost (%)': s.cost.toFixed(2),
        'Weight (%)': s.weight.toFixed(2),
        'Weighted Cost (%)': s.weightedCost.toFixed(2)
    }));
    
    // Add summary row
    data.push({
        'Source Type': 'WACC',
        'Amount': costOfCapitalState.results.totalCapital,
        'Cost (%)': '-',
        'Weight (%)': '100.00',
        'Weighted Cost (%)': costOfCapitalState.results.wacc.toFixed(2)
    });
    
    exportToCSV(data, 'wacc-calculation.csv');
}

// Save State
function saveState() {
    saveToStorage(STORAGE_KEYS.COST_OF_CAPITAL, {
        sources: costOfCapitalState.sources,
        weightingMethod: costOfCapitalState.weightingMethod,
        nextId: costOfCapitalState.nextId
    });
}
