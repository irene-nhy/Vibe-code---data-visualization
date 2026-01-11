// Animation configurations using Anime.js

// Page load animation sequence
function animatePageLoad() {
    // Header animation
    anime({
        targets: '.dashboard-header',
        opacity: [0, 1],
        translateY: [-20, 0],
        duration: 500,
        easing: 'easeOutQuad'
    });

    // Metric cards animation
    anime({
        targets: '.metric-card',
        opacity: [0, 1],
        translateY: [30, 0],
        scale: [0.9, 1],
        duration: 800,
        delay: anime.stagger(100, { start: 300 }),
        easing: 'easeOutElastic(1, .8)'
    });

    // Filters section animation
    anime({
        targets: '.filters-section',
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 600,
        delay: 800,
        easing: 'easeOutQuad'
    });

    // Charts animation
    anime({
        targets: '.chart-container',
        opacity: [0, 1],
        translateY: [40, 0],
        scale: [0.95, 1],
        duration: 800,
        delay: anime.stagger(150, { start: 1000 }),
        easing: 'easeOutQuad'
    });

    // Billboard Ad animation
    anime({
        targets: '.billboard-ad-feature',
        opacity: [0, 1],
        translateY: [30, 0],
        duration: 800,
        delay: 1500,
        easing: 'easeOutQuad'
    });
}

// Metric card pulse animation
function animateMetricCard(selector) {
    anime({
        targets: selector,
        scale: [1, 1.05, 1],
        duration: 600,
        easing: 'easeInOutQuad'
    });
}

// Chart entrance animations
function animateChartEntrance(selector, type = 'fade') {
    const animations = {
        fade: {
            opacity: [0, 1],
            duration: 500,
            easing: 'easeOutQuad'
        },
        scale: {
            opacity: [0, 1],
            scale: [0.8, 1],
            duration: 600,
            easing: 'easeOutElastic(1, .8)'
        },
        slide: {
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 500,
            easing: 'easeOutQuad'
        }
    };

    anime({
        targets: selector,
        ...animations[type]
    });
}

// Scatter plot circle animations
function animateScatterCircles(selector) {
    anime({
        targets: `${selector} circle`,
        opacity: [0, 1],
        scale: [0, 1],
        duration: 800,
        delay: anime.stagger(2, { start: 0 }),
        easing: 'easeOutElastic(1, .6)'
    });
}

// Bar chart animations
function animateBarChart(selector, direction = 'vertical') {
    if (direction === 'vertical') {
        anime({
            targets: `${selector} .bar`,
            height: function (el) {
                const finalHeight = el.getAttribute('data-height');
                el.setAttribute('height', finalHeight);
                return [0, finalHeight];
            },
            y: function (el) {
                const finalY = el.getAttribute('data-y');
                const finalHeight = el.getAttribute('data-height');
                return [parseFloat(finalY) + parseFloat(finalHeight), finalY];
            },
            duration: 1000,
            delay: anime.stagger(100),
            easing: 'easeOutElastic(1, .8)'
        });
    } else {
        anime({
            targets: `${selector} .bar`,
            width: function (el) {
                const finalWidth = el.getAttribute('data-width');
                el.setAttribute('width', finalWidth);
                return [0, finalWidth];
            },
            duration: 1000,
            delay: anime.stagger(100),
            easing: 'easeOutElastic(1, .8)'
        });
    }
}

// Donut chart animation
function animateDonutChart(selector) {
    const paths = document.querySelectorAll(`${selector} path`);

    paths.forEach((path, index) => {
        const length = path.getTotalLength();
        path.style.strokeDasharray = length;
        path.style.strokeDashoffset = length;
    });

    anime({
        targets: `${selector} path`,
        strokeDashoffset: [anime.setDashoffset, 0],
        duration: 1500,
        delay: anime.stagger(200),
        easing: 'easeInOutQuad',
        complete: function () {
            paths.forEach(path => {
                path.style.strokeDasharray = 'none';
                path.style.strokeDashoffset = 0;
            });
        }
    });
}

// Heatmap cell animations
function animateHeatmap(selector) {
    anime({
        targets: `${selector} rect`,
        opacity: [0, 1],
        scale: [0.8, 1],
        duration: 600,
        delay: anime.stagger(20, { grid: [5, 5], from: 'first' }),
        easing: 'easeOutQuad'
    });
}

// Box plot animations
function animateBoxPlot(selector) {
    // Animate boxes
    anime({
        targets: `${selector} .box`,
        opacity: [0, 1],
        scaleY: [0, 1],
        duration: 800,
        delay: anime.stagger(200),
        easing: 'easeOutElastic(1, .8)'
    });

    // Animate whiskers
    anime({
        targets: `${selector} .whisker`,
        opacity: [0, 1],
        scaleY: [0, 1],
        duration: 600,
        delay: 400,
        easing: 'easeOutQuad'
    });

    // Animate outliers
    anime({
        targets: `${selector} .outlier`,
        opacity: [0, 1],
        scale: [0, 1],
        duration: 400,
        delay: anime.stagger(50, { start: 800 }),
        easing: 'easeOutBounce'
    });
}

// Histogram animation
function animateHistogram(selector) {
    anime({
        targets: `${selector} .bar`,
        height: function (el) {
            const finalHeight = el.getAttribute('data-height');
            el.setAttribute('height', finalHeight);
            return [0, finalHeight];
        },
        y: function (el) {
            const finalY = el.getAttribute('data-y');
            const finalHeight = el.getAttribute('data-height');
            return [parseFloat(finalY) + parseFloat(finalHeight), finalY];
        },
        opacity: [0, 1],
        duration: 1000,
        delay: anime.stagger(50),
        easing: 'easeOutElastic(1, .8)'
    });
}

// Filter transition animation
function animateFilterTransition(onComplete) {
    // Fade out charts
    anime({
        targets: '.chart-body svg',
        opacity: [1, 0.3],
        duration: 300,
        easing: 'easeOutQuad',
        complete: function () {
            // Update charts
            if (onComplete) onComplete();

            // Fade in charts
            anime({
                targets: '.chart-body svg',
                opacity: [0.3, 1],
                duration: 500,
                easing: 'easeInQuad'
            });
        }
    });
}

// Hover animations
function setupHoverAnimations() {
    // Metric card hover
    document.querySelectorAll('.metric-card').forEach(card => {
        card.addEventListener('mouseenter', function () {
            anime({
                targets: this,
                scale: 1.02,
                duration: 300,
                easing: 'easeOutQuad'
            });
        });

        card.addEventListener('mouseleave', function () {
            anime({
                targets: this,
                scale: 1,
                duration: 300,
                easing: 'easeOutQuad'
            });
        });
    });

    // Button hover
    document.querySelectorAll('.btn-icon, .btn-reset').forEach(btn => {
        btn.addEventListener('mouseenter', function () {
            anime({
                targets: this,
                scale: 1.05,
                duration: 200,
                easing: 'easeOutQuad'
            });
        });

        btn.addEventListener('mouseleave', function () {
            anime({
                targets: this,
                scale: 1,
                duration: 200,
                easing: 'easeOutQuad'
            });
        });
    });
}

// Loading animation
function showLoadingAnimation() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.remove('hidden');

    anime({
        targets: '.loader-spinner',
        rotate: '1turn',
        duration: 1000,
        loop: true,
        easing: 'linear'
    });
}

function hideLoadingAnimation() {
    anime({
        targets: '#loadingOverlay',
        opacity: [1, 0],
        duration: 400,
        easing: 'easeOutQuad',
        complete: function () {
            document.getElementById('loadingOverlay').classList.add('hidden');
        }
    });
}

// Tooltip animations
function showTooltip(element, content, event) {
    tooltip.show(content, event);

    anime({
        targets: '#tooltip',
        scale: [0.9, 1],
        duration: 200,
        easing: 'easeOutQuad'
    });
}

function hideTooltip() {
    anime({
        targets: '#tooltip',
        scale: [1, 0.9],
        opacity: [1, 0],
        duration: 200,
        easing: 'easeOutQuad',
        complete: function () {
            tooltip.hide();
            document.querySelector('#tooltip').style.opacity = '';
        }
    });
}

// Refresh animation
function animateRefresh(callback) {
    anime({
        targets: '#refreshBtn svg',
        rotate: '1turn',
        duration: 600,
        easing: 'easeInOutQuad',
        complete: callback
    });
}

// Export button animation
function animateExport() {
    anime({
        targets: '#exportBtn',
        translateY: [0, -3, 0],
        duration: 400,
        easing: 'easeInOutQuad'
    });
}

// Number counter animation for metrics
function animateMetricValue(selector, value, formatter) {
    const element = document.querySelector(selector);
    if (!element) return;

    anime({
        targets: { value: 0 },
        value: value,
        duration: 1500,
        delay: 500,
        easing: 'easeOutQuad',
        update: function () {
            element.textContent = formatter(this.animations[0].currentValue);
        }
    });
}

// Stagger animation for multiple elements
function staggerAnimation(selector, properties, delay = 100) {
    anime({
        targets: selector,
        ...properties,
        delay: anime.stagger(delay),
        easing: 'easeOutQuad'
    });
}
