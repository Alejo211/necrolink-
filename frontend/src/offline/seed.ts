import { db, generateLocalId, type Incident } from "./db/database"
import { openDatabase } from "./db/database"

// Key locations in Quito, Ecuador
const QUITO_LOCATIONS = {
  equator_monument: { lat: -0.3333, lng: -78.4556 }, // Mitad del Mundo
  old_quito: { lat: -0.2200, lng: -78.5125 }, // Centro Histórico
  linces: { lat: -0.1847, lng: -78.4789 }, // Linces
  quitumbe: { lat: -0.2833, lng: -78.5667 }, // Quitumbe
  centro_quito: { lat: -0.2583, lng: -78.5292 }, // Centro de Quito
  elcondor: { lat: -0.2064, lng: -78.4625 }, // El Cóndor
}

// Incident types with examples in Quito context
const INCIDENT_TYPES = [
  {
    type: "flood",
    title: "Inundación en la Avenida 6 de Diciembre",
    description: "Se registró una inundación en la Avenida 6 de Diciembre cerca de la calle Sucre. El agua alcanzó 30 cm de altura y está afectando el tránsito.",
    priority: "high",
    location: QUITO_LOCATIONS.old_quito,
  },
  {
    type: "flood",
    title: "Desbordamiento del Río Guayllabamba",
    description: "El río Guayllabamba se ha desbordado cerca de Linces, causando evacuaciones preventivas de familias en riesgo.",
    priority: "critical",
    location: QUITO_LOCATIONS.linces,
  },
  {
    type: "earthquake",
    title: "Temblor de tierra detectado",
    description: "Se sintió un temblor de tierra leve en el sector de Quitumbe. No se reportan daños estructurales por el momento.",
    priority: "medium",
    location: QUITO_LOCATIONS.quitumbe,
  },
  {
    type: "power_outage",
    title: "Apagón en el centro histórico",
    description: "Se registró un apagón en el Centro Histórico de Quito. Los equipos de mantenimiento están trabajando para restablecer el servicio.",
    priority: "high",
    location: QUITO_LOCATIONS.old_quito,
  },
  {
    type: "medical",
    title: "Emergencia médica en el Hospital El Progreso",
    description: "Se reportó una emergencia médica critical en el Hospital El Progreso. Se activaron los protocolos de respuesta.",
    priority: "critical",
    location: QUITO_LOCATIONS.equator_monument,
  },
  {
    type: "fire",
    title: "Incendio en mercado de Quitumbe",
    description: "Se registró un incendio en el mercado de Quitumbe. Los bomberos están en el lugar apagando las llamas.",
    priority: "critical",
    location: QUITO_LOCATIONS.quitumbe,
  },
  {
    type: "structural",
    title: "Fallas estructurales en edificio antiguo",
    description: "Se detectaron fallas estructurales en un edificio histórico del centro de Quito. Se ha evacuado el área como medida preventiva.",
    priority: "high",
    location: QUITO_LOCATIONS.old_quito,
  },
  {
    type: "other",
    title: "Bache en vía principal",
    description: "Se reportó un bache grande en la vía principal que está causando problemas a los conductores. Se requiere reparación urgente.",
    priority: "medium",
    location: QUITO_LOCATIONS.centro_quito,
  },
  {
    type: "flood",
    title: "Lluvia intensa en El Cóndor",
    description: "Se registró una lluvia intensa en el sector de El Cóndor, causando some water logging in streets.",
    priority: "low",
    location: QUITO_LOCATIONS.elcondor,
  },
  {
    type: "earthquake",
    title: "Actividad sísmica en la zona",
    description: "Se detectó actividad sísmica menor en la zona metropolitana de Quito. Las autoridades monitorean la situación.",
    priority: "medium",
    location: QUITO_LOCATIONS.equator_monument,
  },
]

// Create seed incidents
export async function seedIncidents(force: boolean = false): Promise<void> {
  try {
    // Check if already seeded
    const existingCount = await db.incidents.count()
    if (existingCount > 0 && !force) {
      console.log("Database already has incidents, skipping seed (use force=true to override)")
      return
    }

    console.log(`Seeding incidents for Quito (force: ${force})...`)

    // If force seeding, clear existing incidents
    if (force && existingCount > 0) {
      await db.incidents.clear()
      console.log(`Cleared ${existingCount} existing incidents`)
    }

    // Create incidents
    const now = new Date().toISOString()
    const userId = "seed_user_" + crypto.randomUUID()

    for (const incidentData of INCIDENT_TYPES) {
      const incidentId = generateLocalId()

      const incident: Incident = {
        id: incidentId,
        title: incidentData.title,
        description: incidentData.description,
        incident_type: incidentData.type,
        priority: incidentData.priority as "low" | "medium" | "high" | "critical",
        status: "pending",
        location: {
          type: "Point" as const,
          coordinates: [incidentData.location.lng, incidentData.location.lat],
        },
        address: "Quito, Ecuador",
        confirmed_by: undefined,
        confirmed_at: undefined,
        created_by: userId,
        created_at: now,
        updated_at: now,
        ai_priority: undefined,
        ai_category: undefined,
        tags: ["quito", "seed", incidentData.type],
      }

      await db.incidents.add(incident)
      console.log(`Added incident: ${incident.title} at [${incidentData.location.lat}, ${incidentData.location.lng}]`)
    }

    console.log(`Seed completed. Added ${INCIDENT_TYPES.length} incidents.`)
  } catch (error) {
    console.error("Failed to seed incidents:", error)
  }
}

// Export for use in App.tsx
export async function initializeDatabaseWithSeed(): Promise<void> {
  await openDatabase()
  await seedIncidents()
}
