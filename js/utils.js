// Utility Functions for Medical Charges Dashboard

// Suppress postMessage errors when running from file:// protocol
// This is a workaround for CDN libraries (D3.js, Anime.js) that try to use postMessage
// For best experience, run this dashboard through a local web server (see README.md)
(function () {
    const originalPostMessage = window.postMessage;
    window.postMessage = function (message, targetOrigin, transfer) {
        try {
            // Only call postMessage if we have a valid origin (not file://)
            if (window.location.protocol !== 'file:' || targetOrigin !== 'null') {
                return originalPostMessage.call(this, message, targetOrigin, transfer);
            }
        } catch (e) {
            // Silently ignore postMessage errors in file:// protocol
            console.debug('postMessage suppressed (file:// protocol):', e.message);
        }
    };

    // Also suppress the error globally
    const originalError = window.onerror;
    window.onerror = function (msg, url, lineNo, columnNo, error) {
        // Suppress postMessage errors
        if (msg && msg.includes('postMessage')) {
            console.debug('Suppressed postMessage error');
            return true; // Prevent default error handling
        }
        // Call original error handler for other errors
        if (originalError) {
            return originalError(msg, url, lineNo, columnNo, error);
        }
        return false;
    };
})();

// Format currency
function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
}

// Format number with commas
function formatNumber(value) {
    return new Intl.NumberFormat('en-US').format(value);
}

// Format percentage
function formatPercentage(value) {
    return `${(value * 100).toFixed(1)}%`;
}

// Calculate statistics
function calculateStats(data, field) {
    const values = data.map(d => d[field]).filter(v => v != null);
    values.sort((a, b) => a - b);

    const n = values.length;
    const sum = d3.sum(values);
    const mean = d3.mean(values);
    const median = d3.median(values);
    const min = d3.min(values);
    const max = d3.max(values);
    const q1 = d3.quantile(values, 0.25);
    const q3 = d3.quantile(values, 0.75);
    const iqr = q3 - q1;

    return { values, n, sum, mean, median, min, max, q1, q3, iqr };
}

// Get BMI category
function getBMICategory(bmi) {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    if (bmi < 35) return 'Obese';
    return 'Severely Obese';
}

// Get age group
function getAgeGroup(age) {
    if (age < 26) return '18-25';
    if (age < 36) return '26-35';
    if (age < 46) return '36-45';
    if (age < 56) return '46-55';
    return '56-64';
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Color scales
const colorScales = {
    smoker: d3.scaleOrdinal()
        .domain([true, false])
        .range(['#e74c3c', '#2ecc71']),

    gender: d3.scaleOrdinal()
        .domain(['male', 'female'])
        .range(['#3498db', '#9b59b6']),

    region: d3.scaleOrdinal()
        .domain(['southwest', 'southeast', 'northwest', 'northeast'])
        .range(['#3498db', '#9b59b6', '#1abc9c', '#f39c12']),

    bmiCategory: d3.scaleOrdinal()
        .domain(['Underweight', 'Normal', 'Overweight', 'Obese', 'Severely Obese'])
        .range(['#3498db', '#2ecc71', '#f39c12', '#e67e22', '#e74c3c']),

    charges: d3.scaleSequential()
        .interpolator(d3.interpolateViridis)
};

// Tooltip helper
const tooltip = {
    element: null,

    init() {
        this.element = d3.select('#tooltip');
    },

    show(content, event) {
        if (!this.element) this.init();

        this.element
            .html(content)
            .classed('visible', true)
            .style('left', (event.pageX + 15) + 'px')
            .style('top', (event.pageY - 15) + 'px');
    },

    hide() {
        if (!this.element) return;
        this.element.classed('visible', false);
    },

    move(event) {
        if (!this.element) return;
        this.element
            .style('left', (event.pageX + 15) + 'px')
            .style('top', (event.pageY - 15) + 'px');
    }
};

// Animate number counter
function animateCounter(element, start, end, duration = 1000, formatter = formatNumber) {
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function (easeOutQuad)
        const eased = 1 - (1 - progress) * (1 - progress);
        const current = start + (end - start) * eased;

        element.textContent = formatter(current);

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = formatter(end);
        }
    }

    requestAnimationFrame(update);
}

// Create responsive SVG
function createResponsiveSVG(selector, aspectRatio = 1.5) {
    const container = d3.select(selector).node().parentElement;
    const width = container.clientWidth;
    const height = width / aspectRatio;

    return {
        svg: d3.select(selector)
            .attr('width', width)
            .attr('height', height),
        width,
        height
    };
}

// Wrap text for labels
function wrapText(text, width) {
    text.each(function () {
        const text = d3.select(this);
        const words = text.text().split(/\s+/).reverse();
        let word;
        let line = [];
        let lineNumber = 0;
        const lineHeight = 1.1;
        const y = text.attr('y');
        const dy = parseFloat(text.attr('dy') || 0);
        let tspan = text.text(null).append('tspan').attr('x', 0).attr('y', y).attr('dy', dy + 'em');

        while (word = words.pop()) {
            line.push(word);
            tspan.text(line.join(' '));
            if (tspan.node().getComputedTextLength() > width) {
                line.pop();
                tspan.text(line.join(' '));
                line = [word];
                tspan = text.append('tspan')
                    .attr('x', 0)
                    .attr('y', y)
                    .attr('dy', ++lineNumber * lineHeight + dy + 'em')
                    .text(word);
            }
        }
    });
}

// Export data as CSV
function exportToCSV(data, filename = 'medical-charges-export.csv') {
    const headers = Object.keys(data[0]);
    const csv = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            const value = row[header];
            return typeof value === 'string' && value.includes(',')
                ? `"${value}"`
                : value;
        }).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Download SVG as PNG
function downloadChartAsPNG(svgElement, filename = 'chart.png') {
    const svg = svgElement.cloneNode(true);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();

    img.onload = function () {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(function (blob) {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
            window.URL.revokeObjectURL(url);
        });
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
}

// Get responsive margins
function getResponsiveMargins() {
    const width = window.innerWidth;
    if (width < 480) {
        return { top: 20, right: 20, bottom: 40, left: 40 };
    } else if (width < 768) {
        return { top: 30, right: 30, bottom: 50, left: 50 };
    } else {
        return { top: 40, right: 40, bottom: 60, left: 60 };
    }
}

// Check if element is in viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Lazy load charts
function lazyLoadChart(selector, renderFunction) {
    const element = document.querySelector(selector);
    if (!element) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                renderFunction();
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    observer.observe(element);
}
