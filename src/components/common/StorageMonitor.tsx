/**
 * @fileoverview Storage Monitor Component
 * 
 * This component provides real-time storage monitoring and management capabilities.
 * It displays storage usage, triggers automatic cleanup, and provides manual cleanup options.
 */

import React, { memo, useState, useEffect, useCallback, useMemo } from 'react'
import { HardDrive, Trash2, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { storageService } from '@/services/storage'
import { formatStorageSize, getStorageHealthStatus } from '@/hooks/useStorage'

/**
 * @interface StorageMonitorProps
 * @description Props for StorageMonitor component
 */
interface StorageMonitorProps {
  onCleanupComplete?: (result: { success: boolean; details?: any }) => void
  showDetailedView?: boolean
  autoRefreshInterval?: number
}

/**
 * @interface StorageStats
 * @description Storage statistics interface
 */
interface StorageStats {
  localStorage: {
    used: number
    available: number
    total: number
    percentage: number
    breakdown: Record<string, number>
  }
  sessionStorage: {
    used: number
    available: number
    total: number
    percentage: number
    breakdown: Record<string, number>
  }
}

/**
 * @component StorageMonitor
 * @description Monitors and manages storage usage with cleanup capabilities
 */
export const StorageMonitor: React.FC<StorageMonitorProps> = memo(({
  onCleanupComplete,
  showDetailedView = false,
  autoRefreshInterval = 30000 // 30 seconds
}) => {
  const [storageStats, setStorageStats] = useState<StorageStats | null>(null)
  const [isCleaningUp, setIsCleaningUp] = useState(false)
  const [lastCleanup, setLastCleanup] = useState<Date | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  /**
   * Refresh storage statistics
   */
  const refreshStats = useCallback(async () => {
    try {
      const detailedInfo = storageService.getDetailedStorageInfo()
      setStorageStats(detailedInfo)
    } catch (error) {
      console.error('Failed to refresh storage stats:', error)
    }
  }, [])

  /**
   * Auto-refresh storage stats
   */
  useEffect(() => {
    refreshStats()

    if (autoRefreshInterval > 0) {
      const interval = setInterval(refreshStats, autoRefreshInterval)
      return () => clearInterval(interval)
    }
  }, [refreshStats, autoRefreshInterval])

  /**
   * Perform storage cleanup
   */
  const performCleanup = useCallback(async () => {
    setIsCleaningUp(true)

    try {
      const result = storageService.performMaintenanceCleanup()
      setLastCleanup(new Date())

      // Refresh stats after cleanup
      await refreshStats()

      onCleanupComplete?.(result)

      return result
    } catch (error) {
      const errorResult = {
        success: false,
        error: error instanceof Error ? error.message : 'Cleanup failed'
      }

      onCleanupComplete?.(errorResult)
      return errorResult
    } finally {
      setIsCleaningUp(false)
    }
  }, [refreshStats, onCleanupComplete])

  /**
   * Get storage health status and color
   */
  const storageHealth = useMemo(() => {
    if (!storageStats) return { status: 'unknown', color: 'gray' }

    const localStatus = getStorageHealthStatus(storageStats.localStorage.percentage)
    const sessionStatus = getStorageHealthStatus(storageStats.sessionStorage.percentage)

    // Use the worse of the two statuses
    const overallStatus = localStatus === 'critical' || sessionStatus === 'critical'
      ? 'critical'
      : localStatus === 'warning' || sessionStatus === 'warning'
        ? 'warning'
        : 'healthy'

    const colors = {
      healthy: 'text-green-600 dark:text-green-400',
      warning: 'text-yellow-600 dark:text-yellow-400',
      critical: 'text-red-600 dark:text-red-400',
      unknown: 'text-gray-600 dark:text-gray-400'
    }

    return { status: overallStatus, color: colors[overallStatus] }
  }, [storageStats])

  /**
   * Render storage usage bar
   */
  const renderUsageBar = useCallback((percentage: number, label: string) => {
    const health = getStorageHealthStatus(percentage)
    const barColors = {
      healthy: 'bg-green-500',
      warning: 'bg-yellow-500',
      critical: 'bg-red-500'
    }

    return (
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>{label}</span>
          <span>{percentage.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${barColors[health]}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    )
  }, [])

  /**
   * Render storage breakdown
   */
  const renderStorageBreakdown = useCallback((breakdown: Record<string, number>, total: number) => {
    const entries = Object.entries(breakdown)
      .filter(([, size]) => size > 0)
      .sort(([, a], [, b]) => b - a)

    if (entries.length === 0) return null

    return (
      <div className="space-y-2">
        <h4 className="text-sm font-medium">Storage Breakdown</h4>
        <div className="space-y-1">
          {entries.map(([category, size]) => {
            const percentage = total > 0 ? (size / total) * 100 : 0
            return (
              <div key={category} className="flex justify-between text-xs">
                <span className="capitalize">{category.replace('_', ' ')}</span>
                <span>{formatStorageSize(size)} ({percentage.toFixed(1)}%)</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }, [])

  /**
   * Render compact view
   */
  const renderCompactView = () => {
    if (!storageStats) {
      return (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <HardDrive className="w-4 h-4" />
          <span>Loading...</span>
        </div>
      )
    }

    const Icon = storageHealth.status === 'critical'
      ? AlertTriangle
      : storageHealth.status === 'healthy'
        ? CheckCircle
        : HardDrive

    return (
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2">
            <Icon className={`w-4 h-4 ${storageHealth.color}`} />
            <span className="text-xs">
              {storageStats.localStorage.percentage.toFixed(0)}%
            </span>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Storage Usage</DialogTitle>
          </DialogHeader>
          {renderDetailedView()}
        </DialogContent>
      </Dialog>
    )
  }

  /**
   * Render detailed view
   */
  const renderDetailedView = () => {
    if (!storageStats) {
      return (
        <div className="flex items-center justify-center p-8">
          <RefreshCw className="w-6 h-6 animate-spin" />
        </div>
      )
    }

    return (
      <div className="space-y-6">
        {/* Overall Status */}
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${storageHealth.status === 'critical'
              ? 'bg-red-100 dark:bg-red-900/20'
              : storageHealth.status === 'warning'
                ? 'bg-yellow-100 dark:bg-yellow-900/20'
                : 'bg-green-100 dark:bg-green-900/20'
            }`}>
            {storageHealth.status === 'critical' ? (
              <AlertTriangle className={`w-5 h-5 ${storageHealth.color}`} />
            ) : storageHealth.status === 'healthy' ? (
              <CheckCircle className={`w-5 h-5 ${storageHealth.color}`} />
            ) : (
              <HardDrive className={`w-5 h-5 ${storageHealth.color}`} />
            )}
          </div>
          <div>
            <h3 className="font-medium">Storage Status</h3>
            <p className={`text-sm ${storageHealth.color} capitalize`}>
              {storageHealth.status}
            </p>
          </div>
        </div>

        {/* Storage Usage Bars */}
        <div className="space-y-4">
          {renderUsageBar(storageStats.localStorage.percentage, 'Local Storage')}
          {renderUsageBar(storageStats.sessionStorage.percentage, 'Session Storage')}
        </div>

        {/* Storage Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium mb-2">Local Storage</h4>
            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
              <div>Used: {formatStorageSize(storageStats.localStorage.used)}</div>
              <div>Available: {formatStorageSize(storageStats.localStorage.available)}</div>
            </div>
            {renderStorageBreakdown(storageStats.localStorage.breakdown, storageStats.localStorage.used)}
          </div>
          <div>
            <h4 className="font-medium mb-2">Session Storage</h4>
            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
              <div>Used: {formatStorageSize(storageStats.sessionStorage.used)}</div>
              <div>Available: {formatStorageSize(storageStats.sessionStorage.available)}</div>
            </div>
            {renderStorageBreakdown(storageStats.sessionStorage.breakdown, storageStats.sessionStorage.used)}
          </div>
        </div>

        {/* Cleanup Actions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Storage Cleanup</h4>
              {lastCleanup && (
                <p className="text-xs text-gray-500">
                  Last cleanup: {lastCleanup.toLocaleString()}
                </p>
              )}
            </div>
            <Button
              onClick={performCleanup}
              disabled={isCleaningUp}
              size="sm"
              variant={storageHealth.status === 'critical' ? 'default' : 'outline'}
              className="gap-2"
            >
              {isCleaningUp ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              {isCleaningUp ? 'Cleaning...' : 'Clean Up'}
            </Button>
          </div>

          {storageHealth.status === 'critical' && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-300">
                Storage is critically full. Consider cleaning up old data or reducing file sizes.
              </p>
            </div>
          )}

          {storageHealth.status === 'warning' && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Storage usage is high. Regular cleanup is recommended.
              </p>
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <div className="flex justify-center">
          <Button
            onClick={refreshStats}
            variant="ghost"
            size="sm"
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>
    )
  }

  return showDetailedView ? renderDetailedView() : renderCompactView()
})

StorageMonitor.displayName = 'StorageMonitor'