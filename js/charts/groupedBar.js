// Grouped Bar Chart: Children Count vs Average Charges

function renderGroupedBar() {
    const data = getDataByChildren();
    const container = d3.select('#groupedBar').node().parentElement;
    const width = container.clientWidth;
    const height = 400;
    const margin = { top: 20, right: 100, bottom: 50, left: 70 };

    // Clear existing
    d3.select('#groupedBar').selectAll('*').remove();

    const svg = d3.select('#groupedBar')
        .attr('width', width)
        .attr('height', height);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Scales
    const x0Scale = d3.scaleBand()
        .domain(data.map(d => d.children))
        .range([0, innerWidth])
        .padding(0.2);

    const x1Scale = d3.scaleBand()
        .domain(['smoker', 'nonSmoker'])
        .range([0, x0Scale.bandwidth()])
        .padding(0.1);

    const maxCharge = d3.max(data, d => Math.max(d.smokerAvg, d.nonSmokerAvg));
    const yScale = d3.scaleLinear()
        .domain([0, maxCharge * 1.1])
        .range([innerHeight, 0])
        .nice();

    const colorScale = d3.scaleOrdinal()
        .domain(['smoker', 'nonSmoker'])
        .range(['#e74c3c', '#2ecc71']);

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
        .call(d3.axisBottom(x0Scale));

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
        .text('Number of Children');

    svg.append('text')
        .attr('class', 'axis-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '12px')
        .text('Average Charges ($)');

    // Create groups
    const groups = g.selectAll('.group')
        .data(data)
        .enter()
        .append('g')
        .attr('class', 'group')
        .attr('transform', d => `translate(${x0Scale(d.children)}, 0)`);

    // Smoker bars
    groups.append('rect')
        .attr('class', 'bar smoker-bar')
        .attr('x', x1Scale('smoker'))
        .attr('y', innerHeight)
        .attr('width', x1Scale.bandwidth())
        .attr('height', 0)
        .attr('data-height', d => d.smokerAvg > 0 ? innerHeight - yScale(d.smokerAvg) : 0)
        .attr('data-y', d => yScale(d.smokerAvg))
        .attr('fill', colorScale('smoker'))
        .attr('opacity', 0.8)
        .attr('rx', 4)
        .on('mouseover', function (event, d) {
            if (d.smokerAvg === 0) return;

            d3.select(this)
                .attr('opacity', 1)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);

            const content = `
                <div class="tooltip-title">${d.children} Children - Smoker</div>
                <div class="tooltip-content">
                    <div class="tooltip-row">
                        <span class="tooltip-label">Avg Charge:</span>
                        <span class="tooltip-value">${formatCurrency(d.smokerAvg)}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Count:</span>
                        <span class="tooltip-value">${d.smokerCount}</span>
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

    // Non-smoker bars
    groups.append('rect')
        .attr('class', 'bar nonsmoker-bar')
        .attr('x', x1Scale('nonSmoker'))
        .attr('y', innerHeight)
        .attr('width', x1Scale.bandwidth())
        .attr('height', 0)
        .attr('data-height', d => d.nonSmokerAvg > 0 ? innerHeight - yScale(d.nonSmokerAvg) : 0)
        .attr('data-y', d => yScale(d.nonSmokerAvg))
        .attr('fill', colorScale('nonSmoker'))
        .attr('opacity', 0.8)
        .attr('rx', 4)
        .on('mouseover', function (event, d) {
            if (d.nonSmokerAvg === 0) return;

            d3.select(this)
                .attr('opacity', 1)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);

            const content = `
                <div class="tooltip-title">${d.children} Children - Non-Smoker</div>
                <div class="tooltip-content">
                    <div class="tooltip-row">
                        <span class="tooltip-label">Avg Charge:</span>
                        <span class="tooltip-value">${formatCurrency(d.nonSmokerAvg)}</span>
                    </div>
                    <div class="tooltip-row">
                        <span class="tooltip-label">Count:</span>
                        <span class="tooltip-value">${d.nonSmokerCount}</span>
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

    // Legend
    const legend = svg.append('g')
        .attr('class', 'legend')
        .attr('transform', `translate(${width - margin.right + 10}, ${margin.top})`);

    const legendData = [
        { label: 'Smoker', key: 'smoker' },
        { label: 'Non-Smoker', key: 'nonSmoker' }
    ];

    legendData.forEach((item, i) => {
        const legendRow = legend.append('g')
            .attr('transform', `translate(0, ${i * 25})`);

        legendRow.append('rect')
            .attr('width', 16)
            .attr('height', 16)
            .attr('fill', colorScale(item.key))
            .attr('opacity', 0.8)
            .attr('rx', 3);

        legendRow.append('text')
            .attr('x', 22)
            .attr('y', 12)
            .attr('fill', 'var(--text-primary)')
            .attr('font-size', '12px')
            .text(item.label);
    });

    // Animate
    animateBarChart('#groupedBar', 'vertical');
}
