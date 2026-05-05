/**
 * zoneData.js
 * Zone-partitioned data for all dashboard screens.
 * Each zone has its own KPIs, charts, tables, and AI advisories.
 * ALL = aggregated/full view.
 */
import { useMemo } from 'react'
import { useZone } from '../contexts/ZoneContext'

// ─── Zone metadata / display names ────────────────────────────────────────────
export const ZONE_CITY = {
  ALL:           'South Africa',
  WESTERN_CAPE:  'Cape Town',
  GAUTENG:       'Johannesburg',
  KWAZULU_NATAL: 'Durban',
}

// ─── KPIs ─────────────────────────────────────────────────────────────────────
export const kpisByZone = {
  ALL: {
    activeMeters: 94.7, networkLoad: 78.3, activeAlarms: 23, outages: 3, atcLoss: 12.4,
    voltageCompliance: 91.2, transformerLoading: 73.8, meterReadSuccess: 96.1,
    remoteOpsSuccess: 88.4, criticalAlerts: 7, avgResolutionTime: 42,
    theftAlerts: 4, energyLoss: 11.8, peakDemand: 487, dailyConsumption: 11240,
    solarVsExpected: 87.3, evLoadImpact: 14.6, storageUtilization: 62.4,
    deviceUptime: 98.1, sensorHealth: 94.7, supplierPerformance: 82.3,
  },
  WESTERN_CAPE: {
    activeMeters: 97.8, networkLoad: 61.4, activeAlarms: 5, outages: 0, atcLoss: 7.2,
    voltageCompliance: 96.1, transformerLoading: 58.2, meterReadSuccess: 98.4,
    remoteOpsSuccess: 94.1, criticalAlerts: 1, avgResolutionTime: 28,
    theftAlerts: 1, energyLoss: 7.2, peakDemand: 198, dailyConsumption: 3840,
    solarVsExpected: 94.2, evLoadImpact: 9.1, storageUtilization: 71.3,
    deviceUptime: 99.2, sensorHealth: 97.4, supplierPerformance: 90.1,
  },
  GAUTENG: {
    activeMeters: 93.6, networkLoad: 84.7, activeAlarms: 13, outages: 2, atcLoss: 13.8,
    voltageCompliance: 89.4, transformerLoading: 80.1, meterReadSuccess: 94.8,
    remoteOpsSuccess: 86.2, criticalAlerts: 4, avgResolutionTime: 51,
    theftAlerts: 2, energyLoss: 13.8, peakDemand: 218, dailyConsumption: 4920,
    solarVsExpected: 82.4, evLoadImpact: 17.8, storageUtilization: 55.9,
    deviceUptime: 97.4, sensorHealth: 93.1, supplierPerformance: 79.6,
  },
  KWAZULU_NATAL: {
    activeMeters: 91.2, networkLoad: 76.9, activeAlarms: 8, outages: 1, atcLoss: 14.9,
    voltageCompliance: 88.2, transformerLoading: 74.6, meterReadSuccess: 93.7,
    remoteOpsSuccess: 84.8, criticalAlerts: 2, avgResolutionTime: 46,
    theftAlerts: 1, energyLoss: 14.9, peakDemand: 162, dailyConsumption: 3210,
    solarVsExpected: 89.1, evLoadImpact: 11.4, storageUtilization: 58.2,
    deviceUptime: 97.8, sensorHealth: 92.6, supplierPerformance: 80.4,
  },
}

// ─── 24-hour load time series ──────────────────────────────────────────────────
const loadBase = {
  ALL:           [34,28,25,23,22,26,38,56,71,78,82,85,88,91,89,86,84,87,93,90,82,68,52,41],
  WESTERN_CAPE:  [18,14,12,11,10,13,20,31,42,48,51,54,57,59,58,55,53,56,62,60,51,40,31,24],
  GAUTENG:       [38,31,28,26,25,30,44,63,80,88,92,95,98,102,100,97,94,98,105,101,92,76,58,46],
  KWAZULU_NATAL: [29,23,20,18,17,21,32,48,61,68,72,75,78,81,79,76,74,77,83,80,72,59,45,35],
}
const voltBase = {
  ALL:           [232,233,234,234,235,233,230,228,225,223,222,221,220,219,220,221,222,220,218,219,222,225,228,231],
  WESTERN_CAPE:  [234,235,236,236,237,235,233,231,229,228,227,226,225,224,225,226,227,225,224,225,227,229,232,234],
  GAUTENG:       [231,232,233,233,234,231,228,226,222,220,219,218,217,216,217,218,219,217,215,216,219,222,226,229],
  KWAZULU_NATAL: [233,234,235,235,236,233,230,228,224,222,221,220,219,218,219,220,221,219,217,218,221,224,228,231],
}
const alarmBase = {
  ALL:           [2,1,1,0,0,1,3,5,8,11,14,16,18,21,20,18,17,19,23,21,17,12,7,4],
  WESTERN_CAPE:  [0,0,0,0,0,0,1,1,2,2,3,3,4,4,4,3,3,4,5,4,3,2,1,0],
  GAUTENG:       [1,1,0,0,0,1,2,3,5,7,9,11,12,14,13,12,11,13,15,14,11,8,5,3],
  KWAZULU_NATAL: [1,0,0,0,0,0,1,2,3,4,5,6,6,7,7,6,6,6,8,7,5,3,2,1],
}

const HOURS = ['00:00','01:00','02:00','03:00','04:00','05:00','06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00','23:00']

export const loadTimeSeriesByZone = Object.fromEntries(
  Object.keys(loadBase).map(z => [
    z,
    HOURS.map((time, i) => ({ time, load: loadBase[z][i], voltage: voltBase[z][i], alarms: alarmBase[z][i] }))
  ])
)

// ─── Voltage profile by zone ──────────────────────────────────────────────────
export const voltageProfileByZone = {
  ALL: [
    { zone: 'Sandton', min: 218, avg: 228, max: 238 },
    { zone: 'Soweto',  min: 214, avg: 224, max: 236 },
    { zone: 'Midrand', min: 220, avg: 229, max: 240 },
    { zone: 'Bellville', min: 222, avg: 231, max: 241 },
    { zone: 'Germiston', min: 210, avg: 221, max: 235 },
  ],
  WESTERN_CAPE: [
    { zone: 'Bellville',    min: 224, avg: 232, max: 241 },
    { zone: 'Sea Point',    min: 226, avg: 233, max: 242 },
    { zone: 'Mitchells Pl', min: 221, avg: 230, max: 240 },
    { zone: 'Paarl',        min: 222, avg: 231, max: 241 },
  ],
  GAUTENG: [
    { zone: 'Sandton',  min: 218, avg: 228, max: 238 },
    { zone: 'Soweto',   min: 214, avg: 224, max: 236 },
    { zone: 'Midrand',  min: 220, avg: 229, max: 240 },
    { zone: 'Germiston', min: 210, avg: 221, max: 235 },
  ],
  KWAZULU_NATAL: [
    { zone: 'Durban CBD', min: 219, avg: 228, max: 239 },
    { zone: 'Pinetown',   min: 215, avg: 225, max: 237 },
    { zone: 'Umhlanga',   min: 221, avg: 230, max: 241 },
    { zone: 'Pietermaritzburg', min: 218, avg: 227, max: 238 },
  ],
}

// ─── Meters data ───────────────────────────────────────────────────────────────
const allMeters = [
  { id: 'MTR-JHB-001', zone: 'Sandton',  region: 'GAUTENG',       lastRead: '2026-05-02 14:23', status: 'Active',   latency: 45,  type: 'Smart', balance: 2340,  consumption: 142 },
  { id: 'MTR-JHB-002', zone: 'Soweto',   region: 'GAUTENG',       lastRead: '2026-05-02 14:18', status: 'Active',   latency: 62,  type: 'Smart', balance: 1820,  consumption: 218 },
  { id: 'MTR-JHB-003', zone: 'Midrand',  region: 'GAUTENG',       lastRead: '2026-05-02 13:45', status: 'Offline',  latency: 0,   type: 'Smart', balance: 540,   consumption: 176 },
  { id: 'MTR-CPT-001', zone: 'Sea Point',    region: 'WESTERN_CAPE',  lastRead: '2026-05-02 14:21', status: 'Active',   latency: 38,  type: 'Smart', balance: 5640,  consumption: 89  },
  { id: 'MTR-CPT-002', zone: 'Bellville',    region: 'WESTERN_CAPE',  lastRead: '2026-05-02 14:19', status: 'Active',   latency: 71,  type: 'Smart', balance: 12400, consumption: 142 },
  { id: 'MTR-JHB-006', zone: 'Sandton',  region: 'GAUTENG',       lastRead: '2026-05-02 14:22', status: 'Active',   latency: 44,  type: 'Smart', balance: 3180,  consumption: 167 },
  { id: 'MTR-JHB-007', zone: 'Soweto',   region: 'GAUTENG',       lastRead: '2026-05-02 12:30', status: 'Warning',  latency: 189, type: 'Smart', balance: 320,   consumption: 203 },
  { id: 'MTR-DBN-001', zone: 'Durban CBD',   region: 'KWAZULU_NATAL', lastRead: '2026-05-02 14:20', status: 'Active',   latency: 55,  type: 'Smart', balance: 2780,  consumption: 134 },
  { id: 'MTR-DBN-002', zone: 'Pinetown',     region: 'KWAZULU_NATAL', lastRead: '2026-05-02 14:23', status: 'Active',   latency: 41,  type: 'Smart', balance: 8920,  consumption: 112 },
  { id: 'MTR-JHB-010', zone: 'Germiston', region: 'GAUTENG',      lastRead: '2026-05-02 14:17', status: 'Active',   latency: 83,  type: 'Smart', balance: 28400, consumption: 1240},
  { id: 'MTR-JHB-011', zone: 'Sandton',  region: 'GAUTENG',       lastRead: '2026-05-02 11:14', status: 'Tampered', latency: 0,   type: 'Smart', balance: 0,     consumption: 312 },
  { id: 'MTR-CPT-003', zone: 'Paarl',        region: 'WESTERN_CAPE',  lastRead: '2026-05-02 14:22', status: 'Active',   latency: 58,  type: 'Smart', balance: 1560,  consumption: 198 },
]

export const metersByZone = {
  ALL:           allMeters,
  WESTERN_CAPE:  allMeters.filter(m => m.region === 'WESTERN_CAPE'),
  GAUTENG:       allMeters.filter(m => m.region === 'GAUTENG'),
  KWAZULU_NATAL: allMeters.filter(m => m.region === 'KWAZULU_NATAL'),
}

// ─── Transformers data ─────────────────────────────────────────────────────────
const allTransformers = [
  { id: 'TXR-SAN-01', zone: 'Sandton',    region: 'GAUTENG',       capacity: 500, load: 78,  status: 'Normal',   temp: 62, age: 8,  connectedMeters: 234 },
  { id: 'TXR-SAN-02', zone: 'Sandton',    region: 'GAUTENG',       capacity: 315, load: 91,  status: 'Warning',  temp: 74, age: 12, connectedMeters: 178 },
  { id: 'TXR-SOW-01', zone: 'Soweto',     region: 'GAUTENG',       capacity: 500, load: 84,  status: 'Normal',   temp: 68, age: 6,  connectedMeters: 312 },
  { id: 'TXR-SOW-02', zone: 'Soweto',     region: 'GAUTENG',       capacity: 200, load: 108, status: 'Critical', temp: 89, age: 14, connectedMeters: 142 },
  { id: 'TXR-BEL-01', zone: 'Bellville',  region: 'WESTERN_CAPE',  capacity: 315, load: 58,  status: 'Normal',   temp: 51, age: 5,  connectedMeters: 198 },
  { id: 'TXR-SEA-01', zone: 'Sea Point',  region: 'WESTERN_CAPE',  capacity: 200, load: 49,  status: 'Normal',   temp: 47, age: 3,  connectedMeters: 124 },
  { id: 'TXR-DBN-01', zone: 'Durban CBD', region: 'KWAZULU_NATAL', capacity: 630, load: 82,  status: 'Warning',  temp: 71, age: 9,  connectedMeters: 289 },
  { id: 'TXR-PIN-01', zone: 'Pinetown',   region: 'KWAZULU_NATAL', capacity: 500, load: 74,  status: 'Normal',   temp: 64, age: 7,  connectedMeters: 214 },
  { id: 'TXR-GER-01', zone: 'Germiston',  region: 'GAUTENG',       capacity: 1000,load: 93,  status: 'Warning',  temp: 78, age: 9,  connectedMeters: 89  },
]

export const transformersByZone = {
  ALL:           allTransformers,
  WESTERN_CAPE:  allTransformers.filter(t => t.region === 'WESTERN_CAPE'),
  GAUTENG:       allTransformers.filter(t => t.region === 'GAUTENG'),
  KWAZULU_NATAL: allTransformers.filter(t => t.region === 'KWAZULU_NATAL'),
}

// ─── Alerts data ───────────────────────────────────────────────────────────────
const allAlerts = [
  { id: 'ALT-2026-0892', type: 'Transformer Overload', zone: 'Soweto',    region: 'GAUTENG',       severity: 'Critical', time: '14:18', status: 'Open',        asset: 'TXR-SOW-02', rule: 'Load > 100%'      },
  { id: 'ALT-2026-0891', type: 'Voltage Deviation',    zone: 'Germiston', region: 'GAUTENG',       severity: 'High',     time: '14:12', status: 'In Progress', asset: 'FDR-GER-03', rule: 'V < 210V'         },
  { id: 'ALT-2026-0890', type: 'Meter Tamper',         zone: 'Sandton',   region: 'GAUTENG',       severity: 'Critical', time: '13:47', status: 'Open',        asset: 'MTR-JHB-011',rule: 'Tamper flag set'  },
  { id: 'ALT-2026-0889', type: 'Communication Loss',   zone: 'Midrand',   region: 'GAUTENG',       severity: 'Medium',   time: '13:45', status: 'Open',        asset: 'MTR-JHB-003',rule: 'No read > 60min'  },
  { id: 'ALT-2026-0888', type: 'High Energy Loss',     zone: 'Germiston', region: 'GAUTENG',       severity: 'High',     time: '12:30', status: 'In Progress', asset: 'FDR-GER-01', rule: 'Loss > 15%'       },
  { id: 'ALT-2026-0887', type: 'EV Surge',             zone: 'Sandton',   region: 'GAUTENG',       severity: 'Medium',   time: '11:58', status: 'Resolved',    asset: 'EVC-SAN-02', rule: 'Load spike > 50kW'},
  { id: 'ALT-2026-0886', type: 'Battery Low SOC',      zone: 'Sea Point', region: 'WESTERN_CAPE',  severity: 'Low',      time: '11:22', status: 'Resolved',    asset: 'BAT-SEA-01', rule: 'SOC < 20%'        },
  { id: 'ALT-2026-0885', type: 'Solar Curtailment',    zone: 'Bellville', region: 'WESTERN_CAPE',  severity: 'Low',      time: '10:45', status: 'Resolved',    asset: 'PV-BEL-01',  rule: 'Export > limit'   },
  { id: 'ALT-2026-0884', type: 'High Latency',         zone: 'Soweto',    region: 'GAUTENG',       severity: 'Medium',   time: '09:33', status: 'Open',        asset: 'MTR-JHB-007',rule: 'Latency > 150ms'  },
  { id: 'ALT-2026-0883', type: 'Reverse Power Flow',   zone: 'Paarl',     region: 'WESTERN_CAPE',  severity: 'Low',      time: '09:15', status: 'Resolved',    asset: 'FDR-PAA-01', rule: 'Power < 0kW'      },
  { id: 'ALT-2026-0882', type: 'Voltage Deviation',    zone: 'Pinetown',  region: 'KWAZULU_NATAL', severity: 'Medium',   time: '08:50', status: 'In Progress', asset: 'TXR-PIN-01', rule: 'V < 215V'         },
  { id: 'ALT-2026-0881', type: 'High Load',            zone: 'Durban CBD',region: 'KWAZULU_NATAL', severity: 'High',     time: '08:20', status: 'Open',        asset: 'TXR-DBN-01', rule: 'Load > 80%'       },
]

export const alertsByZone = {
  ALL:           allAlerts,
  WESTERN_CAPE:  allAlerts.filter(a => a.region === 'WESTERN_CAPE'),
  GAUTENG:       allAlerts.filter(a => a.region === 'GAUTENG'),
  KWAZULU_NATAL: allAlerts.filter(a => a.region === 'KWAZULU_NATAL'),
}

export const alertsByCategoryByZone = {
  ALL:           [{ name:'Overload',value:8,color:'#EF4444'},{name:'Voltage',value:6,color:'#F59E0B'},{name:'Tamper/Theft',value:4,color:'#8B5CF6'},{name:'Comm Loss',value:3,color:'#06B6D4'},{name:'Energy Loss',value:2,color:'#F97316'}],
  WESTERN_CAPE:  [{ name:'Overload',value:1,color:'#EF4444'},{name:'Voltage',value:1,color:'#F59E0B'},{name:'Tamper/Theft',value:0,color:'#8B5CF6'},{name:'Comm Loss',value:1,color:'#06B6D4'},{name:'Energy Loss',value:1,color:'#F97316'}],
  GAUTENG:       [{ name:'Overload',value:5,color:'#EF4444'},{name:'Voltage',value:4,color:'#F59E0B'},{name:'Tamper/Theft',value:3,color:'#8B5CF6'},{name:'Comm Loss',value:2,color:'#06B6D4'},{name:'Energy Loss',value:2,color:'#F97316'}],
  KWAZULU_NATAL: [{ name:'Overload',value:2,color:'#EF4444'},{name:'Voltage',value:2,color:'#F59E0B'},{name:'Tamper/Theft',value:1,color:'#8B5CF6'},{name:'Comm Loss',value:1,color:'#06B6D4'},{name:'Energy Loss',value:1,color:'#F97316'}],
}

// ─── DER assets ────────────────────────────────────────────────────────────────
const allDER = [
  { id: 'PV-BEL-01',  type: 'Solar PV',    zone: 'Bellville',   region: 'WESTERN_CAPE',  capacity: 48,  current: 41.8, status: 'Active'      },
  { id: 'PV-SEA-01',  type: 'Solar PV',    zone: 'Sea Point',   region: 'WESTERN_CAPE',  capacity: 32,  current: 27.4, status: 'Active'      },
  { id: 'PV-SAN-01',  type: 'Solar PV',    zone: 'Sandton',     region: 'GAUTENG',       capacity: 24,  current: 20.1, status: 'Active'      },
  { id: 'PV-MID-01',  type: 'Solar PV',    zone: 'Midrand',     region: 'GAUTENG',       capacity: 64,  current: 51.2, status: 'Curtailed'   },
  { id: 'PV-DBN-01',  type: 'Solar PV',    zone: 'Durban CBD',  region: 'KWAZULU_NATAL', capacity: 40,  current: 34.8, status: 'Active'      },
  { id: 'BAT-BEL-01', type: 'Battery',     zone: 'Bellville',   region: 'WESTERN_CAPE',  capacity: 200, soc: 68,       status: 'Charging'    },
  { id: 'BAT-SOW-01', type: 'Battery',     zone: 'Soweto',      region: 'GAUTENG',       capacity: 150, soc: 42,       status: 'Discharging' },
  { id: 'BAT-DBN-01', type: 'Battery',     zone: 'Pinetown',    region: 'KWAZULU_NATAL', capacity: 100, soc: 55,       status: 'Charging'    },
  { id: 'EVC-SAN-01', type: 'EV Charger',  zone: 'Sandton',     region: 'GAUTENG',       capacity: 50,  current: 38,   status: 'Active'      },
  { id: 'EVC-SAN-02', type: 'EV Charger',  zone: 'Sandton',     region: 'GAUTENG',       capacity: 50,  current: 44,   status: 'Active'      },
  { id: 'EVC-MID-01', type: 'EV Charger',  zone: 'Midrand',     region: 'GAUTENG',       capacity: 150, current: 112,  status: 'Active'      },
  { id: 'EVC-DBN-01', type: 'EV Charger',  zone: 'Durban CBD',  region: 'KWAZULU_NATAL', capacity: 80,  current: 61,   status: 'Active'      },
]

export const derByZone = {
  ALL:           allDER,
  WESTERN_CAPE:  allDER.filter(d => d.region === 'WESTERN_CAPE'),
  GAUTENG:       allDER.filter(d => d.region === 'GAUTENG'),
  KWAZULU_NATAL: allDER.filter(d => d.region === 'KWAZULU_NATAL'),
}

// ─── Monthly energy consumption ────────────────────────────────────────────────
export const monthlyConsumptionByZone = {
  ALL:           [{month:'Nov',consumed:9820,purchased:11200,loss:1380},{month:'Dec',consumed:10540,purchased:12100,loss:1560},{month:'Jan',consumed:11200,purchased:12900,loss:1700},{month:'Feb',consumed:10800,purchased:12400,loss:1600},{month:'Mar',consumed:11600,purchased:13300,loss:1700},{month:'Apr',consumed:11240,purchased:12800,loss:1560}],
  WESTERN_CAPE:  [{month:'Nov',consumed:3210,purchased:3580,loss:370},{month:'Dec',consumed:3480,purchased:3890,loss:410},{month:'Jan',consumed:3700,purchased:4140,loss:440},{month:'Feb',consumed:3560,purchased:3980,loss:420},{month:'Mar',consumed:3820,purchased:4280,loss:460},{month:'Apr',consumed:3710,purchased:4150,loss:440}],
  GAUTENG:       [{month:'Nov',consumed:4420,purchased:5180,loss:760},{month:'Dec',consumed:4820,purchased:5660,loss:840},{month:'Jan',consumed:5140,purchased:6030,loss:890},{month:'Feb',consumed:4960,purchased:5820,loss:860},{month:'Mar',consumed:5340,purchased:6260,loss:920},{month:'Apr',consumed:5180,purchased:6080,loss:900}],
  KWAZULU_NATAL: [{month:'Nov',consumed:2790,purchased:3240,loss:450},{month:'Dec',consumed:2980,purchased:3460,loss:480},{month:'Jan',consumed:3180,purchased:3690,loss:510},{month:'Feb',consumed:3060,purchased:3550,loss:490},{month:'Mar',consumed:3280,purchased:3810,loss:530},{month:'Apr',consumed:3180,purchased:3690,loss:510}],
}

// ─── Loss by sub-zone ──────────────────────────────────────────────────────────
export const lossByZoneData = {
  ALL:           [{zone:'Sandton',loss:8.2},{zone:'Soweto',loss:14.7},{zone:'Midrand',loss:11.3},{zone:'Bellville',loss:6.4},{zone:'Germiston',loss:18.9}],
  WESTERN_CAPE:  [{zone:'Bellville',loss:6.4},{zone:'Sea Point',loss:5.8},{zone:'Mitchells Pl',loss:8.1},{zone:'Paarl',loss:7.2}],
  GAUTENG:       [{zone:'Sandton',loss:8.2},{zone:'Soweto',loss:14.7},{zone:'Midrand',loss:11.3},{zone:'Germiston',loss:18.9}],
  KWAZULU_NATAL: [{zone:'Durban CBD',loss:11.4},{zone:'Pinetown',loss:13.8},{zone:'Umhlanga',loss:9.2},{zone:'Pietermaritzburg',loss:16.1}],
}

// ─── Asset inventory ────────────────────────────────────────────────────────────
export const assetInventoryByZone = {
  ALL: [
    {id:'ASSET-001',name:'Smart Meter',       category:'Metering',      zone:'All',              count:2847,active:2694,failed:153,uptime:94.6},
    {id:'ASSET-002',name:'Transformer (11kV)',category:'Network',       zone:'All',              count:48,  active:45,  failed:3,  uptime:93.8},
    {id:'ASSET-003',name:'Feeder',            category:'Network',       zone:'All',              count:24,  active:23,  failed:1,  uptime:95.8},
    {id:'ASSET-004',name:'DCU',               category:'Communication', zone:'All',              count:312, active:298, failed:14, uptime:95.5},
    {id:'ASSET-005',name:'Solar PV System',   category:'DER',           zone:'WC/GP',            count:5,   active:5,   failed:0,  uptime:100 },
    {id:'ASSET-006',name:'Battery System',    category:'DER',           zone:'WC/GP/KZN',        count:3,   active:3,   failed:0,  uptime:100 },
    {id:'ASSET-007',name:'EV Charger',        category:'DER',           zone:'Multiple',         count:14,  active:13,  failed:1,  uptime:92.9},
    {id:'ASSET-008',name:'Env Sensor',        category:'Monitoring',    zone:'All',              count:96,  active:91,  failed:5,  uptime:94.8},
  ],
  WESTERN_CAPE: [
    {id:'ASSET-001',name:'Smart Meter',       category:'Metering',      zone:'Western Cape',     count:842, active:824, failed:18, uptime:97.9},
    {id:'ASSET-002',name:'Transformer (11kV)',category:'Network',       zone:'Western Cape',     count:14,  active:14,  failed:0,  uptime:100 },
    {id:'ASSET-003',name:'Feeder',            category:'Network',       zone:'Western Cape',     count:7,   active:7,   failed:0,  uptime:100 },
    {id:'ASSET-005',name:'Solar PV System',   category:'DER',           zone:'Bellville/Sea Pt', count:2,   active:2,   failed:0,  uptime:100 },
    {id:'ASSET-006',name:'Battery System',    category:'DER',           zone:'Bellville',        count:1,   active:1,   failed:0,  uptime:100 },
  ],
  GAUTENG: [
    {id:'ASSET-001',name:'Smart Meter',       category:'Metering',      zone:'Gauteng',          count:1482,active:1387,failed:95, uptime:93.6},
    {id:'ASSET-002',name:'Transformer (11kV)',category:'Network',       zone:'Gauteng',          count:24,  active:22,  failed:2,  uptime:91.7},
    {id:'ASSET-003',name:'Feeder',            category:'Network',       zone:'Gauteng',          count:12,  active:11,  failed:1,  uptime:91.7},
    {id:'ASSET-007',name:'EV Charger',        category:'DER',           zone:'Sandton/Midrand',  count:8,   active:7,   failed:1,  uptime:87.5},
  ],
  KWAZULU_NATAL: [
    {id:'ASSET-001',name:'Smart Meter',       category:'Metering',      zone:'KwaZulu-Natal',    count:618, active:564, failed:54, uptime:91.3},
    {id:'ASSET-002',name:'Transformer (11kV)',category:'Network',       zone:'KwaZulu-Natal',    count:12,  active:11,  failed:1,  uptime:91.7},
    {id:'ASSET-005',name:'Solar PV System',   category:'DER',           zone:'Durban CBD',       count:1,   active:1,   failed:0,  uptime:100 },
    {id:'ASSET-006',name:'Battery System',    category:'DER',           zone:'Pinetown',         count:1,   active:1,   failed:0,  uptime:100 },
  ],
}

// ─── Zone breakdown (for drilldown panels) ────────────────────────────────────
export const zoneBreakdownByZone = {
  ALL:           [{zone:'Sandton',activeMeters:97.2,load:74.1,alarms:4,loss:8.2,outages:0},{zone:'Soweto',activeMeters:91.4,load:86.3,alarms:8,loss:14.7,outages:1},{zone:'Midrand',activeMeters:94.8,load:71.2,alarms:3,loss:11.3,outages:0},{zone:'Bellville',activeMeters:98.1,load:58.4,alarms:2,loss:6.4,outages:0},{zone:'Germiston',activeMeters:89.7,load:93.8,alarms:9,loss:18.9,outages:2}],
  WESTERN_CAPE:  [{zone:'Bellville',activeMeters:98.1,load:58.4,alarms:2,loss:6.4,outages:0},{zone:'Sea Point',activeMeters:99.2,load:52.1,alarms:1,loss:5.8,outages:0},{zone:'Mitchells Pl',activeMeters:96.4,load:68.2,alarms:3,loss:8.1,outages:0},{zone:'Paarl',activeMeters:97.8,load:61.7,alarms:1,loss:7.2,outages:0}],
  GAUTENG:       [{zone:'Sandton',activeMeters:97.2,load:74.1,alarms:4,loss:8.2,outages:0},{zone:'Soweto',activeMeters:91.4,load:86.3,alarms:8,loss:14.7,outages:1},{zone:'Midrand',activeMeters:94.8,load:71.2,alarms:3,loss:11.3,outages:0},{zone:'Germiston',activeMeters:89.7,load:93.8,alarms:9,loss:18.9,outages:2}],
  KWAZULU_NATAL: [{zone:'Durban CBD',activeMeters:92.4,load:79.8,alarms:5,loss:11.4,outages:1},{zone:'Pinetown',activeMeters:90.8,load:74.2,alarms:3,loss:13.8,outages:0},{zone:'Umhlanga',activeMeters:94.1,load:68.3,alarms:1,loss:9.2,outages:0},{zone:'Pietermaritzburg',activeMeters:88.6,load:82.7,alarms:4,loss:16.1,outages:1}],
}

// ─── AI advisories ─────────────────────────────────────────────────────────────
export const aiAdvisoriesByZone = {
  controlTower: {
    ALL: [
      { id:'AI-CT-001', title:'Feeder Overload Prediction', summary:'FDR-GER-03 projected to exceed 95% capacity in 2.4 hours based on historical load curve.', confidence:88, severity:'High', inputs:['Current load: 87.4%','Load growth: +1.2%/hr','Temp: 32°C'], logic:'LSTM model trained on 18 months of feeder data.', actions:['Initiate load shedding on FDR-GER-03','Transfer 12 MW to FDR-GER-01','Alert on-call crew for Germiston'] },
      { id:'AI-CT-002', title:'Theft-Prone Zone Detected', summary:'Soweto Zone C shows 18.9% energy loss vs 6.4% average — elevated theft probability (74%).', confidence:74, severity:'Medium', inputs:['Zone loss: 18.9%','Billing mismatch: 14 meters'], logic:'Gradient boosted classifier using loss ratio and tamper history.', actions:['Deploy field team for 14 flagged meters','Enable remote load limiting'] },
      { id:'AI-CT-003', title:'Cluster Outage Risk', summary:'TXR-SOW-02 at 108% load with 89°C — cluster outage probability 62% in 3 hours.', confidence:62, severity:'Critical', inputs:['Load: 108%','Temp: 89°C','Cooling: Degraded'], logic:'Random forest on transformer health signals.', actions:['Reduce load on TXR-SOW-02','Enable bypass to TXR-SOW-01'] },
    ],
    WESTERN_CAPE: [
      { id:'AI-WC-001', title:'Solar Export Opportunity', summary:'Bellville feeder has 22 MW headroom — optimal for solar export scheduling 10:00–15:00.', confidence:91, severity:'Low', inputs:['Headroom: 22 MW','Solar forecast: 94%','Load: 58.4%'], logic:'Solar generation forecast combined with load profile.', actions:['Schedule inverter export window','Notify BESS operator'] },
      { id:'AI-WC-002', title:'Off-Peak EV Window', summary:'Sea Point feeder load drops to 38% at 02:00–05:00 — optimal EV charging window.', confidence:87, severity:'Low', inputs:['Min load: 38%','EV registered: 142'], logic:'Load forecasting with EV pattern matching.', actions:['Push smart charging schedule to EV fleet'] },
      { id:'AI-WC-003', title:'Paarl Reverse Flow Risk', summary:'High solar penetration in Paarl may cause reverse power flow after 11:00.', confidence:76, severity:'Medium', inputs:['Solar PV: 94%','Load: 51.2%'], logic:'Reverse flow detection from feeder current sensors.', actions:['Monitor FDR-PAA-01 protection relays','Prepare tap changer adjustment'] },
    ],
    GAUTENG: [
      { id:'AI-GP-001', title:'Feeder Overload Prediction', summary:'FDR-GER-03 projected to exceed 95% capacity in 2.4 hours.', confidence:88, severity:'High', inputs:['Current load: 87.4%','Growth: +1.2%/hr'], logic:'Time-series LSTM model.', actions:['Initiate load shedding on FDR-GER-03','Alert Germiston crew'] },
      { id:'AI-GP-002', title:'Theft-Prone Zone Detected', summary:'Soweto Zone C: 18.9% loss vs 11.8% average — elevated theft risk (74%).', confidence:74, severity:'Medium', inputs:['Loss: 18.9%','Tamper events: 3'], logic:'Gradient boosted classifier.', actions:['Deploy field team','Escalate to Revenue Protection'] },
      { id:'AI-GP-003', title:'Cluster Outage Risk', summary:'TXR-SOW-02 at 108% load with 89°C operating temperature.', confidence:62, severity:'Critical', inputs:['Load: 108%','Temp: 89°C'], logic:'Random forest on health signals.', actions:['Reduce load immediately','Dispatch technician'] },
    ],
    KWAZULU_NATAL: [
      { id:'AI-KZN-001', title:'High Load Warning — Durban CBD', summary:'TXR-DBN-01 at 82% and rising — projected to hit 90% by 18:00.', confidence:83, severity:'High', inputs:['Current load: 82%','Growth: +1.4%/hr'], logic:'LSTM load forecasting on Durban CBD feeder data.', actions:['Prepare load transfer to FDR-DBN-02','Alert Durban control room'] },
      { id:'AI-KZN-002', title:'Pinetown Energy Loss', summary:'Pinetown Zone shows 13.8% energy loss — above 11.8% provincial average.', confidence:71, severity:'Medium', inputs:['Loss: 13.8%','Avg: 11.8%'], logic:'Loss analysis with billing reconciliation.', actions:['Schedule field audit','Review meter read accuracy'] },
      { id:'AI-KZN-003', title:'Battery Charge Opportunity', summary:'Pinetown BESS at 55% SOC — wind forecast suggests grid import dip at 03:00–06:00.', confidence:79, severity:'Low', inputs:['SOC: 55%','Import forecast: low'], logic:'Grid price + renewable forecasting.', actions:['Schedule BESS charge cycle 03:00–06:00'] },
    ],
  },
}

// ─── Hook: returns all data filtered for current zone ──────────────────────────
export function useZoneData() {
  const { selectedZone } = useZone()

  return useMemo(() => ({
    zone: selectedZone,
    kpis:               kpisByZone[selectedZone]          ?? kpisByZone.ALL,
    loadTimeSeries:     loadTimeSeriesByZone[selectedZone] ?? loadTimeSeriesByZone.ALL,
    voltageProfile:     voltageProfileByZone[selectedZone] ?? voltageProfileByZone.ALL,
    metersData:         metersByZone[selectedZone]         ?? metersByZone.ALL,
    transformersData:   transformersByZone[selectedZone]   ?? transformersByZone.ALL,
    alertsData:         alertsByZone[selectedZone]         ?? alertsByZone.ALL,
    alertsByCategory:   alertsByCategoryByZone[selectedZone] ?? alertsByCategoryByZone.ALL,
    derAssets:          derByZone[selectedZone]            ?? derByZone.ALL,
    monthlyConsumption: monthlyConsumptionByZone[selectedZone] ?? monthlyConsumptionByZone.ALL,
    lossByZone:         lossByZoneData[selectedZone]       ?? lossByZoneData.ALL,
    assetInventory:     assetInventoryByZone[selectedZone] ?? assetInventoryByZone.ALL,
    zoneBreakdown:      zoneBreakdownByZone[selectedZone]  ?? zoneBreakdownByZone.ALL,
    aiAdvisories: {
      controlTower:   aiAdvisoriesByZone.controlTower[selectedZone]   ?? aiAdvisoriesByZone.controlTower.ALL,
    },
  }), [selectedZone])
}
