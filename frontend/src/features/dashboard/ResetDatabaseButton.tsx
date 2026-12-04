import React from 'react'
import { Button } from '@/lib/components/ui/button'
import { db } from '@/offline/db/database'
import { seedIncidents } from '@/offline/seed'

export function ResetDatabaseButton() {
  const handleReset = async () => {
    if (confirm('¿Estás seguro de que quieres limpiar la base de datos? Se borrarán todos los incidentes y se agregarán los de Quito.')) {
      try {
        await db.incidents.clear()
        await db.reports.clear()
        await seedIncidents(true)
        alert('Base de datos reseteada exitosamente. Se agregaron 10 incidentes de Quito.')
        window.location.reload()
      } catch (error) {
        console.error('Failed to reset database:', error)
        alert('Error al resetear la base de datos')
      }
    }
  }

  return (
    <Button variant="outline" onClick={handleReset} className="text-xs">
      Resetear Base de Datos
    </Button>
  )
}
