# NECROLINK - Script de inicio rápido
# Este script levanta el backend y frontend del proyecto

Write-Host "NECROLINK - Iniciando aplicación..." -ForegroundColor Green
Write-Host ""

# Detener procesos anteriores
Write-Host "Deteniendo procesos anteriores..." -ForegroundColor Yellow
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Limpiar puertos en uso
Write-Host "Limpiando puertos en uso..." -ForegroundColor Yellow
$pid8001 = Get-NetTCPConnection -LocalPort 8001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($pid8001) { Stop-Process -Id $pid8001 -Force }
$pid5173 = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($pid5173) { Stop-Process -Id $pid5173 -Force }

# Iniciar backend en un nuevo PowerShell
Write-Host "Iniciando backend en http://localhost:8001..." -ForegroundColor Green
Start-Sleep -Seconds 1
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\alejandro\Downloads\Kiroween\backend'; python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8001"

# Iniciar frontend en un nuevo PowerShell
Write-Host "Iniciando frontend en http://localhost:5173..." -ForegroundColor Green
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\alejandro\Downloads\Kiroween\frontend'; npm run dev"

Write-Host ""
Write-Host "Aplicación iniciada correctamente!" -ForegroundColor Green
Write-Host "Backend: http://localhost:8001" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "API Docs: http://localhost:8001/docs" -ForegroundColor Cyan
