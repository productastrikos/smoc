export const ZONES = ['Sandton', 'Soweto', 'Midrand', 'Constantia', 'Germiston']

export const ZONE_COLORS = {
  Sandton: '#3B82F6',
  Soweto: '#8B5CF6',
  Midrand: '#06B6D4',
  Constantia: '#22C55E',
  Germiston: '#F59E0B',
}

// ─── KPI baseline data ────────────────────────────────────────────
export const initialKPIs = {
  activeMeters: 94.7,
  networkLoad: 78.3,
  activeAlarms: 23,
  outages: 3,
  atcLoss: 12.4,
  voltageCompliance: 91.2,
  transformerLoading: 73.8,
  meterReadSuccess: 96.1,
  remoteOpsSuccess: 88.4,
  criticalAlerts: 7,
  avgResolutionTime: 42,
  theftAlerts: 4,
  energyLoss: 11.8,
  peakDemand: 487,
  dailyConsumption: 11240,
  solarVsExpected: 87.3,
  evLoadImpact: 14.6,
  storageUtilization: 62.4,
  deviceUptime: 98.1,
  sensorHealth: 94.7,
  supplierPerformance: 82.3,
}

// ─── 24-hour load time series ─────────────────────────────────────
export const loadTimeSeries = [
  { time: '00:00', load: 34, voltage: 232, alarms: 2 },
  { time: '01:00', load: 28, voltage: 233, alarms: 1 },
  { time: '02:00', load: 25, voltage: 234, alarms: 1 },
  { time: '03:00', load: 23, voltage: 234, alarms: 0 },
  { time: '04:00', load: 22, voltage: 235, alarms: 0 },
  { time: '05:00', load: 26, voltage: 233, alarms: 1 },
  { time: '06:00', load: 38, voltage: 230, alarms: 3 },
  { time: '07:00', load: 56, voltage: 228, alarms: 5 },
  { time: '08:00', load: 71, voltage: 225, alarms: 8 },
  { time: '09:00', load: 78, voltage: 223, alarms: 11 },
  { time: '10:00', load: 82, voltage: 222, alarms: 14 },
  { time: '11:00', load: 85, voltage: 221, alarms: 16 },
  { time: '12:00', load: 88, voltage: 220, alarms: 18 },
  { time: '13:00', load: 91, voltage: 219, alarms: 21 },
  { time: '14:00', load: 89, voltage: 220, alarms: 20 },
  { time: '15:00', load: 86, voltage: 221, alarms: 18 },
  { time: '16:00', load: 84, voltage: 222, alarms: 17 },
  { time: '17:00', load: 87, voltage: 220, alarms: 19 },
  { time: '18:00', load: 93, voltage: 218, alarms: 23 },
  { time: '19:00', load: 90, voltage: 219, alarms: 21 },
  { time: '20:00', load: 82, voltage: 222, alarms: 17 },
  { time: '21:00', load: 68, voltage: 225, alarms: 12 },
  { time: '22:00', load: 52, voltage: 228, alarms: 7 },
  { time: '23:00', load: 41, voltage: 231, alarms: 4 },
]

// ─── Voltage profile by zone ──────────────────────────────────────
export const voltageProfile = [
  { zone: 'Sandton', min: 218, avg: 228, max: 238 },
  { zone: 'Soweto', min: 214, avg: 224, max: 236 },
  { zone: 'Midrand', min: 220, avg: 229, max: 240 },
  { zone: 'Constantia', min: 222, avg: 231, max: 241 },
  { zone: 'Germiston', min: 210, avg: 221, max: 235 },
]

// ─── Transformer loading distribution ────────────────────────────
export const transformerLoading = [
  { range: '<50%', count: 12 },
  { range: '50–70%', count: 28 },
  { range: '70–85%', count: 19 },
  { range: '85–100%', count: 8 },
  { range: '>100%', count: 3 },
]

// ─── Monthly energy consumption ───────────────────────────────────
export const monthlyConsumption = [
  { month: 'Nov', consumed: 9820, purchased: 11200, loss: 1380 },
  { month: 'Dec', consumed: 10540, purchased: 12100, loss: 1560 },
  { month: 'Jan', consumed: 11200, purchased: 12900, loss: 1700 },
  { month: 'Feb', consumed: 10800, purchased: 12400, loss: 1600 },
  { month: 'Mar', consumed: 11600, purchased: 13300, loss: 1700 },
  { month: 'Apr', consumed: 11240, purchased: 12800, loss: 1560 },
]

// ─── Peak demand trend ────────────────────────────────────────────
export const peakDemandTrend = [
  { month: 'Nov', peak: 452, avg: 312 },
  { month: 'Dec', peak: 471, avg: 328 },
  { month: 'Jan', peak: 495, avg: 341 },
  { month: 'Feb', peak: 468, avg: 319 },
  { month: 'Mar', peak: 511, avg: 355 },
  { month: 'Apr', peak: 487, avg: 338 },
]

// ─── Loss by zone ─────────────────────────────────────────────────
export const lossByZone = [
  { zone: 'Sandton', loss: 8.2 },
  { zone: 'Soweto', loss: 14.7 },
  { zone: 'Midrand', loss: 11.3 },
  { zone: 'Constantia', loss: 6.4 },
  { zone: 'Germiston', loss: 18.9 },
]

// ─── Solar generation curve ───────────────────────────────────────
export const solarGeneration = [
  { time: '06:00', solar: 0.2, expected: 0.5, ev: 12, battery: 60 },
  { time: '07:00', solar: 1.8, expected: 2.1, ev: 18, battery: 65 },
  { time: '08:00', solar: 4.2, expected: 4.8, ev: 24, battery: 72 },
  { time: '09:00', solar: 7.1, expected: 7.9, ev: 31, battery: 78 },
  { time: '10:00', solar: 9.8, expected: 10.6, ev: 38, battery: 82 },
  { time: '11:00', solar: 11.4, expected: 12.0, ev: 42, battery: 85 },
  { time: '12:00', solar: 12.3, expected: 13.1, ev: 45, battery: 88 },
  { time: '13:00', solar: 11.9, expected: 12.7, ev: 43, battery: 86 },
  { time: '14:00', solar: 10.6, expected: 11.5, ev: 40, battery: 83 },
  { time: '15:00', solar: 8.4, expected: 9.2, ev: 36, battery: 79 },
  { time: '16:00', solar: 5.7, expected: 6.4, ev: 52, battery: 74 },
  { time: '17:00', solar: 2.9, expected: 3.5, ev: 68, battery: 68 },
  { time: '18:00', solar: 0.6, expected: 0.9, ev: 82, battery: 62 },
  { time: '19:00', solar: 0, expected: 0, ev: 74, battery: 56 },
]

// ─── Battery cycles ───────────────────────────────────────────────
export const batteryCycles = [
  { day: 'Mon', charge: 84, discharge: 71, soc: 68 },
  { day: 'Tue', charge: 91, discharge: 78, soc: 72 },
  { day: 'Wed', charge: 78, discharge: 65, soc: 64 },
  { day: 'Thu', charge: 88, discharge: 74, soc: 69 },
  { day: 'Fri', charge: 95, discharge: 82, soc: 74 },
  { day: 'Sat', charge: 102, discharge: 89, soc: 78 },
  { day: 'Sun', charge: 86, discharge: 73, soc: 62 },
]

// ─── Meter read success trend ─────────────────────────────────────
export const meterReadTrend = [
  { date: '25 Mar', success: 93.2, failed: 6.8 },
  { date: '26 Mar', success: 94.7, failed: 5.3 },
  { date: '27 Mar', success: 92.1, failed: 7.9 },
  { date: '28 Mar', success: 95.4, failed: 4.6 },
  { date: '29 Mar', success: 96.8, failed: 3.2 },
  { date: '30 Mar', success: 95.1, failed: 4.9 },
  { date: '01 Apr', success: 96.1, failed: 3.9 },
]

// ─── Meters table ─────────────────────────────────────────────────
export const metersData = [
  { id: 'MTR-JHB-001', zone: 'Sandton', lastRead: '2026-05-02 14:23', status: 'Active', latency: 45, type: 'Smart', balance: 2340, consumption: 142 },
  { id: 'MTR-JHB-002', zone: 'Soweto', lastRead: '2026-05-02 14:18', status: 'Active', latency: 62, type: 'Smart', balance: 1820, consumption: 218 },
  { id: 'MTR-JHB-003', zone: 'Midrand', lastRead: '2026-05-02 13:45', status: 'Offline', latency: 0, type: 'Smart', balance: 540, consumption: 176 },
  { id: 'MTR-JHB-004', zone: 'Constantia', lastRead: '2026-05-02 14:21', status: 'Active', latency: 38, type: 'Smart', balance: 5640, consumption: 89 },
  { id: 'MTR-JHB-005', zone: 'Germiston', lastRead: '2026-05-02 14:19', status: 'Active', latency: 71, type: 'Smart', balance: 12400, consumption: 842 },
  { id: 'MTR-JHB-006', zone: 'Sandton', lastRead: '2026-05-02 14:22', status: 'Active', latency: 44, type: 'Smart', balance: 3180, consumption: 167 },
  { id: 'MTR-JHB-007', zone: 'Soweto', lastRead: '2026-05-02 12:30', status: 'Warning', latency: 189, type: 'Smart', balance: 320, consumption: 203 },
  { id: 'MTR-JHB-008', zone: 'Midrand', lastRead: '2026-05-02 14:20', status: 'Active', latency: 55, type: 'Smart', balance: 2780, consumption: 134 },
  { id: 'MTR-JHB-009', zone: 'Constantia', lastRead: '2026-05-02 14:23', status: 'Active', latency: 41, type: 'Smart', balance: 8920, consumption: 112 },
  { id: 'MTR-JHB-010', zone: 'Germiston', lastRead: '2026-05-02 14:17', status: 'Active', latency: 83, type: 'Smart', balance: 28400, consumption: 1240 },
  { id: 'MTR-JHB-011', zone: 'Sandton', lastRead: '2026-05-02 11:14', status: 'Tampered', latency: 0, type: 'Smart', balance: 0, consumption: 312 },
  { id: 'MTR-JHB-012', zone: 'Soweto', lastRead: '2026-05-02 14:22', status: 'Active', latency: 58, type: 'Smart', balance: 1560, consumption: 198 },
]

// ─── Transformers data ────────────────────────────────────────────
export const transformersData = [
  { id: 'TXR-SAN-01', zone: 'Sandton', capacity: 500, load: 78, status: 'Normal', temp: 62, age: 8, connectedMeters: 234 },
  { id: 'TXR-SAN-02', zone: 'Sandton', capacity: 315, load: 91, status: 'Warning', temp: 74, age: 12, connectedMeters: 178 },
  { id: 'TXR-SOW-01', zone: 'Soweto', capacity: 500, load: 84, status: 'Normal', temp: 68, age: 6, connectedMeters: 312 },
  { id: 'TXR-SOW-02', zone: 'Soweto', capacity: 200, load: 108, status: 'Critical', temp: 89, age: 14, connectedMeters: 142 },
  { id: 'TXR-MID-01', zone: 'Midrand', capacity: 315, load: 67, status: 'Normal', temp: 58, age: 4, connectedMeters: 198 },
  { id: 'TXR-CON-01', zone: 'Constantia', capacity: 200, load: 54, status: 'Normal', temp: 52, age: 3, connectedMeters: 124 },
  { id: 'TXR-GER-01', zone: 'Germiston', capacity: 1000, load: 93, status: 'Warning', temp: 78, age: 9, connectedMeters: 89 },
  { id: 'TXR-GER-02', zone: 'Germiston', capacity: 630, load: 88, status: 'Normal', temp: 72, age: 7, connectedMeters: 64 },
]

// ─── Alerts table ─────────────────────────────────────────────────
export const alertsData = [
  { id: 'ALT-2026-0892', type: 'Transformer Overload', zone: 'Soweto', severity: 'Critical', time: '14:18', status: 'Open', asset: 'TXR-SOW-02', rule: 'Load > 100%' },
  { id: 'ALT-2026-0891', type: 'Voltage Deviation', zone: 'Germiston', severity: 'High', time: '14:12', status: 'In Progress', asset: 'FDR-GER-03', rule: 'V < 210V' },
  { id: 'ALT-2026-0890', type: 'Meter Tamper', zone: 'Sandton', severity: 'Critical', time: '13:47', status: 'Open', asset: 'MTR-JHB-011', rule: 'Tamper flag set' },
  { id: 'ALT-2026-0889', type: 'Communication Loss', zone: 'Midrand', severity: 'Medium', time: '13:45', status: 'Open', asset: 'MTR-JHB-003', rule: 'No read > 60min' },
  { id: 'ALT-2026-0888', type: 'High Energy Loss', zone: 'Germiston', severity: 'High', time: '12:30', status: 'In Progress', asset: 'FDR-GER-01', rule: 'Loss > 15%' },
  { id: 'ALT-2026-0887', type: 'EV Surge', zone: 'Sandton', severity: 'Medium', time: '11:58', status: 'Resolved', asset: 'EVC-SAN-02', rule: 'Load spike > 50kW' },
  { id: 'ALT-2026-0886', type: 'Battery Low SOC', zone: 'Constantia', severity: 'Low', time: '11:22', status: 'Resolved', asset: 'BAT-CON-01', rule: 'SOC < 20%' },
  { id: 'ALT-2026-0885', type: 'Solar Curtailment', zone: 'Constantia', severity: 'Low', time: '10:45', status: 'Resolved', asset: 'PV-CON-02', rule: 'Export > limit' },
  { id: 'ALT-2026-0884', type: 'High Latency', zone: 'Soweto', severity: 'Medium', time: '09:33', status: 'Open', asset: 'MTR-JHB-007', rule: 'Latency > 150ms' },
  { id: 'ALT-2026-0883', type: 'Reverse Power Flow', zone: 'Constantia', severity: 'Low', time: '09:15', status: 'Resolved', asset: 'FDR-CON-01', rule: 'Power < 0kW' },
]

export const alertsByCategory = [
  { name: 'Overload', value: 8, color: '#EF4444' },
  { name: 'Voltage', value: 6, color: '#F59E0B' },
  { name: 'Tamper/Theft', value: 4, color: '#8B5CF6' },
  { name: 'Comm Loss', value: 3, color: '#06B6D4' },
  { name: 'Energy Loss', value: 2, color: '#F97316' },
]

export const alertTrend = [
  { date: '27 Mar', critical: 4, high: 8, medium: 12, low: 6 },
  { date: '28 Mar', critical: 6, high: 10, medium: 9, low: 8 },
  { date: '29 Mar', critical: 3, high: 7, medium: 11, low: 5 },
  { date: '30 Mar', critical: 5, high: 9, medium: 14, low: 7 },
  { date: '31 Mar', critical: 8, high: 12, medium: 10, low: 9 },
  { date: '01 Apr', critical: 5, high: 8, medium: 13, low: 6 },
  { date: '02 Apr', critical: 7, high: 11, medium: 9, low: 5 },
]

// ─── DER assets ───────────────────────────────────────────────────
export const derAssets = [
  { id: 'PV-CON-01', type: 'Solar PV', zone: 'Constantia', capacity: 48, current: 41.8, status: 'Active' },
  { id: 'PV-CON-02', type: 'Solar PV', zone: 'Constantia', capacity: 32, current: 27.4, status: 'Active' },
  { id: 'PV-SAN-01', type: 'Solar PV', zone: 'Sandton', capacity: 24, current: 20.1, status: 'Active' },
  { id: 'PV-MID-01', type: 'Solar PV', zone: 'Midrand', capacity: 64, current: 51.2, status: 'Curtailed' },
  { id: 'BAT-CON-01', type: 'Battery', zone: 'Constantia', capacity: 200, soc: 68, status: 'Charging' },
  { id: 'BAT-SOW-01', type: 'Battery', zone: 'Soweto', capacity: 150, soc: 42, status: 'Discharging' },
  { id: 'EVC-SAN-01', type: 'EV Charger', zone: 'Sandton', capacity: 50, current: 38, status: 'Active' },
  { id: 'EVC-SAN-02', type: 'EV Charger', zone: 'Sandton', capacity: 50, current: 44, status: 'Active' },
  { id: 'EVC-MID-01', type: 'EV Charger', zone: 'Midrand', capacity: 150, current: 112, status: 'Active' },
  { id: 'EVC-SOW-01', type: 'EV Charger', zone: 'Soweto', capacity: 100, current: 87, status: 'Active' },
]

// ─── Asset inventory ──────────────────────────────────────────────
export const assetInventory = [
  { id: 'ASSET-001', name: 'Smart Meter', category: 'Metering', zone: 'Sandton', count: 2847, active: 2694, failed: 153, uptime: 94.6 },
  { id: 'ASSET-002', name: 'Transformer (11kV)', category: 'Network', zone: 'All', count: 48, active: 45, failed: 3, uptime: 93.8 },
  { id: 'ASSET-003', name: 'Feeder', category: 'Network', zone: 'All', count: 24, active: 23, failed: 1, uptime: 95.8 },
  { id: 'ASSET-004', name: 'DCU', category: 'Communication', zone: 'All', count: 312, active: 298, failed: 14, uptime: 95.5 },
  { id: 'ASSET-005', name: 'Solar PV System', category: 'DER', zone: 'Constantia/Midrand', count: 4, active: 4, failed: 0, uptime: 100 },
  { id: 'ASSET-006', name: 'Battery System', category: 'DER', zone: 'Constantia/Soweto', count: 2, active: 2, failed: 0, uptime: 100 },
  { id: 'ASSET-007', name: 'EV Charger', category: 'DER', zone: 'Multiple', count: 14, active: 13, failed: 1, uptime: 92.9 },
  { id: 'ASSET-008', name: 'Env Sensor', category: 'Monitoring', zone: 'All', count: 96, active: 91, failed: 5, uptime: 94.8 },
]

// ─── Suppliers data ───────────────────────────────────────────────
export const suppliersData = [
  { id: 'SUP-001', name: 'Landis+Gyr SA', category: 'Meters', contracts: 3, performance: 91.2, delivery: 94, quality: 89, region: 'Johannesburg' },
  { id: 'SUP-002', name: 'Siemens Energy', category: 'Transformers', contracts: 2, performance: 86.7, delivery: 88, quality: 92, region: 'Johannesburg/Durban' },
  { id: 'SUP-003', name: 'Huawei Digital', category: 'Communication', contracts: 4, performance: 78.4, delivery: 82, quality: 76, region: 'All South Africa' },
  { id: 'SUP-004', name: 'SMA Solar Tech', category: 'Solar/DER', contracts: 2, performance: 94.1, delivery: 96, quality: 93, region: 'Constantia/Midrand' },
  { id: 'SUP-005', name: 'ABB Ltd South Africa', category: 'Switchgear', contracts: 3, performance: 88.9, delivery: 91, quality: 87, region: 'Germiston' },
]

// ─── Failure rates by month ───────────────────────────────────────
export const failureRates = [
  { month: 'Nov', meters: 2.1, transformers: 0.4, sensors: 3.2 },
  { month: 'Dec', meters: 2.8, transformers: 0.6, sensors: 4.1 },
  { month: 'Jan', meters: 3.4, transformers: 0.8, sensors: 5.3 },
  { month: 'Feb', meters: 2.9, transformers: 0.5, sensors: 4.7 },
  { month: 'Mar', meters: 2.4, transformers: 0.7, sensors: 3.9 },
  { month: 'Apr', meters: 5.4, transformers: 6.2, sensors: 5.2 },
]

// ─── Zone KPI breakdown ───────────────────────────────────────────
export const zoneBreakdown = [
  { zone: 'Sandton', activeMeters: 97.2, load: 74.1, alarms: 4, loss: 8.2, outages: 0 },
  { zone: 'Soweto', activeMeters: 91.4, load: 86.3, alarms: 8, loss: 14.7, outages: 1 },
  { zone: 'Midrand', activeMeters: 94.8, load: 71.2, alarms: 3, loss: 11.3, outages: 0 },
  { zone: 'Constantia', activeMeters: 98.1, load: 58.4, alarms: 2, loss: 6.4, outages: 0 },
  { zone: 'Germiston', activeMeters: 89.7, load: 93.8, alarms: 9, loss: 18.9, outages: 2 },
]

// ─── AI Advisories ────────────────────────────────────────────────
export const aiAdvisories = {
  controlTower: [
    {
      id: 'AI-CT-001',
      title: 'Feeder Overload Prediction',
      summary: 'FDR-GER-03 projected to exceed 95% capacity in 2.4 hours based on historical load curve and current trajectory.',
      confidence: 88,
      severity: 'High',
      inputs: ['Current load: 87.4%', 'Load growth rate: +1.2%/hr', 'Historical peak: 94.8%', 'Temperature: 32°C'],
      logic: 'Time-series LSTM model trained on 18 months of feeder data. Pattern matches 7 prior overload events. Load growth coefficient of 1.2%/hr aligns with evening peak ramp profile.',
      actions: ['Initiate load shedding on FDR-GER-03 sub-branches', 'Transfer 12 MW to FDR-GER-01 (available headroom: 18 MW)', 'Alert on-call crew for Germiston', 'Pre-position maintenance team at TXR-GER-01'],
    },
    {
      id: 'AI-CT-002',
      title: 'Theft-Prone Zone Detected',
      summary: 'Soweto Zone C shows 18.9% energy loss vs 6.4% network average — elevated theft probability (74%).',
      confidence: 74,
      severity: 'Medium',
      inputs: ['Zone loss: 18.9%', 'Network avg: 11.8%', 'Meter tamper events: 3 (30 days)', 'Billing mismatch: 14 meters'],
      logic: 'Gradient boosted classifier using loss ratio, billing anomalies, tamper history, and demographic index. Model flagged 23 similar zones in past — 17 confirmed theft cases.',
      actions: ['Deploy field team for 14 flagged meters in Soweto Zone C', 'Enable remote load limiting on suspect meters', 'Escalate to Revenue Protection Unit', 'Install CCTV near MTR-JHB-007 cluster'],
    },
    {
      id: 'AI-CT-003',
      title: 'Cluster Outage Risk',
      summary: 'TXR-SOW-02 at 108% load with 89°C operating temperature — cluster outage probability 62% in 3 hours.',
      confidence: 62,
      severity: 'Critical',
      inputs: ['TXR-SOW-02 load: 108%', 'Operating temp: 89°C', 'Cooling fan status: Degraded', 'Age: 14 years'],
      logic: 'Random forest classifier on transformer health signals. High temperature + overload + degraded cooling = critical failure mode. 89°C exceeds NERSA thermal limit of 85°C.',
      actions: ['Immediately reduce load on TXR-SOW-02', 'Enable manual bypass to TXR-SOW-01', 'Dispatch technician for cooling system inspection', 'Notify affected 142 customers via SMS'],
    },
  ],
  gridOperations: [
    {
      id: 'AI-GO-001',
      title: 'Load Redistribution Suggestion',
      summary: 'Optimal load shift from Germiston to Midrand feeders would reduce peak loss by 8.3% and improve network efficiency.',
      confidence: 82,
      severity: 'Medium',
      inputs: ['Germiston load: 93.8%', 'Midrand load: 71.2%', 'Interconnect capacity: 24 MW', 'Transfer cost: R0.02/kWh'],
      logic: 'Linear programming optimization over feeder constraints. Midrand FDR-MID-02 has 28.8% headroom. Load transfer via 33kV interconnect reduces Germiston thermal stress and improves overall efficiency.',
      actions: ['Execute SCADA command: Transfer 8 MW from FDR-GER-01 to FDR-MID-02', 'Monitor voltage at PCC for 15 minutes post-transfer', 'Update dispatch log'],
    },
    {
      id: 'AI-GO-002',
      title: 'Voltage Imbalance Detected',
      summary: '3-phase voltage imbalance of 4.2% detected on FDR-SAN-02. Exceeds IEC 61000-2-2 threshold of 2%.',
      confidence: 91,
      severity: 'High',
      inputs: ['Phase A: 234V', 'Phase B: 218V', 'Phase C: 231V', 'Imbalance: 4.2%'],
      logic: 'Rule-based detection using symmetrical component analysis. Negative sequence component exceeds 2% threshold. Single-phase load clustering near MTR-JHB-006 cluster identified as probable cause.',
      actions: ['Rebalance single-phase loads on FDR-SAN-02 Phases A/B', 'Inspect neutral conductor continuity at distribution board SAN-DB-04', 'Schedule phase balancing during off-peak hours'],
    },
  ],
  alerts: [
    {
      id: 'AI-AL-001',
      title: 'Root Cause: TXR-SOW-02 Overload',
      summary: 'Cascading EV charging surge in Soweto combined with legacy transformer thermal degradation identified as root cause.',
      confidence: 87,
      severity: 'Critical',
      inputs: ['EV load spike: +34 kW at 13:45', 'TXR age: 14 years', 'Cooling degradation: 23%', 'Prior overloads: 6 (90 days)'],
      logic: 'Causal inference graph linking EV charger activation patterns to transformer loading. Cooling system efficiency drop of 23% reduces thermal headroom. Combination event probability: 87%.',
      actions: ['Isolate EV charger cluster EVC-SOW-01 from TXR-SOW-02 bus', 'Replace TXR-SOW-02 cooling unit within 7 days', 'Implement EV smart charging schedule'],
    },
    {
      id: 'AI-AL-002',
      title: 'Theft Probability: MTR-JHB-011',
      summary: 'MTR-JHB-011 in Sandton shows 89% theft probability based on bypass signature, zero balance with high consumption, and physical tamper flag.',
      confidence: 89,
      severity: 'Critical',
      inputs: ['Tamper flag: SET', 'Account balance: R0', 'Monthly consumption: 312 kWh', 'Last paid: 47 days ago'],
      logic: 'Gradient boosted theft classifier. Tamper flag + active consumption with zero balance matches bypass pattern seen in 94% of confirmed theft cases. Physical inspection recommended.',
      actions: ['Dispatch Revenue Protection team to MTR-JHB-011', 'Remote disconnect pending physical verification', 'Capture meter image via DCU camera', 'File enforcement notice'],
    },
    {
      id: 'AI-AL-003',
      title: 'Event Correlation: Germiston Cluster',
      summary: '3 co-occurring alerts in Germiston (overload + voltage + loss) are correlated — single root cause suspected at FDR-GER-03 protection relay.',
      confidence: 79,
      severity: 'High',
      inputs: ['Alert count: 3', 'Time window: 42 min', 'Common asset: FDR-GER-03', 'Relay test: FAIL (last week)'],
      logic: 'Event correlation engine using temporal proximity (within 1 hour) and shared asset graph. All 3 alerts trace to FDR-GER-03 relay node. Previous relay test failure confirms likely root.',
      actions: ['Prioritize FDR-GER-03 relay inspection', 'Suppress child alerts pending relay fix', 'Escalate to protection engineer'],
    },
  ],
  energyAnalytics: [
    {
      id: 'AI-EA-001',
      title: 'Peak Demand Forecast',
      summary: 'Tomorrow peak demand forecasted at 523 MW (+7.4% vs today) due to expected temperature high of 36°C and EV charging patterns.',
      confidence: 84,
      severity: 'Medium',
      inputs: ['Weather forecast: 36°C', 'Day type: Saturday', 'EV registered: +12 new this week', 'Last similar day peak: 511 MW'],
      logic: 'XGBoost regression model with weather, calendar, and DER features. Temperature elasticity coefficient: 3.2 MW/°C. Weekend patterns inflate EV charging by 18% vs weekday.',
      actions: ['Pre-charge BAT-KR-01 to 95% SOC before 16:00', 'Alert demand response aggregators for Saturday peak', 'Prepare 15 MW spinning reserve'],
    },
    {
      id: 'AI-EA-002',
      title: 'Loss Reduction Opportunity',
      summary: 'Implementing peak shaving on Germiston feeders could reduce AT&C loss from 18.9% to 12.3%, saving R2.4M monthly.',
      confidence: 77,
      severity: 'Medium',
      inputs: ['Germiston loss: 18.9%', 'Germiston billed: 4.2 GWh/month', 'Theft component: ~8%', 'Technical loss: ~10.9%'],
      logic: 'Loss decomposition model separating technical and commercial loss. Technical loss reducible through cable upgrade and power factor correction. Commercial loss reducible via billing enforcement.',
      actions: ['Install reactive power compensation at FDR-GER-01', 'Upgrade LV cables in Soweto Zone C (prioritize 3 feeders)', 'Implement prepaid enforcement for 47 defaulters'],
    },
  ],
  derEnergy: [
    {
      id: 'AI-DER-001',
      title: 'Solar Curtailment Recommendation',
      summary: 'PV-MID-01 (64 kW) should curtail 18% output between 11:00–14:00 to prevent voltage rise at FDR-MID-02 PCC above 245V.',
      confidence: 91,
      severity: 'Medium',
      inputs: ['PV-MID-01 output: 51.2 kW', 'PCC voltage: 242V', 'Voltage limit: 245V', 'Load forecast 11-14h: low'],
      logic: 'Power flow analysis predicts 3.8V rise per 10 kW DER injection at this bus. Current trajectory hits 245V at 11:20. Curtailment to 42 kW maintains voltage within limits.',
      actions: ['Send curtailment signal to PV-MID-01 inverter: 42 kW limit', 'Monitor PCC voltage every 5 minutes', 'Evaluate reactive power absorption capability'],
    },
    {
      id: 'AI-DER-002',
      title: 'EV Load Shifting',
      summary: 'Moving 34% of EV charging from 17:00–20:00 peak to 23:00–04:00 off-peak saves R87K/day and reduces peak by 31 MW.',
      confidence: 86,
      severity: 'Low',
      inputs: ['EV peak load: 91 MW (18:00)', 'Off-peak spare capacity: 142 MW', 'Smart-charge capable EVs: 68%', 'Price differential: 62%'],
      logic: 'Demand response optimization over time-of-use tariffs. 68% of EVs have smart-charge capability. Shifting 34% load saves cost and reduces thermal stress on evening peak transformers.',
      actions: ['Publish ToU incentive signal to EV aggregator API', 'Target MTR zones with highest EV density first', 'Monitor grid response and adjust signal at 22:00'],
    },
    {
      id: 'AI-DER-003',
      title: 'Storage Optimization',
      summary: 'BAT-CON-01 should begin discharge at 17:30 (not 18:00) to capture 22-minute demand peak and maximize arbitrage revenue.',
      confidence: 78,
      severity: 'Low',
      inputs: ['Predicted peak: 17:32', 'BAT-CON-01 SOC: 85%', 'Dispatch delay: 8 min', 'Arbitrage value: R4,200'],
      logic: 'Rolling horizon optimization using real-time SOC, price forecast, and peak prediction. 22-minute advance dispatch accounts for ramp time and maximizes capture window.',
      actions: ['Schedule BAT-CON-01 discharge start: 17:22', 'Set discharge rate: 180 kW', 'Alert operator if SOC drops below 20%'],
    },
  ],
  simulation: [
    {
      id: 'AI-SIM-001',
      title: 'Corrective Action: Solar Overvoltage',
      summary: 'Recommended curtailment + reactive absorption reduces voltage from 248V to 238V within 6 minutes.',
      confidence: 94,
      severity: 'High',
      inputs: ['Simulated PV injection: 120% rated', 'PCC voltage: 248V', 'Reactive capability: ±30 kVAR'],
      logic: 'Power flow simulation with ZIP load model. Curtailment to 80% rated + full reactive absorption brings voltage to 238V. Preferred over disconnection (maintains revenue).',
      actions: ['Curtail PV to 80%', 'Absorb maximum reactive power', 'Do not disconnect — maintain revenue'],
    },
  ],
  assetManagement: [
    {
      id: 'AI-AM-001',
      title: 'Predictive Maintenance: TXR-SOW-02',
      summary: 'TXR-SOW-02 has 78% failure probability within 90 days. Immediate maintenance or replacement recommended.',
      confidence: 78,
      severity: 'Critical',
      inputs: ['Age: 14 years', 'Overload events (90d): 6', 'Oil test: Elevated DGA', 'Cooling: Degraded 23%'],
      logic: 'Weibull survival model calibrated on 48 transformer failure records. DGA (dissolved gas analysis) abnormality combined with thermal stress history puts TXR-SOW-02 in top-5% failure risk cohort.',
      actions: ['Schedule full DGA + thermal imaging inspection this week', 'Order replacement transformer (12-week lead time)', 'Implement 85% load cap immediately', 'Prepare switching plan for planned outage'],
    },
    {
      id: 'AI-AM-002',
      title: 'High-Risk Assets Cluster',
      summary: '3 DCUs in Soweto Zone B have elevated failure probability (>60%) — all from same batch (Huawei 2019, firmware v2.1.4).',
      confidence: 83,
      severity: 'High',
      inputs: ['Batch: Huawei 2019 Q3', 'Firmware: v2.1.4', 'Failed DCUs same batch: 4', 'MTBF: 34 months (expected: 72)'],
      logic: 'Batch failure clustering analysis. 4 prior failures in same manufacturing batch suggest systemic defect. Remaining batch units have 2× expected failure rate after 34 months service.',
      actions: ['Replace 3 high-risk DCUs in Soweto Zone B this sprint', 'Audit all v2.1.4 firmware units for patch or replacement', 'Escalate to Huawei for warranty claim'],
    },
    {
      id: 'AI-AM-003',
      title: 'Underperforming Supplier: Huawei Digital',
      summary: 'Huawei Digital (Communication) shows 78.4% performance — lowest among all suppliers. Contract renewal decision due in 60 days.',
      confidence: 91,
      severity: 'Medium',
      inputs: ['Performance score: 78.4%', 'Delivery: 82%', 'Quality: 76%', 'SLA breaches: 7 (12 months)'],
      logic: 'Supplier scorecard model weighted by delivery, quality, SLA compliance, and TCO. Huawei scores in bottom quartile across all dimensions. 7 SLA breaches trigger contract review clause.',
      actions: ['Initiate formal supplier review meeting', 'Issue performance improvement plan', 'Evaluate alternative: Itron, Ericsson for pilot', 'Do not auto-renew contract without improvement evidence'],
    },
  ],
}

// ─── Simulation scenarios ─────────────────────────────────────────
export const simulationScenarios = {
  'Solar Overvoltage': {
    description: 'High PV injection during low-load midday causes voltage rise beyond 245V at Midrand feeder PCC.',
    before: { voltage: 232, load: 34, loss: 8.2, pvOutput: 52 },
    after: { voltage: 238, load: 34, loss: 7.1, pvOutput: 42 },
    kpiChanges: { voltage: +6, loss: -1.1, pvOutput: -10 },
    recommendation: 'Curtail PV-MID-01 to 80% + enable reactive absorption to restore voltage within limits.',
  },
  'EV Load Surge': {
    description: 'Mass EV charging event in Sandton during evening peak adds 38 MW unexpected load.',
    before: { voltage: 228, load: 78, loss: 11.8, evLoad: 14 },
    after: { voltage: 221, load: 86, loss: 14.2, evLoad: 38 },
    kpiChanges: { voltage: -7, load: +8, loss: +2.4, evLoad: +24 },
    recommendation: 'Activate smart charging API to defer 40% EV load to post-22:00. Pre-discharge BAT-CON-01.',
  },
  'Microgrid Reverse Flow': {
    description: 'Constantia microgrid with solar + battery exports 12 MW to grid causing reverse power at FDR-CON-01.',
    before: { voltage: 233, load: 58, loss: 6.4, flow: 14 },
    after: { voltage: 239, load: 58, loss: 5.1, flow: -12 },
    kpiChanges: { voltage: +6, loss: -1.3, flow: -26 },
    recommendation: 'Enable anti-islanding protection. Limit export to 8 MW via inverter control. Monitor PCC.',
  },
  'Fault Simulation': {
    description: 'Simulated single-phase to ground fault on FDR-SOW-02 isolates 234 meters in Soweto.',
    before: { voltage: 225, load: 86, loss: 14.7, outages: 1 },
    after: { voltage: 0, load: 0, loss: 0, outages: 234 },
    kpiChanges: { voltage: -225, load: -86, outages: +233 },
    recommendation: 'Auto-reclose sequence initiated. Manual switching to FDR-SOW-01 alternative supply path. ETA: 12 minutes.',
  },
}
