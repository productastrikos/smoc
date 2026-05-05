/**
 * SMOCDashboard.standalone.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * SINGLE FILE — South Africa Smart Meter Operation Center Digital Twin.
 * Copy this one file into any React project and render:
 *
 *   import SMOCDashboard from './SMOCDashboard.standalone';
 *   <SMOCDashboard />
 *
 * Required peer dependencies (must be installed in the host project):
 *   npm install react react-dom react-leaflet leaflet recharts
 *   npm install @types/leaflet
 *
 * Leaflet CSS must also be available. Either import it in your entry point:
 *   import 'leaflet/dist/leaflet.css';
 * or it will be injected automatically by this file via a <style> tag.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  useState, useEffect, useCallback, useRef, type CSSProperties,
} from 'react';
import {
  MapContainer, TileLayer, ZoomControl,
  Polyline, CircleMarker, Polygon,
  Tooltip, useMap,
} from 'react-leaflet';
import {
  LineChart, Line, XAxis, YAxis,
  Tooltip as RechartTooltip, ResponsiveContainer,
} from 'recharts';
import { useZone, REGION_TO_ZONE, ZONES } from '../contexts/ZoneContext';

// ─────────────────────────────────────────────────────────────────────────────
// 1. CSS INJECTION
// ─────────────────────────────────────────────────────────────────────────────

const INJECTED_CSS = `
/* Leaflet base */
.leaflet-container{height:100%;width:100%;background:#e8e8e8}
.leaflet-control-attribution{background:rgba(255,255,255,.85)!important;color:#64748b!important;font-size:10px!important}
.leaflet-control-attribution a{color:#3B82F6!important}
.leaflet-control-zoom a{background:#fff!important;color:#374151!important;border-color:#d1d5db!important}
.leaflet-control-zoom a:hover{background:#f3f4f6!important}
.leaflet-tooltip{background:rgba(17,28,54,.97)!important;border:1px solid #1F2A44!important;color:#e2e8f0!important;font-size:11px!important;border-radius:4px!important;box-shadow:0 2px 8px rgba(0,0,0,.4)!important}
.leaflet-tooltip::before{display:none!important}
/* Fix Tailwind Preflight overriding Leaflet tile positioning and sizing */
.leaflet-tile{position:absolute!important;left:0;top:0;max-width:none!important;max-height:none!important;width:256px;height:256px}
.leaflet-pane{position:absolute!important}
.leaflet-map-pane{left:0;top:0}
/* Restore pointer-events on interactive SVG paths (SVG container has pointer-events=none by default) */
.leaflet-pane > svg path.leaflet-interactive,.leaflet-image-layer.leaflet-interactive path{pointer-events:visiblePainted!important;pointer-events:auto!important}
.leaflet-interactive{cursor:pointer!important}
/* Animations */
@keyframes smoc-blink{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes smoc-pulse{0%,100%{opacity:1}50%{opacity:.6}}
@keyframes smoc-ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
`;

function injectCSS() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('smoc-standalone-css')) return;
  const s = document.createElement('style');
  s.id = 'smoc-standalone-css';
  s.textContent = INJECTED_CSS;
  document.head.appendChild(s);
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. TYPES
// ─────────────────────────────────────────────────────────────────────────────

type AssetStatus = 'normal' | 'warning' | 'critical' | 'offline';
type DERType     = 'solar' | 'ev' | 'bess' | 'microgrid';
type SensorType  = 'temperature' | 'smoke' | 'water';
type ScenarioType = 'none' | 'solar_overvoltage' | 'ev_load' | 'reverse_flow' | 'fault_outage';

interface Feeder      { id:string; name:string; coordinates:[number,number][]; voltageKV:number; loadPercent:number; status:AssetStatus; province:string }
interface Transformer { id:string; name:string; lat:number; lng:number; feederId:string; capacityKVA:number; loadPercent:number; voltageV:number; currentA:number; status:AssetStatus; customers:number; province:string }
interface Meter       { id:string; name:string; lat:number; lng:number; transformerId:string; consumptionKWh:number; voltageV:number; status:AssetStatus; online:boolean; lastReading:string; ntlFlag:boolean }
interface DERAsset    { id:string; name:string; lat:number; lng:number; type:DERType; capacityKW:number; outputKW:number; status:AssetStatus }
interface SensorAsset { id:string; name:string; lat:number; lng:number; type:SensorType; value:number; unit:string; status:AssetStatus }
interface Alert       { id:string; assetId:string; assetName:string; message:string; severity:AssetStatus; timestamp:string }

type SelectedAsset =
  | { kind:'feeder';      data:Feeder }
  | { kind:'transformer'; data:Transformer }
  | { kind:'meter';       data:Meter }
  | { kind:'der';         data:DERAsset }
  | { kind:'sensor';      data:SensorAsset }
  | null;

interface LayerState { network:boolean; alerts:boolean; outage:boolean; consumption:boolean; ntl:boolean; der:boolean; sensors:boolean; ami:boolean; heatmap:boolean }
interface LiveData   { feeders:Feeder[]; transformers:Transformer[]; meters:Meter[]; derAssets:DERAsset[]; sensors:SensorAsset[]; alerts:Alert[]; tick:number }

interface RegionKPIs { meters:number; avgLoad:number; criticalAlerts:number; derOutputKW:number }
interface Region     { id:string; name:string; center:[number,number]; zoomTarget:number; color:string; coordinates:[number,number][]; kpis:RegionKPIs }
interface DrillDownTarget { center:[number,number]; zoom:number; name:string }
interface FlyTarget       { center:[number,number]; zoom:number }

// ─────────────────────────────────────────────────────────────────────────────
// 3. MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────

const FEEDERS: Feeder[] = [
  // ── GAUTENG ──
  { id:'f1', name:'Feeder Pretoria–Sandton Trunk', voltageKV:22, loadPercent:72, status:'normal', province:'Gauteng',
    coordinates:[[-25.745,28.188],[-25.785,28.190],[-25.835,28.193],[-25.885,28.190],[-25.935,28.172],[-25.975,28.148],[-26.020,28.118],[-26.060,28.090],[-26.107,28.056]] },
  { id:'f2', name:'Feeder Sandton–Soweto', voltageKV:11, loadPercent:95, status:'critical', province:'Gauteng',
    coordinates:[[-26.107,28.056],[-26.118,28.052],[-26.132,28.046],[-26.148,28.043],[-26.168,28.042],[-26.184,28.040],[-26.204,28.040],[-26.225,28.032],[-26.242,28.012],[-26.258,27.988],[-26.268,27.958],[-26.278,27.928]] },
  { id:'f3', name:'Feeder East Rand Loop', voltageKV:11, loadPercent:68, status:'normal', province:'Gauteng',
    coordinates:[[-26.107,28.056],[-26.117,28.078],[-26.133,28.102],[-26.150,28.125],[-26.165,28.148],[-26.183,28.168],[-26.200,28.185],[-26.210,28.200],[-26.213,28.252]] },
  { id:'f4', name:'Feeder JHB–Diepkloof Ring', voltageKV:11, loadPercent:80, status:'warning', province:'Gauteng',
    coordinates:[[-26.204,28.040],[-26.215,28.018],[-26.232,27.998],[-26.248,27.975],[-26.260,27.952],[-26.270,27.932],[-26.278,27.912]] },
  { id:'f5', name:'Feeder Pretoria East Spur', voltageKV:22, loadPercent:61, status:'normal', province:'Gauteng',
    coordinates:[[-25.745,28.188],[-25.742,28.210],[-25.738,28.232],[-25.732,28.255],[-25.728,28.278],[-25.735,28.302],[-25.748,28.328],[-25.758,28.352]] },
  // ── WESTERN CAPE ──
  { id:'f6', name:'Feeder Atlantic Seaboard', voltageKV:11, loadPercent:55, status:'normal', province:'Western Cape',
    coordinates:[[-33.930,18.420],[-33.922,18.415],[-33.913,18.410],[-33.910,18.402],[-33.912,18.392],[-33.916,18.380],[-33.924,18.372],[-33.935,18.365],[-33.950,18.363]] },
  { id:'f7', name:'Feeder Southern Suburbs', voltageKV:11, loadPercent:58, status:'normal', province:'Western Cape',
    coordinates:[[-33.930,18.420],[-33.932,18.432],[-33.936,18.442],[-33.940,18.450],[-33.948,18.458],[-33.958,18.462],[-33.969,18.465],[-33.980,18.462],[-33.993,18.462],[-34.005,18.458]] },
  { id:'f8', name:'Feeder Cape Flats Corridor', voltageKV:11, loadPercent:74, status:'warning', province:'Western Cape',
    coordinates:[[-33.930,18.420],[-33.933,18.438],[-33.938,18.453],[-33.945,18.468],[-33.952,18.482],[-33.958,18.498],[-33.968,18.515],[-33.978,18.532],[-33.990,18.548],[-34.005,18.572],[-34.018,18.600],[-34.032,18.632]] },
  { id:'f9', name:'Feeder Bellville N1 Trunk', voltageKV:22, loadPercent:62, status:'normal', province:'Western Cape',
    coordinates:[[-33.930,18.420],[-33.925,18.440],[-33.918,18.458],[-33.910,18.475],[-33.905,18.492],[-33.900,18.510],[-33.898,18.528],[-33.898,18.548],[-33.900,18.570],[-33.903,18.595],[-33.900,18.628]] },
  // ── KWAZULU-NATAL ──
  { id:'f10', name:'Feeder Durban Coastal Trunk', voltageKV:22, loadPercent:83, status:'warning', province:'KwaZulu-Natal',
    coordinates:[[-29.730,31.080],[-29.755,31.065],[-29.778,31.052],[-29.800,31.042],[-29.820,31.035],[-29.840,31.025],[-29.857,31.021],[-29.875,31.018],[-29.898,31.008],[-29.928,30.995],[-29.955,30.980],[-29.972,30.972]] },
  { id:'f11', name:'Feeder Pinetown Inland', voltageKV:11, loadPercent:70, status:'normal', province:'KwaZulu-Natal',
    coordinates:[[-29.857,31.021],[-29.845,31.005],[-29.838,30.990],[-29.835,30.972],[-29.835,30.952],[-29.832,30.932],[-29.828,30.912],[-29.822,30.892],[-29.820,30.872]] },
  { id:'f12', name:'Feeder KwaMashu North', voltageKV:11, loadPercent:65, status:'normal', province:'KwaZulu-Natal',
    coordinates:[[-29.857,31.021],[-29.840,31.015],[-29.823,31.010],[-29.808,31.002],[-29.793,30.995],[-29.778,30.990],[-29.768,30.988]] },
  { id:'f13', name:'Feeder South Coast Spur', voltageKV:11, loadPercent:58, status:'normal', province:'KwaZulu-Natal',
    coordinates:[[-29.972,30.972],[-29.988,30.965],[-30.005,30.960],[-30.025,30.955],[-30.048,30.950]] },
];

const TRANSFORMERS: Transformer[] = [
  { id:'t1',  name:'TX Sandton Junction',   lat:-26.107, lng:28.056, feederId:'f1',  capacityKVA:500, loadPercent:78, voltageV:230, currentA:180, status:'warning',  customers:320, province:'Gauteng' },
  { id:'t2',  name:'TX JHB CBD',            lat:-26.204, lng:28.040, feederId:'f2',  capacityKVA:630, loadPercent:92, voltageV:215, currentA:220, status:'critical', customers:450, province:'Gauteng' },
  { id:'t3',  name:'TX Soweto Meadowlands', lat:-26.270, lng:27.932, feederId:'f4',  capacityKVA:400, loadPercent:85, voltageV:218, currentA:195, status:'warning',  customers:380, province:'Gauteng' },
  { id:'t4',  name:'TX Centurion',          lat:-25.835, lng:28.193, feederId:'f1',  capacityKVA:315, loadPercent:55, voltageV:232, currentA:110, status:'normal',   customers:210, province:'Gauteng' },
  { id:'t5',  name:'TX Pretoria Central',   lat:-25.745, lng:28.188, feederId:'f1',  capacityKVA:500, loadPercent:48, voltageV:233, currentA:95,  status:'normal',   customers:280, province:'Gauteng' },
  { id:'t6',  name:'TX Germiston',          lat:-26.210, lng:28.200, feederId:'f3',  capacityKVA:400, loadPercent:65, voltageV:229, currentA:152, status:'normal',   customers:295, province:'Gauteng' },
  { id:'t7',  name:'TX Cape Town CBD',      lat:-33.930, lng:18.420, feederId:'f6',  capacityKVA:630, loadPercent:52, voltageV:232, currentA:140, status:'normal',   customers:310, province:'Western Cape' },
  { id:'t8',  name:'TX Sea Point',          lat:-33.916, lng:18.380, feederId:'f6',  capacityKVA:315, loadPercent:48, voltageV:231, currentA:95,  status:'normal',   customers:180, province:'Western Cape' },
  { id:'t9',  name:'TX Claremont',          lat:-33.980, lng:18.462, feederId:'f7',  capacityKVA:400, loadPercent:60, voltageV:230, currentA:135, status:'normal',   customers:240, province:'Western Cape' },
  { id:'t10', name:'TX Athlone',            lat:-33.958, lng:18.498, feederId:'f8',  capacityKVA:400, loadPercent:75, voltageV:226, currentA:168, status:'warning',  customers:290, province:'Western Cape' },
  { id:'t11', name:"TX Mitchell's Plain",   lat:-34.018, lng:18.600, feederId:'f8',  capacityKVA:500, loadPercent:82, voltageV:223, currentA:190, status:'warning',  customers:360, province:'Western Cape' },
  { id:'t12', name:'TX Durban CBD',         lat:-29.857, lng:31.021, feederId:'f10', capacityKVA:630, loadPercent:88, voltageV:225, currentA:195, status:'warning',  customers:420, province:'KwaZulu-Natal' },
  { id:'t13', name:'TX Bluff',              lat:-29.972, lng:30.972, feederId:'f10', capacityKVA:315, loadPercent:62, voltageV:229, currentA:128, status:'normal',   customers:195, province:'KwaZulu-Natal' },
  { id:'t14', name:'TX Pinetown',           lat:-29.820, lng:30.872, feederId:'f11', capacityKVA:400, loadPercent:70, voltageV:228, currentA:152, status:'normal',   customers:235, province:'KwaZulu-Natal' },
  { id:'t15', name:'TX Umhlanga',           lat:-29.730, lng:31.080, feederId:'f10', capacityKVA:315, loadPercent:55, voltageV:231, currentA:102, status:'normal',   customers:165, province:'KwaZulu-Natal' },
];

const METERS: Meter[] = [
  { id:'m1',  name:'Meter Sandton-001',    lat:-26.110, lng:28.060, transformerId:'t1',  consumptionKWh:320,  voltageV:229, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m2',  name:'Meter Sandton-002',    lat:-26.105, lng:28.052, transformerId:'t1',  consumptionKWh:840,  voltageV:223, status:'warning',  online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m3',  name:'Meter JHB-CBD-001',    lat:-26.207, lng:28.042, transformerId:'t2',  consumptionKWh:1200, voltageV:210, status:'critical', online:true,  lastReading:'2026-05-02T07:45', ntlFlag:true  },
  { id:'m4',  name:'Meter JHB-CBD-002',    lat:-26.200, lng:28.038, transformerId:'t2',  consumptionKWh:950,  voltageV:208, status:'critical', online:false, lastReading:'2026-05-02T06:30', ntlFlag:true  },
  { id:'m5',  name:'Meter Soweto-001',     lat:-26.272, lng:27.935, transformerId:'t3',  consumptionKWh:680,  voltageV:217, status:'warning',  online:true,  lastReading:'2026-05-02T07:55', ntlFlag:false },
  { id:'m6',  name:'Meter Centurion-001',  lat:-25.838, lng:28.196, transformerId:'t4',  consumptionKWh:290,  voltageV:232, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m7',  name:'Meter Pretoria-001',   lat:-25.748, lng:28.185, transformerId:'t5',  consumptionKWh:170,  voltageV:233, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m8',  name:'Meter Germiston-001',  lat:-26.213, lng:28.202, transformerId:'t6',  consumptionKWh:410,  voltageV:229, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m9',  name:'Meter CT-CBD-001',     lat:-33.932, lng:18.422, transformerId:'t7',  consumptionKWh:210,  voltageV:231, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m10', name:'Meter CT-CBD-002',     lat:-33.928, lng:18.418, transformerId:'t7',  consumptionKWh:540,  voltageV:232, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m11', name:'Meter Sea-Point-001',  lat:-33.918, lng:18.382, transformerId:'t8',  consumptionKWh:280,  voltageV:231, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m12', name:'Meter Claremont-001',  lat:-33.982, lng:18.464, transformerId:'t9',  consumptionKWh:360,  voltageV:230, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m13', name:'Meter Athlone-001',    lat:-33.960, lng:18.500, transformerId:'t10', consumptionKWh:720,  voltageV:225, status:'warning',  online:true,  lastReading:'2026-05-02T07:50', ntlFlag:false },
  { id:'m14', name:'Meter MitchPlain-001', lat:-34.020, lng:18.602, transformerId:'t11', consumptionKWh:880,  voltageV:222, status:'warning',  online:true,  lastReading:'2026-05-02T07:48', ntlFlag:true  },
  { id:'m15', name:'Meter Durban-CBD-001', lat:-29.860, lng:31.023, transformerId:'t12', consumptionKWh:780,  voltageV:224, status:'warning',  online:true,  lastReading:'2026-05-02T07:55', ntlFlag:false },
  { id:'m16', name:'Meter Durban-CBD-002', lat:-29.855, lng:31.018, transformerId:'t12', consumptionKWh:490,  voltageV:225, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m17', name:'Meter Bluff-001',      lat:-29.975, lng:30.974, transformerId:'t13', consumptionKWh:340,  voltageV:228, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m18', name:'Meter Pinetown-001',   lat:-29.822, lng:30.874, transformerId:'t14', consumptionKWh:560,  voltageV:227, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
  { id:'m19', name:'Meter Umhlanga-001',   lat:-29.732, lng:31.082, transformerId:'t15', consumptionKWh:220,  voltageV:231, status:'normal',   online:true,  lastReading:'2026-05-02T08:00', ntlFlag:false },
];

const DER_ASSETS: DERAsset[] = [
  { id:'d1',  name:'Solar Farm Midrand',    lat:-25.975, lng:28.148, type:'solar',     capacityKW:500, outputKW:420, status:'warning'  },
  { id:'d2',  name:'EV Hub Sandton',        lat:-26.100, lng:28.065, type:'ev',        capacityKW:150, outputKW:132, status:'warning'  },
  { id:'d3',  name:'BESS JHB CBD',          lat:-26.196, lng:28.043, type:'bess',      capacityKW:200, outputKW:85,  status:'normal'   },
  { id:'d4',  name:'Microgrid Soweto',      lat:-26.262, lng:27.942, type:'microgrid', capacityKW:300, outputKW:240, status:'normal'   },
  { id:'d5',  name:'Solar Farm Bellville',  lat:-33.900, lng:18.570, type:'solar',     capacityKW:600, outputKW:575, status:'critical' },
  { id:'d6',  name:'EV Hub V&A Waterfront', lat:-33.904, lng:18.418, type:'ev',        capacityKW:120, outputKW:98,  status:'normal'   },
  { id:'d7',  name:'BESS Claremont',        lat:-33.977, lng:18.458, type:'bess',      capacityKW:180, outputKW:120, status:'normal'   },
  { id:'d8',  name:'Solar Farm Umhlanga',   lat:-29.738, lng:31.075, type:'solar',     capacityKW:400, outputKW:365, status:'normal'   },
  { id:'d9',  name:'EV Hub Durban CBD',     lat:-29.852, lng:31.028, type:'ev',        capacityKW:100, outputKW:88,  status:'warning'  },
  { id:'d10', name:'BESS Pinetown',         lat:-29.825, lng:30.878, type:'bess',      capacityKW:160, outputKW:95,  status:'normal'   },
];

const SENSORS: SensorAsset[] = [
  { id:'s1', name:'Temp Sensor Sandton',       lat:-26.109, lng:28.054, type:'temperature', value:72,  unit:'°C',  status:'warning'  },
  { id:'s2', name:'Smoke Sensor Soweto',        lat:-26.268, lng:27.936, type:'smoke',       value:3,   unit:'ppm', status:'critical' },
  { id:'s3', name:'Water Sensor Pretoria',      lat:-25.748, lng:28.185, type:'water',       value:0.2, unit:'m',   status:'normal'   },
  { id:'s4', name:'Temp Sensor Sea Point',      lat:-33.913, lng:18.383, type:'temperature', value:58,  unit:'°C',  status:'normal'   },
  { id:'s5', name:'Water Sensor MitchPlain',    lat:-34.016, lng:18.597, type:'water',       value:0.6, unit:'m',   status:'warning'  },
  { id:'s6', name:'Smoke Sensor Athlone',       lat:-33.955, lng:18.495, type:'smoke',       value:1,   unit:'ppm', status:'normal'   },
  { id:'s7', name:'Temp Sensor Durban CBD',     lat:-29.854, lng:31.017, type:'temperature', value:68,  unit:'°C',  status:'warning'  },
  { id:'s8', name:'Water Sensor Pinetown',      lat:-29.818, lng:30.870, type:'water',       value:0.8, unit:'m',   status:'warning'  },
];

const ALERTS: Alert[] = [
  { id:'a1',  assetId:'t2',  assetName:'TX JHB CBD',           message:'Transformer overload at 92% — critical',          severity:'critical', timestamp:'08:14' },
  { id:'a2',  assetId:'m3',  assetName:'Meter JHB-CBD-001',    message:'Non-technical loss detected — possible theft',     severity:'critical', timestamp:'08:10' },
  { id:'a3',  assetId:'d1',  assetName:'Solar Farm Midrand',   message:'Solar overvoltage — inverter curtailment active',  severity:'warning',  timestamp:'08:05' },
  { id:'a4',  assetId:'d2',  assetName:'EV Hub Sandton',       message:'EV charging load spike — demand 132 kW',          severity:'warning',  timestamp:'07:58' },
  { id:'a5',  assetId:'f2',  assetName:'Feeder Sandton–Soweto',message:'Feeder overloaded at 95% — isolate recommended',  severity:'critical', timestamp:'07:50' },
  { id:'a6',  assetId:'d5',  assetName:'Solar Farm Bellville', message:'Reverse power flow on Bellville feeder',          severity:'critical', timestamp:'07:45' },
  { id:'a7',  assetId:'s2',  assetName:'Smoke Sensor Soweto',  message:'Smoke detected near TX Soweto — inspect now',     severity:'critical', timestamp:'07:40' },
  { id:'a8',  assetId:'t12', assetName:'TX Durban CBD',        message:'Load at 88% — approaching threshold',             severity:'warning',  timestamp:'07:35' },
  { id:'a9',  assetId:'t11', assetName:"TX Mitchell's Plain",  message:'Load at 82% — demand increasing',                 severity:'warning',  timestamp:'07:28' },
  { id:'a10', assetId:'s8',  assetName:'Water Sensor Pinetown',message:'High water level near substation — flooding risk',severity:'warning',  timestamp:'07:20' },
];

const REGIONS: Region[] = [
  { id:'western-cape', name:'Western Cape', center:[-33.92,18.55], zoomTarget:9, color:'#3b82f6',
    coordinates:[[-33.30,18.22],[-33.28,18.70],[-33.55,19.10],[-34.25,18.95],[-34.50,18.55],[-34.20,18.00],[-33.72,17.88],[-33.42,17.95],[-33.30,18.22]],
    kpis:{ meters:142, avgLoad:63, criticalAlerts:1, derOutputKW:480 } },
  { id:'gauteng', name:'Gauteng', center:[-26.12,28.05], zoomTarget:9, color:'#f97316',
    coordinates:[[-25.55,27.50],[-25.58,28.00],[-25.68,28.68],[-26.20,28.80],[-26.55,28.72],[-26.78,28.15],[-26.50,27.42],[-25.88,27.35],[-25.55,27.50]],
    kpis:{ meters:318, avgLoad:78, criticalAlerts:3, derOutputKW:920 } },
  { id:'kwazulu-natal', name:'KwaZulu-Natal', center:[-29.85,30.92], zoomTarget:9, color:'#16a34a',
    coordinates:[[-29.28,30.52],[-29.35,31.00],[-29.45,31.30],[-30.05,31.38],[-30.45,31.32],[-30.58,30.78],[-30.22,30.32],[-29.60,30.28],[-29.28,30.52]],
    kpis:{ meters:205, avgLoad:71, criticalAlerts:2, derOutputKW:650 } },
];

const SA_CENTER: [number, number] = [-30.5595, 22.9375];
const SA_DEFAULT_ZOOM = 6;
const CARTO_TILE_URL = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const CARTO_ATTRIBUTION = '&copy; OpenStreetMap contributors &copy; CARTO';

// ─────────────────────────────────────────────────────────────────────────────
// 4. SIMULATION HOOK
// ─────────────────────────────────────────────────────────────────────────────

function jitter(v: number, pct = 0.03) { return +(v * (1 + (Math.random() - 0.5) * pct)).toFixed(1); }
function statusFromLoad(l: number): AssetStatus { return l >= 90 ? 'critical' : l >= 75 ? 'warning' : 'normal'; }

function useSMOCStore() {
  const [layers, setLayers] = useState<LayerState>({ network:true, alerts:true, outage:false, consumption:false, ntl:false, der:true, sensors:false, ami:false, heatmap:false });
  const toggleLayer = useCallback((key: keyof LayerState) => setLayers(p => ({ ...p, [key]: !p[key] })), []);

  const [scenario, setScenario] = useState<ScenarioType>('none');
  const [selectedAsset, setSelectedAsset] = useState<SelectedAsset>(null);

  const [liveData, setLiveData] = useState<LiveData>({ feeders:FEEDERS, transformers:TRANSFORMERS, meters:METERS, derAssets:DER_ASSETS, sensors:SENSORS, alerts:ALERTS, tick:0 });
  const scenarioRef = useRef(scenario);
  scenarioRef.current = scenario;

  useEffect(() => {
    const id = setInterval(() => {
      setLiveData(prev => {
        const sc = scenarioRef.current;
        const feeders = prev.feeders.map(f => {
          let load = jitter(f.loadPercent, 0.04);
          if (sc === 'ev_load'     && f.id === 'f2') load = Math.min(100, load + 8);
          if (sc === 'reverse_flow'&& f.id === 'f5') load = Math.min(100, load + 15);
          if (sc === 'fault_outage'&& f.id === 'f2') load = 0;
          return { ...f, loadPercent: load, status: statusFromLoad(load) };
        });
        const transformers = prev.transformers.map(t => {
          let load = jitter(t.loadPercent, 0.05), voltage = jitter(t.voltageV, 0.02), current = jitter(t.currentA, 0.04);
          if (sc === 'solar_overvoltage' && t.id === 't1') { voltage = Math.min(260, voltage + 10); load = Math.min(100, load + 5); }
          if (sc === 'ev_load'           && t.id === 't2') { load = Math.min(100, load + 12); current = Math.min(300, current + 30); }
          if (sc === 'fault_outage'      && t.id === 't2') { load = 0; voltage = 0; current = 0; }
          return { ...t, loadPercent: load, voltageV: voltage, currentA: current, status: statusFromLoad(load) };
        });
        const derAssets = prev.derAssets.map(d => {
          let output = jitter(d.outputKW, 0.05);
          if (sc === 'solar_overvoltage' && d.type === 'solar') output = Math.max(0, output - 50);
          if (sc === 'ev_load'           && d.type === 'ev')    output = Math.min(d.capacityKW, output + 20);
          return { ...d, outputKW: Math.max(0, Math.min(d.capacityKW, output)) };
        });
        return { ...prev, feeders, transformers, derAssets, tick: prev.tick + 1 };
      });
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const kpis = {
    totalMeters:    liveData.meters.length,
    onlineMeters:   liveData.meters.filter(m => m.online).length,
    criticalAlerts: liveData.alerts.filter(a => a.severity === 'critical').length,
    warningAlerts:  liveData.alerts.filter(a => a.severity === 'warning').length,
    avgLoad:       +(liveData.transformers.reduce((s, t) => s + t.loadPercent, 0) / liveData.transformers.length).toFixed(1),
    ntlFlags:       liveData.meters.filter(m => m.ntlFlag).length,
    totalDerKW:    +liveData.derAssets.reduce((s, d) => s + d.outputKW, 0).toFixed(0),
  };

  return { layers, toggleLayer, scenario, setScenario, selectedAsset, setSelectedAsset, liveData, kpis };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. COLOUR CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_COLOR: Record<string, string> = { normal:'#22C55E', warning:'#F59E0B', critical:'#EF4444', offline:'#6b7280' };
const DER_COLOR:    Record<string, string> = { solar:'#F59E0B', ev:'#3B82F6', bess:'#8B5CF6', microgrid:'#06B6D4' };
const SENSOR_COLOR: Record<string, string> = { temperature:'#F97316', smoke:'#EF4444', water:'#06B6D4' };
const SEV_COLOR:    Record<string, string> = { critical:'#EF4444', warning:'#F59E0B', normal:'#22C55E' };

// ─────────────────────────────────────────────────────────────────────────────
// 6. SUB-COMPONENTS (all inline, no external files)
// ─────────────────────────────────────────────────────────────────────────────

// ── KPI Strip ──────────────────────────────────────────────────────────────
function KPIStrip({ totalMeters, onlineMeters, criticalAlerts, warningAlerts, avgLoad, ntlFlags, totalDerKW, tick }:
  { totalMeters:number; onlineMeters:number; criticalAlerts:number; warningAlerts:number; avgLoad:number; ntlFlags:number; totalDerKW:number; tick:number }) {
  const s: CSSProperties = { display:'flex', alignItems:'center', height:48, background:'#0F1A2E', borderBottom:'1px solid #1F2A44', padding:'0 16px', flexShrink:0, overflowX:'auto', gap:0, fontFamily:"'Inter','Segoe UI',system-ui,sans-serif" };
  const kpi = (label: string, value: string, color: string) => (
    <div key={label} style={{ display:'flex', flexDirection:'column', padding:'0 16px', borderRight:'1px solid #1F2A44', minWidth:90 }}>
      <span style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', color:'#64748b', textTransform:'uppercase' }}>{label}</span>
      <span style={{ fontSize:15, fontWeight:700, fontFamily:"'Courier New',monospace", color, lineHeight:1.2 }}>{value}</span>
    </div>
  );
  return (
    <div style={s}>
      {kpi('METERS ONLINE', `${onlineMeters}/${totalMeters}`, '#22C55E')}
      {kpi('AVG LOAD', `${avgLoad}%`, avgLoad > 85 ? '#EF4444' : avgLoad > 70 ? '#F59E0B' : '#22C55E')}
      {kpi('CRITICAL', String(criticalAlerts), '#EF4444')}
      {kpi('WARNINGS', String(warningAlerts), '#F59E0B')}
      {kpi('NTL FLAGS', String(ntlFlags), '#EF4444')}
      {kpi('DER OUTPUT', `${totalDerKW} kW`, '#8B5CF6')}
      <div style={{ display:'flex', alignItems:'center', gap:6, marginLeft:'auto', paddingLeft:16 }}>
        <span style={{ width:8, height:8, borderRadius:'50%', background:'#16a34a', display:'inline-block', animation:'smoc-blink 1.2s infinite' }} />
        <span style={{ fontSize:10, color:'#22C55E', letterSpacing:'0.06em', fontFamily:"'Courier New',monospace", whiteSpace:'nowrap' }}>LIVE · tick {tick}</span>
      </div>
    </div>
  );
}

// ── Layer Panel ─────────────────────────────────────────────────────────────
const LAYER_DEFS = [
  { key:'network'     as keyof LayerState, label:'Network',      icon:'🔌', color:'#58a6ff' },
  { key:'alerts'      as keyof LayerState, label:'Alerts',       icon:'🔔', color:'#f78166' },
  { key:'outage'      as keyof LayerState, label:'Outage Zones', icon:'⚡', color:'#ff7b72' },
  { key:'consumption' as keyof LayerState, label:'Consumption',  icon:'📊', color:'#ffa657' },
  { key:'ntl'         as keyof LayerState, label:'NTL / Theft',  icon:'🚨', color:'#ff4444' },
  { key:'der'         as keyof LayerState, label:'DER Assets',   icon:'☀️', color:'#3fb950' },
  { key:'sensors'     as keyof LayerState, label:'Sensors',      icon:'🌡️', color:'#d2a8ff' },
  { key:'ami'         as keyof LayerState, label:'AMI Data',     icon:'📡', color:'#79c0ff' },
  { key:'heatmap'     as keyof LayerState, label:'Heatmap',      icon:'🔥', color:'#ffa657' },
];

function LayerPanel({ layers, onToggle }: { layers: LayerState; onToggle: (k: keyof LayerState) => void }) {
  return (
    <div style={{ display:'flex', alignItems:'center', background:'#0F1A2E', borderTop:'1px solid #1F2A44', padding:'0 12px', height:44, flexShrink:0, overflowX:'auto', gap:4 }}>
      <span style={{ fontSize:9, fontWeight:700, letterSpacing:'0.12em', color:'#64748b', textTransform:'uppercase', whiteSpace:'nowrap', paddingRight:8, borderRight:'1px solid #1F2A44', marginRight:4 }}>LAYERS</span>
      {LAYER_DEFS.map(({ key, label, icon, color }) => (
        <button key={key} onClick={() => onToggle(key)}
          style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 10px', borderRadius:5, border:`1px solid ${layers[key] ? color : '#1F2A44'}`, background: layers[key] ? 'rgba(59,130,246,0.1)' : 'transparent', cursor:'pointer', whiteSpace:'nowrap', flexShrink:0 }}>
          <span style={{ fontSize:12 }}>{icon}</span>
          <span style={{ fontSize:11, color: layers[key] ? '#e2e8f0' : '#64748b', fontWeight:500 }}>{label}</span>
          <span style={{ width:6, height:6, borderRadius:'50%', background: layers[key] ? color : '#374151', flexShrink:0 }} />
        </button>
      ))}
    </div>
  );
}

// ── Scenario Controls ───────────────────────────────────────────────────────
const SCENARIO_DEFS: { id: ScenarioType; label: string; icon: string; color: string }[] = [
  { id:'none',              label:'Normal',        icon:'✅', color:'#3fb950' },
  { id:'solar_overvoltage', label:'Solar OV',      icon:'☀️', color:'#ffa657' },
  { id:'ev_load',           label:'EV Load Spike', icon:'🚗', color:'#ff7b72' },
  { id:'reverse_flow',      label:'Reverse Flow',  icon:'↩️', color:'#d2a8ff' },
  { id:'fault_outage',      label:'Fault/Outage',  icon:'⚡', color:'#ff4444' },
];

function ScenarioControls({ active, onChange }: { active: ScenarioType; onChange: (s: ScenarioType) => void }) {
  return (
    <div style={{ padding:'12px 8px 4px', borderTop:'1px solid #1F2A44' }}>
      <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.12em', color:'#64748b', padding:'0 4px 8px', textTransform:'uppercase' }}>SCENARIOS</div>
      {SCENARIO_DEFS.map(s => (
        <button key={s.id} onClick={() => onChange(s.id)}
          style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 8px', marginBottom:4, background: active === s.id ? 'rgba(59,130,246,0.1)' : 'transparent', border:`1px solid ${active === s.id ? s.color : '#1F2A44'}`, borderRadius:6, cursor:'pointer', color: active === s.id ? s.color : '#94a3b8' }}>
          <span style={{ fontSize:13 }}>{s.icon}</span>
          <span style={{ fontSize:11, fontWeight:500, whiteSpace:'nowrap' }}>{s.label}</span>
        </button>
      ))}
    </div>
  );
}

// ── AI Panel ────────────────────────────────────────────────────────────────
const AI_RECS: Record<ScenarioType, string[]> = {
  none:              ['⚡ TX JHB CBD at 92% — shed load or transfer to adjacent feeder','📉 NTL on 2 Soweto meters — schedule inspection within 24 hrs','🔋 BESS JHB CBD at 43% — charge during off-peak (02:00–05:00)','🌡️ Temp Sensor Sandton at 72°C — reduce TX load by 15%','🔌 Feeder F2 overloaded — initiate manual load transfer to F1'],
  solar_overvoltage: ['☀️ Solar Farm Midrand above grid limit — curtail inverter to 80%','⚡ Voltage on TX Sandton at 248V — activate tap changer +1','🔋 Dispatch BESS to absorb excess PV (50 kW)','🔴 Feeder F1 approaching reverse-flow — monitor closely'],
  ev_load:           ['🚗 EV Hub Sandton at 132 kW — curtail to 80 kW until 21:00','⚡ TX JHB CBD load at 92% — EV charging adding +12%','📊 Shift 40% EV sessions to off-peak (23:00–05:00)','🔔 Transformer overload risk within 10 minutes'],
  reverse_flow:      ['↩️ Reverse flow on F5 — check protection relay settings','🌐 Microgrid islanding may be required — prepare switch','⚠️ Grid instability — reduce microgrid export by 30%','📡 Notify Eskom control center of reverse power'],
  fault_outage:      ['🔴 Fault on F2 at TX JHB CBD — isolate section T2→T4','👥 450 customers affected — initiate outage SMS','🔧 Dispatch field crew to JHB zone — priority 1','🔄 Reroute via F1 to restore partial service within 15 min'],
};

function AIPanel({ scenario }: { scenario: ScenarioType }) {
  const recs = AI_RECS[scenario] ?? AI_RECS.none;
  return (
    <div style={{ padding:'10px 0 0', borderTop:'1px solid #1F2A44' }}>
      <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', color:'#8B5CF6', padding:'0 12px 6px', textTransform:'uppercase' }}>🤖 AI RECOMMENDATIONS</div>
      {recs.map((r, i) => (
        <div key={i} style={{ display:'flex', gap:8, padding:'6px 12px', borderBottom:'1px solid #1F2A44', alignItems:'flex-start' }}>
          <span style={{ fontSize:9, color:'#64748b', fontFamily:"'Courier New',monospace", paddingTop:1, flexShrink:0 }}>{i+1}</span>
          <span style={{ fontSize:11, color:'#cbd5e1', lineHeight:1.5 }}>{r}</span>
        </div>
      ))}
    </div>
  );
}

// ── Alert Ticker ────────────────────────────────────────────────────────────
function AlertTicker({ alerts }: { alerts: Alert[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let pos = 0;
    const id = setInterval(() => { pos += 0.6; if (pos >= el.scrollWidth / 2) pos = 0; el.scrollLeft = pos; }, 16);
    return () => clearInterval(id);
  }, [alerts]);
  const items = [...alerts, ...alerts];
  return (
    <div style={{ display:'flex', alignItems:'center', height:32, background:'rgba(239,68,68,0.08)', borderTop:'1px solid rgba(239,68,68,0.25)', flexShrink:0, overflow:'hidden' }}>
      <span style={{ fontSize:9, fontWeight:700, letterSpacing:'0.12em', color:'#EF4444', padding:'0 12px', whiteSpace:'nowrap', borderRight:'1px solid rgba(239,68,68,0.25)', height:'100%', display:'flex', alignItems:'center' }}>ALERTS</span>
      <div ref={ref} style={{ flex:1, overflow:'hidden', height:'100%' }}>
        <div style={{ display:'flex', alignItems:'center', height:'100%', whiteSpace:'nowrap' }}>
          {items.map((a, i) => (
            <span key={`${a.id}-${i}`} style={{ fontSize:11, color:'#94a3b8', fontFamily:"'Courier New',monospace" }}>
              <span style={{ color: SEV_COLOR[a.severity] }}>●</span>
              &nbsp;[{a.timestamp}] <strong style={{ color:'#e2e8f0' }}>{a.assetName}</strong>: {a.message}
              &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Asset Panel ─────────────────────────────────────────────────────────────
function mockTrend(base: number) {
  return Array.from({ length: 12 }, (_, i) => ({
    t: `${8 - Math.floor((12 - i) / 2)}:${String((i * 5) % 60).padStart(2, '0')}`,
    v: +(base * (0.88 + Math.random() * 0.24)).toFixed(1),
  }));
}

function statusColor(s: string) { return s === 'critical' ? '#EF4444' : s === 'warning' ? '#F59E0B' : s === 'offline' ? '#6b7280' : '#22C55E'; }

function AssetPanel({ asset, onClose, onAction }: { asset: SelectedAsset; onClose: () => void; onAction: (a: string, id: string) => void }) {
  if (!asset) return null;
  const { kind, data } = asset;
  let title = '', rows: [string, string][] = [], actions: string[] = [], trendValue = 0, trendLabel = '';

  if (kind === 'feeder') {
    title = data.name;
    rows = [['Province', data.province], ['Voltage', `${data.voltageKV} kV`], ['Load', `${data.loadPercent}%`], ['Status', data.status.toUpperCase()]];
    actions = ['Isolate Feeder', 'View Fault Log']; trendValue = data.loadPercent; trendLabel = 'Load %';
  } else if (kind === 'transformer') {
    title = data.name;
    rows = [['Province', data.province], ['Capacity', `${data.capacityKVA} kVA`], ['Load', `${data.loadPercent}%`], ['Voltage', `${data.voltageV} V`], ['Current', `${data.currentA} A`], ['Customers', `${data.customers}`], ['Status', data.status.toUpperCase()]];
    actions = ['Isolate Feeder', 'Disconnect Meter', 'View Alarms']; trendValue = data.loadPercent; trendLabel = 'Load %';
  } else if (kind === 'meter') {
    title = data.name;
    rows = [['Voltage', `${data.voltageV} V`], ['Consumption', `${data.consumptionKWh} kWh`], ['Online', data.online ? 'Yes' : 'No'], ['Last Reading', data.lastReading], ['NTL Flag', data.ntlFlag ? '⚠️ Yes' : 'No'], ['Status', data.status.toUpperCase()]];
    actions = ['Disconnect Meter', 'Reconnect Meter', 'Flag for Inspection']; trendValue = data.consumptionKWh; trendLabel = 'kWh';
  } else if (kind === 'der') {
    title = data.name;
    rows = [['Type', data.type.toUpperCase()], ['Capacity', `${data.capacityKW} kW`], ['Output', `${data.outputKW} kW`], ['Utilisation', `${((data.outputKW/data.capacityKW)*100).toFixed(0)}%`], ['Status', data.status.toUpperCase()]];
    actions = data.type === 'solar' ? ['Curtail Inverter', 'Set Output Limit'] : data.type === 'ev' ? ['Curtail EV Charging', 'Pause Session'] : data.type === 'bess' ? ['Discharge BESS', 'Charge BESS'] : ['Island Microgrid', 'Reconnect Grid'];
    trendValue = data.outputKW; trendLabel = 'kW Output';
  } else if (kind === 'sensor') {
    title = data.name;
    rows = [['Type', data.type.toUpperCase()], ['Value', `${data.value} ${data.unit}`], ['Status', data.status.toUpperCase()]];
    actions = ['Acknowledge Alarm', 'Dispatch Crew']; trendValue = data.value; trendLabel = data.unit;
  }

  const trend = mockTrend(trendValue);
  const sc = statusColor(data.status);

  return (
    <div style={{ width:'100%', background:'#111C36', display:'flex', flexDirection:'column', overflowY:'auto', fontSize:12, color:'#e2e8f0' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 12px 8px', borderBottom:'1px solid #1F2A44' }}>
        <span style={{ fontSize:12, fontWeight:600, color:'#f1f5f9', lineHeight:1.4 }}>{title}</span>
        <button onClick={onClose} style={{ background:'none', border:'none', color:'#64748b', cursor:'pointer', fontSize:13 }}>✕</button>
      </div>
      <div style={{ margin:'8px 12px', fontSize:10, fontWeight:700, letterSpacing:'0.08em', border:`1px solid ${sc}`, borderRadius:4, padding:'3px 8px', display:'inline-block', color:sc }}>● {data.status.toUpperCase()}</div>
      <div style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', color:'#64748b', padding:'10px 12px 4px', textTransform:'uppercase' }}>DETAILS</div>
      {rows.map(([k, v]) => (
        <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'4px 12px', borderBottom:'1px solid #1F2A44' }}>
          <span style={{ color:'#64748b' }}>{k}</span>
          <span style={{ color:'#f1f5f9', fontWeight:500, textAlign:'right', maxWidth:130, wordBreak:'break-all' }}>{v}</span>
        </div>
      ))}
      <div style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', color:'#64748b', padding:'10px 12px 4px', textTransform:'uppercase' }}>TREND — {trendLabel}</div>
      <div style={{ padding:'4px 4px 0' }}>
        <ResponsiveContainer width="100%" height={90}>
          <LineChart data={trend} margin={{ top:4, right:4, bottom:0, left:-20 }}>
            <XAxis dataKey="t" tick={{ fill:'#64748b', fontSize:9 }} interval={2} />
            <YAxis tick={{ fill:'#64748b', fontSize:9 }} />
            <RechartTooltip contentStyle={{ background:'#0B1426', border:'1px solid #1F2A44', borderRadius:4 }} labelStyle={{ color:'#64748b', fontSize:10 }} itemStyle={{ color:'#3B82F6', fontSize:10 }} />
            <Line type="monotone" dataKey="v" stroke="#3B82F6" dot={false} strokeWidth={1.5} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', color:'#64748b', padding:'10px 12px 4px', textTransform:'uppercase' }}>ACTIONS</div>
      <div style={{ display:'flex', flexDirection:'column', gap:6, padding:'6px 12px 16px' }}>
        {actions.map(a => (
          <button key={a} onClick={() => onAction(a, data.id)}
            style={{ background:'rgba(59,130,246,0.1)', border:'1px solid #1F2A44', borderRadius:5, color:'#3B82F6', fontSize:11, fontWeight:500, padding:'6px 10px', cursor:'pointer', textAlign:'left' }}>
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Region Polygon Layer ────────────────────────────────────────────────────
function RegionPolygon({ region, onDrillDown }: { region: Region; onDrillDown: (t: DrillDownTarget) => void }) {
  const [hovered, setHovered] = useState(false);
  const pathOptions = { color: region.color, fillColor: region.color, fillOpacity: hovered ? 0.32 : 0.14, weight: hovered ? 3.5 : 2, opacity: hovered ? 1 : 0.75 };
  return (
    <Polygon positions={region.coordinates} pathOptions={pathOptions}
      eventHandlers={{
        click:      () => onDrillDown({ center: region.center, zoom: region.zoomTarget, name: region.name }),
        mouseover:  () => setHovered(true),
        mouseout:   () => setHovered(false),
      }}>
      <Tooltip sticky>
        <div style={{ minWidth:170, padding:'2px 0', fontFamily:"'Inter','Segoe UI',system-ui,sans-serif" }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:8, color: region.color }}>{region.name}</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:'3px 16px', fontSize:11 }}>
            <span style={{ color:'#64748b' }}>Meters</span>    <span style={{ fontWeight:600, textAlign:'right' }}>{region.kpis.meters}</span>
            <span style={{ color:'#64748b' }}>Avg Load</span>  <span style={{ fontWeight:600, textAlign:'right' }}>{region.kpis.avgLoad}%</span>
            <span style={{ color:'#64748b' }}>Critical</span>  <span style={{ fontWeight:600, textAlign:'right', color: region.kpis.criticalAlerts > 0 ? '#dc2626' : '#16a34a' }}>{region.kpis.criticalAlerts}</span>
            <span style={{ color:'#64748b' }}>DER Out</span>   <span style={{ fontWeight:600, textAlign:'right' }}>{region.kpis.derOutputKW} kW</span>
          </div>
          <div style={{ marginTop:9, fontSize:11, color:'#6b7280', fontStyle:'italic', borderTop:'1px solid #e5e7eb', paddingTop:6 }}>Click to drill in →</div>
        </div>
      </Tooltip>
    </Polygon>
  );
}

// ── Zoom Visibility (internal Leaflet hook) ─────────────────────────────────
function ZoomVisibility({ onZoom }: { onZoom: (z: number) => void }) {
  const map = useMap();
  useEffect(() => {
    onZoom(map.getZoom());
    const h = () => onZoom(map.getZoom());
    map.on('zoomend', h);
    return () => { map.off('zoomend', h); };
  }, [map, onZoom]);
  return null;
}

// ── Fly Controller (internal Leaflet hook) ──────────────────────────────────
function FlyController({ target }: { target: FlyTarget | null }) {
  const map = useMap();
  const prev = useRef<FlyTarget | null>(null);
  useEffect(() => {
    if (!target || target === prev.current) return;
    prev.current = target;
    map.flyTo(target.center, target.zoom, { animate: true, duration: 1.2 });
  }, [map, target]);
  return null;
}

// ── Invalidate size after mount ─────────────────────────────────────────────
function InvalidateSize() {
  const map = useMap();
  useEffect(() => {
    function fix() {
      map.invalidateSize({ pan: false, animate: false });
      // Force the tile layer to re-evaluate which tiles to load
      const center = map.getCenter();
      const zoom   = map.getZoom();
      map.setView(center, zoom, { animate: false, noMoveStart: true });
    }
    const t1 = setTimeout(fix, 50);
    const t2 = setTimeout(fix, 250);
    const t3 = setTimeout(fix, 700);
    const t4 = setTimeout(fix, 1800);
    const container = map.getContainer();
    const ro = new ResizeObserver(fix);
    ro.observe(container);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); ro.disconnect(); };
  }, [map]);
  return null;
}

// ── Map helpers ─────────────────────────────────────────────────────────────
function feederColor(f: Feeder, sc: ScenarioType) {
  if (sc === 'fault_outage'  && f.id === 'f2') return '#ff4444';
  if (sc === 'reverse_flow'  && f.id === 'f5') return '#d2a8ff';
  return STATUS_COLOR[f.status];
}
function feederWeight(f: Feeder, sc: ScenarioType) {
  if ((sc === 'fault_outage' && f.id === 'f2') || (sc === 'reverse_flow' && f.id === 'f5')) return 6;
  return f.voltageKV >= 22 ? 4 : 2.5;
}

// ── The Map ─────────────────────────────────────────────────────────────────
function SMOCMap({ liveData, layers, scenario, zoom, onZoom, onSelectAsset, flyTarget, onDrillDown, activeRegion }:
  { liveData: LiveData; layers: LayerState; scenario: ScenarioType; zoom: number; onZoom: (z: number) => void;
    onSelectAsset: (a: SelectedAsset) => void; flyTarget: FlyTarget | null; onDrillDown: (t: DrillDownTarget) => void; activeRegion: string | null }) {

  const showFeeders      = layers.network  && zoom >= 7;
  const showTransformers = layers.network  && zoom >= 7;
  const showMeters       = layers.network  && zoom >= 9;
  const showAlerts       = layers.alerts;
  const showOutage       = layers.outage;
  const showNTL          = layers.ntl      && zoom >= 7;
  const showDER          = layers.der      && zoom >= 7;
  const showSensors      = layers.sensors  && zoom >= 7;
  const showAMI          = layers.ami      && zoom >= 9;
  const showConsumption  = layers.consumption && zoom >= 7;

  return (
    <div style={{ position:'relative', width:'100%', height:'100%', overflow:'hidden', background:'#e8e8e8' }}>
      <MapContainer center={SA_CENTER} zoom={SA_DEFAULT_ZOOM} minZoom={4} maxZoom={18}
        zoomControl={false} scrollWheelZoom dragging
        style={{ width:'100%', height:'100%', background:'#e8e8e8' }}>
        <TileLayer url={CARTO_TILE_URL} attribution={CARTO_ATTRIBUTION} maxZoom={18} keepBuffer={8} updateWhenIdle={false} />
        <ZoomControl position="bottomright" />
        <ZoomVisibility onZoom={onZoom} />
        <FlyController target={flyTarget} />
        <InvalidateSize />

        {/* Region polygons — country view (zoom < 7) */}
        {zoom < 7 && REGIONS.map(r => <RegionPolygon key={r.id} region={r} onDrillDown={onDrillDown} />)}

        {/* Feeder lines */}
        {showFeeders && liveData.feeders.map(f => (
          <Polyline key={f.id} positions={f.coordinates} color={feederColor(f, scenario)} weight={feederWeight(f, scenario)} opacity={0.85}
            dashArray={scenario === 'reverse_flow' && f.id === 'f5' ? '8 4' : undefined}
            eventHandlers={{ click: () => onSelectAsset({ kind:'feeder', data:f }) }}>
            <Tooltip sticky>{f.name} — {f.loadPercent}% load</Tooltip>
          </Polyline>
        ))}

        {/* Outage shade */}
        {showOutage && liveData.feeders.filter(f => f.status === 'critical').map(f => (
          <Polyline key={`out-${f.id}`} positions={f.coordinates} color="#ff4444" weight={10} opacity={0.25} />
        ))}

        {/* Transformers */}
        {showTransformers && liveData.transformers.map(t => {
          const color = (scenario === 'ev_load' && t.id === 't2') ? '#ffa657' : STATUS_COLOR[t.status];
          return (
            <CircleMarker key={t.id} center={[t.lat, t.lng]} radius={showAlerts && t.status !== 'normal' ? 10 : 8}
              color={color} fillColor={color} fillOpacity={0.85} weight={2}
              eventHandlers={{ click: () => onSelectAsset({ kind:'transformer', data:t }) }}>
              <Tooltip>{t.name}<br />Load: {t.loadPercent}% | V: {t.voltageV}V</Tooltip>
            </CircleMarker>
          );
        })}

        {/* Consumption circles */}
        {showConsumption && liveData.transformers.map(t => (
          <CircleMarker key={`con-${t.id}`} center={[t.lat, t.lng]} radius={t.loadPercent / 8}
            color="#ffa657" fillColor="#ffa657" fillOpacity={0.18} weight={1}>
            <Tooltip>{t.name} — {t.loadPercent}% consumption</Tooltip>
          </CircleMarker>
        ))}

        {/* Meters */}
        {showMeters && liveData.meters.map(m => {
          const color = STATUS_COLOR[m.status];
          return (
            <CircleMarker key={m.id} center={[m.lat, m.lng]} radius={5}
              color={color} fillColor={color} fillOpacity={0.9} weight={1.5}
              eventHandlers={{ click: () => onSelectAsset({ kind:'meter', data:m }) }}>
              <Tooltip>{m.name}<br />{m.consumptionKWh} kWh | {m.online ? 'Online' : 'Offline'}</Tooltip>
            </CircleMarker>
          );
        })}

        {/* AMI dots */}
        {showAMI && liveData.meters.map(m => (
          <CircleMarker key={`ami-${m.id}`} center={[m.lat - 0.003, m.lng + 0.003]} radius={3}
            color={m.online ? '#3fb950' : '#6e7681'} fillColor={m.online ? '#3fb950' : '#6e7681'} fillOpacity={1} weight={0}>
            <Tooltip>{m.name}: {m.online ? '✅ Online' : '❌ Offline'} | {m.lastReading}</Tooltip>
          </CircleMarker>
        ))}

        {/* NTL flags */}
        {showNTL && liveData.meters.filter(m => m.ntlFlag).map(m => (
          <CircleMarker key={`ntl-${m.id}`} center={[m.lat, m.lng]} radius={14}
            color="#ff4444" fillColor="#ff4444" fillOpacity={0.15} weight={2}>
            <Tooltip>⚠️ NTL / Theft flag: {m.name}</Tooltip>
          </CircleMarker>
        ))}

        {/* DER assets */}
        {showDER && liveData.derAssets.map(d => {
          const color = DER_COLOR[d.type];
          return (
            <CircleMarker key={d.id} center={[d.lat, d.lng]} radius={7}
              color={color} fillColor={color} fillOpacity={0.85} weight={2}
              eventHandlers={{ click: () => onSelectAsset({ kind:'der', data:d }) }}>
              <Tooltip>{d.name}<br />{d.type.toUpperCase()} · {d.outputKW}/{d.capacityKW} kW</Tooltip>
            </CircleMarker>
          );
        })}

        {/* Sensors */}
        {showSensors && liveData.sensors.map(s => {
          const color = SENSOR_COLOR[s.type];
          return (
            <CircleMarker key={s.id} center={[s.lat, s.lng]} radius={6}
              color={color} fillColor={color} fillOpacity={0.8} weight={1.5}
              eventHandlers={{ click: () => onSelectAsset({ kind:'sensor', data:s }) }}>
              <Tooltip>{s.name}: {s.value} {s.unit}</Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Zoom badge */}
      <div style={{ position:'absolute', bottom:48, left:12, zIndex:1000, background:'rgba(17,28,54,0.85)', color:'#3B82F6', fontSize:11, fontFamily:"'Courier New',monospace", padding:'3px 8px', borderRadius:3, border:'1px solid #1F2A44', pointerEvents:'none', userSelect:'none' }}>Z{zoom}</div>

      {/* Active region breadcrumb */}
      {activeRegion && zoom >= 7 && (
        <div style={{ position:'absolute', top:12, left:12, zIndex:1000, background:'rgba(15,26,46,0.92)', color:'#e2e8f0', fontSize:12, fontWeight:600, padding:'5px 12px', borderRadius:4, border:'1px solid #1F2A44', boxShadow:'0 2px 6px rgba(0,0,0,0.4)', pointerEvents:'none', userSelect:'none' }}>
          📍 {activeRegion}
        </div>
      )}

      {/* Scenario badge */}
      {scenario !== 'none' && (
        <div style={{ position:'absolute', top:12, left:'50%', transform:'translateX(-50%)', zIndex:1000, background:'rgba(220,38,38,0.1)', color:'#dc2626', fontSize:11, fontWeight:700, letterSpacing:'0.1em', padding:'4px 14px', borderRadius:4, border:'1px solid #dc2626', pointerEvents:'none', userSelect:'none', animation:'smoc-pulse 2s infinite' }}>
          SIM: {scenario.replace(/_/g, ' ').toUpperCase()}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. MAIN DASHBOARD EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export interface SMOCDashboardProps {
  /** Override container dimensions when embedding in another layout */
  style?: CSSProperties;
  /** Called when an operator clicks an action button (Isolate, Dispatch, etc.) */
  onAction?: (action: string, assetId: string) => void;
}

export default function SMOCDashboard({ style, onAction }: SMOCDashboardProps = {}) {
  injectCSS();

  const { layers, toggleLayer, scenario, setScenario, selectedAsset, setSelectedAsset, liveData, kpis } = useSMOCStore();

  const [zoom,         setZoom]         = useState(6);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);
  const [flyTarget,    setFlyTarget]    = useState<FlyTarget | null>(null);
  const [, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t + 1), 1000); return () => clearInterval(id); }, []);

  // ── Zone Context sync ──────────────────────────────────────────────────
  const { selectedZone, setSelectedZone } = useZone();

  // Apply zone position on mount AND on every zone change (sentinel '' ensures mount always fires)
  const prevZone = useRef('');
  useEffect(() => {
    if (prevZone.current === selectedZone) return;
    prevZone.current = selectedZone;
    if (selectedZone === 'ALL') {
      setActiveRegion(null);
      setFlyTarget({ center: SA_CENTER, zoom: SA_DEFAULT_ZOOM });
    } else {
      const zoneInfo = ZONES[selectedZone];
      if (zoneInfo) {
        setActiveRegion(zoneInfo.label);
        setFlyTarget({ center: zoneInfo.mapCenter as [number, number], zoom: zoneInfo.mapZoom });
      }
    }
  }, [selectedZone]);

  const handleDrillDown = useCallback((target: DrillDownTarget) => {
    setActiveRegion(target.name);
    setFlyTarget({ center: target.center, zoom: target.zoom });
    // Sync zone context when polygon clicked
    const zoneId = REGION_TO_ZONE[target.name];
    if (zoneId) setSelectedZone(zoneId);
  }, [setSelectedZone]);

  const handleBackToCountry = useCallback(() => {
    setActiveRegion(null);
    setFlyTarget({ center: SA_CENTER, zoom: SA_DEFAULT_ZOOM });
    setSelectedZone('ALL');
  }, [setSelectedZone]);

  const handleAction = useCallback((action: string, assetId: string) => {
    console.info('[SMOC Action]', action, assetId);
    onAction?.(action, assetId);
  }, [onAction]);

  const rootStyle: CSSProperties = {
    display:'flex', flexDirection:'column',
    width:'100%', height:'100%',
    background:'#0B1426', color:'#e2e8f0',
    overflow:'hidden',
    fontFamily:"'Inter','Segoe UI',system-ui,sans-serif",
    ...style,
  };

  return (
    <div style={rootStyle}>
      {/* Header */}
      <header style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 20px', height:46, flexShrink:0, background:'#0F1A2E', borderBottom:'1px solid #1F2A44' }}>
        <div style={{ display:'flex', alignItems:'baseline', gap:12 }}>
          <span style={{ fontSize:14, fontWeight:700, color:'#f1f5f9', letterSpacing:'0.02em' }}>⚡ Smart Meter Operation Center</span>
          <span style={{ fontSize:11, color:'#64748b', letterSpacing:'0.06em' }}>South Africa · Digital Twin</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          {activeRegion && zoom >= 7 && (
            <button onClick={handleBackToCountry}
              style={{ background:'rgba(59,130,246,0.1)', color:'#e2e8f0', border:'1px solid #1F2A44', borderRadius:4, padding:'4px 12px', fontSize:12, fontWeight:500, cursor:'pointer' }}>
              ← All Regions
            </button>
          )}
        </div>
        <span style={{ fontSize:12, color:'#22C55E', fontFamily:"'Courier New',monospace", letterSpacing:'0.06em' }}>{new Date().toLocaleTimeString()}</span>
      </header>

      {/* Body */}
      <div style={{ display:'flex', flex:1, overflow:'hidden', minHeight:0 }}>

        {/* Left sidebar — scenarios + AI recommendations */}
        <aside style={{ display:'flex', flexDirection:'column', width:185, flexShrink:0, overflowY:'auto', background:'#111C36', borderRight:'1px solid #1F2A44' }}>
          <ScenarioControls active={scenario} onChange={setScenario} />
          <AIPanel scenario={scenario} />
        </aside>

        {/* Map — takes ALL remaining width; overlays sit on top of it */}
        <main style={{ flex:1, position:'relative', overflow:'hidden', minWidth:0 }}>
          <SMOCMap
            liveData={liveData} layers={layers} scenario={scenario}
            zoom={zoom} onZoom={setZoom} onSelectAsset={setSelectedAsset}
            flyTarget={flyTarget} onDrillDown={handleDrillDown} activeRegion={activeRegion}
          />

          {/* Right overlay — asset panel, only shown when an asset is selected */}
          {selectedAsset && (
            <div style={{
              position:'absolute', top:0, right:0, bottom:0, width:220, zIndex:500,
              display:'flex', flexDirection:'column',
              background:'rgba(17,28,54,0.97)', borderLeft:'1px solid #1F2A44',
              backdropFilter:'blur(4px)', overflowY:'auto',
            }}>
              <AssetPanel asset={selectedAsset} onClose={() => setSelectedAsset(null)} onAction={handleAction} />
            </div>
          )}

          {/* Hint tooltip (only visible when zoom < 7) */}
          {zoom < 7 && (
            <div style={{ position:'absolute', bottom:50, left:'40%', transform:'translateX(-50%)', zIndex:400, background:'rgba(15,26,46,0.85)', color:'#94a3b8', fontSize:11, padding:'5px 14px', borderRadius:20, border:'1px solid #1F2A44', pointerEvents:'none', whiteSpace:'nowrap' }}>
              Click a region to drill in
            </div>
          )}
        </main>
      </div>

      {/* Layers bar — horizontal strip at the bottom */}
      <LayerPanel layers={layers} onToggle={toggleLayer} />

      {/* Alert ticker */}
      <AlertTicker alerts={liveData.alerts} />
    </div>
  );
}
