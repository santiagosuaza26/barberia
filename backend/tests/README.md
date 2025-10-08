# Tests del Proyecto BarberConnect

Este directorio contiene los tests para el backend de BarberConnect.

## Estructura de Tests

```
tests/
├── unit/           # Tests unitarios (sin dependencias externas)
├── integration/    # Tests de integración (con base de datos)
├── setup.ts        # Configuración básica de Jest
├── test-setup.ts   # Configuración global de tests
└── README.md       # Este archivo
```

## Configuración de Tests

### Prerrequisitos

1. **Node.js**: Versión 18 o superior
2. **Docker**: Para tests de integración (opcional para tests unitarios)

### Variables de Entorno para Tests

```bash
NODE_ENV=test
JWT_SECRET=test-jwt-secret
JWT_REFRESH_SECRET=test-jwt-refresh-secret
DATABASE_URL=postgresql://test:test@localhost:5433/barber_test
```

## Ejecutar Tests

### Opción 1: Tests Completos (con Docker)

```bash
# Iniciar base de datos de test
npm run test:db:start

# Ejecutar migraciones
npm run test:db:migrate

# Ejecutar todos los tests
npm test

# Detener base de datos
npm run test:db:stop
```

### Opción 2: Script Completo

```bash
# Ejecutar todo el proceso automáticamente
npm run test:full
```

### Opción 3: Solo Tests Unitarios (sin Docker)

Los tests unitarios usan mocks y no requieren base de datos.

```bash
# Ejecutar solo tests unitarios
npm test tests/unit/
```

## Tests Unitarios

Los tests unitarios están en `tests/unit/` y prueban la lógica de negocio individualmente usando mocks.

**Características:**
- ✅ No requieren base de datos
- ✅ Rápidos de ejecutar
- ✅ Usan mocks para dependencias externas
- ❌ Actualmente tienen problemas con mocks de Prisma

## Tests de Integración

Los tests de integración están en `tests/integration/` y prueban la API completa con base de datos real.

**Características:**
- ✅ Prueban la API real
- ✅ Usan base de datos PostgreSQL
- ✅ Más lentos pero más completos
- ✅ Requieren Docker

## Configuración de Jest

- **jest.config.js**: Configuración principal de Jest
- **tests/setup.ts**: Setup básico para cada suite de tests
- **tests/test-setup.ts**: Setup global para todos los tests

## Solución de Problemas

### Error: "Can't reach database server"

1. Asegúrate de que Docker esté corriendo
2. Inicia la base de datos: `npm run test:db:start`
3. Espera a que la base de datos esté lista (puede tomar unos minutos)

### Error: "mockResolvedValue is not a function"

Los mocks de Prisma necesitan ajustes. Como solución temporal, puedes:

1. Usar `jest.mock()` con implementaciones manuales
2. O ejecutar solo tests de integración con base de datos real

### Error: "Validation error" esperado pero recibido "VALIDATION_ERROR"

Los mensajes de error pueden variar. Revisa los logs de la aplicación para ver los mensajes reales y ajusta las expectativas en los tests.

## Mejores Prácticas

1. **Mantén los tests unitarios independientes** de dependencias externas
2. **Usa nombres descriptivos** para los tests
3. **Limpia después de cada test** para evitar interferencias
4. **Usa factories** para crear datos de test consistentes
5. **Documenta** cualquier setup especial requerido

## Estado Actual

- ✅ Configuración básica de Jest funcionando
- ✅ Tests de integración se ejecutan (con problemas de BD)
- ⚠️ Tests unitarios necesitan ajustes en mocks
- ⚠️ Base de datos de test configurada pero no probada completamente

## Próximos Pasos

1. Arreglar mocks de Prisma en tests unitarios
2. Completar configuración de base de datos de test
3. Añadir más tests para otros servicios
4. Configurar CI/CD para ejecutar tests automáticamente