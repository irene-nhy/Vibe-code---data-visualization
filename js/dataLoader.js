// Data Loader for Medical Charges Dashboard

let rawData = [];
let filteredData = [];

// Load and parse CSV data
async function loadData() {
    try {
        let data;

        // Check if we have embedded data (fallback for CORS)
        if (typeof MEDICAL_CHARGES_CSV !== 'undefined') {
            console.log('📦 Using embedded CSV data');
            data = d3.csvParse(MEDICAL_CHARGES_CSV, d => ({
                age: +d.age,
                sex: d.sex,
                bmi: +d.bmi,
                children: +d.children,
                smoker: d.smoker === 'yes',
                region: d.region,
                charges: +d.charges,
                // Derived fields
                ageGroup: getAgeGroup(+d.age),
                bmiCategory: getBMICategory(+d.bmi)
            }));
        } else {
            data = await d3.csv('medical-charges.csv', d => ({
                age: +d.age,
                sex: d.sex,
                bmi: +d.bmi,
                children: +d.children,
                smoker: d.smoker === 'yes',
                region: d.region,
                charges: +d.charges,
                // Derived fields
                ageGroup: getAgeGroup(+d.age),
                bmiCategory: getBMICategory(+d.bmi)
            }));
        }

        rawData = data;
        filteredData = data;

        console.log(`✅ Loaded ${data.length} records`);
        return data;
    } catch (error) {
        console.error('❌ Error loading data:', error);
        throw error;
    }
}

// Get filtered data based on current filters
function getFilteredData() {
    return filteredData;
}

// Apply filters to data
function applyFilters(filters) {
    filteredData = rawData.filter(d => {
        // Age filter
        if (d.age < filters.ageMin || d.age > filters.ageMax) return false;

        // BMI filter
        if (d.bmi < filters.bmiMin || d.bmi > filters.bmiMax) return false;

        // Region filter
        if (filters.regions.length > 0 && !filters.regions.includes('all')) {
            if (!filters.regions.includes(d.region)) return false;
        }

        // Smoker filter
        if (filters.smoker !== 'all') {
            const isSmoker = filters.smoker === 'yes';
            if (d.smoker !== isSmoker) return false;
        }

        // Gender filter
        if (filters.gender !== 'all') {
            if (d.sex !== filters.gender) return false;
        }

        return true;
    });

    console.log(`🔍 Filtered to ${filteredData.length} records`);
    return filteredData;
}

// Calculate summary statistics
function calculateSummaryStats(data = filteredData) {
    const avgCharge = d3.mean(data, d => d.charges);
    const totalPatients = data.length;
    const smokerCount = data.filter(d => d.smoker).length;
    const smokerPct = smokerCount / totalPatients;
    const avgAge = d3.mean(data, d => d.age);

    return {
        avgCharge,
        totalPatients,
        smokerCount,
        smokerPct,
        avgAge
    };
}

// Get data grouped by region
function getDataByRegion(data = filteredData) {
    const grouped = d3.group(data, d => d.region);
    const result = [];

    grouped.forEach((values, key) => {
        result.push({
            region: key,
            avgCharge: d3.mean(values, d => d.charges),
            count: values.length,
            data: values
        });
    });

    return result.sort((a, b) => b.avgCharge - a.avgCharge);
}

// Get data grouped by smoker status
function getDataBySmoker(data = filteredData) {
    const grouped = d3.group(data, d => d.smoker);
    const result = [];

    grouped.forEach((values, key) => {
        const stats = calculateStats(values, 'charges');
        result.push({
            smoker: key,
            label: key ? 'Smoker' : 'Non-Smoker',
            avgCharge: d3.mean(values, d => d.charges),
            count: values.length,
            stats,
            data: values
        });
    });

    return result;
}

// Get data grouped by gender
function getDataByGender(data = filteredData) {
    const grouped = d3.group(data, d => d.sex);
    const result = [];

    grouped.forEach((values, key) => {
        result.push({
            gender: key,
            label: key.charAt(0).toUpperCase() + key.slice(1),
            count: values.length,
            percentage: values.length / data.length,
            avgCharge: d3.mean(values, d => d.charges),
            data: values
        });
    });

    return result;
}

// Get data grouped by children count
function getDataByChildren(data = filteredData) {
    const grouped = d3.group(data, d => d.children);
    const result = [];

    for (let i = 0; i <= 5; i++) {
        const values = grouped.get(i) || [];
        const smokers = values.filter(d => d.smoker);
        const nonSmokers = values.filter(d => !d.smoker);

        result.push({
            children: i,
            count: values.length,
            avgCharge: values.length > 0 ? d3.mean(values, d => d.charges) : 0,
            smokerAvg: smokers.length > 0 ? d3.mean(smokers, d => d.charges) : 0,
            nonSmokerAvg: nonSmokers.length > 0 ? d3.mean(nonSmokers, d => d.charges) : 0,
            smokerCount: smokers.length,
            nonSmokerCount: nonSmokers.length
        });
    }

    return result;
}

// Get BMI distribution data
function getBMIDistribution(data = filteredData, binCount = 15) {
    const bmiValues = data.map(d => d.bmi);
    const histogram = d3.bin()
        .domain([d3.min(bmiValues), d3.max(bmiValues)])
        .thresholds(binCount);

    const bins = histogram(bmiValues);

    return bins.map(bin => ({
        x0: bin.x0,
        x1: bin.x1,
        count: bin.length,
        midpoint: (bin.x0 + bin.x1) / 2,
        category: getBMICategory((bin.x0 + bin.x1) / 2)
    }));
}

// Get heatmap data (Age Groups vs BMI Categories)
function getHeatmapData(data = filteredData) {
    const ageGroups = ['18-25', '26-35', '36-45', '46-55', '56-64'];
    const bmiCategories = ['Underweight', 'Normal', 'Overweight', 'Obese', 'Severely Obese'];

    const result = [];

    ageGroups.forEach(ageGroup => {
        bmiCategories.forEach(bmiCategory => {
            const filtered = data.filter(d =>
                d.ageGroup === ageGroup && d.bmiCategory === bmiCategory
            );

            result.push({
                ageGroup,
                bmiCategory,
                avgCharge: filtered.length > 0 ? d3.mean(filtered, d => d.charges) : 0,
                count: filtered.length
            });
        });
    });

    return result;
}

// Get scatter plot data
function getScatterData(data = filteredData) {
    return data.map(d => ({
        age: d.age,
        charges: d.charges,
        bmi: d.bmi,
        smoker: d.smoker,
        sex: d.sex,
        region: d.region,
        children: d.children
    }));
}

// Get data insights
function getDataInsights(data = filteredData) {
    const stats = calculateSummaryStats(data);
    const smokerData = getDataBySmoker(data);

    const smokerAvg = smokerData.find(d => d.smoker)?.avgCharge || 0;
    const nonSmokerAvg = smokerData.find(d => !d.smoker)?.avgCharge || 0;
    const smokerMultiplier = smokerAvg / nonSmokerAvg;

    const ageChargeCorr = calculateCorrelation(data, 'age', 'charges');
    const bmiChargeCorr = calculateCorrelation(data, 'bmi', 'charges');

    return {
        totalPatients: stats.totalPatients,
        avgCharge: stats.avgCharge,
        smokerImpact: smokerMultiplier,
        smokerAvg,
        nonSmokerAvg,
        ageCorrelation: ageChargeCorr,
        bmiCorrelation: bmiChargeCorr
    };
}

// Calculate correlation between two variables
function calculateCorrelation(data, field1, field2) {
    const n = data.length;
    const sum1 = d3.sum(data, d => d[field1]);
    const sum2 = d3.sum(data, d => d[field2]);
    const sum1Sq = d3.sum(data, d => d[field1] ** 2);
    const sum2Sq = d3.sum(data, d => d[field2] ** 2);
    const pSum = d3.sum(data, d => d[field1] * d[field2]);

    const num = pSum - (sum1 * sum2 / n);
    const den = Math.sqrt((sum1Sq - sum1 ** 2 / n) * (sum2Sq - sum2 ** 2 / n));

    return den === 0 ? 0 : num / den;
}
