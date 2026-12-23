#!/bin/bash
# ==================================================================
# Portfolio CMS - Setup de base de datos (ejecutar en VPS)
# ==================================================================

set -e

echo "==============================================="
echo " Portfolio CMS - Setup de Base de Datos"
echo "==============================================="
echo ""

# Configuración - AJUSTA ESTOS VALORES
SUPABASE_URL="https://appsupabase.riv-dev.es"

# Obtener SERVICE_ROLE_KEY desde variables de entorno o pedirla
SERVICE_ROLE_KEY="${SERVICE_ROLE_KEY:-}"

if [ -z "$SERVICE_ROLE_KEY" ]; then
  echo "Necesitas el SERVICE_ROLE_KEY de tu Supabase."
  echo "Lo encuentras en: Supabase Dashboard > Settings > API > service_role secret"
  echo ""
  echo "O ejecuta este script con la variable:"
  echo "  SERVICE_ROLE_KEY=tu_key ./setup-db.sh"
  exit 1
fi

echo "Ejecutando schema en $SUPABASE_URL..."

# Crear tabla profiles
curl -s -X POST "$SUPABASE_URL/rest/v1/profiles" \
  -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: resolution=merge-duplicates" \
  -d '{"id": "00000000-0000-0000-0000-000000000001", "email": "setup", "role": "editor"}' 2>/dev/null || true

echo ""
echo "NOTA: La API REST de Supabase no permite ejecutar DDL (CREATE TABLE)."
echo "Por favor, ejecuta el schema manualmente:"
echo ""
echo "1. Ve a: https://appsupabase.riv-dev.es"
echo "2. Abre SQL Editor"
echo "3. Copia el contenido de supabase-schema.sql"
echo "4. Ejecuta todo"
echo ""
echo "Después de eso, ejecuta:"
echo "  UPDATE public.profiles SET role = 'admin' WHERE email = 'tu-email@dominio.com';"