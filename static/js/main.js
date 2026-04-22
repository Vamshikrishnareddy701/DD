document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const powerVal = document.getElementById('power-val');
    const powerBar = document.getElementById('power-bar');
    const oxygenVal = document.getElementById('oxygen-val');
    const oxygenBar = document.getElementById('oxygen-bar');
    const tempVal = document.getElementById('temp-val');
    const tempBar = document.getElementById('temp-bar');
    const speedVal = document.getElementById('speed-val');
    const logList = document.getElementById('log-list');

    // Chart.js Setup
    const ctx = document.getElementById('powerChart').getContext('2d');
    
    // Gradient for chart
    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(0, 240, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(0, 240, 255, 0)');

    const maxDataPoints = 20;
    const initialData = Array(maxDataPoints).fill(100);
    const labels = Array(maxDataPoints).fill('');

    const powerChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Power Consumption (%)',
                data: initialData,
                borderColor: '#00f0ff',
                backgroundColor: gradient,
                borderWidth: 2,
                pointRadius: 0,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 400,
                easing: 'linear'
            },
            scales: {
                y: {
                    min: 0,
                    max: 110,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#a0aec0', font: {family: 'Inter'} }
                },
                x: {
                    grid: { display: false },
                    ticks: { display: false }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });

    // Helper: Animate counter
    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = (progress * (end - start) + start).toFixed(1);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // Previous values for smooth animation
    let prevPower = 100, prevOxygen = 98, prevTemp = 22.5, prevSpeed = 28000;

    // Fetch Telemetry Data
    async function fetchTelemetry() {
        try {
            const response = await fetch('/api/telemetry');
            const data = await response.json();
            
            // Update Text Values with animation
            animateValue(powerVal, prevPower, data.power_level, 800);
            animateValue(oxygenVal, prevOxygen, data.oxygen_level, 800);
            animateValue(tempVal, prevTemp, data.temperature, 800);
            
            // Speed integer animation
            let speedStart = prevSpeed;
            let speedEnd = Math.floor(data.speed);
            let sStartTimestamp = null;
            const speedStep = (timestamp) => {
                if (!sStartTimestamp) sStartTimestamp = timestamp;
                const progress = Math.min((timestamp - sStartTimestamp) / 800, 1);
                speedVal.innerHTML = Math.floor(progress * (speedEnd - speedStart) + speedStart).toLocaleString();
                if (progress < 1) window.requestAnimationFrame(speedStep);
            };
            window.requestAnimationFrame(speedStep);

            // Update Progress Bars
            powerBar.style.width = `${data.power_level}%`;
            oxygenBar.style.width = `${data.oxygen_level}%`;
            
            // Temperature bar logic (scale 0-50 C to 0-100%)
            const tempPercent = Math.min(Math.max(data.temperature * 2, 0), 100);
            tempBar.style.width = `${tempPercent}%`;

            // Chart Update
            const chartData = powerChart.data.datasets[0].data;
            chartData.push(data.power_level);
            if (chartData.length > maxDataPoints) {
                chartData.shift();
            }
            powerChart.update();

            // Logs Update
            logList.innerHTML = '';
            data.messages.forEach(msg => {
                const li = document.createElement('li');
                li.textContent = msg;
                if(msg.includes("anomaly") || msg.includes("fluctuation") || msg.includes("impact")) {
                    li.style.color = '#ff003c';
                }
                logList.appendChild(li);
            });

            // Save previous values
            prevPower = data.power_level;
            prevOxygen = data.oxygen_level;
            prevTemp = data.temperature;
            prevSpeed = data.speed;

        } catch (error) {
            console.error("Error fetching telemetry:", error);
        }
    }

    // Initial fetch and interval
    fetchTelemetry();
    setInterval(fetchTelemetry, 2000); // Fetch every 2 seconds
});
