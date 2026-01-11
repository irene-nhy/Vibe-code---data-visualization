// Bar Chart: Average Charges by Region

function renderBarChart() {
    const data = getDataByRegion();
    const container = d3.select('#barChart').node().parentElement;
    const width = container.clientWidth;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 60, left: 70 };

    // Clear existing
    d3.select('#barChart').selectAll('*').remove();

    const svg = d3.select('#barChart')
        .attr('width', width)
        .attr('height', height);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Scales
    const xScale = d3.scaleBand()
        .domain(data.map(d => d.region))
        .range([0, innerWidth])
        .padding(0.3);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.avgCharge) * 1.1])
        .range([innerHeight, 0])
        .nice();

    const colorScale = d3.scaleSequential()
        .domain([0, data.length - 1])
        .interpolator(d3.interpolateRgb('#667eea', '#764ba2'));

    // Grid lines
    g.append('g')
        .attr('class', 'grid')
        .attr('opacity', 0.1)
        .call(d3.axisLeft(yScale)
            .tickSize(-innerWidth)
            .tickFormat(''));

    // Axes
    g.append('g')
        .attr('class', 'axis')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .attr('transform', 'rotate(-15)')
        .attr('text-anchor', 'end')
        .style('text-transform', 'capitalize');

    g.append('g')
        .attr('class', 'axis')
        .call(d3.axisLeft(yScale).ticks(8).tickFormat(d => '$' + (d / 1000).toFixed(0) + 'k'));

    // Axis labels
    svg.append('text')
        .attr('class', 'axis-label')
        .attr('x', width / 2)
        .attr('y', height - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Region');

    svg.append('text')
        .attr('class', 'axis-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Average Charges ($)');

    // Bars
    const bars = g.selectAll('.bar')
        .data(data)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.region))
        .attr('y', innerHeight)
        .attr('width', xScale.bandwidth())
        .attr('height', 0)
        .attr('data-height', d => innerHeight - yScale(d.avgCharge))
        .attr('data-y', d => yScale(d.avgCharge))
        .attr('fill', (d, i) => colorScale(i))
        .attr('rx', 6)
        .on('mouseover', function (event, d) {
            d3.select(this)
                .attr('opacity', 0.8)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);

            const content = `
                <div class="tooltip-title">${d.region.charAt(0).toUpperCase() + d.region.slice(1)}</div>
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
        .on('mouseout', function () {
            d3.select(this)
                .attr('opacity', 1)
                .attr('stroke', 'none');
            hideTooltip();
        })
        .on('click', function (event, d) {
            setRegionFilter(d.region);
        });

    // Value labels
    g.selectAll('.value-label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'value-label')
        .attr('x', d => xScale(d.region) + xScale.bandwidth() / 2)
        .attr('y', d => yScale(d.avgCharge) - 8)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-primary)')
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .attr('opacity', 0)
        .text(d => '$' + (d.avgCharge / 1000).toFixed(1) + 'k');

    // Animate bars
    animateBarChart('#barChart', 'vertical');

    // Animate labels
    anime({
        targets: '.value-label',
        opacity: [0, 1],
        duration: 600,
        delay: anime.stagger(100, { start: 800 }),
        easing: 'easeOutQuad'
    });
}
