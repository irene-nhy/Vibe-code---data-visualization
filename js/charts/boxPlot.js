// Box Plot: Charges by Smoker Status

function renderBoxPlot() {
    const data = getDataBySmoker();
    const container = d3.select('#boxPlot').node().parentElement;
    const width = container.clientWidth;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 60, left: 70 };

    // Clear existing
    d3.select('#boxPlot').selectAll('*').remove();

    const svg = d3.select('#boxPlot')
        .attr('width', width)
        .attr('height', height);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Scales
    const xScale = d3.scaleBand()
        .domain(data.map(d => d.label))
        .range([0, innerWidth])
        .padding(0.4);

    const allCharges = data.flatMap(d => d.data.map(p => p.charges));
    const yScale = d3.scaleLinear()
        .domain([0, d3.max(allCharges) * 1.05])
        .range([innerHeight, 0])
        .nice();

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
        .call(d3.axisBottom(xScale));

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
        .text('Smoker Status');

    svg.append('text')
        .attr('class', 'axis-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Medical Charges ($)');

    // Draw box plots
    data.forEach((group, index) => {
        const stats = group.stats;
        const center = xScale(group.label) + xScale.bandwidth() / 2;
        const boxWidth = xScale.bandwidth() * 0.6;
        const color = group.smoker ? '#e74c3c' : '#2ecc71';

        // IQR (Interquartile Range)
        const iqr = stats.q3 - stats.q1;
        const lowerWhisker = Math.max(stats.min, stats.q1 - 1.5 * iqr);
        const upperWhisker = Math.min(stats.max, stats.q3 + 1.5 * iqr);

        // Outliers
        const outliers = stats.values.filter(v => v < lowerWhisker || v > upperWhisker);

        const boxGroup = g.append('g').attr('class', 'box-group');

        // Whisker lines
        boxGroup.append('line')
            .attr('class', 'whisker')
            .attr('x1', center)
            .attr('x2', center)
            .attr('y1', yScale(lowerWhisker))
            .attr('y2', yScale(stats.q1))
            .attr('stroke', color)
            .attr('stroke-width', 2)
            .attr('opacity', 0);

        boxGroup.append('line')
            .attr('class', 'whisker')
            .attr('x1', center)
            .attr('x2', center)
            .attr('y1', yScale(stats.q3))
            .attr('y2', yScale(upperWhisker))
            .attr('stroke', color)
            .attr('stroke-width', 2)
            .attr('opacity', 0);

        // Whisker caps
        boxGroup.append('line')
            .attr('class', 'whisker')
            .attr('x1', center - boxWidth / 4)
            .attr('x2', center + boxWidth / 4)
            .attr('y1', yScale(lowerWhisker))
            .attr('y2', yScale(lowerWhisker))
            .attr('stroke', color)
            .attr('stroke-width', 2)
            .attr('opacity', 0);

        boxGroup.append('line')
            .attr('class', 'whisker')
            .attr('x1', center - boxWidth / 4)
            .attr('x2', center + boxWidth / 4)
            .attr('y1', yScale(upperWhisker))
            .attr('y2', yScale(upperWhisker))
            .attr('stroke', color)
            .attr('stroke-width', 2)
            .attr('opacity', 0);

        // Box (Q1 to Q3)
        boxGroup.append('rect')
            .attr('class', 'box')
            .attr('x', center - boxWidth / 2)
            .attr('y', yScale(stats.q3))
            .attr('width', boxWidth)
            .attr('height', yScale(stats.q1) - yScale(stats.q3))
            .attr('fill', color)
            .attr('opacity', 0.6)
            .attr('stroke', color)
            .attr('stroke-width', 2)
            .attr('rx', 4);

        // Median line
        boxGroup.append('line')
            .attr('class', 'median')
            .attr('x1', center - boxWidth / 2)
            .attr('x2', center + boxWidth / 2)
            .attr('y1', yScale(stats.median))
            .attr('y2', yScale(stats.median))
            .attr('stroke', '#fff')
            .attr('stroke-width', 3)
            .attr('opacity', 0);

        // Outliers
        boxGroup.selectAll('.outlier')
            .data(outliers)
            .enter()
            .append('circle')
            .attr('class', 'outlier')
            .attr('cx', center + (Math.random() - 0.5) * boxWidth * 0.4)
            .attr('cy', d => yScale(d))
            .attr('r', 3)
            .attr('fill', color)
            .attr('opacity', 0.5)
            .attr('stroke', color)
            .attr('stroke-width', 1);

        // Hover area
        boxGroup.append('rect')
            .attr('x', center - boxWidth / 2)
            .attr('y', 0)
            .attr('width', boxWidth)
            .attr('height', innerHeight)
            .attr('fill', 'transparent')
            .on('mouseover', function (event) {
                const content = `
                    <div class="tooltip-title">${group.label}</div>
                    <div class="tooltip-content">
                        <div class="tooltip-row">
                            <span class="tooltip-label">Count:</span>
                            <span class="tooltip-value">${group.count}</span>
                        </div>
                        <div class="tooltip-row">
                            <span class="tooltip-label">Min:</span>
                            <span class="tooltip-value">${formatCurrency(stats.min)}</span>
                        </div>
                        <div class="tooltip-row">
                            <span class="tooltip-label">Q1:</span>
                            <span class="tooltip-value">${formatCurrency(stats.q1)}</span>
                        </div>
                        <div class="tooltip-row">
                            <span class="tooltip-label">Median:</span>
                            <span class="tooltip-value">${formatCurrency(stats.median)}</span>
                        </div>
                        <div class="tooltip-row">
                            <span class="tooltip-label">Q3:</span>
                            <span class="tooltip-value">${formatCurrency(stats.q3)}</span>
                        </div>
                        <div class="tooltip-row">
                            <span class="tooltip-label">Max:</span>
                            <span class="tooltip-value">${formatCurrency(stats.max)}</span>
                        </div>
                        <div class="tooltip-row">
                            <span class="tooltip-label">Outliers:</span>
                            <span class="tooltip-value">${outliers.length}</span>
                        </div>
                    </div>
                `;
                showTooltip(this, content, event);
            })
            .on('mousemove', function (event) {
                tooltip.move(event);
            })
            .on('mouseout', function () {
                hideTooltip();
            })
            .on('click', function () {
                setSmokerFilter(group.smoker);
            });
    });

    // Animate
    animateBoxPlot('#boxPlot');

    // Animate median lines separately
    anime({
        targets: '.median',
        opacity: [0, 1],
        duration: 400,
        delay: 1000,
        easing: 'easeOutQuad'
    });
}
