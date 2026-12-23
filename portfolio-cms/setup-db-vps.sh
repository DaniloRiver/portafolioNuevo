#!/bin/bash
# ==================================================================
# Portfolio CMS - Setup de base de datos
# Ejecutar en tu VPS donde esta tu Supabase
# ==================================================================

set -e

# CONFIGURACIÓN - AJUSTA ESTOS VALORES
SUPABASE_HOST="192.168.1.100"  # IP de tu VPS donde esta Supabase
SUPABASE_PORT="5432"          # Puerto de PostgreSQL (default 5432)
SUPABASE_USER="postgres"      # Usuario de PostgreSQL
SUPABASE_PASSWORD=""          # Contrasena de PostgreSQL

# Si prefieres usar URL de conexión
# DATABASE_URL="postgres://user:password@host:port/database"

if [ -z "$SUPABASE_PASSWORD" ] && [ -z "$DATABASE_URL" ]; then
  echo "Error: Necesitas definir SUPABASE_PASSWORD o DATABASE_URL"
  exit 1
fi

echo "==============================================="
echo " Portfolio CMS - Setup de Base de Datos"
echo "==============================================="
echo ""

# Ejecutar el schema
SCHEMA_FILE="$(dirname "$0")/supabase-schema.sql"

if [ ! -f "$SCHEMA_FILE" ]; then
  echo "Error: No se encontro supabase-schema.sql"
  exit 1
fi

if [ -n "$DATABASE_URL" ]; then
  psql "$DATABASE_URL" -f "$SCHEMA_FILE"
else
  PGPASSWORD="$SUPABASE_PASSWORD" psql \
    -h "$SUPABASE_HOST" \
    -p "$SUPABASE_PORT" \
    -U "$SUPABASE_USER" \
    -d "postgres" \
    -f "$SCHEMA_FILE"
fi

echo ""
echo "==============================================="
echo " Schema aplicado correctamente!"
echo "==============================================="
echo ""
echo "Siguiente paso:"
echo "  1. Ve a https://appsupabase.riv-dev.es"
echo "  2. Registrate en /login"
echo "  3. Ejecuta en SQL Editor:"
echo "     UPDATE public.profiles SET role = 'admin' WHERE email = 'TU_EMAIL';"