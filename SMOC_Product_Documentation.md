# SMOC — Smart Meter Operations Centre
## Product Documentation: Software Requirements Specification & UX Functional Specification
### Version 1.0 | May 2026

---

## Table of Contents

1. [Document Overview](#1-document-overview)
2. [System Architecture Overview](#2-system-architecture-overview)
3. [Login & User Management](#3-login--user-management)
4. [Global Dashboard Structure](#4-global-dashboard-structure)
5. [Control Tower (Overview Page)](#5-control-tower-overview-page)
6. [GIS Digital Twin Map](#6-gis-digital-twin-map)
7. [Grid Operations Page](#7-grid-operations-page)
8. [Alerts & Intelligence Page](#8-alerts--intelligence-page)
9. [Energy Analytics Page](#9-energy-analytics-page)
10. [DER & Smart Energy Page](#10-der--smart-energy-page)
11. [Simulation Lab Page](#11-simulation-lab-page)
12. [Asset Management Page](#12-asset-management-page)
13. [Zone Filter System](#13-zone-filter-system)
14. [Interactive Elements & Commands](#14-interactive-elements--commands)
15. [AI Advisory System](#15-ai-advisory-system)
16. [UI/UX Design Guidelines](#16-uiux-design-guidelines)
17. [Data Flow & Architecture](#17-data-flow--architecture)
18. [Page Navigation Flow](#18-page-navigation-flow)
19. [Example User Journeys](#19-example-user-journeys)
20. [Appendix: KPI Reference Table](#20-appendix-kpi-reference-table)

---

## 1. Document Overview

### 1.1 Purpose

This document specifies the full functional requirements, user experience flows, interaction design, and technical architecture of the **Smart Meter Operations Centre (SMOC)** Digital Twin Dashboard. It serves as both a Software Requirements Specification (SRS) for development teams and a UX Functional Specification for design and stakeholder review.

### 1.2 Scope

SMOC is a web-based, real-time operational dashboard for electricity distribution network operators in South Africa. The system aggregates data from Advanced Metering Infrastructure (AMI), SCADA, HES, MDMS, and DER devices and presents it through an interactive digital twin interface with zone-based filtering, GIS map integration, and AI-powered advisory capability.

### 1.3 Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 18 + Vite 5 |
| Routing | React Router v6 |
| Styling | Tailwind CSS (dark industrial theme) |
| GIS / Map | react-leaflet v4 + CARTO Light tiles |
| Charts | Recharts (Line, Area, Bar, Pie, Composed) |
| Animation | Framer Motion |
| State Management | React Context API (AuthContext, ZoneContext, ToastContext) |
| Real-time Simulation | useRealTime hook (4-second jitter interval) |
| Build/Deploy | Vite build → static dist/ |

### 1.4 Definitions & Abbreviations

| Term | Definition |
|---|---|
| AMI | Advanced Metering Infrastructure |
| AT&C Loss | Aggregate Technical & Commercial Loss |
| DER | Distributed Energy Resource |
| HES | Head-End System (meter communication gateway) |
| MDMS | Meter Data Management System |
| DCU | Data Concentrator Unit |
| RAG | Red-Amber-Green status indicator |
| GIS | Geographic Information System |
| KPI | Key Performance Indicator |
| SOC | State of Charge (battery %) |
| SRS | Software Requirements Specification |

---

## 2. System Architecture Overview

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SMOC FRONTEND (React SPA)                    │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ AuthContext  │  │ ZoneContext  │  │     ToastContext          │  │
│  │ (RBAC state) │  │ (global zone │  │  (notification system)   │  │
│  │              │  │  filter)     │  │                          │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────────────┘  │
│         │                 │                                         │
│  ┌──────▼─────────────────▼───────────────────────────────────────┐ │
│  │                    Layout (Sidebar + Header)                   │ │
│  │   ZoneSelector ─── Live Badge ─── Role Badge ─── Clock        │ │
│  └───────────────────────────┬────────────────────────────────────┘ │
│                              │                                      │
│  ┌───────────────────────────▼────────────────────────────────────┐ │
│  │                     Page Router                                │ │
│  │  /control-tower  /grid-operations  /alerts  /energy-analytics │ │
│  │  /der-energy  /simulation-lab  /asset-management              │ │
│  └───────────────────────────┬────────────────────────────────────┘ │
│                              │                                      │
│  ┌───────────────────────────▼────────────────────────────────────┐ │
│  │              Shared Component Library                          │ │
│  │  KPIWidget | ChartCard | Table | AIAdvisoryCard | AIDrilldown  │ │
│  │  DrilldownPanel | Modal | Tabs | ZoneSelector | DERMiniMap     │ │
│  └────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 Data Architecture

```
[AMI Meters] ──→ [DCU] ──→ [HES] ──→ [MDMS] ──→ [zoneData.js / dummyData.js]
[SCADA]      ──→ [GIS Server]     ──→ [GIS Digital Twin (Leaflet)]
[DER Devices]──→ [DER Management] ──→ [DER Smart Energy Page]
[Sensors]    ──→ [Asset Mgmt DB]  ──→ [Asset Management Page]
```

### 2.3 Context State Tree

```
<AuthProvider>          ← Manages session, role, login/logout
  <ZoneProvider>        ← Manages selectedZone (ALL | WESTERN_CAPE | GAUTENG | KWAZULU_NATAL)
    <ToastProvider>     ← Manages toast notification queue
      <Routes>          ← React Router page tree
        <Layout>        ← Sidebar + Header (always rendered when authenticated)
          <Page />      ← Active screen content
        </Layout>
      </Routes>
    </ToastProvider>
  </ZoneProvider>
</AuthProvider>
```

---

## 3. Login & User Management

### 3.1 Login Page

**Route:** `/login`  
**Access:** Public (unauthenticated users are redirected here from all protected routes)

#### 3.1.1 Visual Layout

```
┌──────────────────────────────────────────────────────────┐
│           Dark radial gradient background                │
│        Grid overlay (subtle #1F2A44 lines)               │
│                                                          │
│   ┌──────────────────────────────────────────────────┐   │
│   │  [⚡ Logo]  SMOC                                  │   │
│   │            Smart Grid Command Centre              │   │
│   │            South Africa Control                   │   │
│   │                                                  │   │
│   │  Sign In                                         │   │
│   │  Enter your credentials to access the dashboard  │   │
│   │                                                  │   │
│   │  [👤] Username ________________________          │   │
│   │  [🔒] Password ________________________ [👁]     │   │
│   │                                                  │   │
│   │  [  Sign In  ]                                   │   │
│   │                                                  │   │
│   │  ── Demo Credentials ──                          │   │
│   │  admin / admin-admin                             │   │
│   │  operator / operator-operator                    │   │
│   │  analyst / analyst-analyst                       │   │
│   │  viewer / viewer-viewer                          │   │
│   └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

#### 3.1.2 Demo Credentials

| Username | Password | Role | Access Level |
|---|---|---|---|
| `admin` | `admin-admin` | Admin | Full access — all 7 pages + configuration |
| `operator` | `operator-operator` | Operator | 3 pages: Control Tower, Grid Operations, Alerts |
| `analyst` | `analyst-analyst` | Analyst | 2 pages: Energy Analytics, DER & Smart Energy |
| `viewer` | `viewer-viewer` | Viewer | 1 page: Control Tower (read-only) |

#### 3.1.3 Authentication Flow

```
User submits form
       │
       ▼
Validate username + password against in-memory USERS array
       │
  ┌────┴─────┐
  │ No match │──→ Show error banner (red): "Invalid username or password"
  └────┬─────┘
       │ Match
       ▼
Serialize session object: { username, role, displayName }
Store in localStorage key: 'smoc_user'
       │
       ▼
Set user state in AuthContext
       │
       ▼
Navigate to DEFAULT_ROUTE[user.role]:
  admin    → /control-tower
  operator → /control-tower
  analyst  → /energy-analytics
  viewer   → /control-tower
```

#### 3.1.4 Session Handling

- Session is persisted in `localStorage` under key `smoc_user`
- On app load, `loadUserFromStorage()` re-hydrates the session from storage — no re-login needed on page refresh
- Session contains: `{ username, role, displayName }`
- No token expiry is enforced in v1; future versions should implement JWT with expiry

#### 3.1.5 Logout Flow

1. User clicks the logout icon (→ arrow) in the Header
2. `localStorage.removeItem('smoc_user')` is called
3. User state is set to `null` in AuthContext
4. User is navigated to `/login` with `replace: true` (no back-navigation to protected pages)

#### 3.1.6 Protected Route Enforcement

Every authenticated page is wrapped in a `ProtectedRoute` component:

```jsx
// If unauthenticated → redirect to /login
if (!user) return <Navigate to="/login" replace />

// If role lacks permission for this route → redirect to their default page
if (!ROUTE_PERMISSIONS[path]?.includes(user.role)) return <Navigate to={DEFAULT_ROUTE[user.role]} replace />
```

#### 3.1.7 Error States

| Scenario | UI Response |
|---|---|
| Wrong password | Red banner below form: "Invalid username or password" |
| Empty form submit | HTML5 `required` validation fires before submission |
| Storage unavailable | Falls back to null session (no crash) |

### 3.2 Role Permissions Matrix

| Page | Route | Admin | Operator | Analyst | Viewer |
|---|---|---|---|---|---|
| Control Tower | `/control-tower` | ✅ | ✅ | ❌ | ✅ (read-only) |
| Grid Operations | `/grid-operations` | ✅ | ✅ | ❌ | ❌ |
| Alerts & Intelligence | `/alerts` | ✅ | ✅ | ❌ | ❌ |
| Energy Analytics | `/energy-analytics` | ✅ | ❌ | ✅ | ❌ |
| DER & Smart Energy | `/der-energy` | ✅ | ❌ | ✅ | ❌ |
| Simulation Lab | `/simulation-lab` | ✅ | ❌ | ❌ | ❌ |
| Asset Management | `/asset-management` | ✅ | ❌ | ❌ | ❌ |

---

## 4. Global Dashboard Structure

### 4.1 Persistent Layout

All authenticated pages share a common `Layout` component:

```
┌─────────────────────────────────────────────────────────────────────┐
│ HEADER (h-16, sticky top, blur backdrop)                            │
│  [Page Title]        [ZoneSelector] [● LIVE] [Role Badge] [⏰ Clock]│
│                                              [🔔] [⚙] [→ Logout]   │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────┬──────────────────────────────────────────────────────┐
│   SIDEBAR    │                                                      │
│   (w-64,     │              PAGE CONTENT AREA                       │
│   sticky)    │              (scrollable, space-y-4 padding)         │
│              │                                                      │
│  [⚡] SMOC   │                                                      │
│  ● Operational│                                                     │
│              │                                                      │
│  Navigation  │                                                      │
│  items per   │                                                      │
│  role        │                                                      │
│              │                                                      │
│  User info   │                                                      │
│  + logout    │                                                      │
└──────────────┴──────────────────────────────────────────────────────┘
```

### 4.2 Sidebar Navigation Items

| Icon | Label | Route | Visible To |
|---|---|---|---|
| ⚡ | Control Tower | `/control-tower` | admin, operator, viewer |
| 🗺️ | Grid Operations | `/grid-operations` | admin, operator |
| 🔔 | Alerts & Intelligence | `/alerts` | admin, operator |
| 📊 | Energy Analytics | `/energy-analytics` | admin, analyst |
| ☀️ | DER & Smart Energy | `/der-energy` | admin, analyst |
| 🧪 | Simulation Lab | `/simulation-lab` | admin only |
| 🏗️ | Asset Management | `/asset-management` | admin only |

Active item uses: `bg-accent-blue/15 text-accent-blue border border-accent-blue/25`

### 4.3 Header Components

| Component | Description |
|---|---|
| Page Title | Updates on route change with animation (Framer Motion slide) |
| ZoneSelector | Segmented buttons: All / WC / GP / KZN — all blue themed |
| Active Zone Pill | Shows current zone label with animated pulse dot |
| LIVE Badge | Green pulse dot + "LIVE" text — always shown |
| Role Badge | Username + role-specific color (admin=purple, operator=blue, analyst=cyan) |
| Clock | Real-time HH:MM:SS clock + date (en-ZA locale) |
| Alert Bell | Bell icon with red badge showing count of active alerts |
| Settings | Gear icon button |
| Logout | Arrow icon — red hover state |

### 4.4 Zone Filter System (Global)

The Zone Filter is rendered in the Header and affects **all pages simultaneously** via React Context:

```
User clicks zone button
         │
         ▼
setSelectedZone(zoneId) → ZoneContext updates
         │
         ├──→ All useZoneData() hooks re-compute filtered data
         ├──→ All KPI widgets re-render with zone-specific values
         ├──→ All charts re-render with zone time series
         ├──→ useRealTime() hook re-seeds with new zone KPIs
         ├──→ GIS map FlyController flies to zone region
         └──→ DER mini-map FlyController flies to zone region
```

---

## 5. Control Tower (Overview Page)

**Route:** `/control-tower`  
**Access:** Admin, Operator, Viewer  
**Purpose:** Master operational overview — the command centre for day-to-day grid operations

### 5.1 Page Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  KPI ROW (5 cards)                                                  │
│  [Active Meters %] [Network Load %] [Active Alarms] [Outages] [AT&C Loss %] │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  GIS DIGITAL TWIN MAP (full width, height: 600px)                   │
│  (React-Leaflet map with network layers, asset markers, zone polys)  │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────┬──────────────────────┬───────────────────────┐
│  Load vs Time (24h)  │  Voltage Profile      │  Active Alarm Rate    │
│  (Area chart)        │  (Bar chart min/avg/max)│ (Area chart)        │
└──────────────────────┴──────────────────────┴───────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  AI ADVISORY SECTION                                                │
│  [Advisory Card 1]   [Advisory Card 2]   [Advisory Card 3]         │
└─────────────────────────────────────────────────────────────────────┘
```

### 5.2 KPI Widgets

Each KPI widget shows a real-time updating value (jitter every 4 seconds) with RAG color coding:

| KPI | Green Threshold | Amber Threshold | Red Threshold | Unit |
|---|---|---|---|---|
| Active Meters | ≥ 95% | ≥ 85% | < 85% | % |
| Network Load | < 70% | < 85% | ≥ 85% | % |
| Active Alarms | < 10 | < 20 | ≥ 20 | count |
| Outages | = 0 | ≤ 2 | > 2 | count |
| AT&C Loss | < 8% | < 15% | ≥ 15% | % |

**Zone-specific KPI values (All Zones baseline):**

| KPI | All Zones | Western Cape | Gauteng | KwaZulu-Natal |
|---|---|---|---|---|
| Active Meters | 94.7% | 97.8% | 93.6% | 91.2% |
| Network Load | 78.3% | 61.4% | 84.7% | 76.9% |
| Active Alarms | 23 | 5 | 13 | 8 |
| Outages | 3 | 0 | 2 | 1 |
| AT&C Loss | 12.4% | 7.2% | 13.8% | 14.9% |

### 5.3 KPI Drill-Down Panel

Clicking any KPI card opens a right-side `DrilldownPanel` (520px wide, spring animation) containing:

1. **Data Lineage** — pipeline visualization: `Smart Meter → DCU → HES → MDMS → Dashboard`
2. **Zone Breakdown** — per-zone bar charts for the selected KPI
3. **Active Alerts** — top 3 active alerts related to the KPI (Critical/High shown in red)

### 5.4 Charts

#### Load vs Time (24h)
- **Type:** Area chart (Recharts AreaChart)
- **X-axis:** Hourly intervals 00:00–23:00
- **Y-axis:** Network load %
- **Color:** Accent blue (#3B82F6) with gradient fill
- **Zone behavior:** Switches between 4 zone load profiles on zone change

#### Voltage Profile
- **Type:** Bar chart with three bars per zone segment (min / avg / max)
- **Data:** Per-sub-region voltage range in Volts
- **Colors:** min=slate, avg=blue, max=green
- **Zone behavior:** Shows sub-regions of the selected zone

#### Active Alarm Rate
- **Type:** Area chart
- **Color:** Red (#EF4444) — alarms represent a high-concern metric
- **Data:** 24-hour alarm event count
- **Zone behavior:** Zone-specific alarm timeseries

### 5.5 Real-Time Behavior

The `useRealTime(4000, baseKpis)` hook:
1. Accepts `baseKpis` from `useZoneData()` as the seed
2. Every 4 seconds applies a small random jitter (±2–3%) to each KPI
3. When `baseKpis` changes (zone switch), immediately re-seeds with new base values
4. Simulates live AMI telemetry without requiring a backend

---

## 6. GIS Digital Twin Map

**Component:** `SMOCDashboard.standalone.tsx`  
**Location within app:** Embedded full-width inside Control Tower page  
**Route (standalone):** N/A (embedded)

### 6.1 Map Overview

The GIS Digital Twin is the centrepiece of SMOC — an interactive Leaflet map showing South Africa's three operational zones with real-time network data overlaid as coloured markers and polygons.

```
┌──────────────────────────────────────────────────────────────────────┐
│  ┌─── Layer Controls ──────────────────────────────────────────────┐ │
│  │ [☑ Network] [☑ Meters] [☑ Alarms] [☑ DER] [☑ Transformers]     │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ┌─── Scenario Selector ───┐                                        │
│  │ Normal | EV Surge | ... │                                        │
│  └─────────────────────────┘                                        │
│                                                                      │
│  [  CARTO Light basemap — South Africa  ]                           │
│                                                                      │
│  ● Zone Polygons (Western Cape / Gauteng / KZN)                     │
│  ● Network markers (transformers, feeders, meters)                  │
│  ● Alarm overlays (color-coded red/amber/green pulse rings)         │
│  ● DER asset markers (solar ☀️, battery 🔋, EV ⚡)                 │
│                                                                      │
│  ┌─── KPI Panel (top-right) ──────────────────────────────┐        │
│  │  Load: 78% | Voltage: 228V | Alarms: 23 | Loss: 12.4% │        │
│  └────────────────────────────────────────────────────────┘        │
│                                                                      │
│  ┌─── Asset Detail Panel (right side, slide-in) ──────────┐        │
│  │  [Asset ID / Name]                                     │        │
│  │  Real-time metrics, charts, action buttons             │        │
│  └────────────────────────────────────────────────────────┘        │
│                                                                      │
│  [+][-] Zoom Controls                        [⚡ Active]            │
└──────────────────────────────────────────────────────────────────────┘
```

### 6.2 Map Layers

| Layer | Toggle | Description | Marker Style |
|---|---|---|---|
| Network | ☑ default on | LV network lines, feeders, transformers | Blue lines + circle markers |
| Meters | ☑ default on | Smart meter cluster points | Small dots, color by status |
| Alarms | ☑ default on | Active alarm locations | Pulsing red/amber rings |
| DER | ☑ default on | PV, battery, EV assets | Colored circles with type icons |
| Transformers | ☑ default on | Distribution transformers | Larger markers with load color |

### 6.3 Zone Polygons

Three region polygons are drawn with Leaflet `Polygon` components:

| Region | Color | Approx Center | Default Zoom |
|---|---|---|---|
| Western Cape | #3b82f6 (blue) | [-33.92, 18.55] | 9 |
| Gauteng | #f97316 (orange) | [-26.12, 28.05] | 9 |
| KwaZulu-Natal | #16a34a (green) | [-29.85, 30.92] | 9 |

**Polygon interactions:**
- Hover → fill opacity increases (0.12 → 0.28), border weight increases
- Click → `handleDrillDown()` is called: map flies to region, `selectedZone` is updated in ZoneContext (bidirectional sync)
- Tooltip on hover: shows region name + "Click to zoom in →"

### 6.4 Bidirectional Zone Sync

```
Zone selector (Header) changed
         │
         ▼
ZoneContext.selectedZone updates
         │
         ▼
SMOCDashboard useEffect fires (prevZone sentinel = '' ensures fires on mount too)
         │
         ├─ ALL → setActiveRegion(null), flyTo SA_CENTER zoom 6
         └─ WC/GP/KZN → setActiveRegion(region.label), flyTo region.mapCenter zoom 9

──────────────────────────────────────────

Polygon clicked on map
         │
         ▼
handleDrillDown(target) called
         │
         ├─ setActiveRegion(target.name)
         ├─ setFlyTarget({center, zoom})
         └─ setSelectedZone(REGION_TO_ZONE[target.name]) → updates global zone selector
```

### 6.5 Map Scenarios

| Scenario | Description | Visual Change |
|---|---|---|
| Normal | Baseline grid state | Standard marker colors |
| EV Load Surge | High EV charging demand | Amber/red load indicators on affected feeders |
| Solar Overvoltage | Excess PV generation | Voltage warning overlays |
| Microgrid Reverse Flow | Power flowing back from DER | Reversed flow arrows on network lines |
| Fault Simulation | Simulated fault injection | Red fault markers + isolation overlays |

### 6.6 Asset Selection & Detail Panel

Clicking any marker on the map opens a slide-in detail panel:

```
┌────────────────────────────────────────────────────┐
│  [Asset Name]              [×]                     │
│  Type: Transformer / Meter / Feeder                │
│  Zone: Sandton                                     │
│                                                    │
│  ─── Real-time Metrics ───                         │
│  Voltage: 228V  |  Load: 74%  |  Status: Active   │
│  Last Reading: 2 min ago                           │
│                                                    │
│  ─── Alarm History ───                             │
│  [Table: timestamp, type, severity, resolution]    │
│                                                    │
│  ─── Action Buttons ───                            │
│  [Isolate]  [Dispatch Team]  [Remote Connect]      │
│  [Curtail]  [Load Control]                         │
└────────────────────────────────────────────────────┘
```

### 6.7 Zoom Level Behavior

| Zoom Level | View | Data Displayed |
|---|---|---|
| 5–6 | Whole country | Zone polygons, regional summary KPIs |
| 7–8 | Province level | Sub-region clusters, feeder density |
| 9–10 | City level | Individual feeders, transformer locations |
| 11–13 | Suburb level | Individual meters, DER assets |
| 14–16 | Street level | Asset detail, network topology |

---

## 7. Grid Operations Page

**Route:** `/grid-operations`  
**Access:** Admin, Operator  
**Purpose:** Detailed network performance monitoring — transformers, feeders, AMI communication

### 7.1 Page Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  KPI ROW (4 cards)                                                  │
│  [Voltage Compliance %] [Transformer Loading %] [Meter Read Success %] [Remote Ops Success %] │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────┬──────────────────────┬───────────────────────┐
│  Transformer Loading │  Voltage Profile      │  AMI Success Rate     │
│  Distribution        │  by Sub-region        │  (7 days)            │
│  (Bar chart)         │  (Bar min/avg/max)    │  (Line: success/fail) │
└──────────────────────┴──────────────────────┴───────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  TRANSFORMER TABLE                                                  │
│  [ID] [Zone] [Load %] [Status] [Max Temp] [Last Inspected]         │
│  Click row → Transformer Drilldown Panel                            │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  PREPAID METER TABLE                                                │
│  [ID] [Account] [Zone] [Status] [Balance] [Last Comm] [Signal]     │
│  Click row → Meter Drilldown Panel                                  │
└─────────────────────────────────────────────────────────────────────┘
```

### 7.2 KPI Cards

| KPI | Green | Amber | Red |
|---|---|---|---|
| Voltage Compliance | ≥ 95% | ≥ 85% | < 85% |
| Transformer Loading | < 70% | < 85% | ≥ 85% |
| Meter Read Success | ≥ 97% | ≥ 90% | < 90% |
| Remote Ops Success | ≥ 90% | ≥ 75% | < 75% |

### 7.3 Transformer Loading Colors

Load ranges use severity-appropriate colors:

| Range | Color | Meaning |
|---|---|---|
| < 50% | Green | Under-utilized |
| 50–70% | Blue | Normal operation |
| 70–85% | Amber | Elevated — monitor |
| 85–100% | Red | High risk — action required |
| > 100% | Red | Overloaded — critical |

### 7.4 Transformer Drilldown Panel

Accessed by clicking a row in the transformer table. Contains tabs:

**Tab 1 — Overview:**
- Asset metadata (ID, zone, rating kVA, installation date)
- Current: Load %, Voltage, Temperature, Tap Position
- Status badge (Active/Overloaded/Offline)

**Tab 2 — History:**
- 7-day load trend (line chart)
- Alarm event log table

**Tab 3 — Actions:**
- `[Schedule Maintenance]` — Admin/Operator only
- `[Load Shedding]` — Operator only
- `[Dispatch Field Team]` — Operator only

### 7.5 Prepaid Meter Drilldown Panel

Accessed by clicking a row in the meter table:

- Meter ID, account number, customer type
- Balance display (green = sufficient, amber/red = low)
- Last communication timestamp + signal strength indicator
- HES status: Online/Offline
- `[Remote Connect]` / `[Remote Disconnect]` buttons
- `[View Consumption History]` — opens consumption chart

---

## 8. Alerts & Intelligence Page

**Route:** `/alerts`  
**Access:** Admin, Operator  
**Purpose:** Centralized alarm management, rule engine, subscription management

### 8.1 Page Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  KPI ROW (3 cards)    [Manage Subscriptions ▼]  [Rule Engine ▼]    │
│  [Critical Alerts] [Avg Resolution Time] [Theft Alerts]            │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────┬──────────────────────────────────────────────────┐
│ Alerts by        │  Alert Trend (7 days)                           │
│ Category (Pie)   │  Stacked bar: Critical/High/Medium/Low           │
└──────────────────┴──────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  ACTIVE ALERTS TABLE                                                │
│  Filter: [Severity ▼] [Type ▼]                                     │
│  [ID] [Type] [Zone] [Asset] [Severity] [Status] [Time]             │
│  Click row → Alert Drilldown Panel                                  │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  AI ADVISORY — Alerts & Events                                      │
│  [Advisory Card 1]   [Advisory Card 2]   [Advisory Card 3]         │
└─────────────────────────────────────────────────────────────────────┘
```

### 8.2 Severity Color Coding

| Severity | Color | Usage |
|---|---|---|
| Critical | Red | Active overloads, faults — immediate action |
| High | Red | Significant issues — action within 1 hour |
| Medium | Amber | Elevated concern — monitor, plan action |
| Low | Green | Informational — no immediate action |

### 8.3 Alert Categories (Pie Chart)

| Category | Color |
|---|---|
| Transformer Overload | Red |
| Meter Tamper | Amber |
| Voltage Deviation | Blue |
| Communication Loss | Slate |
| High Energy Loss | Purple |

### 8.4 Alert Drilldown Panel

Opened by clicking an alert row. Contains:

1. **Metadata grid** — Severity, Status, Zone, Asset, Time, Trigger Rule
2. **Root Cause Analysis** — AI-generated plain text explanation
3. **Impacted Assets** — List with red status dots
4. **Timeline** — Event sequence from trigger → notification → escalation
5. **AI Suggested Action** — Purple-themed box with recommended remediation
6. **Action Buttons:** `[Acknowledge]` (green → success toast) | `[Assign to Team]` (info toast)

### 8.5 Alert Timeline Events

| Event Type | Indicator Color |
|---|---|
| Alert triggered | Red dot |
| Notification sent | Blue dot |
| Field action taken | Green dot |

### 8.6 Manage Subscriptions Modal

Fields:
- **Alert Type** — Dropdown (Transformer Overload, Voltage Deviation, Meter Tamper, Communication Loss, High Energy Loss)
- **Severity** — Toggle buttons: Critical=red, High=red, Medium=amber, Low=green
- **Notification Method** — Toggle buttons (SMS / Email / App) — purple themed
- **Preview Rule** — Monospace text: `NOTIFY via {method} when {type} severity = {severity}`
- `[Save Subscription]` button

### 8.7 Alert Rule Engine Modal

- Displays existing rules in table format
- `[+ New Rule]` button
- Rule fields: condition, threshold, severity level, notification target
- Rules evaluated every 60 seconds against live KPI stream

### 8.8 KPIs

| KPI | Green | Amber | Red |
|---|---|---|---|
| Critical Alerts | = 0 | ≤ 3 | > 3 |
| Avg Resolution Time | < 30 min | < 60 min | ≥ 60 min |
| Theft Alerts | = 0 | ≤ 2 | > 2 |

---

## 9. Energy Analytics Page

**Route:** `/energy-analytics`  
**Access:** Admin, Analyst  
**Purpose:** Consumption analysis, energy loss investigation, billing reconciliation

### 9.1 Page Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  KPI ROW (4 cards)                                                  │
│  [Energy Loss %] [Peak Demand kW] [Daily Consumption kWh] [Solar vs Expected %] │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────┬──────────────────────────────────────────────┐
│  Monthly Consumption │  Energy Loss by Zone (Pie)                   │
│  (Bar: Consumed/Loss)│                                              │
└──────────────────────┴──────────────────────────────────────────────┘
┌──────────────────────┬──────────────────────────────────────────────┐
│  AT&C Loss Breakdown │  Meter Data Accuracy (Stacked bar: 7 days)   │
│  (Pie: tech/comm/theft)│ (HES read / MDMS match / billing success) │
└──────────────────────┴──────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  FEEDER LOSS ANALYSIS TABLE                                         │
│  [Feeder ID] [Zone] [Loss %] [Billing MWh] [Usage MWh] [Theft Risk]│
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  METER DATA MONITORING TABLE                                        │
│  [Meter ID] [Zone] [Last Comm] [HES Status] [MDMS Status] [Status] │
└─────────────────────────────────────────────────────────────────────┘
```

### 9.2 KPIs

| KPI | Green | Amber | Red | Unit |
|---|---|---|---|---|
| Energy Loss | < 5% | < 12% | ≥ 12% | % |
| Peak Demand | < 300 | < 500 | ≥ 500 | kW |
| Daily Consumption | (info only) | — | — | kWh |
| Solar vs Expected | ≥ 90% | ≥ 70% | < 70% | % |

### 9.3 Feeder Loss Drilldown

Clicking a feeder row opens a panel with:
- Feeder metadata and zone
- 7-day loss trend line chart
- Theft risk indicator (High=red, Medium=amber, Low=green)
- Billing vs usage comparison bar chart
- `[Generate Report]` button

### 9.4 Meter Data Monitoring

Each meter row shows:
- Last communication timestamp (color-coded: < 1h = green, < 24h = amber, > 24h = red)
- HES Online/Offline badge
- MDMS Synced/Pending badge
- Overall status badge

Clicking a row opens a meter detail panel with full communication history.

---

## 10. DER & Smart Energy Page

**Route:** `/der-energy`  
**Access:** Admin, Analyst  
**Purpose:** Distributed Energy Resource management — Solar PV, EV charging, battery storage

### 10.1 Page Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  KPI ROW (4 cards + DER Summary card)                               │
│  [Solar vs Expected %] [EV Load Impact %] [Storage Utilization %]   │
│  [Peak Demand kW] | [DER Capacity: Solar / EV / Battery totals]     │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────┬──────────────────────┬───────────────────────┐
│  Solar Generation    │  EV Demand Curve      │  Battery Cycles (7d)  │
│  Curve (kW)          │  (kW load vs time)    │  Charge/Discharge/SOC │
│  Area chart          │  Area chart           │  Composed chart       │
└──────────────────────┴──────────────────────┴───────────────────────┘
┌──────────────────────┬──────────────────────────────────────────────┐
│  DER MINI MAP        │  DER ASSET STATUS TABLE                      │
│  (Leaflet map with   │  [Asset ID] [Type] [Zone] [Capacity]         │
│  region polygons     │  [Output/SOC] [Status]                       │
│  + DER markers)      │  Click row → Asset Drilldown                 │
└──────────────────────┴──────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  AI ADVISORY — DER & Smart Energy                                   │
│  [Advisory Card 1]   [Advisory Card 2]   [Advisory Card 3]         │
└─────────────────────────────────────────────────────────────────────┘
```

### 10.2 DER Summary Card

Shows totals by DER type:
- ☀️ Solar: total active kW generation (amber colored)
- ⚡ EV Load: total EV charging demand kW (blue colored)
- 🔋 Battery: total storage capacity kWh (green colored)

### 10.3 DER Mini Map

The embedded Leaflet map (`DERMiniMap.jsx`) shows:
- 3 region polygons (same as full GIS map)
- DER asset CircleMarkers:
  - Solar PV: amber (#FBBF24)
  - Battery: green (#22C55E)
  - EV Charger: blue (#3B82F6)
- Zone sync: clicking polygon updates global zone; zone selector change flies map
- Legend overlay (bottom-left)
- Asset count badge (top-right)
- `scrollWheelZoom={false}` — prevents accidental scroll hijack when embedded

### 10.4 DER Asset Types

| Type | Icon | Color | Metrics Tracked |
|---|---|---|---|
| Solar PV | ☀️ | Amber | Capacity (kW), Current output (kW), Status |
| Battery Storage | 🔋 | Green | Capacity (kWh), SOC (%), Status (Charging/Discharging) |
| EV Charger | ⚡ | Blue | Capacity (kW), Current demand (kW), Status |

### 10.5 DER Asset Status Values

| Status | Badge Color | Description |
|---|---|---|
| Active | Green | Generating / operating normally |
| Charging | Green | Battery in charge cycle |
| Discharging | Purple | Battery in discharge/export cycle |
| Curtailed | Amber | Output reduced by operator command |
| Offline | Red | Not communicating or fault state |

### 10.6 DER Asset Drilldown Panel

- Asset metadata: type, zone, capacity, install date
- Real-time output / SOC with color gradient bar
- Performance ratio vs expected (amber if < 80%)
- 7-day generation/SOC trend chart
- `[Curtail Output]` (Admin/Operator) | `[Remote Restart]` (Admin)

### 10.7 KPIs

| KPI | Green | Amber | Red |
|---|---|---|---|
| Solar vs Expected | ≥ 90% | ≥ 70% | < 70% |
| EV Load Impact | < 10% | < 20% | ≥ 20% |
| Storage Utilization | ≥ 60% | ≥ 40% | < 40% |
| Peak Demand | < 300kW | < 500kW | ≥ 500kW |

---

## 11. Simulation Lab Page

**Route:** `/simulation-lab`  
**Access:** Admin only  
**Purpose:** Pre-execution scenario modelling — test corrective actions in simulation before live deployment

### 11.1 Page Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  HEADER CARD                                                        │
│  [⚙ Grid Simulation Engine]                                        │
│  "Model grid scenarios and evaluate AI corrective actions"          │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  SCENARIO SELECTOR (4 cards)                                        │
│  [☀️ Solar Overvoltage] [⚡ EV Load Surge]                         │
│  [🔄 Microgrid Reverse Flow] [⚠️ Fault Simulation]                │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  SIMULATION CONTROL PANEL (appears after scenario selected)        │
│  ─ Scenario name + description                                      │
│  ─ [Run Simulation] button                                          │
│  ─ Progress bar (animated, scenario color gradient)                 │
│  ─ Before/After KPI comparison                                      │
│  ─ Before/After bar chart + Impact Summary                          │
│  ─ Purple AI Recommendation box                                     │
│  ─ [Explain Decision] [Reset] buttons                               │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  COMPARISON PANEL (after simulation complete)                       │
│  ─ Grid metrics table (per-zone before vs after)                   │
│  ─ Before/After bar chart                                           │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  AI ADVISORY — Simulation Lab                                       │
│  [Advisory Card 1]   [Advisory Card 2]   [Advisory Card 3]         │
└─────────────────────────────────────────────────────────────────────┘
```

### 11.2 Simulation Scenarios

| Scenario | Color | Description |
|---|---|---|
| Solar Overvoltage | Amber | Excess PV injection causing voltage rise above 253V |
| EV Load Surge | Blue | Simultaneous EV charging causing demand spike |
| Microgrid Reverse Flow | Purple | DER export exceeds import, reverse power flow |
| Fault Simulation | Red | Feeder fault, isolation and load restoration |

### 11.3 Simulation Execution Flow

```
Select scenario
       │
       ▼
Click [Run Simulation]
       │
       ▼
Progress bar animates 0% → 100% (3 seconds)
setRunning(true) → setDone(false)
       │
       ▼
Simulation complete → setDone(true)
       │
       ▼
Display:
  ─ "✓ Simulation Complete — Before vs After"
  ─ Bar chart: Before vs After for each KPI
  ─ Impact summary: positive = red, negative = green
  ─ AI Recommendation (purple card)
       │
       ▼
[Explain Decision] → opens AI Drilldown panel
[Reset] → clears results
```

### 11.4 KPI Change Color Logic

| Delta Direction | Meaning | Color |
|---|---|---|
| Positive (↑) | Increase (worsening for load/loss metrics) | Red |
| Negative (↓) | Decrease (improvement) | Green |

### 11.5 Explain Decision Panel

Opens `AIDrilldown` component showing:
- Confidence bar (purple)
- Inputs used (list)
- Logic applied (text explanation)
- Recommended actions (numbered list)
- `[Accept & Execute]` and `[Dismiss]` buttons

---

## 12. Asset Management Page

**Route:** `/asset-management`  
**Access:** Admin only  
**Purpose:** Fleet health monitoring — devices, sensors, firmware, supplier performance

### 12.1 Page Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  KPI ROW (3 cards)                                                  │
│  [Device Uptime %] [Sensor Health %] [Supplier Performance %]       │
└─────────────────────────────────────────────────────────────────────┘
┌──────────────────────┬──────────────────────────────────────────────┐
│  Asset Health Trend  │  Sensor Quality Score                        │
│  (Line: meters/      │  (Horizontal bar chart)                      │
│   transformers/sensors) │                                           │
└──────────────────────┴──────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────┐
│  ASSET INVENTORY TABLE                                              │
│  [Type] [Total] [Active] [Maintenance] [Failed] [% Active]          │
└─────────────────────────────────────────────────────────────────────┘
```

### 12.2 KPIs

| KPI | Green | Amber | Red |
|---|---|---|---|
| Device Uptime | ≥ 99% | ≥ 95% | < 95% |
| Sensor Health | ≥ 96% | ≥ 90% | < 90% |
| Supplier Performance | ≥ 85% | ≥ 70% | < 70% |

### 12.3 Asset Inventory Columns

| Column | Color Logic |
|---|---|
| Active | Green text |
| Failed | Red text if > 0, slate if = 0 |
| % Active | RAG threshold colored |

---

## 13. Zone Filter System

### 13.1 Zone Definitions

| Zone ID | Label | Short | City | Lat/Lon | Default Zoom |
|---|---|---|---|---|---|
| ALL | All Zones | All | South Africa | [-30.56, 22.94] | 6 |
| WESTERN_CAPE | Western Cape | WC | Cape Town | [-33.92, 18.55] | 9 |
| GAUTENG | Gauteng | GP | Johannesburg | [-26.12, 28.05] | 9 |
| KWAZULU_NATAL | KwaZulu-Natal | KZN | Durban | [-29.85, 30.92] | 9 |

### 13.2 Zone Selector UI

Located in the Header (visible on all pages):

```
┌───────────────────────────────────────────────────────┐
│  ● Western Cape  │  [All] [WC] [GP] [KZN]             │
│  (active zone pill with pulse dot)   (segmented btns) │
└───────────────────────────────────────────────────────┘
```

All buttons and the active pill use **accent-blue** theme (not severity colors).

### 13.3 Data Flow on Zone Change

```
User selects zone
       │
       ▼
setSelectedZone(zoneId)
       │
       ├─ ZoneContext.selectedZone updates
       │
       ├─ useZoneData() re-computes:
       │    ├─ kpis (KPI values for zone)
       │    ├─ loadTimeSeries (24h chart data)
       │    ├─ voltageProfile (voltage bar data)
       │    ├─ meters (meter table)
       │    ├─ transformers (transformer table)
       │    ├─ alerts (alert table + category chart)
       │    ├─ alertsByCategory (pie chart)
       │    ├─ derAssets (DER table + mini map)
       │    ├─ monthlyConsumption
       │    ├─ lossData
       │    ├─ assetInventory
       │    ├─ zoneBreakdown
       │    └─ aiAdvisories (zone-specific AI advice)
       │
       ├─ useRealTime() re-seeds with zone kpis
       │
       ├─ GIS map FlyController → flyTo zone center
       │
       └─ DER mini-map FlyController → flyTo zone center
```

### 13.4 Drill-Down Hierarchy

```
Zone (ALL → WC / GP / KZN)
       │
       ▼
Region (e.g. Gauteng)
       │
       ▼
Sub-region / City (e.g. Sandton, Soweto)
       │
       ▼
Feeder (e.g. FDR-SAN-01)
       │
       ▼
Transformer (e.g. TXR-SOW-02)
       │
       ▼
Meter (e.g. MTR-JHB-001)
```

Each level is accessed via:
- Clicking zone polygons on the GIS map
- Clicking rows in tables (transformers, meters, feeders)
- Clicking KPI cards (opens zone breakdown panel)

---

## 14. Interactive Elements & Commands

### 14.1 Action Button Inventory

| Button | Location | Permission | Behavior |
|---|---|---|---|
| Acknowledge Alert | Alert Drilldown | Admin, Operator | Sets alert status to Acknowledged, shows success toast |
| Assign to Team | Alert Drilldown | Admin, Operator | Triggers field team dispatch workflow, shows info toast |
| Remote Connect | Meter Drilldown | Admin, Operator | Issues remote connect command via HES |
| Remote Disconnect | Meter Drilldown | Admin, Operator | Issues remote disconnect (requires 2FA in production) |
| Curtail Output | DER Drilldown | Admin, Operator | Reduces DER output to configured limit |
| Load Shedding | Transformer Drilldown | Operator, Admin | Initiates controlled load shedding on affected feeder |
| Schedule Maintenance | Transformer Drilldown | Admin | Creates maintenance ticket |
| Run Simulation | Simulation Lab | Admin | Executes scenario model |
| Accept & Execute | AI Drilldown | Admin | Accepts AI recommendation and triggers execution |
| Dismiss | AI Drilldown | All | Dismisses advisory without action |
| Save Subscription | Alerts Modal | Admin, Operator | Saves alert notification rule |

### 14.2 Toast Notification System

All actions trigger a toast notification:

| Type | Color | Icon | Usage |
|---|---|---|---|
| success | Green | ✓ | Action completed successfully |
| info | Blue | ℹ | Action acknowledged / dispatched |
| warning | Amber | ⚠ | Action completed with caveats |
| error | Red | ✕ | Action failed |

Toasts appear in the bottom-right corner, auto-dismiss after 3 seconds, animate in/out.

### 14.3 Role-Based Button Visibility

| Action | Admin | Operator | Analyst | Viewer |
|---|---|---|---|---|
| Acknowledge Alert | ✅ | ✅ | ❌ | ❌ |
| Remote Connect/Disconnect | ✅ | ✅ | ❌ | ❌ |
| Curtail DER | ✅ | ✅ | ❌ | ❌ |
| Load Shedding | ✅ | ✅ | ❌ | ❌ |
| Run Simulation | ✅ | ❌ | ❌ | ❌ |
| Accept AI Recommendation | ✅ | ❌ | ❌ | ❌ |
| Save Alert Rules | ✅ | ✅ | ❌ | ❌ |
| Export Reports | ✅ | ✅ | ✅ | ❌ |

---

## 15. AI Advisory System

### 15.1 Overview

The AI Advisory system is displayed on every page as a section of 3 advisory cards. Each advisory represents a machine-generated insight based on current grid state, historical patterns, and predictive models.

**Design Rule:** All AI-related elements use **purple** exclusively (`status-purple = #8B5CF6`) to visually distinguish AI content from operator-generated data.

### 15.2 Advisory Card Structure

```
┌────────────────────────────────────────────────────────────┐
│  [🤖 AI icon]   AI Advisory          [Severity Badge]      │
│                 [Advisory Title]                           │
│                                                            │
│  Summary text (1–2 sentences)                              │
│                                                            │
│  ████████████████░░░░  87% confidence                     │
│                                                            │
│  View explanation →                                        │
└────────────────────────────────────────────────────────────┘
```

### 15.3 Advisory Severity Badges (within AI cards)

| Severity | Color | Example |
|---|---|---|
| Critical | Red | Transformer failure imminent — act within 2 hours |
| High | Red | EV surge risk this evening |
| Medium | Amber | Suboptimal solar curtailment scheduled |
| Low | Green | Minor voltage deviation — self-correcting |

### 15.4 AI Drilldown Panel

Clicking any AI Advisory card opens the `AIDrilldown` component (right-side panel) with:

1. **Confidence meter** — horizontal bar, purple gradient, percentage
2. **Severity** — color-coded (Critical/High=red, Medium=amber, Low=green)
3. **Inputs Used** — list of data sources the AI considered
4. **Logic Applied** — plain English explanation of the reasoning chain
5. **Recommended Actions** — numbered list in purple action boxes
6. **Buttons:** `[Accept & Execute]` | `[Dismiss]`

### 15.5 Zone-Specific Advisories

Each zone has its own set of AI advisories in `zoneData.js`. Switching zone updates the advisories shown on all pages.

### 15.6 Advisory Data Schema

```js
{
  id: 'ADV-001',
  title: 'Transformer Overload Risk — Soweto Zone',
  summary: 'TXR-SOW-02 at 108% load, thermal runaway risk in 4h',
  severity: 'Critical',  // Critical | High | Medium | Low
  confidence: 92,        // percentage 0–100
  inputs: ['SCADA telemetry', '72h load history', 'Weather forecast'],
  logic: 'Load trending +2.3% per hour. At current rate, 125% by 18:00...',
  actions: [
    'Reduce feeder load by 15% via controlled load shedding',
    'Dispatch thermal inspection team',
    'Activate backup transformer on FDR-SOW-03',
  ]
}
```

---

## 16. UI/UX Design Guidelines

### 16.1 Color System

| Purpose | Token | Hex | Usage |
|---|---|---|---|
| Page background | `bg-primary` | `#0B1426` | Main page background |
| Secondary bg | `bg-secondary` | `#111C36` | Sidebar, header, panels |
| Card bg | `bg-card` | `#111C36` | All card components |
| Border | `border-color` | `#1F2A44` | All borders, dividers |
| Critical / High severity | `status-red` | `#EF4444` | Red indicators |
| Medium severity | `status-amber` | `#F59E0B` | Amber indicators |
| Low severity / healthy | `status-green` | `#22C55E` | Green indicators |
| AI advisory | `status-purple` | `#8B5CF6` | All AI content |
| Primary interactive | `accent-blue` | `#3B82F6` | Buttons, selection, charts |

### 16.2 Color Assignment Rules

| Use Case | Color |
|---|---|
| Critical severity alert | Red |
| High severity alert | Red |
| Medium severity / warning | Amber |
| Low severity / healthy / good | Green |
| AI advisory (any AI content) | Purple |
| Navigation, selection, zone buttons | Blue |
| General charts (non-severity) | Blue |
| Success operations | Green |
| Failure operations | Red |
| Orange / Cyan | **Never used** — reserved colors eliminated |

### 16.3 Typography

| Element | Font | Size | Weight |
|---|---|---|---|
| KPI values | Poppins | 3xl | Bold |
| Section headings | Inter | sm | Semibold |
| Table headers | Inter | xs | Medium |
| Table cells | Inter | xs | Normal |
| Badge text | Inter | xs | Medium |
| Clock | Monospace | sm | Semibold |

### 16.4 Component Design Standards

#### Cards
```
rounded-xl  border border-border-color  bg-bg-card
```
Hover on interactive cards: `scale(1.02) translateY(-1px)`

#### KPI Widget
```
Card with colored icon box (RAG color)
Large bold KPI value (RAG color)
Trend indicator (↑ green, ↓ red)
Click → drilldown panel
```

#### Badges
- `badge-red` — Critical/High severity
- `badge-amber` — Medium severity
- `badge-green` — Low severity / active/healthy status
- `badge-purple` — AI related / discharging
- `badge-blue` — Informational

#### Buttons
- `btn-primary` — Blue filled, white text
- `btn-ghost` — Border only, hover accent-blue

### 16.5 Animation Standards

| Interaction | Animation |
|---|---|
| Page transition | Fade + slight Y slide (Framer Motion) |
| KPI value update | Fade in from slight Y offset |
| Card hover | scale(1.02) + translateY(-1px) |
| Drilldown panel | Spring slide from right (damping: 28, stiffness: 280) |
| Progress bars | Width transition (1 second) |
| Map fly-to | Leaflet flyTo (duration: 1.1–1.2s) |
| Toast notification | Slide in from right + fade |

### 16.6 Responsive Behavior

The dashboard is optimized for large screens (operators use 24"+ monitors). Minimum target: 1280px width. The ZoneSelector active pill is hidden on small screens (`hidden sm:flex`).

---

## 17. Data Flow & Architecture

### 17.1 Data Sources (Production Reference)

| Source | System | Data | Refresh |
|---|---|---|---|
| Smart Meters | AMI / HES | kWh reads, voltage, tamper | 15 min (interval), real-time (alarms) |
| SCADA | Supervisory Control | Transformer load, feeder status, outages | 5 seconds |
| MDMS | Meter Data Mgmt | Validated consumption, billing data | Hourly batch |
| DER Devices | DER Management System | Solar output, battery SOC, EV demand | 1 minute |
| GIS Server | GIS Database | Asset locations, network topology | Daily |
| Weather API | External | Temperature, solar irradiance | 1 hour |

### 17.2 Current Implementation (Frontend Simulation)

| Module | File | Behavior |
|---|---|---|
| Baseline KPIs | `dummyData.js` | Static constants per KPI |
| Zone KPIs | `zoneData.js` | Per-zone static values |
| Real-time jitter | `useRealTime.js` | ±2–3% random variation every 4s |
| Time series | `zoneData.js` | Pre-computed 24-hour arrays |
| AI advisories | `dummyData.js` | Static advisory objects per zone |
| Simulation | `dummyData.js` | Before/after KPI pairs per scenario |
| GIS data | Inline in TSX | Hardcoded marker coordinates |

### 17.3 Real-Time Simulation Architecture

```js
// useRealTime.js
function useRealTime(intervalMs = 4000, baseKpis = null) {
  const base = baseKpis || initialKPIs
  const [kpis, setKPIs] = useState(base)

  // Re-seed when zone changes
  useEffect(() => {
    if (prevBase.current !== base) { setKPIs(base) }
  }, [base])

  // Jitter every 4 seconds
  useEffect(() => {
    const id = setInterval(() => {
      setKPIs(prev => applyJitter(prev, base))
    }, intervalMs)
    return () => clearInterval(id)
  }, [base, intervalMs])
}
```

### 17.4 Future Integration Architecture

```
[AMI Head-End System] ──WebSocket──→ [SMOC API Gateway]
                                              │
                            ┌─────────────────┤
                            │                 │
                    [REST API]         [WebSocket API]
                    (historical)       (real-time stream)
                            │                 │
                     [React Query]    [useWebSocket hook]
                            │                 │
                     [ZoneData hook] ←────────┘
                            │
                     [Dashboard Components]
```

### 17.5 Data Refresh Strategy

| Data Type | Method | Interval |
|---|---|---|
| KPI values | WebSocket push | 4–5 seconds |
| Chart time series | REST poll | 1 minute |
| Alert table | REST poll + WebSocket push on new alarm | 30 seconds + instant |
| GIS asset positions | REST poll | 5 minutes |
| AI advisories | REST poll | 15 minutes |
| Monthly reports | REST on demand | User-triggered |

---

## 18. Page Navigation Flow

### 18.1 Complete Navigation Tree

```
[App loads]
     │
     ▼
[Load session from localStorage]
     │
  ┌──┴──┐
  │No   │ Yes
  ▼     ▼
/login  RoleRedirect ──→ DEFAULT_ROUTE[role]

/login ──────────────────────────────────────────────────────┐
     │ submit credentials                                    │
     │ success                                               │
     ▼                                                       │
DEFAULT_ROUTE[role]                                          │
     │                                                       │
     ├─ admin ────→ /control-tower ─────→ /grid-operations  │
     │                             ├────→ /alerts           │
     │                             ├────→ /energy-analytics │
     │                             ├────→ /der-energy       │
     │                             ├────→ /simulation-lab   │
     │                             └────→ /asset-management │
     │                                                       │
     ├─ operator ──→ /control-tower ─────→ /grid-operations │
     │                             └────→ /alerts           │
     │                                                       │
     ├─ analyst ───→ /energy-analytics ──→ /der-energy      │
     │                                                       │
     └─ viewer ────→ /control-tower (read only)              │
                                                             │
[logout] ────────────────────────────────────────────────────┘
     │
     ▼
/login
```

### 18.2 Intra-Page Navigation (Drill-Downs)

```
Any Page
     │
     ├─ Click KPI Card ─────────────→ [Right DrilldownPanel: zone breakdown]
     │
     ├─ Click Table Row ────────────→ [Right DrilldownPanel: asset detail]
     │
     ├─ Click AI Advisory Card ─────→ [Right AIDrilldown Panel: AI explanation]
     │
     ├─ Click GIS Marker ───────────→ [GIS Asset Detail Panel]
     │
     ├─ Click GIS Zone Polygon ─────→ [Zone change + fly-to + all pages update]
     │
     └─ Click Zone Selector ────────→ [Global zone change + all pages update]
```

---

## 19. Example User Journeys

### 19.1 Journey 1: Admin — Morning Operations Review

```
08:00 — Admin logs in (admin / admin-admin)
         │
         ▼
         Lands on /control-tower
         ─ Sees Network Load at 78.3% (blue)
         ─ Active Alarms: 23 (amber — approaching threshold)
         ─ 3 Outages (red — above amber threshold of 2)
         │
         ▼
         Scans GIS map → sees red pulsing alarm on Soweto
         ─ Clicks TXR-SOW-02 marker → Asset Detail Panel opens
         ─ Reads: 108% load, temperature 78°C
         ─ Clicks [Schedule Maintenance]
         │
         ▼
         Clicks "KwaZulu-Natal" zone button in header
         ─ All KPIs update: Load=76.9%, Alarms=8
         ─ GIS map flies to Durban region
         ─ 1 outage in KZN (amber)
         │
         ▼
         Navigates to /alerts
         ─ Filters: Severity=Critical → 2 critical alerts shown
         ─ Clicks alert row → Drilldown opens
         ─ Reads AI Suggested Action
         ─ Clicks [Acknowledge] → success toast
         │
         ▼
         Navigates to /simulation-lab
         ─ Selects "EV Load Surge" scenario
         ─ Clicks [Run Simulation]
         ─ Views before/after: Load +18%, Voltage -4%
         ─ Reads AI recommendation: "Pre-activate battery storage at 17:30"
         ─ Clicks [Accept & Execute] → dispatches command
```

### 19.2 Journey 2: Operator — Responding to a Critical Alert

```
14:30 — Operator logs in (operator / operator-operator)
         │
         ▼
         Lands on /control-tower
         ─ Alert bell badge shows 7 alerts
         ─ AT&C Loss at 12.4% (red)
         │
         ▼
         Navigates to /alerts
         ─ Sees "Transformer Overload" — Critical — Soweto
         ─ Clicks row → Drilldown opens
         ─ Reads Root Cause: "EV charging surge + high ambient temperature"
         ─ Reads AI Suggested Action: "Reduce feeder load by 15%"
         ─ Clicks [Assign to Team] → info toast: "Field team alerted"
         │
         ▼
         Navigates to /grid-operations
         ─ Selects Gauteng zone
         ─ Finds TXR-SOW-02 in transformer table (load >100%)
         ─ Clicks row → Drilldown with Load Shedding button
         ─ Clicks [Load Shedding] → success toast
         │
         ▼
         Monitors /control-tower
         ─ Network Load begins dropping (real-time jitter simulation)
         ─ Active Alarms count decreases
```

### 19.3 Journey 3: Analyst — Energy Loss Investigation

```
10:00 — Analyst logs in (analyst / analyst-analyst)
         │
         ▼
         Lands on /energy-analytics (default route for analyst)
         ─ Sees AT&C Loss: 12.4% (red — above 12% threshold)
         ─ Monthly consumption chart shows consumption > loss
         │
         ▼
         Selects "Gauteng" zone
         ─ AT&C Loss rises to 13.8% (red)
         ─ Feeder loss table updates with Gauteng feeders
         │
         ▼
         Clicks FDR-GER-01 row (Theft Risk: High)
         ─ Drilldown opens
         ─ Loss: 18.9% — highest in zone
         ─ Billing: 4240 MWh, Usage: 3439 MWh — 801 MWh gap
         ─ Clicks [Generate Report]
         │
         ▼
         Navigates to /der-energy
         ─ Solar vs Expected: 82.4% (amber for Gauteng)
         ─ Clicks DER mini-map polygon → zone confirmed
         ─ Checks battery SOC trend
         ─ Reviews AI Advisory about storage utilization
```

### 19.4 Journey 4: Viewer — Read-Only Dashboard Check

```
Viewer logs in (viewer / viewer-viewer)
         │
         ▼
         Lands on /control-tower
         ─ Sees KPIs and GIS map (read-only, no action buttons)
         ─ Can click KPI cards → DrilldownPanel (read-only data)
         ─ Can click AI Advisory cards → AIDrilldown (read-only)
         ─ Cannot click action buttons (Acknowledge, Assign, etc.)
         ─ Sidebar shows only Control Tower nav item
         ─ Zone selector is visible and functional (can still filter view)
```

---

## 20. Appendix: KPI Reference Table

### 20.1 Full KPI Registry

| KPI Key | Label | Unit | Green | Amber | Red | Used On |
|---|---|---|---|---|---|---|
| `activeMeters` | Active Meters | % | ≥ 95 | ≥ 85 | < 85 | Control Tower, Grid Ops |
| `networkLoad` | Network Load | % | < 70 | < 85 | ≥ 85 | Control Tower, Grid Ops |
| `activeAlarms` | Active Alarms | count | < 10 | < 20 | ≥ 20 | Control Tower |
| `outages` | Outages | count | = 0 | ≤ 2 | > 2 | Control Tower |
| `atcLoss` | AT&C Loss | % | < 8 | < 15 | ≥ 15 | Control Tower, Energy |
| `voltageCompliance` | Voltage Compliance | % | ≥ 95 | ≥ 85 | < 85 | Grid Operations |
| `transformerLoading` | Transformer Loading | % | < 70 | < 85 | ≥ 85 | Grid Operations |
| `meterReadSuccess` | Meter Read Success | % | ≥ 97 | ≥ 90 | < 90 | Grid Operations |
| `remoteOpsSuccess` | Remote Ops Success | % | ≥ 90 | ≥ 75 | < 75 | Grid Operations |
| `criticalAlerts` | Critical Alerts | count | = 0 | ≤ 3 | > 3 | Alerts |
| `avgResolutionTime` | Avg Resolution Time | min | < 30 | < 60 | ≥ 60 | Alerts |
| `theftAlerts` | Theft Alerts | count | = 0 | ≤ 2 | > 2 | Alerts |
| `energyLoss` | Energy Loss | % | < 5 | < 12 | ≥ 12 | Energy Analytics |
| `peakDemand` | Peak Demand | kW | < 300 | < 500 | ≥ 500 | Energy Analytics, DER |
| `dailyConsumption` | Daily Consumption | kWh | — | — | — | Energy Analytics |
| `solarVsExpected` | Solar vs Expected | % | ≥ 90 | ≥ 70 | < 70 | DER & Smart Energy |
| `evLoadImpact` | EV Load Impact | % | < 10 | < 20 | ≥ 20 | DER & Smart Energy |
| `storageUtilization` | Storage Utilization | % | ≥ 60 | ≥ 40 | < 40 | DER & Smart Energy |
| `deviceUptime` | Device Uptime | % | ≥ 99 | ≥ 95 | < 95 | Asset Management |
| `sensorHealth` | Sensor Health | % | ≥ 96 | ≥ 90 | < 90 | Asset Management |
| `supplierPerformance` | Supplier Performance | % | ≥ 85 | ≥ 70 | < 70 | Asset Management |

### 20.2 Zone KPI Comparison

| KPI | All Zones | Western Cape | Gauteng | KwaZulu-Natal |
|---|---|---|---|---|
| Active Meters % | 94.7 | 97.8 | 93.6 | 91.2 |
| Network Load % | 78.3 | 61.4 | 84.7 | 76.9 |
| Active Alarms | 23 | 5 | 13 | 8 |
| Outages | 3 | 0 | 2 | 1 |
| AT&C Loss % | 12.4 | 7.2 | 13.8 | 14.9 |
| Voltage Compliance % | 91.2 | 96.1 | 89.4 | 88.2 |
| Transformer Loading % | 73.8 | 58.2 | 80.1 | 74.6 |
| Critical Alerts | 7 | 1 | 4 | 2 |
| Solar vs Expected % | 87.3 | 94.2 | 82.4 | 89.1 |
| EV Load Impact % | 14.6 | 9.1 | 17.8 | 11.4 |
| Peak Demand kW | 487 | 198 | 218 | 162 |

---

*Document generated: 3 May 2026*  
*SMOC v1.0 — Smart Meter Operations Centre*  
*South Africa Distribution Network Digital Twin*
