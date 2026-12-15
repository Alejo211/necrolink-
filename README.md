# NECROLINK - Plataforma de Coordinación de Emergencias

NECROLINK es una plataforma de coordinación de emergencias con arquitectura offline-first, comunicación P2P Bluetooth y análisis de IA local.

## 🚀 Características

### Offline-First
- **Sincronización offline**: Los incidentes se guardan localmente con IndexedDB
- **Sin dependencia de internet**: Funciona completamente sin conexión
- **Sincronización automática**: Cuando recuperas conexión, se sincroniza automáticamente

### Comunicación P2P
- **Chat Bluetooth**: Comunicación directa con dispositivos cercanos
- **Broadcast emergencias**: Envía alertas a todos los dispositivos cercanos
- **IA Local**: Análisis de mensajes sin enviar datos a servidor

### Gamificación
- **Sistema de niveles**: Progresa según tu participación
- **Puntos de comunidad**: Gana puntos por reportar incidentes
- **Racha diaria**: Mantén una racha de reportes diarios

### IA Local
- **Clasificación automática**: Detecta tipo de emergencia por keywords
- **Prioridad inteligente**: Clasifica por nivel de urgencia
- **Recomendaciones**: Sugiere acciones basadas en la emergencia

## 📋 Requisitos

- Node.js 20+ con npm
- Python 3.11+ (para backend)
- PostgreSQL 18 con PostGIS extension (para backend)
- Navegador moderno con soporte para WebBluetooth

## 🚀 Instalación Rápida

### Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

### Backend

```bash
cd backend

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar PostgreSQL
cp .env.example .env
# Editar .env con tus credenciales

# Crear base de datos
createdb necrolink
psql -d necrolink -c "CREATE EXTENSION IF NOT EXISTS postgis;"

# Ejecutar migraciones
alembic upgrade head

# Iniciar servidor
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

## 📖 Uso

### Para Demostración (Hackathon)

1. **Inicio rápido**:
   ```bash
   # Terminal 1 - Backend
   cd backend
   venv\Scripts\activate
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
   
   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

2. **Demo de funcionalidades**:
   - Ve a `http://localhost:5173/dashboard`
   - Haz clic en **"📡 Broadcast Emergencia"** para simular alertas
   - Abre el **Chat P2P** (abajo derecha) para ver el chat
   - Usa el **micrófono** para dictar mensajes
   - La IA local analizará y responderá

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────────────┐   │
│  │  Dashboard  │  │    Mapa     │  │     Chat P2P      │   │
│  │   Gamificación│ │  Mapbox/    │  │  Bluetooth/Wi-Fi  │   │
│  │  (Niveles,  │  │ Leaflet     │  │    IA Local       │   │
│  │   Puntos)   │  │             │  │                   │   │
│  └─────────────┘  └─────────────┘  └───────────────────┘   │
│                       │             │                        │
│                       ▼             ▼                        │
│              ┌──────────────┐      │                        │
│              │ IndexedDB    │      │                        │
│              │ (Offline)    │◄─────┘                        │
│              └──────────────┘                               │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/JSON
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Backend (FastAPI)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────────────┐   │
│  │  Autenticación│ │  Incidentes │  │     Reports       │   │
│  │    JWT      │  │             │  │    AI Analysis    │   │
│  └─────────────┘  └─────────────┘  └───────────────────┘   │
│                       │                                      │
│                       ▼                                      │
│              ┌──────────────┐                               │
│              │ PostgreSQL   │                               │
│              │ + PostGIS    │                               │
│              └──────────────┘                               │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Estructura del Proyecto

```
Kiroween/
├── backend/                 # FastAPI Backend
│   ├── app/
│   │   ├── ai/             # IA Analysis
│   │   ├── auth/           # Authentication
│   │   ├── routes/         # API Routes
│   │   ├── models/         # Database Models
│   │   └── schemas/        # Pydantic Schemas
│   ├── migrations/         # Alembic Migrations
│   ├── tests/              # Unit Tests
│   └── requirements.txt
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── features/
│   │   │   ├── auth/      # Login/Register
│   │   │   ├── dashboard/ # Dashboard with gamification
│   │   │   ├── map/       # Map with incidents
│   │   │   ├── chat/      # P2P Chat
│   │   │   └── notifications/ # Emergency Alerts
│   │   ├── offline/       # IndexedDB & Sync
│   │   ├── services/      # API & Storage Services
│   │   └── contexts/      # React Contexts
│   └── package.json
└── README.md
```

## 🧪 Pruebas

### Frontend
```bash
cd frontend
npm run test
npm run build
```

### Backend
```bash
cd backend
venv\Scripts\activate
pytest tests/
```

## 📜 Licencia

MIT License - Ver [LICENSE](LICENSE)

## 👥 Autores

- NECROLINK Team

## 🙏 Agradecimientos

- FastAPI por el framework
- React Team
- Mapbox/Leaflet por el mapping
- IndexedDB API

## 📞 Soporte

Para soporte, crea un issue en el repositorio o contacta al equipo.
