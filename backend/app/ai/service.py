# AI service layer
from typing import Optional, Dict, Any
from app.ai.provider import AIClient, get_ai_client, AIClientError
from app.models.incident import Incident
from app.models.report import Report
from app.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession


class AIAnalysisResult:
    """Result of AI analysis."""
    
    def __init__(self, priority: str, category: str, confidence: int, severity_score: float, indicators: list = None, suggestion: str = ""):
        self.priority = priority
        self.category = category
        self.confidence = confidence
        self.severity_score = severity_score
        self.indicators = indicators or []
        self.suggestion = suggestion
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "priority": self.priority,
            "category": self.category,
            "confidence": self.confidence,
            "severity_score": self.severity_score,
            "indicators": self.indicators,
            "suggestion": self.suggestion,
        }


class AIService:
    """Service for AI-powered incident and report analysis."""
    
    def __init__(self, client: AIClient = None):
        self.client = client or get_ai_client()
    
    async def analyze_incident(self, title: str, description: str) -> AIAnalysisResult:
        """Analyze an incident and return classification."""
        try:
            result = await self.client.analyze_incident(title, description)
            
            return AIAnalysisResult(
                priority=result.get("ai_priority", "medium"),
                category=result.get("ai_category", "other"),
                confidence=result.get("ai_confidence", 50),
                severity_score=result.get("ai_severity_score", 5),
                indicators=result.get("ai_key_indicators", []),
                suggestion=result.get("ai_suggestion", ""),
            )
        except AIClientError as e:
            # Fallback to default analysis if AI service fails
            return self._fallback_analysis(title, description)
    
    async def analyze_incident_model(self, incident: Incident) -> AIAnalysisResult:
        """Analyze an incident model directly."""
        return await self.analyze_incident(incident.title, incident.description)
    
    async def classify_report(self, description: str) -> Dict[str, Any]:
        """Classify a report."""
        try:
            return await self.client.classify_report(description)
        except AIClientError:
            return {
                "sentiment": "neutral",
                "urgency_level": "medium",
            }
    
    async def detect_language(self, text: str) -> str:
        """Detect language of text."""
        try:
            return await self.client.detect_language(text)
        except AIClientError:
            return "unknown"
    
    def _fallback_analysis(self, title: str, description: str) -> AIAnalysisResult:
        """Fallback analysis when AI service is unavailable."""
        # Simple keyword-based fallback
        title_lower = title.lower()
        desc_lower = description.lower()
        combined = title_lower + " " + desc_lower
        
        # Critical keywords
        critical_keywords = ["muerto", "muerte", "herido", "heridos", "grave", "emergencia", 
                            "vital", "crítico", "sangrado", "paro", "cardíaco", "accidente", 
                            "explosión", "incendio", "desbarranque"]
        
        # High keywords
        high_keywords = ["ayuda", "socorro", "robo", "agresión", "violencia", "herido", 
                        "accidente", "daños", "estructura", "colapso"]
        
        # Medium keywords
        medium_keywords = ["interrupción", "falla", "problema", "retraso", "afectación", 
                          "inconveniente", "falla"]
        
        # Check for critical
        if any(kw in combined for kw in critical_keywords):
            return AIAnalysisResult(
                priority="critical",
                category=self._categorize(combined),
                confidence=40,
                severity_score=9,
                indicators=critical_keywords,
                suggestion="Immediate response required - verify conditions and dispatch emergency services"
            )
        
        # Check for high
        if any(kw in combined for kw in high_keywords):
            return AIAnalysisResult(
                priority="high",
                category=self._categorize(combined),
                confidence=35,
                severity_score=7,
                indicators=high_keywords,
                suggestion="Prompt response required - investigate and coordinate resources"
            )
        
        # Check for medium
        if any(kw in combined for kw in medium_keywords):
            return AIAnalysisResult(
                priority="medium",
                category=self._categorize(combined),
                confidence=30,
                severity_score=5,
                indicators=medium_keywords,
                suggestion="Schedule investigation and resource allocation"
            )
        
        return AIAnalysisResult(
            priority="low",
            category=self._categorize(combined),
            confidence=25,
            severity_score=3,
            suggestion="Record for monitoring and potential follow-up"
        )
    
    def _categorize(self, text: str) -> str:
        """Simple category classification based on keywords."""
        categories = {
            "medical": ["medico", "herido", "enfermo", "accidente", "sangrado"],
            "fire": ["incendio", "fuego", "quemar", "fumar"],
            "flood": ["inundacion", "agua", "lluvia", "drenaje"],
            "traffic": ["carro", "auto", "camion", "transito", "carretera"],
            "power": ["luz", "energia", "electricidad", "apagón"],
            "security": ["robo", "agresion", "violencia", "policia", "seguridad"],
            "environmental": ["contaminacion", "quimico", "derrame", "animal"],
            "infrastructure": ["estructura", "edificio", "puente", "carretera"],
        }
        
        text_lower = text.lower()
        
        for category, keywords in categories.items():
            if any(kw in text_lower for kw in keywords):
                return category
        
        return "other"


async def analyze_incident_with_ai(incident: Incident) -> Dict[str, Any]:
    """Analyze an incident using AI and return update data."""
    service = AIService()
    result = await service.analyze_incident_model(incident)
    return result.to_dict()
