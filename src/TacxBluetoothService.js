class TacxBluetoothService {
  // Core of the Singleton pattern: static private instance
  static instance = null;

  constructor() {
    // Return existing instance if it already exists
    if (TacxBluetoothService.instance) {
      return TacxBluetoothService.instance;
    }
    this.device = null;
    this.server = null;
    TacxBluetoothService.instance = this;
  }

  // Expose a static method to get the unique instance
  static getInstance() {
    if (!TacxBluetoothService.instance) {
      TacxBluetoothService.instance = new TacxBluetoothService();
    }
    return TacxBluetoothService.instance;
  }

  // Core connection method
  async connect() {
    try {
      console.log("Requesting Bluetooth Device...");
      
      // Filter devices that provide the Cycling Power service
      this.device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['cycling_power'] }]
      });

      console.log("✅ Device selected:", this.device.name);
      
      // Triggered when the device unexpectedly disconnects
      this.device.addEventListener('gattserverdisconnected', () => {
        console.log("❌ Bluetooth Disconnected!");
      });

      return this.device.name;
    } catch (error) {
      console.error("❌ Connection failed:", error);
      return null;
    }
  }

  // Core tracking method to listen for hardware data
  async startPowerTracking(onPowerUpdateCallback) {
    if (!this.device) throw new Error("No device connected!");

    try {
      console.log("Connecting to GATT Server...");
      this.server = await this.device.gatt.connect();

      console.log("Getting Cycling Power Service...");
      const service = await this.server.getPrimaryService('cycling_power');

      console.log("Getting Power Measurement Characteristic...");
      const characteristic = await service.getCharacteristic('cycling_power_measurement');

      // Subscribe to data notifications
      await characteristic.startNotifications();
      console.log("🚀 Subscription successful! Waiting for pedal data...");

      // Listen for the hexadecimal byte stream sent by the hardware
      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const dataView = event.target.value;
        
        // Core bitwise operations and endianness parsing
        // Bluetooth protocol: Bytes 0-1 are Flags, Bytes 2-3 represent Instantaneous Power
        // 'true' indicates Little-Endian parsing
        const currentPower = dataView.getInt16(2, true); 
        
        // Pass the parsed decimal watts to the frontend callback
        onPowerUpdateCallback(currentPower);
      });

    } catch (error) {
      console.error("❌ Failed to start tracking:", error);
    }
  }
}

export default TacxBluetoothService;