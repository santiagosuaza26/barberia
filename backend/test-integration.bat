@echo off
echo 🧪 Ejecutando tests de integración de BarberConnect...
echo.

echo 📋 Prerrequisitos:
echo 1. Asegúrate de tener PostgreSQL corriendo en localhost:5433
echo 2. Ejecuta las migraciones: npm run test:db:migrate
echo.

echo 🚀 Iniciando tests...
npm test tests/integration/

echo.
echo ✅ Tests de integración completados!
pause