# Analyzer module for incident and report analysis
from typing import Dict, Any


class IncidentAnalyzer:
    """Analyzes incident data for classification and prioritization."""
    
    def __init__(self):
        self.categories = {
            "medical": ["medico", "herido", "enfermo", "accidente", "sangrado"],
            "fire": ["incendio", "fuego", "quemar", "fumar"],
            "flood": ["inundacion", "agua", "lluvia", "drenaje"],
            "traffic": ["carro", "auto", "camion", "transito", "carretera"],
            "power": ["luz", "energia", "electricidad", "apagón"],
            "security": ["robo", "agresion", "violencia", "policia", "seguridad"],
            "environmental": ["contaminacion", "quimico", "derrame", "animal"],
            "infrastructure": ["estructura", "edificio", "puente", "carretera"],
        }
        
        self.critical_keywords = [
            "muerto", "muerte", "herido", "grave", "emergencia", "vital", 
            "crítico", "sangrado", "paro", "cardíaco", "accidente", 
            "explosión", "incendio", "desbarranque"
        ]
        
        self.high_keywords = [
            "ayuda", "socorro", "robo", "agresión", "violencia", "herido", 
            "accidente", "daños", "estructura", "colapso"
        ]
    
    def analyze(self, title: str, description: str) -> Dict[str, Any]:
        """Analyze incident and return classification."""
        text = (title + " " + description).lower()
        
        # Determine priority
        priority = "low"
        if any(kw in text for kw in self.critical_keywords):
            priority = "critical"
        elif any(kw in text for kw in self.high_keywords):
            priority = "high"
        
        # Determine category
        category = "other"
        for cat, keywords in self.categories.items():
            if any(kw in text for kw in keywords):
                category = cat
                break
        
        return {
            "ai_priority": priority,
            "ai_category": category,
            "ai_confidence": 60,
            "ai_severity_score": self._calculate_severity(text),
            "ai_key_indicators": self._extract_indicators(text),
            "ai_suggestion": self._get_suggestion(priority, category),
        }
    
    def _calculate_severity(self, text: str) -> float:
        """Calculate severity score based on keywords."""
        score = 3.0
        if any(kw in text for kw in self.critical_keywords):
            score = 9.0
        elif any(kw in text for kw in self.high_keywords):
            score = 7.0
        return score
    
    def _extract_indicators(self, text: str) -> list:
        """Extract key indicators from text."""
        indicators = []
        for kw in self.critical_keywords:
            if kw in text:
                indicators.append(kw)
        return indicators
    
    def _get_suggestion(self, priority: str, category: str) -> str:
        """Get suggested response based on priority and category."""
        suggestions = {
            "critical": "Immediate response required - verify conditions and dispatch emergency services",
            "high": "Prompt response required - investigate and coordinate resources",
            "medium": "Schedule investigation and resource allocation",
            "low": "Record for monitoring and potential follow-up",
        }
        return suggestions.get(priority, suggestions["low"])


class ReportAnalyzer:
    """Analyzes reports for sentiment and urgency classification."""
    
    def __init__(self):
        self.urgency_keywords = {
            "critical": ["muerto", "muerte", "grave", "emergencia", "vital"],
            "high": ["ayuda", "socorro", "urgente", "necesito"],
            "medium": ["problema", "dificultad", "afectación"],
            "low": ["consultas", "información", "pregunta"],
        }
        
        self.sentiment_keywords = {
            "positive": ["gracias", "bien", "excelente", "ayuda"],
            "negative": ["mal", "peor", "problema", "error"],
            "neutral": ["info", "información", "datos"],
        }
    
    def analyze(self, description: str) -> Dict[str, str]:
        """Analyze report and return sentiment and urgency."""
        text = description.lower()
        
        # Determine urgency
        urgency = "low"
        for level, keywords in self.urgency_keywords.items():
            if any(kw in text for kw in keywords):
                urgency = level
                break
        
        # Determine sentiment
        sentiment = "neutral"
        for sent, keywords in self.sentiment_keywords.items():
            if any(kw in text for kw in keywords):
                sentiment = sent
                break
        
        return {
            "sentiment": sentiment,
            "urgency_level": urgency,
        }
