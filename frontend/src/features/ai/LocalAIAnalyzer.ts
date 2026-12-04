// Local AI Analysis - Works without internet
// Uses simple keyword-based classification that can be improved with TensorFlow.js

interface AIAnalysisResult {
  priority: 'low' | 'medium' | 'high' | 'critical'
  category: string
  confidence: number
  keywords: string[]
  recommendations: string[]
}

interface LocalAIAnalyzer {
  analyze: (text: string, location?: { lat: number; lng: number }) => Promise<AIAnalysisResult>
  classifyPriority: (text: string) => 'low' | 'medium' | 'high' | 'critical'
  categorizeIncident: (text: string) => string
  getKeywords: (text: string) => string[]
  getRecommendations: (category: string) => string[]
}

class LocalAIAnalyzerImpl implements LocalAIAnalyzer {
  // Offline keyword patterns for classification
  private fireKeywords = ['fuego', 'fuego', 'llamas', 'humo', 'calor', 'quemando', 'incendio', 'ardiendo']
  private floodKeywords = ['agua', 'inundación', 'riacho', 'derrumbe', 'lluvia', 'riego', 'enchufar']
  private medicalKeywords = ['herido', 'medico', 'enfermo', 'sangre', 'accidente', 'desmayo', 'corazón', 'respiración', 'auxilio']
  private securityKeywords = ['peligro', 'crimen', 'robo', 'violencia', 'gatillo', 'arma', 'sospechoso', 'policía']
  private earthquakeKeywords = ['temblor', 'sismo', 'terremoto', 'terremoto', 'temblor', 'temblor', 'sismo', 'temblor']

  analyze(text: string, location?: { lat: number; lng: number }): Promise<AIAnalysisResult> {
    return new Promise((resolve) => {
      const category = this.categorizeIncident(text)
      const priority = this.classifyPriority(text)
      const keywords = this.getKeywords(text)
      const recommendations = this.getRecommendations(category)
      const confidence = this.calculateConfidence(text, category)

      resolve({
        priority,
        category,
        confidence,
        keywords,
        recommendations
      })
    })
  }

  classifyPriority(text: string): 'low' | 'medium' | 'high' | 'critical' {
    const lowerText = text.toLowerCase()

    // Critical keywords
    if (lowerText.match(/(muerte|fallecido|grave|urgente|crítico|muerto|dead|fatal)/)) {
      return 'critical'
    }
    if (lowerText.match(/(sangre|herido|accidente|atropellado)/)) {
      return 'high'
    }
    if (lowerText.match(/(fuego|incendio|llamas|humo)/)) {
      return 'high'
    }
    if (lowerText.match(/(inundación|inundado|enchufar|derrumbe)/)) {
      return 'high'
    }
    if (lowerText.match(/(peligro|crimen|robo|violencia|arma|gatillo)/)) {
      return 'high'
    }

    // Medium priority
    if (lowerText.match(/(desbordamiento|deslave|caída)/)) {
      return 'medium'
    }

    return 'low'
  }

  categorizeIncident(text: string): string {
    const lowerText = text.toLowerCase()

    if (this.fireKeywords.some(k => lowerText.includes(k))) {
      return 'incendio'
    }
    if (this.floodKeywords.some(k => lowerText.includes(k))) {
      return 'inundación'
    }
    if (this.medicalKeywords.some(k => lowerText.includes(k))) {
      return 'emergencia médica'
    }
    if (this.securityKeywords.some(k => lowerText.includes(k))) {
      return 'inseguridad'
    }
    if (this.earthquakeKeywords.some(k => lowerText.includes(k))) {
      return 'sismo'
    }

    return 'otro'
  }

  getKeywords(text: string): string[] {
    const allKeywords = [
      ...this.fireKeywords,
      ...this.floodKeywords,
      ...this.medicalKeywords,
      ...this.securityKeywords,
      ...this.earthquakeKeywords
    ]
    
    const lowerText = text.toLowerCase()
    return [...new Set(allKeywords.filter(k => lowerText.includes(k)))]
  }

  getRecommendations(category: string): string[] {
    const recommendations: Record<string, string[]> = {
      incendio: [
        'Evacuar inmediatamente',
        'No usar ascensores',
        'Cerrar puertas detrás',
        'Llamar a bomberos 911'
      ],
      'inundación': [
        'Mover a zonas altas',
        'No cruzar agua',
        'Desconectar electrodomésticos',
        'Seguir rutas elevadas'
      ]
    }

    return recommendations[category] || [
      'Mantente informado',
      'Sigue las instrucciones de autoridades',
      'Mantén tu teléfono cargado'
    ]
  }

  private calculateConfidence(text: string, category: string): number {
    const keywords = this.getKeywords(text)
    return Math.min(0.95, 0.6 + keywords.length * 0.05)
  }
}

export const LocalAIAnalyzer = new LocalAIAnalyzerImpl()
