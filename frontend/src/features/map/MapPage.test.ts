import { describe, it, expect } from 'vitest'
import type { Incident } from "@/offline/db/database"

// Test filter logic function
function filterIncidents(incidents: Incident[], filter: string): Incident[] {
  if (filter === "all") return incidents
  if (filter === "critical") return incidents.filter(i => i.priority === "critical")
  if (filter === "high") return incidents.filter(i => i.priority === "high")
  if (filter === "medium") return incidents.filter(i => i.priority === "medium")
  if (filter === "low") return incidents.filter(i => i.priority === "low")
  return incidents
}

// Test count function
function countFilteredIncidents(incidents: Incident[], filter: string): number {
  return filterIncidents(incidents, filter).length
}

describe('MapPage Filter Logic', () => {
  describe('filterIncidents', () => {
    it('should return all incidents when filter is "all"', () => {
      const incidents: Incident[] = [
        { id: '1', title: 'Incident 1', description: 'Test', incident_type: 'flood', priority: 'critical', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
        { id: '2', title: 'Incident 2', description: 'Test', incident_type: 'fire', priority: 'high', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
      ]
      
      const result = filterIncidents(incidents, 'all')
      expect(result).toHaveLength(2)
    })

    it('should return only critical incidents when filter is "critical"', () => {
      const incidents: Incident[] = [
        { id: '1', title: 'Critical', description: 'Test', incident_type: 'medical', priority: 'critical', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
        { id: '2', title: 'High', description: 'Test', incident_type: 'fire', priority: 'high', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
        { id: '3', title: 'Medium', description: 'Test', incident_type: 'power_outage', priority: 'medium', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
      ]
      
      const result = filterIncidents(incidents, 'critical')
      expect(result).toHaveLength(1)
      expect(result[0].priority).toBe('critical')
    })

    it('should return only high priority incidents when filter is "high"', () => {
      const incidents: Incident[] = [
        { id: '1', title: 'Critical', description: 'Test', incident_type: 'medical', priority: 'critical', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
        { id: '2', title: 'High', description: 'Test', incident_type: 'fire', priority: 'high', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
      ]
      
      const result = filterIncidents(incidents, 'high')
      expect(result).toHaveLength(1)
      expect(result[0].priority).toBe('high')
    })

    it('should return only medium priority incidents when filter is "medium"', () => {
      const incidents: Incident[] = [
        { id: '1', title: 'Medium', description: 'Test', incident_type: 'power_outage', priority: 'medium', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
      ]
      
      const result = filterIncidents(incidents, 'medium')
      expect(result).toHaveLength(1)
      expect(result[0].priority).toBe('medium')
    })

    it('should return only low priority incidents when filter is "low"', () => {
      const incidents: Incident[] = [
        { id: '1', title: 'Low', description: 'Test', incident_type: 'other', priority: 'low', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
      ]
      
      const result = filterIncidents(incidents, 'low')
      expect(result).toHaveLength(1)
      expect(result[0].priority).toBe('low')
    })

    it('should handle empty incidents array', () => {
      const incidents: Incident[] = []
      
      expect(filterIncidents(incidents, 'all')).toHaveLength(0)
      expect(filterIncidents(incidents, 'critical')).toHaveLength(0)
    })
  })

  describe('countFilteredIncidents', () => {
    it('should return correct count for all filters', () => {
      const incidents: Incident[] = [
        { id: '1', title: 'Critical', description: 'Test', incident_type: 'medical', priority: 'critical', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
        { id: '2', title: 'High', description: 'Test', incident_type: 'fire', priority: 'high', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
        { id: '3', title: 'Medium', description: 'Test', incident_type: 'power_outage', priority: 'medium', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
        { id: '4', title: 'Low', description: 'Test', incident_type: 'other', priority: 'low', status: 'pending', created_by: 'user', created_at: '2024-01-01', updated_at: '2024-01-01', tags: [] },
      ]
      
      expect(countFilteredIncidents(incidents, 'all')).toBe(4)
      expect(countFilteredIncidents(incidents, 'critical')).toBe(1)
      expect(countFilteredIncidents(incidents, 'high')).toBe(1)
      expect(countFilteredIncidents(incidents, 'medium')).toBe(1)
      expect(countFilteredIncidents(incidents, 'low')).toBe(1)
    })
  })
})
