// FinSight - Chart.js Wrapper Functions

// Chart Registry
const chartInstances = {
    capitalStructure: null,
    annualCashFlows: null,
    cumulativeCashFlows: null,
    discountedCashFlows: null,
    currentAssetsVsLiabilities: null,
    workingCapitalComponents: null,
    operatingCycleBreakdown: null
};

// Color Palette
const CHART_COLORS = [
    '#2563eb', // Primary Blue
    '#10b981', // Green
    '#f59e0b', // Orange
    '#ef4444', // Red
    '#8b5cf6', // Purple
    '#06b6d4', // Cyan
    '#ec4899', // Pink
    '#14b8a6'  // Teal
];

// Create Doughnut Chart
function createDoughnutChart(canvasId, labels, data, title) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    
    // Destroy existing chart
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: CHART_COLORS,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: title,
                    font: { size: 16, weight: 'bold' }
                },
                legend: {
                    position: 'bottom',
                    labels: { padding: 15, font: { size: 12 } }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    chartInstances[canvasId] = chart;
    return chart;
}

// Create Bar Chart
function createBarChart(canvasId, labels, datasets, title, options = {}) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    
    // Destroy existing chart
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: datasets.map((dataset, index) => ({
                label: dataset.label,
                data: dataset.data,
                backgroundColor: dataset.backgroundColor || CHART_COLORS[index],
                borderColor: dataset.borderColor || CHART_COLORS[index],
                borderWidth: 1
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: title,
                    font: { size: 16, weight: 'bold' }
                },
                legend: {
                    display: datasets.length > 1,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y || 0;
                            return `${label}: ${formatCurrency(value)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            },
            ...options
        }
    });
    
    chartInstances[canvasId] = chart;
    return chart;
}

// Create Line Chart
function createLineChart(canvasId, labels, datasets, title, options = {}) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    
    // Destroy existing chart
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: datasets.map((dataset, index) => ({
                label: dataset.label,
                data: dataset.data,
                backgroundColor: dataset.fill ? CHART_COLORS[index] + '20' : 'transparent',
                borderColor: dataset.borderColor || CHART_COLORS[index],
                borderWidth: 2,
                fill: dataset.fill || false,
                tension: 0.3,
                pointRadius: 4,
                pointBackgroundColor: dataset.borderColor || CHART_COLORS[index]
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: title,
                    font: { size: 16, weight: 'bold' }
                },
                legend: {
                    display: datasets.length > 1,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y || 0;
                            return `${label}: ${formatCurrency(value)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            },
            ...options
        }
    });
    
    chartInstances[canvasId] = chart;
    return chart;
}

// Create Horizontal Bar Chart
function createHorizontalBarChart(canvasId, labels, data, title) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    
    // Destroy existing chart
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: CHART_COLORS,
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: title,
                    font: { size: 16, weight: 'bold' }
                },
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed.x || 0;
                            return `${context.label}: ${value.toFixed(1)} days`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Days'
                    }
                }
            }
        }
    });
    
    chartInstances[canvasId] = chart;
    return chart;
}

// Update Chart Data
function updateChart(chartInstance, labels, data) {
    if (!chartInstance) return;
    
    chartInstance.data.labels = labels;
    if (Array.isArray(data)) {
        chartInstance.data.datasets[0].data = data;
    } else {
        // Multiple datasets
        data.forEach((dataset, index) => {
            if (chartInstance.data.datasets[index]) {
                chartInstance.data.datasets[index].data = dataset.data;
            }
        });
    }
    chartInstance.update();
}

// Destroy Chart
function destroyChart(chartKey) {
    if (chartInstances[chartKey]) {
        chartInstances[chartKey].destroy();
        chartInstances[chartKey] = null;
    }
}

// Destroy All Charts
function destroyAllCharts() {
    Object.keys(chartInstances).forEach(key => {
        destroyChart(key);
    });
}
