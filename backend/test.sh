#!/bin/bash

# Script para ejecutar tests completos de BarberConnect
# Uso: ./test.sh [unit|integration|full]

set -e

echo "🧪 Iniciando tests de BarberConnect..."

# Función para esperar a que la base de datos esté lista
wait_for_db() {
    echo "⏳ Esperando a que la base de datos esté lista..."
    for i in {1..30}; do
        if docker exec barber-test-db pg_isready -U test -d barber_test >/dev/null 2>&1; then
            echo "✅ Base de datos lista!"
            return 0
        fi
        echo "Intento $i/30 - Base de datos no lista, esperando..."
        sleep 2
    done
    echo "❌ Base de datos no se inició correctamente"
    exit 1
}

case "${1:-full}" in
    "unit")
        echo "🧩 Ejecutando tests unitarios..."
        npm test tests/unit/
        ;;

    "integration")
        echo "🔗 Ejecutando tests de integración..."

        # Iniciar base de datos
        echo "🐳 Iniciando base de datos de test..."
        docker-compose -f docker-compose.test.yml up -d

        # Esperar a que esté lista
        wait_for_db

        # Ejecutar migraciones
        echo "🔄 Ejecutando migraciones..."
        DATABASE_URL="postgresql://test:test@localhost:5433/barber_test" npx prisma migrate deploy

        # Ejecutar tests
        npm test tests/integration/

        # Limpiar
        echo "🧹 Limpiando..."
        docker-compose -f docker-compose.test.yml down -v
        ;;

    "full")
        echo "🚀 Ejecutando todos los tests..."

        # Iniciar base de datos
        echo "🐳 Iniciando base de datos de test..."
        docker-compose -f docker-compose.test.yml up -d

        # Esperar a que esté lista
        wait_for_db

        # Ejecutar migraciones
        echo "🔄 Ejecutando migraciones..."
        DATABASE_URL="postgresql://test:test@localhost:5433/barber_test" npx prisma migrate deploy

        # Ejecutar todos los tests
        npm test

        # Limpiar
        echo "🧹 Limpiando..."
        docker-compose -f docker-compose.test.yml down -v
        ;;

    *)
        echo "❌ Uso: $0 [unit|integration|full]"
        echo "  unit       - Solo tests unitarios"
        echo "  integration- Solo tests de integración"
        echo "  full       - Todos los tests (por defecto)"
        exit 1
        ;;
esac

echo "✅ Tests completados exitosamente!"