# NECROLINK - Inicio Rápido

Este archivo contiene las instrucciones mínimas para iniciar el proyecto.

## 1. Configurar Backend

```bash
cd backend
cp .env.example .env
# Editar .env con sus credenciales de PostgreSQL (cambiar DB_PASSWORD)
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
```

## 2. Iniciar Backend

```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

## 3. Iniciar Frontend

```bash
cd frontend
npm run dev
```

## 4. Acceder a la Aplicación

- Frontend: http://localhost:5173
- Backend API: http://localhost:8001
- API Docs: http://localhost:8001/docs

---

**Nota:** Si PostgreSQL no está configurado, consulte `POSTGRES_SETUP.md` antes de continuar.
