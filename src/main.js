import TacxBluetoothService from './TacxBluetoothService.js';

// Render the dashboard UI
document.querySelector('#app').innerHTML = `
  <div style="text-align: center; margin-top: 50px; font-family: sans-serif;">
    <h1>🚴‍♂️ Tacx Live Dashboard</h1>
    <button id="connectBtn" style="padding: 15px 30px; font-size: 20px; cursor: pointer; border-radius: 8px;">
      Connect & Start
    </button>
    <p id="status" style="color: gray; margin-top: 10px;">Status: Disconnected</p>
    
    <!-- Large number display for power output -->
    <div style="margin-top: 40px;">
      <span style="font-size: 24px; color: gray;">POWER</span>
      <br>
      <span id="powerDisplay" style="font-size: 120px; font-weight: bold; font-variant-numeric: tabular-nums;">
        --
      </span>
      <span style="font-size: 30px; font-weight: bold;">W</span>
    </div>
  </div>
`;

// Bind click event to the connect button
document.getElementById('connectBtn').addEventListener('click', async () => {
  const tacxService = TacxBluetoothService.getInstance();
  const statusEl = document.getElementById('status');
  
  statusEl.innerText = "Pairing...";
  
  const deviceName = await tacxService.connect();
  
  if (deviceName) {
    statusEl.innerText = `Connected to: ${deviceName}. Initializing stream...`;
    statusEl.style.color = "orange";
    
    // Start the data tracking engine immediately after successful connection
    await tacxService.startPowerTracking((watts) => {
      // Update the screen every time new hardware data is received
      document.getElementById('powerDisplay').innerText = watts;
      statusEl.innerText = "⚡ Streaming Data!";
      statusEl.style.color = "green";
    });

  } else {
    statusEl.innerText = "Connection failed.";
    statusEl.style.color = "red";
  }
});