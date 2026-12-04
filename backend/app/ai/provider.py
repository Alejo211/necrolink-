# AI provider integration (OpenAI and Anthropic)
from abc import ABC, abstractmethod
from typing import Optional, List, Dict, Any
from openai import OpenAI
from anthropic import AsyncAnthropic
from app.config import settings


class AIClientError(Exception):
    """Base exception for AI client errors."""
    pass


class AIClient(ABC):
    """Base AI client interface."""
    
    @abstractmethod
    async def analyze_incident(self, title: str, description: str) -> Dict[str, Any]:
        """Analyze an incident and return priority classification."""
        pass
    
    @abstractmethod
    async def classify_report(self, description: str) -> Dict[str, Any]:
        """Classify a report and extract key information."""
        pass
    
    @abstractmethod
    async def detect_language(self, text: str) -> str:
        """Detect the language of a text."""
        pass


class OpenAIClient(AIClient):
    """OpenAI client implementation."""
    
    def __init__(self):
        if not settings.OPENAI_API_KEY:
            raise AIClientError("OpenAI API key not configured")
        
        self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        self.model = settings.AI_MODEL
    
    async def analyze_incident(self, title: str, description: str) -> Dict[str, Any]:
        """Analyze an incident and return priority classification."""
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": self._get_priority_system_prompt()},
                    {"role": "user", "content": self._format_incident_prompt(title, description)}
                ],
                response_format={"type": "json_object"},
                temperature=0.3
            )
            
            content = response.choices[0].message.content
            return self._parse_analysis_result(content)
        
        except Exception as e:
            raise AIClientError(f"OpenAI analysis failed: {str(e)}")
    
    async def classify_report(self, description: str) -> Dict[str, Any]:
        """Classify a report and extract key information."""
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": self._get_report_classifier_system_prompt()},
                    {"role": "user", "content": description[:1000]}
                ],
                response_format={"type": "json_object"},
                temperature=0.3
            )
            
            content = response.choices[0].message.content
            return self._parse_report_result(content)
        
        except Exception as e:
            raise AIClientError(f"OpenAI classification failed: {str(e)}")
    
    async def detect_language(self, text: str) -> str:
        """Detect the language of a text."""
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "Identify the language of the provided text. Return only the language code (e.g., 'es', 'en', 'pt')."},
                    {"role": "user", "content": text[:200]}
                ],
                temperature=0.0
            )
            
            return response.choices[0].message.content.strip()
        
        except Exception as e:
            raise AIClientError(f"Language detection failed: {str(e)}")
    
    def _get_priority_system_prompt(self) -> str:
        return """You are an emergency coordination AI assistant. Your task is to analyze emergency incident reports and classify their priority level.

Available priority levels:
- critical: Immediate threat to life, property, or environment requiring immediate response
- high: Serious incident requiring prompt response but not immediate life threat
- medium: Important incident that should be addressed soon
- low: Informational or minor incident

Return a JSON object with:
- priority: one of 'critical', 'high', 'medium', 'low'
- category: main category of the incident (e.g., 'medical', 'fire', 'flood', 'traffic')
- confidence: 0-100 indicating your confidence in the classification
- severity_score: 0-10 numeric severity score
- key_indicators: list of important phrases or words that influenced the decision
-建议: brief建议 for responders"""

    def _format_incident_prompt(self, title: str, description: str) -> str:
        return f"""Analyze this emergency incident report:

Title: {title}

Description: {description}

Please classify the priority and provide analysis."""

    def _parse_analysis_result(self, content: str) -> Dict[str, Any]:
        import json
        try:
            result = json.loads(content)
            return {
                "ai_priority": result.get("priority", "medium"),
                "ai_category": result.get("category", "other"),
                "ai_confidence": result.get("confidence", 50),
                "ai_severity_score": result.get("severity_score", 5),
                "ai_key_indicators": result.get("key_indicators", []),
                "ai_suggestion": result.get("sugerencia", ""),
            }
        except json.JSONDecodeError:
            return {
                "ai_priority": "medium",
                "ai_category": "other",
                "ai_confidence": 0,
                "ai_severity_score": 5,
            }
    
    def _get_report_classifier_system_prompt(self) -> str:
        return """You are an emergency report classifier. Analyze emergency reports and extract key information.

Return a JSON object with:
- sentiment: 'positive', 'negative', 'neutral', or 'urgent'
- urgency_level: 'low', 'medium', 'high', or 'critical'
- keywords: list of important terms found
- suggested_categories: list of possible incident categories
- contains_media: whether the report likely contains media references"""

    def _parse_report_result(self, content: str) -> Dict[str, Any]:
        import json
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            return {
                "sentiment": "neutral",
                "urgency_level": "medium",
            }


class AnthropicClient(AIClient):
    """Anthropic Claude client implementation."""
    
    def __init__(self):
        if not settings.ANTHROPIC_API_KEY:
            raise AIClientError("Anthropic API key not configured")
        
        self.client = AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = settings.AI_MODEL.replace("gpt-", "claude-")
    
    async def analyze_incident(self, title: str, description: str) -> Dict[str, Any]:
        try:
            response = await self.client.messages.create(
                model=self.model,
                max_tokens=1000,
                temperature=0.3,
                system=self._get_priority_system_prompt(),
                messages=[
                    {"role": "user", "content": self._format_incident_prompt(title, description)}
                ]
            )
            
            content = response.content[0].text
            return self._parse_analysis_result(content)
        
        except Exception as e:
            raise AIClientError(f"Anthropic analysis failed: {str(e)}")
    
    async def classify_report(self, description: str) -> Dict[str, Any]:
        try:
            response = await self.client.messages.create(
                model=self.model,
                max_tokens=1000,
                temperature=0.3,
                system=self._get_report_classifier_system_prompt(),
                messages=[
                    {"role": "user", "content": description[:1000]}
                ]
            )
            
            content = response.content[0].text
            return self._parse_report_result(content)
        
        except Exception as e:
            raise AIClientError(f"Anthropic classification failed: {str(e)}")
    
    async def detect_language(self, text: str) -> str:
        try:
            response = await self.client.messages.create(
                model=self.model,
                max_tokens=100,
                temperature=0.0,
                system="Identify the language of the provided text. Return only the language code (e.g., 'es', 'en', 'pt').",
                messages=[
                    {"role": "user", "content": text[:200]}
                ]
            )
            
            return response.content[0].text.strip()
        
        except Exception as e:
            raise AIClientError(f"Language detection failed: {str(e)}")
    
    def _get_priority_system_prompt(self) -> str:
        return """You are an emergency coordination AI assistant. Your task is to analyze emergency incident reports and classify their priority level.

Available priority levels:
- critical: Immediate threat to life, property, or environment requiring immediate response
- high: Serious incident requiring prompt response but not immediate life threat
- medium: Important incident that should be addressed soon
- low: Informational or minor incident

Return a JSON object with:
- priority: one of 'critical', 'high', 'medium', 'low'
- category: main category of the incident (e.g., 'medical', 'fire', 'flood', 'traffic')
- confidence: 0-100 indicating your confidence in the classification
- severity_score: 0-10 numeric severity score
- key_indicators: list of important phrases or words that influenced the decision
- sugerencia: brief sugerencia for responders"""

    def _format_incident_prompt(self, title: str, description: str) -> str:
        return f"""Analyze this emergency incident report:

Title: {title}

Description: {description}

Please classify the priority and provide analysis in JSON format."""

    def _parse_analysis_result(self, content: str) -> Dict[str, Any]:
        import json
        try:
            result = json.loads(content)
            return {
                "ai_priority": result.get("priority", "medium"),
                "ai_category": result.get("category", "other"),
                "ai_confidence": result.get("confidence", 50),
                "ai_severity_score": result.get("severity_score", 5),
                "ai_key_indicators": result.get("key_indicators", []),
                "ai_suggestion": result.get("sugerencia", ""),
            }
        except json.JSONDecodeError:
            return {
                "ai_priority": "medium",
                "ai_category": "other",
                "ai_confidence": 0,
                "ai_severity_score": 5,
            }
    
    def _get_report_classifier_system_prompt(self) -> str:
        return """You are an emergency report classifier. Analyze emergency reports and extract key information.

Return a JSON object with:
- sentiment: 'positive', 'negative', 'neutral', or 'urgent'
- urgency_level: 'low', 'medium', 'high', or 'critical'
- keywords: list of important terms found
- suggested_categories: list of possible incident categories
- contains_media: whether the report likely contains media references"""

    def _parse_report_result(self, content: str) -> Dict[str, Any]:
        import json
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            return {
                "sentiment": "neutral",
                "urgency_level": "medium",
            }


def get_ai_client() -> AIClient:
    """Get the configured AI client."""
    provider = settings.AI_PROVIDER.lower()
    
    if provider == "openai":
        return OpenAIClient()
    elif provider == "anthropic":
        return AnthropicClient()
    else:
        raise AIClientError(f"Unsupported AI provider: {provider}")
