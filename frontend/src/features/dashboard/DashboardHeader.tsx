import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from '@/lib/i18n/context'
import { Wifi, WifiOff, Activity, AlertTriangle, CheckCircle, Map as MapIcon } from 'lucide-react'
import { Button } from '@/lib/components/ui/button'
import { Badge } from '@/lib/components/ui/badge'
import { ResetDatabaseButton } from './ResetDatabaseButton'

interface DashboardHeaderProps {
  syncStatus: 'online' | 'offline' | 'syncing' | 'pending' | 'error'
  pendingCount: number
  incidentCount: number
  criticalCount: number
  confirmedCount: number
  setShowForm: (show: boolean) => void
}

export function DashboardHeader({
  syncStatus,
  pendingCount,
  incidentCount,
  criticalCount,
  confirmedCount,
  setShowForm,
}: DashboardHeaderProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()

  const getStatusColor = (status: 'online' | 'offline' | 'syncing' | 'pending' | 'error') => {
    switch (status) {
      case 'online':
        return 'text-green-400 bg-green-900/30 border-green-700'
      case 'offline':
        return 'text-yellow-400 bg-yellow-900/30 border-yellow-700'
      case 'syncing':
        return 'text-blue-400 bg-blue-900/30 border-blue-700'
      case 'pending':
        return 'text-orange-400 bg-orange-900/30 border-orange-700'
      case 'error':
        return 'text-red-400 bg-red-900/30 border-red-700'
      default:
        return 'text-gray-400 bg-gray-800 border-gray-600'
    }
  }

  return (
    <div className="flex flex-col gap-4 mb-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary-400 tracking-tight">NECROLINK</h1>
          <p className="text-sm text-gray-400 mt-1">{t('app.tagline')}</p>
        </div>
        
        {/* Status Badge */}
        <div className={`px-4 py-2 rounded-lg border ${getStatusColor(syncStatus)} flex items-center gap-2 shadow-lg`}>
          {syncStatus === 'online' ? (
            <Wifi className="w-5 h-5" />
          ) : (
            <WifiOff className="w-5 h-5" />
          )}
          <span className="text-sm font-semibold">
            {syncStatus === 'online' && t('status.online')}
            {syncStatus === 'offline' && t('status.offline')}
            {syncStatus === 'syncing' && t('status.syncing')}
            {syncStatus === 'pending' && t('status.pending')}
            {syncStatus === 'error' && t('status.error')}
          </span>
          {pendingCount > 0 && (
            <Badge variant="warning" className="ml-2">
              {pendingCount} {t('kpi.pendingSync')}
            </Badge>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Incidents Card */}
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-lg hover:border-primary-500/50 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-primary-900/30 rounded-lg">
              <Activity className="w-6 h-6 text-primary-400" />
            </div>
            <span className="text-xs font-medium text-gray-400 bg-gray-900 px-2 py-1 rounded-full">
              {t('kpi.totalIncidents')}
            </span>
          </div>
          <div className="text-3xl font-bold text-white">{incidentCount}</div>
          <div className="text-xs text-gray-500 mt-1">Total de incidentes reportados</div>
        </div>

        {/* Critical Card */}
        <div className={`rounded-xl p-5 border shadow-lg ${criticalCount > 0 ? 'bg-red-900/10 border-red-700/50' : 'bg-gray-800 border-gray-700'}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-red-900/30 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <span className="text-xs font-medium text-red-400 bg-red-900/20 px-2 py-1 rounded-full">
              {t('kpi.critical')}
            </span>
          </div>
          <div className={`text-3xl font-bold ${criticalCount > 0 ? 'text-red-500' : 'text-gray-400'}`}>
            {criticalCount}
          </div>
          <div className="text-xs text-gray-500 mt-1">Requieren atención inmediata</div>
        </div>

        {/* Confirmed Card */}
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-lg hover:border-green-500/50 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-green-900/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <span className="text-xs font-medium text-green-400 bg-green-900/20 px-2 py-1 rounded-full">
              {t('kpi.confirmed')}
            </span>
          </div>
          <div className="text-3xl font-bold text-green-500">{confirmedCount}</div>
          <div className="text-xs text-gray-500 mt-1">Verificados por voluntarios</div>
        </div>

        {/* Sync Queue Card */}
        <div className={`rounded-xl p-5 border shadow-lg ${pendingCount > 0 ? 'bg-orange-900/10 border-orange-700/50' : 'bg-gray-800 border-gray-700'}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-orange-900/30 rounded-lg">
              <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${pendingCount > 0 ? 'bg-orange-900/20 text-orange-400' : 'bg-gray-900 text-gray-400'}`}>
              {pendingCount > 0 ? t('status.pending') : t('status.online')}
            </span>
          </div>
          <div className={`text-3xl font-bold ${pendingCount > 0 ? 'text-orange-500' : 'text-gray-400'}`}>
            {pendingCount}
          </div>
          <div className="text-xs text-gray-500 mt-1">En espera de sincronización</div>
        </div>
      </div>

      {/* Admin Section */}
      <div className="mt-8 pt-6 border-t border-gray-700">
        <ResetDatabaseButton />
      </div>
    </div>
  )
}
