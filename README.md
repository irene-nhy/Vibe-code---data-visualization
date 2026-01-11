# Medical Charges Analytics Dashboard

A stunning, interactive data visualization dashboard for analyzing medical charges data. Built with D3.js for powerful visualizations and Anime.js for smooth animations.

![Dashboard Preview](preview.png)

## 🌟 Features

- **7 Interactive Visualizations**
  - Scatter Plot: Age vs Medical Charges
  - Bar Chart: Charges by Region
  - Histogram: BMI Distribution
  - Box Plot: Smoker vs Non-Smoker Comparison
  - Heatmap: Age Groups vs BMI Categories
  - Donut Chart: Gender Distribution
  - Grouped Bar Chart: Children Count Analysis

- **Advanced Filtering**
  - Age range slider
  - BMI range slider
  - Region multi-select
  - Smoker status filter
  - Gender filter
  - Real-time data updates

- **Premium Design**
  - Dark theme with glassmorphism effects
  - Smooth animations and transitions
  - Responsive layout (desktop, tablet, mobile)
  - Interactive tooltips
  - Modern color gradients

- **Data Export**
  - Export filtered data as CSV
  - Download charts as images
  - Print-friendly view

## 🚀 Quick Start

### Using a Local Server (Recommended)

**⚠️ Important:** For the best experience and to avoid browser security errors, please run this dashboard through a local web server instead of opening `index.html` directly.

#### Option 1: Use the Provided Batch Script (Windows)

Simply double-click `start-server.bat` and it will automatically:
- Detect if you have Python, Node.js, or PHP installed
- Start a local server on port 8000
- Provide instructions to open http://localhost:8000

#### Option 2: Manual Server Setup

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

### Direct File Opening (Not Recommended)

You can open `index.html` directly in a browser, but you may encounter:
- Browser security warnings
- CORS errors with external resources
- Limited functionality

The dashboard includes error suppression for common file:// protocol issues, but using a local server is strongly recommended.

## 📦 Deployment to Netlify

### Option 1: Drag & Drop

1. Go to [Netlify](https://app.netlify.com/)
2. Drag the entire project folder to the Netlify dashboard
3. Your site will be live in seconds!

### Option 2: Git Integration

1. Push this repository to GitHub
2. Connect your GitHub account to Netlify
3. Select this repository
4. Deploy!

### Option 3: Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod
```

## 📊 Data Structure

The dashboard expects a CSV file named `medical-charges.csv` with the following columns:

- `age`: Patient age (numeric)
- `sex`: Gender (male/female)
- `bmi`: Body Mass Index (numeric)
- `children`: Number of dependents (0-5)
- `smoker`: Smoking status (yes/no)
- `region`: Geographic region (southwest/southeast/northwest/northeast)
- `charges`: Medical charges in USD (numeric)

## 🎨 Customization

### Colors

Edit the CSS variables in `css/style.css`:

```css
:root {
    --primary-blue: #3498db;
    --accent-red: #e74c3c;
    --accent-green: #2ecc71;
    /* ... more colors */
}
```

### Charts

Each chart is modular and can be customized in its respective file:
- `js/charts/scatterPlot.js`
- `js/charts/barChart.js`
- `js/charts/histogram.js`
- `js/charts/boxPlot.js`
- `js/charts/heatmap.js`
- `js/charts/donutChart.js`
- `js/charts/groupedBar.js`

## 🛠️ Technology Stack

- **D3.js v7** - Data visualization
- **Anime.js v3** - Animations
- **Vanilla JavaScript** - No frameworks needed
- **CSS3** - Modern styling with CSS Grid & Flexbox
- **HTML5** - Semantic markup

## ⌨️ Keyboard Shortcuts

- `Ctrl/Cmd + R` - Refresh dashboard
- `Ctrl/Cmd + E` - Export data
- `Esc` - Reset all filters

## 📱 Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## 🎯 Key Insights

The dashboard reveals important patterns in medical charges:

1. **Smoking Impact**: Smokers have 3-4x higher charges
2. **Age Factor**: Charges increase with age
3. **BMI Correlation**: Higher BMI correlates with higher costs
4. **Regional Variations**: Geographic differences in healthcare costs
5. **Family Size**: Minimal impact on individual charges

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## 📞 Support

For questions or issues, please open an issue on GitHub.

---

**Built with ❤️ using D3.js and Anime.js**
