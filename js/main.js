// Main Application Entry Point

// Global state
let dashboardInitialized = false;

// Initialize dashboard
async function initDashboard() {
    try {
        showLoadingAnimation();

        // Load data
        console.log('📊 Loading medical charges data...');
        await loadData();

        // Initialize tooltip
        tooltip.init();

        // Initialize filters
        initializeFilters();

        // Setup hover animations
        setupHoverAnimations();

        // Setup button handlers
        setupButtonHandlers();

        // Initial render
        updateDashboard();

        // Hide loading
        setTimeout(() => {
            hideLoadingAnimation();
            animatePageLoad();
            dashboardInitialized = true;
            console.log('✅ Dashboard initialized successfully');
        }, 500);

    } catch (error) {
        console.error('❌ Error initializing dashboard:', error);
        hideLoadingAnimation();
        showError('Failed to load data. Please refresh the page.');
    }
}

// Update entire dashboard
function updateDashboard() {
    updateMetrics();
    updateCharts();
}

// Update metric cards
function updateMetrics() {
    const stats = calculateSummaryStats();

    // Average Charge
    const avgChargeEl = document.getElementById('avgChargeValue');
    animateMetricValue('#avgChargeValue', stats.avgCharge, formatCurrency);

    // Total Patients
    const totalPatientsEl = document.getElementById('totalPatientsValue');
    animateMetricValue('#totalPatientsValue', stats.totalPatients, formatNumber);

    // Smoker Percentage
    const smokerPctEl = document.getElementById('smokerPctValue');
    animateMetricValue('#smokerPctValue', stats.smokerPct * 100, (val) => val.toFixed(1) + '%');

    // Average Age
    const avgAgeEl = document.getElementById('avgAgeValue');
    animateMetricValue('#avgAgeValue', stats.avgAge, (val) => Math.round(val).toString());

    // Update change indicators
    document.getElementById('avgChargeChange').textContent = 'Healthcare costs';
    document.getElementById('totalPatientsChange').textContent = 'In dataset';
    document.getElementById('smokerPctChange').textContent = 'Risk factor';
    document.getElementById('avgAgeChange').textContent = 'Years old';
}

// Update all charts
function updateCharts() {
    try {
        renderScatterPlot();
        renderBarChart();
        renderHistogram();
        renderBoxPlot();
        renderHeatmap();
        renderDonutChart();
        renderGroupedBar();
    } catch (error) {
        console.error('Error updating charts:', error);
    }
}

// Setup button handlers
function setupButtonHandlers() {
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    refreshBtn.addEventListener('click', () => {
        animateRefresh(() => {
            resetFilters();
        });
    });

    // Print button
    const printBtn = document.getElementById('printBtn');
    printBtn.addEventListener('click', () => {
        window.print();
    });

    // Export button
    const exportBtn = document.getElementById('exportBtn');
    exportBtn.addEventListener('click', () => {
        animateExport();
        exportData();
    });
}

// Export data functionality
function exportData() {
    const data = getFilteredData();
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `medical-charges-export-${timestamp}.csv`;

    exportToCSV(data, filename);

    // Show success message
    showNotification('Data exported successfully!', 'success');
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 16px 24px;
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: var(--radius-md);
        color: var(--text-primary);
        font-size: 14px;
        font-weight: 500;
        box-shadow: var(--shadow-lg);
        z-index: 1000;
        backdrop-filter: blur(10px);
    `;

    document.body.appendChild(notification);

    anime({
        targets: notification,
        translateX: [100, 0],
        opacity: [0, 1],
        duration: 400,
        easing: 'easeOutQuad'
    });

    setTimeout(() => {
        anime({
            targets: notification,
            translateX: [0, 100],
            opacity: [1, 0],
            duration: 400,
            easing: 'easeInQuad',
            complete: () => {
                notification.remove();
            }
        });
    }, 3000);
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--bg-secondary);
        border: 2px solid var(--accent-red);
        border-radius: var(--radius-lg);
        padding: 40px;
        max-width: 400px;
        text-align: center;
        z-index: 10000;
        box-shadow: var(--shadow-lg);
    `;

    errorDiv.innerHTML = `
        <div style="color: var(--accent-red); font-size: 48px; margin-bottom: 20px;">⚠️</div>
        <h2 style="color: var(--text-primary); margin-bottom: 10px;">Error</h2>
        <p style="color: var(--text-secondary); margin-bottom: 20px;">${message}</p>
        <button onclick="location.reload()" style="
            padding: 12px 24px;
            background: var(--accent-red);
            color: white;
            border: none;
            border-radius: var(--radius-sm);
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
        ">Reload Page</button>
    `;

    document.body.appendChild(errorDiv);
}

// Handle window resize
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (dashboardInitialized) {
            updateCharts();
        }
    }, 250);
});

// Handle visibility change (tab switching)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && dashboardInitialized) {
        // Refresh charts when tab becomes visible
        setTimeout(() => {
            updateCharts();
        }, 100);
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + R: Refresh (prevent default and use custom refresh)
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        resetFilters();
    }

    // Ctrl/Cmd + E: Export
    if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        exportData();
    }

    // Escape: Reset filters
    if (e.key === 'Escape') {
        resetFilters();
    }
});

// Print styles
window.addEventListener('beforeprint', () => {
    document.body.classList.add('printing');
});

window.addEventListener('afterprint', () => {
    document.body.classList.remove('printing');
});

// Service Worker registration (for PWA support)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable PWA
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}

// Performance monitoring
if (window.performance && window.performance.timing) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perfData = window.performance.timing;
            const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
            console.log(`📊 Page load time: ${pageLoadTime}ms`);
        }, 0);
    });
}

// Initialize dashboard when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
} else {
    initDashboard();
}

// Global error handler
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
});

// Expose global functions for debugging
window.dashboard = {
    refresh: () => {
        resetFilters();
        updateDashboard();
    },
    export: exportData,
    getStats: () => calculateSummaryStats(),
    getFilters: getCurrentFilters,
    getData: getFilteredData
};

console.log('🚀 Medical Charges Dashboard loaded');
console.log('💡 Tip: Use Ctrl+R to refresh, Ctrl+E to export, or ESC to reset filters');
