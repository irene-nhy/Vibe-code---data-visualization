// Donut Chart: Gender Distribution

function renderDonutChart() {
    const data = getDataByGender();
    const container = d3.select('#donutChart').node().parentElement;
    const width = container.clientWidth;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };

    // Clear existing
    d3.select('#donutChart').selectAll('*').remove();

    const svg = d3.select('#donutChart')
        .attr('width', width)
        .attr('height', height);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    const radius = Math.min(innerWidth, innerHeight) / 2;

    const g = svg.append('g')
        .attr('transform', `translate(${width / 2}, ${height / 2})`);

    // Color scale
    const colorScale = d3.scaleOrdinal()
        .domain(['male', 'female'])
        .range(['#3498db', '#9b59b6']);

    // Pie layout
    const pie = d3.pie()
        .value(d => d.count)
        .sort(null);

    // Arc generator
    const arc = d3.arc()
        .innerRadius(radius * 0.5)
        .outerRadius(radius * 0.8);

    const hoverArc = d3.arc()
        .innerRadius(radius * 0.5)
        .outerRadius(radius * 0.85);

    // Create arcs
    const arcs = g.selectAll('.arc')
        .data(pie(data))
        .enter()
        .append('g')
        .attr('class', 'arc');

    // Draw paths
    arcs.append('path')
        .attr('d', arc)
        .attr('fill', d => colorScale(d.data.gender))
        .attr('stroke', 'var(--bg-primary)')
        .attr('stroke-width', 3)
        .attr('opacity', 0.9)
        .on('mouseover', function (event, d) {
            d3.select(this)
                .transition()
                .duration(200)
                .attr('d', hoverArc)
                .attr('opacity', 1);

            const content = `
                <div class="tooltip-title">${d.data.label}</div>
                <div class="tooltip-content">
                    <div class="tooltip-row">
                        <span class="tooltip-label">Count:</span>
                        <span class="tooltip-value">${d.data.count}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Percentage:</span>
                        <span class="tooltip-value">${formatPercentage(d.data.percentage)}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Avg Charge:</span>
                        <span class="tooltip-value">${formatCurrency(d.data.avgCharge)}</span>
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
                .transition()
                .duration(200)
                .attr('d', arc)
                .attr('opacity', 0.9);
            hideTooltip();
        })
        .on('click', function (event, d) {
            setGenderFilter(d.data.gender);
        });

    // Add percentage labels
    arcs.append('text')
        .attr('transform', d => `translate(${arc.centroid(d)})`)
        .attr('text-anchor', 'middle')
        .attr('fill', '#fff')
        .attr('font-size', '18px')
        .attr('font-weight', '700')
        .attr('opacity', 0)
        .text(d => formatPercentage(d.data.percentage));

    // Center text - total count
    const centerGroup = g.append('g').attr('class', 'center-text');

    centerGroup.append('text')
        .attr('text-anchor', 'middle')
        .attr('y', -10)
        .attr('fill', 'var(--text-primary)')
        .attr('font-size', '32px')
        .attr('font-weight', '700')
        .attr('opacity', 0)
        .text(d3.sum(data, d => d.count));

    centerGroup.append('text')
        .attr('text-anchor', 'middle')
        .attr('y', 15)
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '14px')
        .attr('opacity', 0)
        .text('Total Patients');

    // Legend
    const legend = svg.append('g')
        .attr('class', 'legend')
        .attr('transform', `translate(${width - 120}, ${height / 2 - 40})`);

    data.forEach((d, i) => {
        const legendRow = legend.append('g')
            .attr('transform', `translate(0, ${i * 30})`);

        legendRow.append('rect')
            .attr('width', 18)
            .attr('height', 18)
            .attr('fill', colorScale(d.gender))
            .attr('rx', 4)
            .attr('opacity', 0.9);

        legendRow.append('text')
            .attr('x', 25)
            .attr('y', 13)
            .attr('fill', 'var(--text-primary)')
            .attr('font-size', '13px')
            .text(d.label);

        legendRow.append('text')
            .attr('x', 25)
            .attr('y', 28)
            .attr('fill', 'var(--text-secondary)')
            .attr('font-size', '11px')
            .text(`${d.count} (${formatPercentage(d.percentage)})`);
    });

    // Animate donut
    animateDonutChart('#donutChart');

    // Animate labels and center text
    anime({
        targets: '.arc text, .center-text text',
        opacity: [0, 1],
        duration: 600,
        delay: 1500,
        easing: 'easeOutQuad'
    });
}
