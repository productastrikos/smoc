import { useState, useEffect, useCallback, useRef } from 'react'
import { initialKPIs } from '../data/dummyData'

function jitter(val, pct = 0.015) {
  const delta = val * pct * (Math.random() * 2 - 1)
  return Math.round((val + delta) * 10) / 10
}

function jitterInt(val, range = 1) {
  return Math.max(0, val + Math.floor(Math.random() * (range * 2 + 1)) - range)
}

export function useRealTime(intervalMs = 4000, baseKpis = null) {
  const base = baseKpis || initialKPIs
  const [kpis, setKPIs] = useState(base)

  // When baseKpis changes (zone switch) — re-seed immediately
  const prevBase = useRef(base)
  useEffect(() => {
    if (prevBase.current !== base) {
      prevBase.current = base
      setKPIs(base)
    }
  }, [base])

  const tick = useCallback(() => {
    setKPIs((prev) => ({
      ...prev,
      activeMeters: Math.min(100, Math.max(85, jitter(prev.activeMeters, 0.008))),
      networkLoad: Math.min(100, Math.max(40, jitter(prev.networkLoad, 0.02))),
      activeAlarms: Math.max(0, jitterInt(prev.activeAlarms, 2)),
      outages: Math.max(0, jitterInt(prev.outages, 1)),
      atcLoss: Math.max(5, Math.min(25, jitter(prev.atcLoss, 0.015))),
      voltageCompliance: Math.min(100, Math.max(75, jitter(prev.voltageCompliance, 0.008))),
      transformerLoading: Math.min(110, Math.max(40, jitter(prev.transformerLoading, 0.018))),
      meterReadSuccess: Math.min(100, Math.max(80, jitter(prev.meterReadSuccess, 0.006))),
      remoteOpsSuccess: Math.min(100, Math.max(70, jitter(prev.remoteOpsSuccess, 0.012))),
      criticalAlerts: Math.max(0, jitterInt(prev.criticalAlerts, 1)),
      avgResolutionTime: Math.max(10, jitter(prev.avgResolutionTime, 0.05)),
      theftAlerts: Math.max(0, jitterInt(prev.theftAlerts, 1)),
      energyLoss: Math.max(5, Math.min(25, jitter(prev.energyLoss, 0.015))),
      peakDemand: Math.max(300, jitter(prev.peakDemand, 0.02)),
      dailyConsumption: Math.max(8000, jitter(prev.dailyConsumption, 0.01)),
      solarVsExpected: Math.min(100, Math.max(60, jitter(prev.solarVsExpected, 0.015))),
      evLoadImpact: Math.min(40, Math.max(5, jitter(prev.evLoadImpact, 0.03))),
      storageUtilization: Math.min(100, Math.max(20, jitter(prev.storageUtilization, 0.02))),
      deviceUptime: Math.min(100, Math.max(88, jitter(prev.deviceUptime, 0.005))),
      sensorHealth: Math.min(100, Math.max(80, jitter(prev.sensorHealth, 0.008))),
      supplierPerformance: Math.min(100, Math.max(60, jitter(prev.supplierPerformance, 0.01))),
    }))
  }, [])

  useEffect(() => {
    const id = setInterval(tick, intervalMs)
    return () => clearInterval(id)
  }, [tick, intervalMs])

  return kpis
}
