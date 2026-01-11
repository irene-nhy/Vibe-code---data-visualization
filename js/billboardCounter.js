// Real-time counter logic for the billboard advertisement

(function () {
    // Data constants (Same as billboard.html)
    const ANNUAL_DIFF = 26812.78;
    const DAILY_DIFF = ANNUAL_DIFF / 365.25;
    const MS_DIFF = DAILY_DIFF / (24 * 60 * 60 * 1000);

    function initMiniCounter() {
        const miniCounter = document.querySelector('.mini-counter');
        if (!miniCounter) return;

        const startOfYear = new Date(new Date().getFullYear(), 0, 1);

        function update() {
            const now = new Date();
            const elapsedMs = now - startOfYear;
            const currentCost = elapsedMs * MS_DIFF;

            miniCounter.textContent = '$' + currentCost.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

            requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
    }

    // Initialize when DOM is ready or if already ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMiniCounter);
    } else {
        initMiniCounter();
    }
})();
