// FinSight - Main Application Controller

// Application State
const appState = {
    activeTab: 'tab-cost-capital',
    initialized: false
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('FinSight Financial Dashboard initializing...');
    
    try {
        // Initialize Lucide icons
        if (window.lucide) {
            lucide.createIcons();
        }
        
        // Initialize modules
        initCostOfCapital();
        initCapitalBudgeting();
        initWorkingCapital();
        
        // Set up navigation
        setupNavigation();
        
        // Show initial tab
        showTab('tab-cost-capital');
        
        appState.initialized = true;
        console.log('FinSight initialized successfully');
        
    } catch (error) {
        console.error('Error initializing application:', error);
        showError('Error initializing application. Please refresh the page.');
    }
});

// Setup Navigation
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding tab
            showTab(tabId);
        });
    });
}

// Show Tab
function showTab(tabId) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-panel');
    tabs.forEach(tab => {
        tab.classList.remove('active');
        tab.style.display = 'none';
    });
    
    // Show selected tab
    const selectedTab = document.getElementById(tabId);
    if (selectedTab) {
        selectedTab.style.display = 'block';
        // Trigger reflow for animation
        setTimeout(() => {
            selectedTab.classList.add('active');
        }, 10);
    }
    
    appState.activeTab = tabId;
    
    // Update dashboard overview if needed
    updateDashboardOverview();
}

// Update Dashboard Overview
function updateDashboardOverview() {
    // This function would update a dashboard overview section if present
    // For now, we'll just log the current state
    
    const overview = {
        wacc: costOfCapitalState.results?.wacc || null,
        npv: capitalBudgetingState.results?.npv || null,
        nwc: workingCapitalState.results?.nwc || null,
        ccc: workingCapitalState.results?.cashConversionCycle || null
    };
    
    // If a dashboard overview section exists, update it
    const overviewSection = document.getElementById('dashboard-overview');
    if (overviewSection && (overview.wacc !== null || overview.npv !== null || 
        overview.nwc !== null || overview.ccc !== null)) {
        
        let html = '<div class="kpi-grid">';
        
        if (overview.wacc !== null) {
            html += `
                <div class="kpi-card">
                    <div class="kpi-icon"><i data-lucide="percent"></i></div>
                    <div class="kpi-content">
                        <div class="kpi-label">WACC</div>
                        <div class="kpi-value">${formatPercentage(overview.wacc)}</div>
                    </div>
                </div>
            `;
        }
        
        if (overview.npv !== null) {
            html += `
                <div class="kpi-card">
                    <div class="kpi-icon"><i data-lucide="trending-up"></i></div>
                    <div class="kpi-content">
                        <div class="kpi-label">NPV</div>
                        <div class="kpi-value">${formatCurrency(overview.npv)}</div>
                    </div>
                </div>
            `;
        }
        
        if (overview.nwc !== null) {
            html += `
                <div class="kpi-card">
                    <div class="kpi-icon"><i data-lucide="wallet"></i></div>
                    <div class="kpi-content">
                        <div class="kpi-label">Net Working Capital</div>
                        <div class="kpi-value">${formatCurrency(overview.nwc)}</div>
                    </div>
                </div>
            `;
        }
        
        if (overview.ccc !== null) {
            html += `
                <div class="kpi-card">
                    <div class="kpi-icon"><i data-lucide="clock"></i></div>
                    <div class="kpi-content">
                        <div class="kpi-label">Cash Conversion Cycle</div>
                        <div class="kpi-value">${overview.ccc.toFixed(1)} days</div>
                    </div>
                </div>
            `;
        }
        
        html += '</div>';
        overviewSection.innerHTML = html;
        
        // Reinitialize icons
        if (window.lucide) {
            lucide.createIcons();
        }
    }
}

// Global Error Handler
window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
});

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl/Cmd + S to save (prevent default and save state)
    if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        
        // Save all module states
        if (costOfCapitalState.sources.length > 0) {
            saveToStorage(STORAGE_KEYS.COST_OF_CAPITAL, {
                sources: costOfCapitalState.sources,
                weightingMethod: costOfCapitalState.weightingMethod,
                nextId: costOfCapitalState.nextId
            });
        }
        
        if (capitalBudgetingState.cashFlows.length > 0) {
            saveToStorage(STORAGE_KEYS.CAPITAL_BUDGETING, {
                inputs: capitalBudgetingState.inputs,
                cashFlows: capitalBudgetingState.cashFlows
            });
        }
        
        if (workingCapitalState.inputs) {
            saveToStorage(STORAGE_KEYS.WORKING_CAPITAL, {
                inputs: workingCapitalState.inputs
            });
        }
        
        showSuccess('All data saved');
    }
});

// Export application state for debugging
window.FinSight = {
    version: '1.0.0',
    state: {
        app: appState,
        costOfCapital: costOfCapitalState,
        capitalBudgeting: capitalBudgetingState,
        workingCapital: workingCapitalState
    },
    utils: {
        formatCurrency,
        formatPercentage,
        formatNumber
    }
};

console.log('FinSight Financial Dashboard loaded');
