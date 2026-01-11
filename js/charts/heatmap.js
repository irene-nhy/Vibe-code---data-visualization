// Heatmap: Age Groups vs BMI Categories

function renderHeatmap() {
    const data = getHeatmapData();
    const container = d3.select('#heatmap').node().parentElement;
    const width = container.clientWidth;
    const height = 350;
    const margin = { top: 20, right: 120, bottom: 80, left: 100 };

    // Clear existing
    d3.select('#heatmap').selectAll('*').remove();

    const svg = d3.select('#heatmap')
        .attr('width', width)
        .attr('height', height);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const ageGroups = ['18-25', '26-35', '36-45', '46-55', '56-64'];
    const bmiCategories = ['Underweight', 'Normal', 'Overweight', 'Obese', 'Severely Obese'];

    // Scales
    const xScale = d3.scaleBand()
        .domain(ageGroups)
        .range([0, innerWidth])
        .padding(0.05);

    const yScale = d3.scaleBand()
        .domain(bmiCategories)
        .range([0, innerHeight])
        .padding(0.05);

    const maxCharge = d3.max(data, d => d.avgCharge);
    const colorScale = d3.scaleSequential()
        .domain([0, maxCharge])
        .interpolator(d3.interpolateViridis);

    // Axes
    g.append('g')
        .attr('class', 'axis')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .attr('transform', 'rotate(-15)')
        .attr('text-anchor', 'end');

    g.append('g')
        .attr('class', 'axis')
        .call(d3.axisLeft(yScale));

    // Axis labels
    svg.append('text')
        .attr('class', 'axis-label')
        .attr('x', width / 2)
        .attr('y', height - 30)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Age Groups');

    svg.append('text')
        .attr('class', 'axis-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('BMI Categories');

    // Heatmap cells
    const cells = g.selectAll('.cell')
        .data(data)
        .enter()
        .append('rect')
        .attr('class', 'cell')
        .attr('x', d => xScale(d.ageGroup))
        .attr('y', d => yScale(d.bmiCategory))
        .attr('width', xScale.bandwidth())
        .attr('height', yScale.bandwidth())
        .attr('fill', d => d.count > 0 ? colorScale(d.avgCharge) : '#1a1a2e')
        .attr('stroke', 'var(--bg-primary)')
        .attr('stroke-width', 2)
        .attr('rx', 4)
        .attr('opacity', 0)
        .on('mouseover', function (event, d) {
            if (d.count === 0) return;

            d3.select(this)
                .attr('stroke', '#fff')
                .attr('stroke-width', 3);

            const content = `
                <div class="tooltip-title">${d.ageGroup} years, ${d.bmiCategory}</div>
                <div class="tooltip-content">
                    <div class="tooltip-row">
                        <span class="tooltip-label">Avg Charge:</span>
                        <span class="tooltip-value">${formatCurrency(d.avgCharge)}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Patients:</span>
                        <span class="tooltip-value">${d.count}</span>
                    </div>
                </div>
            `;
            showTooltip(this, content, event);
        })
        .on('mousemove', function (event) {
            tooltip.move(event);
        })
        .on('mouseout', function (event, d) {
            if (d.count === 0) return;

            d3.select(this)
                .attr('stroke', 'var(--bg-primary)')
                .attr('stroke-width', 2);
            hideTooltip();
        });

    // Cell labels (for non-empty cells)
    g.selectAll('.cell-label')
        .data(data.filter(d => d.count > 0))
        .enter()
        .append('text')
        .attr('class', 'cell-label')
        .attr('x', d => xScale(d.ageGroup) + xScale.bandwidth() / 2)
        .attr('y', d => yScale(d.bmiCategory) + yScale.bandwidth() / 2 + 4)
        .attr('text-anchor', 'middle')
        .attr('fill', d => d.avgCharge > maxCharge * 0.5 ? '#fff' : '#000')
        .attr('font-size', '10px')
        .attr('font-weight', '600')
        .attr('opacity', 0)
        .text(d => '$' + (d.avgCharge / 1000).toFixed(0) + 'k');

    // Legend
    const legendWidth = 20;
    const legendHeight = innerHeight;

    const legend = svg.append('g')
        .attr('class', 'legend')
        .attr('transform', `translate(${width - margin.right + 30}, ${margin.top})`);

    const legendScale = d3.scaleLinear()
        .domain([0, maxCharge])
        .range([legendHeight, 0]);

    const legendAxis = d3.axisRight(legendScale)
        .ticks(5)
        .tickFormat(d => '$' + (d / 1000).toFixed(0) + 'k');

    // Create gradient
    const defs = svg.append('defs');
    const gradient = defs.append('linearGradient')
        .attr('id', 'heatmap-gradient')
        .attr('x1', '0%')
        .attr('y1', '100%')
        .attr('x2', '0%')
        .attr('y2', '0%');

    const numStops = 10;
    for (let i = 0; i <= numStops; i++) {
        gradient.append('stop')
            .attr('offset', `${(i / numStops) * 100}%`)
            .attr('stop-color', colorScale(maxCharge * i / numStops));
    }

    legend.append('rect')
        .attr('width', legendWidth)
        .attr('height', legendHeight)
        .attr('fill', 'url(#heatmap-gradient)')
        .attr('rx', 4);

    legend.append('g')
        .attr('transform', `translate(${legendWidth}, 0)`)
        .call(legendAxis);

    legend.append('text')
        .attr('x', legendWidth / 2)
        .attr('y', -5)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '11px')
        .text('Avg Charge');

    // Animate
    animateHeatmap('#heatmap');

    // Animate labels
    anime({
        targets: '.cell-label',
        opacity: [0, 1],
        duration: 600,
        delay: anime.stagger(30, { start: 800 }),
        easing: 'easeOutQuad'
    });
}
