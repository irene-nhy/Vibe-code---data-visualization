// Scatter Plot: Age vs Medical Charges

function renderScatterPlot() {
    const data = getScatterData();
    const container = d3.select('#scatterPlot').node().parentElement;
    const width = container.clientWidth;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 50, left: 70 };

    // Clear existing
    d3.select('#scatterPlot').selectAll('*').remove();

    const svg = d3.select('#scatterPlot')
        .attr('width', width)
        .attr('height', height);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Scales
    const xScale = d3.scaleLinear()
        .domain([18, 65])
        .range([0, innerWidth])
        .nice();

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.charges) * 1.1])
        .range([innerHeight, 0])
        .nice();

    const sizeScale = d3.scaleSqrt()
        .domain(d3.extent(data, d => d.bmi))
        .range([3, 12]);

    // Grid lines
    g.append('g')
        .attr('class', 'grid')
        .attr('opacity', 0.1)
        .call(d3.axisLeft(yScale)
            .tickSize(-innerWidth)
            .tickFormat(''));

    // Axes
    const xAxis = g.append('g')
        .attr('class', 'axis')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(d3.axisBottom(xScale).ticks(10));

    const yAxis = g.append('g')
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
        .text('Age (years)');

    svg.append('text')
        .attr('class', 'axis-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Medical Charges ($)');

    // Circles
    const circles = g.selectAll('.circle')
        .data(data)
        .enter()
        .append('circle')
        .attr('class', 'circle')
        .attr('cx', d => xScale(d.age))
        .attr('cy', d => yScale(d.charges))
        .attr('r', d => sizeScale(d.bmi))
        .attr('fill', d => d.smoker ? '#e74c3c' : '#2ecc71')
        .attr('opacity', 0.7)
        .attr('stroke', 'none')
        .on('mouseover', function (event, d) {
            d3.select(this)
                .attr('opacity', 1)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);

            const content = `
                <div class="tooltip-title">Patient Details</div>
                <div class="tooltip-content">
                    <div class="tooltip-row">
                        <span class="tooltip-label">Age:</span>
                        <span class="tooltip-value">${d.age} years</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Charges:</span>
                        <span class="tooltip-value">${formatCurrency(d.charges)}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">BMI:</span>
                        <span class="tooltip-value">${d.bmi.toFixed(1)}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Smoker:</span>
                        <span class="tooltip-value">${d.smoker ? 'Yes' : 'No'}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Region:</span>
                        <span class="tooltip-value">${d.region}</span>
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
                .attr('opacity', 0.7)
                .attr('stroke', 'none');
            hideTooltip();
        });

    // Legend
    const legend = svg.append('g')
        .attr('class', 'legend')
        .attr('transform', `translate(${width - 120}, 20)`);

    const legendData = [
        { label: 'Smoker', color: '#e74c3c' },
        { label: 'Non-Smoker', color: '#2ecc71' }
    ];

    legendData.forEach((item, i) => {
        const legendRow = legend.append('g')
            .attr('transform', `translate(0, ${i * 25})`);

        legendRow.append('circle')
            .attr('r', 6)
            .attr('fill', item.color)
            .attr('opacity', 0.7);

        legendRow.append('text')
            .attr('x', 15)
            .attr('y', 5)
            .attr('fill', 'var(--text-secondary)')
            .attr('font-size', '12px')
            .text(item.label);
    });

    // Animate
    animateScatterCircles('#scatterPlot');
}
