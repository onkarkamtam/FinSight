// FinSight - Utility Functions
// Currency formatting, validation, storage, and helper functions

// Storage keys
const STORAGE_KEYS = {
    COST_OF_CAPITAL: 'finsight_cost_of_capital',
    CAPITAL_BUDGETING: 'finsight_capital_budgeting',
    WORKING_CAPITAL: 'finsight_working_capital'
};

// Currency Formatting - Indian Rupee with Indian number system
function formatCurrency(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '₹0.00';
    }
    
    const absValue = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    
    // Convert to string with 2 decimals
    const [intPart, decPart] = absValue.toFixed(2).split('.');
    
    // Indian number system: last 3 digits, then groups of 2
    let formatted = '';
    if (intPart.length <= 3) {
        formatted = intPart;
    } else {
        const lastThree = intPart.slice(-3);
        const remaining = intPart.slice(0, -3);
        formatted = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
    }
    
    return `${sign}₹${formatted}.${decPart}`;
}

// Percentage Formatting
function formatPercentage(value, decimals = 2) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.00%';
    }
    return `${value.toFixed(decimals)}%`;
}

// Number Formatting
function formatNumber(value, decimals = 2) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.00';
    }
    return value.toFixed(decimals);
}

// Validation Functions
function validatePositiveNumber(value, fieldName) {
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) {
        return { valid: false, error: `${fieldName} must be a positive number` };
    }
    return { valid: true, error: '' };
}

function validatePercentage(value, fieldName) {
    const num = parseFloat(value);
    if (isNaN(num) || num < 0 || num > 100) {
        return { valid: false, error: `${fieldName} must be between 0 and 100` };
    }
    return { valid: true, error: '' };
}

function validateNonNegative(value, fieldName) {
    const num = parseFloat(value);
    if (isNaN(num) || num < 0) {
        return { valid: false, error: `${fieldName} must be non-negative` };
    }
    return { valid: true, error: '' };
}

// Toast Notifications
function showError(message) {
    showToast(message, 'error');
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Auto-dismiss after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// LocalStorage Functions
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

function loadFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return null;
    }
}

function clearStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error('Error clearing localStorage:', error);
        return false;
    }
}

// CSV Export
function exportToCSV(data, filename) {
    if (!data || data.length === 0) {
        showError('No data to export');
        return;
    }
    
    // Get headers from first object
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    let csv = headers.join(',') + '\n';
    
    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header];
            // Escape commas and quotes
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        });
        csv += values.join(',') + '\n';
    });
    
    downloadFile(csv, filename, 'text/csv');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Math Utilities
function roundTo(value, decimals) {
    const multiplier = Math.pow(10, decimals);
    return Math.round(value * multiplier) / multiplier;
}

function safeDiv(numerator, denominator, defaultValue = 0) {
    if (denominator === 0 || !isFinite(denominator)) {
        return defaultValue;
    }
    const result = numerator / denominator;
    return isFinite(result) ? result : defaultValue;
}

function isValidNumber(value) {
    return typeof value === 'number' && isFinite(value);
}

// DOM Utilities
function getInputValue(selector, defaultValue = 0) {
    const element = document.querySelector(selector);
    if (!element) return defaultValue;
    
    const value = parseFloat(element.value);
    return isNaN(value) ? defaultValue : value;
}

function setInputValue(selector, value) {
    const element = document.querySelector(selector);
    if (element) {
        element.value = value !== null && value !== undefined ? value : '';
    }
}

function clearContainer(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.innerHTML = '';
    }
}

// Debounce utility
function debounce(fn, ms) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), ms);
    };
}
