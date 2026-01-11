// Filter Management for Medical Charges Dashboard

let currentFilters = {
    ageMin: 18,
    ageMax: 64,
    bmiMin: 15,
    bmiMax: 54,
    regions: ['all'],
    smoker: 'all',
    gender: 'all'
};

// Initialize filters
function initializeFilters() {
    // Age range sliders
    const ageMin = document.getElementById('ageMin');
    const ageMax = document.getElementById('ageMax');
    const ageRangeLabel = document.getElementById('ageRangeLabel');

    ageMin.addEventListener('input', debounce(() => {
        currentFilters.ageMin = parseInt(ageMin.value);
        if (currentFilters.ageMin > currentFilters.ageMax) {
            currentFilters.ageMin = currentFilters.ageMax;
            ageMin.value = currentFilters.ageMax;
        }
        ageRangeLabel.textContent = `${currentFilters.ageMin} - ${currentFilters.ageMax}`;
        applyFiltersAndUpdate();
    }, 300));

    ageMax.addEventListener('input', debounce(() => {
        currentFilters.ageMax = parseInt(ageMax.value);
        if (currentFilters.ageMax < currentFilters.ageMin) {
            currentFilters.ageMax = currentFilters.ageMin;
            ageMax.value = currentFilters.ageMin;
        }
        ageRangeLabel.textContent = `${currentFilters.ageMin} - ${currentFilters.ageMax}`;
        applyFiltersAndUpdate();
    }, 300));

    // BMI range sliders
    const bmiMin = document.getElementById('bmiMin');
    const bmiMax = document.getElementById('bmiMax');
    const bmiRangeLabel = document.getElementById('bmiRangeLabel');

    bmiMin.addEventListener('input', debounce(() => {
        currentFilters.bmiMin = parseFloat(bmiMin.value);
        if (currentFilters.bmiMin > currentFilters.bmiMax) {
            currentFilters.bmiMin = currentFilters.bmiMax;
            bmiMin.value = currentFilters.bmiMax;
        }
        bmiRangeLabel.textContent = `${currentFilters.bmiMin.toFixed(1)} - ${currentFilters.bmiMax.toFixed(1)}`;
        applyFiltersAndUpdate();
    }, 300));

    bmiMax.addEventListener('input', debounce(() => {
        currentFilters.bmiMax = parseFloat(bmiMax.value);
        if (currentFilters.bmiMax < currentFilters.bmiMin) {
            currentFilters.bmiMax = currentFilters.bmiMin;
            bmiMax.value = currentFilters.bmiMin;
        }
        bmiRangeLabel.textContent = `${currentFilters.bmiMin.toFixed(1)} - ${currentFilters.bmiMax.toFixed(1)}`;
        applyFiltersAndUpdate();
    }, 300));

    // Region filter
    const regionFilter = document.getElementById('regionFilter');
    regionFilter.addEventListener('change', () => {
        const selected = Array.from(regionFilter.selectedOptions).map(opt => opt.value);
        currentFilters.regions = selected.length > 0 ? selected : ['all'];
        applyFiltersAndUpdate();
    });

    // Smoker filter
    const smokerFilter = document.getElementById('smokerFilter');
    smokerFilter.addEventListener('change', () => {
        currentFilters.smoker = smokerFilter.value;
        applyFiltersAndUpdate();
    });

    // Gender filter
    const genderFilter = document.getElementById('genderFilter');
    genderFilter.addEventListener('change', () => {
        currentFilters.gender = genderFilter.value;
        applyFiltersAndUpdate();
    });

    // Reset button
    const resetBtn = document.getElementById('resetFilters');
    resetBtn.addEventListener('click', resetFilters);

    console.log('✅ Filters initialized');
}

// Apply filters and update dashboard
function applyFiltersAndUpdate() {
    // Apply filters to data
    applyFilters(currentFilters);

    // Update active filters display
    updateActiveFiltersDisplay();

    // Animate transition
    animateFilterTransition(() => {
        // Update all visualizations
        updateDashboard();
    });
}

// Reset all filters
function resetFilters() {
    currentFilters = {
        ageMin: 18,
        ageMax: 64,
        bmiMin: 15,
        bmiMax: 54,
        regions: ['all'],
        smoker: 'all',
        gender: 'all'
    };

    // Reset UI elements
    document.getElementById('ageMin').value = 18;
    document.getElementById('ageMax').value = 64;
    document.getElementById('ageRangeLabel').textContent = '18 - 64';

    document.getElementById('bmiMin').value = 15;
    document.getElementById('bmiMax').value = 54;
    document.getElementById('bmiRangeLabel').textContent = '15 - 54';

    document.getElementById('regionFilter').value = 'all';
    document.getElementById('smokerFilter').value = 'all';
    document.getElementById('genderFilter').value = 'all';

    // Animate reset button
    anime({
        targets: '#resetFilters',
        rotate: '1turn',
        duration: 500,
        easing: 'easeInOutQuad'
    });

    // Apply filters and update
    applyFiltersAndUpdate();
}

// Update active filters display
function updateActiveFiltersDisplay() {
    const container = document.getElementById('activeFilters');
    container.innerHTML = '';

    const filters = [];

    // Age filter
    if (currentFilters.ageMin !== 18 || currentFilters.ageMax !== 64) {
        filters.push({
            label: `Age: ${currentFilters.ageMin}-${currentFilters.ageMax}`,
            type: 'age'
        });
    }

    // BMI filter
    if (currentFilters.bmiMin !== 15 || currentFilters.bmiMax !== 54) {
        filters.push({
            label: `BMI: ${currentFilters.bmiMin.toFixed(1)}-${currentFilters.bmiMax.toFixed(1)}`,
            type: 'bmi'
        });
    }

    // Region filter
    if (!currentFilters.regions.includes('all') && currentFilters.regions.length > 0) {
        filters.push({
            label: `Region: ${currentFilters.regions.join(', ')}`,
            type: 'region'
        });
    }

    // Smoker filter
    if (currentFilters.smoker !== 'all') {
        filters.push({
            label: `Smoker: ${currentFilters.smoker === 'yes' ? 'Yes' : 'No'}`,
            type: 'smoker'
        });
    }

    // Gender filter
    if (currentFilters.gender !== 'all') {
        filters.push({
            label: `Gender: ${currentFilters.gender.charAt(0).toUpperCase() + currentFilters.gender.slice(1)}`,
            type: 'gender'
        });
    }

    // Create filter chips
    filters.forEach(filter => {
        const chip = document.createElement('div');
        chip.className = 'filter-chip';
        chip.innerHTML = `
            <span>${filter.label}</span>
            <button onclick="removeFilter('${filter.type}')" aria-label="Remove filter">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="2" y1="2" x2="12" y2="12"></line>
                    <line x1="12" y1="2" x2="2" y2="12"></line>
                </svg>
            </button>
        `;
        container.appendChild(chip);
    });

    // Animate chips
    if (filters.length > 0) {
        anime({
            targets: '.filter-chip',
            opacity: [0, 1],
            translateY: [-10, 0],
            duration: 300,
            delay: anime.stagger(50),
            easing: 'easeOutQuad'
        });
    }
}

// Remove individual filter
function removeFilter(type) {
    switch (type) {
        case 'age':
            currentFilters.ageMin = 18;
            currentFilters.ageMax = 64;
            document.getElementById('ageMin').value = 18;
            document.getElementById('ageMax').value = 64;
            document.getElementById('ageRangeLabel').textContent = '18 - 64';
            break;
        case 'bmi':
            currentFilters.bmiMin = 15;
            currentFilters.bmiMax = 54;
            document.getElementById('bmiMin').value = 15;
            document.getElementById('bmiMax').value = 54;
            document.getElementById('bmiRangeLabel').textContent = '15 - 54';
            break;
        case 'region':
            currentFilters.regions = ['all'];
            document.getElementById('regionFilter').value = 'all';
            break;
        case 'smoker':
            currentFilters.smoker = 'all';
            document.getElementById('smokerFilter').value = 'all';
            break;
        case 'gender':
            currentFilters.gender = 'all';
            document.getElementById('genderFilter').value = 'all';
            break;
    }

    applyFiltersAndUpdate();
}

// Programmatic filter updates (for cross-filtering)
function setRegionFilter(region) {
    currentFilters.regions = [region];
    document.getElementById('regionFilter').value = region;
    applyFiltersAndUpdate();
}

function setSmokerFilter(smoker) {
    currentFilters.smoker = smoker ? 'yes' : 'no';
    document.getElementById('smokerFilter').value = currentFilters.smoker;
    applyFiltersAndUpdate();
}

function setGenderFilter(gender) {
    currentFilters.gender = gender;
    document.getElementById('genderFilter').value = gender;
    applyFiltersAndUpdate();
}

// Get current filters
function getCurrentFilters() {
    return currentFilters;
}

// Export filters state
function exportFiltersState() {
    return JSON.stringify(currentFilters, null, 2);
}

// Import filters state
function importFiltersState(filtersJSON) {
    try {
        const filters = JSON.parse(filtersJSON);
        currentFilters = filters;

        // Update UI
        document.getElementById('ageMin').value = filters.ageMin;
        document.getElementById('ageMax').value = filters.ageMax;
        document.getElementById('ageRangeLabel').textContent = `${filters.ageMin} - ${filters.ageMax}`;

        document.getElementById('bmiMin').value = filters.bmiMin;
        document.getElementById('bmiMax').value = filters.bmiMax;
        document.getElementById('bmiRangeLabel').textContent = `${filters.bmiMin.toFixed(1)} - ${filters.bmiMax.toFixed(1)}`;

        document.getElementById('smokerFilter').value = filters.smoker;
        document.getElementById('genderFilter').value = filters.gender;

        applyFiltersAndUpdate();

        return true;
    } catch (error) {
        console.error('Error importing filters:', error);
        return false;
    }
}
