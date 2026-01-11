// Histogram: BMI Distribution

function renderHistogram() {
    const data = getBMIDistribution();
    const container = d3.select('#histogram').node().parentElement;
    const width = container.clientWidth;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 50, left: 60 };

    // Clear existing
    d3.select('#histogram').selectAll('*').remove();

    const svg = d3.select('#histogram')
        .attr('width', width)
        .attr('height', height);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Scales
    const xScale = d3.scaleLinear()
        .domain([d3.min(data, d => d.x0), d3.max(data, d => d.x1)])
        .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.count) * 1.1])
        .range([innerHeight, 0])
        .nice();

    const colorScale = d3.scaleOrdinal()
        .domain(['Underweight', 'Normal', 'Overweight', 'Obese', 'Severely Obese'])
        .range(['#3498db', '#2ecc71', '#f39c12', '#e67e22', '#e74c3c']);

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
        .call(d3.axisBottom(xScale).ticks(10));

    g.append('g')
        .attr('class', 'axis')
        .call(d3.axisLeft(yScale).ticks(8));

    // Axis labels
    svg.append('text')
        .attr('class', 'axis-label')
        .attr('x', width / 2)
        .attr('y', height - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Body Mass Index (BMI)');

    svg.append('text')
        .attr('class', 'axis-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Frequency (Count)');

    // Reference lines for healthy BMI range
    const healthyRange = g.append('g').attr('class', 'healthy-range');

    healthyRange.append('rect')
        .attr('x', xScale(18.5))
        .attr('y', 0)
        .attr('width', xScale(25) - xScale(18.5))
        .attr('height', innerHeight)
        .attr('fill', '#2ecc71')
        .attr('opacity', 0.05);

    healthyRange.append('text')
        .attr('x', xScale(21.75))
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('fill', '#2ecc71')
        .attr('font-size', '10px')
        .attr('opacity', 0.7)
        .text('Healthy Range');

    // Bars
    const bars = g.selectAll('.bar')
        .data(data)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.x0) + 1)
        .attr('y', innerHeight)
        .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0) - 2))
        .attr('height', 0)
        .attr('data-height', d => innerHeight - yScale(d.count))
        .attr('data-y', d => yScale(d.count))
        .attr('fill', d => colorScale(d.category))
        .attr('opacity', 0.8)
        .attr('rx', 4)
        .on('mouseover', function (event, d) {
            d3.select(this)
                .attr('opacity', 1)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);

            const content = `
                <div class="tooltip-title">BMI: ${d.x0.toFixed(1)} - ${d.x1.toFixed(1)}</div>
                <div class="tooltip-content">
                    <div class="tooltip-row">
                        <span class="tooltip-label">Category:</span>
                        <span class="tooltip-value">${d.category}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Count:</span>
                        <span class="tooltip-value">${d.count} patients</span>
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
                .attr('opacity', 0.8)
                .attr('stroke', 'none');
            hideTooltip();
        });

    // Animate
    animateHistogram('#histogram');
}
