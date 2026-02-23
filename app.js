async function initDashboard() {
    try {
        const response = await fetch('forecast_data.json');
        const data = await response.json();

        // 1. Update Scorecards
        const totalRev = data.main_forecast.actual.reduce((a, b) => a + (b || 0), 0);
        const projectedRev = data.main_forecast.forecast.reduce((a, b) => a + (b || 0), 0);

        document.getElementById('total-revenue').textContent = formatCurrency(totalRev);
        document.getElementById('projected-revenue').textContent = formatCurrency(projectedRev);
        document.getElementById('model-confidence').textContent = data.metrics.Confidence + '%';
        document.getElementById('last-update').textContent = 'Last sync: ' + new Date().toLocaleTimeString();

        // 2. Render Charts
        renderForecastChart(data.main_forecast);
        renderCountryChart(data.country_chart);
        renderDOWChart(data.dow_chart);
        renderMonthlyChart(data.monthly_chart);

    } catch (err) {
        console.error('Core Dashboard Error:', err);
    }
}

function formatCurrency(v) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
}

// Chart Global Defaults
Chart.defaults.color = '#94a3b8';
Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";

function renderForecastChart(fc) {
    new Chart(document.getElementById('forecastChart'), {
        type: 'line',
        data: {
            labels: fc.dates,
            datasets: [
                {
                    label: 'Historical Revenue',
                    data: fc.actual,
                    borderColor: '#6366f1',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.3,
                    fill: { target: 'origin', above: 'rgba(99, 102, 241, 0.05)' }
                },
                {
                    label: '30-Day Forecast',
                    data: fc.forecast,
                    borderColor: '#10b981',
                    borderWidth: 3,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { maxTicksLimit: 12 },
                    grid: { display: false },
                    title: { display: true, text: 'Date', color: '#64748b' }
                },
                y: {
                    ticks: { callback: v => '$' + (v / 1000) + 'k' },
                    grid: { color: 'rgba(255,255,255,0.03)' },
                    title: { display: true, text: 'Revenue (USD)', color: '#64748b' }
                }
            }
        }
    });
}

function renderCountryChart(cc) {
    new Chart(document.getElementById('countryChart'), {
        type: 'doughnut',
        data: {
            labels: cc.labels,
            datasets: [{
                data: cc.values,
                backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#475569'],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right' }
            },
            cutout: '70%'
        }
    });
}

function renderDOWChart(dc) {
    new Chart(document.getElementById('dowChart'), {
        type: 'bar',
        data: {
            labels: dc.labels,
            datasets: [{
                label: 'Revenue by Day',
                data: dc.values,
                backgroundColor: '#6366f1',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    grid: { display: false },
                    title: { display: true, text: 'Day of Week', color: '#64748b' }
                },
                y: {
                    ticks: { callback: v => '$' + (v / 1000) + 'k' },
                    grid: { color: 'rgba(255,255,255,0.03)' },
                    title: { display: true, text: 'Revenue (USD)', color: '#64748b' }
                }
            }
        }
    });
}

function renderMonthlyChart(mc) {
    // Sort labels to ensure Jan-Dec order if needed, but forecast.py handles keys
    new Chart(document.getElementById('monthlyChart'), {
        type: 'line',
        data: {
            labels: Object.keys(mc.labels).length ? mc.labels : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Cumulative Volume',
                data: mc.values,
                borderColor: '#ec4899',
                backgroundColor: 'rgba(236, 72, 153, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    grid: { display: false },
                    title: { display: true, text: 'Month', color: '#64748b' }
                },
                y: {
                    display: false
                }
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', initDashboard);
