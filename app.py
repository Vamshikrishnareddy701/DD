import time
import random
from flask import Flask, render_template, jsonify

app = Flask(__name__)

# Simulated initial state
telemetry_data = {
    "power_level": 100,
    "oxygen_level": 98,
    "hull_integrity": 100,
    "temperature": 22.5,
    "radiation": 0.05,
    "speed": 28000,
    "messages": [
        "System online. Welcome to Orbital.",
        "Establishing connection to Earth..."
    ]
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/telemetry')
def get_telemetry():
    # Simulate dynamic data changes
    telemetry_data["power_level"] = max(0, min(100, telemetry_data["power_level"] + random.uniform(-2, 2)))
    telemetry_data["oxygen_level"] = max(0, min(100, telemetry_data["oxygen_level"] + random.uniform(-0.5, 0.5)))
    telemetry_data["temperature"] = max(15, min(30, telemetry_data["temperature"] + random.uniform(-0.2, 0.2)))
    telemetry_data["radiation"] = max(0, min(2, telemetry_data["radiation"] + random.uniform(-0.01, 0.02)))
    telemetry_data["speed"] = max(27000, min(29000, telemetry_data["speed"] + random.uniform(-50, 50)))
    
    # Random anomaly generator
    if random.random() < 0.05:
        anomaly_types = ["Solar flare detected.", "Micrometeoroid impact avoided.", "Comms array realigning.", "Power fluctuation in Sector B."]
        telemetry_data["messages"].insert(0, f"[{time.strftime('%H:%M:%S')}] {anomaly_types[int(random.random()*len(anomaly_types))]}")
        if len(telemetry_data["messages"]) > 10:
            telemetry_data["messages"].pop()

    return jsonify(telemetry_data)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
