#!/bin/bash
# ==================================================================
# Portfolio CMS - Setup de base de datos (ejecutar en VPS)
# Uso: bash setup-db.sh
# Requiere: psql, variables de entorno de PostgreSQL de Supabase
# ==================================================================

set -e

echo "==============================================="
echo " Portfolio CMS - Setup de Base de Datos"
echo "==============================================="
echo ""

# --- Configuracion ---
# Ajusta estos valores segun tu entorno
SUPABASE_DB_HOST="${SUPABASE_DB_HOST:-localhost}"
SUPABASE_DB_PORT="${SUPABASE_DB_PORT:-5432}"
SUPABASE_DB_USER="${SUPABASE_DB_USER:-postgres}"
SUPABASE_DB_NAME="${SUPABASE_DB_NAME:-postgres}"
SUPABASE_DB_PASSWORD="${SUPABASE_DB_PASSWORD:-}"

# Pedir contrasena si no esta definida
if [ -z "$SUPABASE_DB_PASSWORD" ]; then
  echo -n "Contrasena de PostgreSQL: "
  read -rs SUPABASE_DB_PASSWORD
  echo ""
fi

export PGPASSWORD="$SUPABASE_DB_PASSWORD"

PSQL_CMD="psql"
if [ -n "$SUPABASE_DB_HOST" ]; then
  PSQL_CMD="$PSQL_CMD -h $SUPABASE_DB_HOST"
fi
if [ -n "$SUPABASE_DB_PORT" ]; then
  PSQL_CMD="$PSQL_CMD -p $SUPABASE_DB_PORT"
fi
$PSQL_CMD --version

echo ""
echo "Conectando a $SUPABASE_DB_HOST:$SUPABASE_DB_PORT..."
echo ""

# Ejecutar schema
SCHEMA_FILE="$(dirname "$0")/supabase-schema.sql"
if [ ! -f "$SCHEMA_FILE" ]; then
  echo "ERROR: No se encontro supabase-schema.sql en $(dirname "$0")"
  exit 1
fi

echo "Ejecutando schema..."
$PSQL_CMD \
  -U "$SUPABASE_DB_USER" \
  -d "$SUPABASE_DB_NAME" \
  -f "$SCHEMA_FILE"

echo ""
echo "==============================================="
echo " Schema aplicado correctamente"
echo "==============================================="
echo ""
echo "Siguiente paso:"
echo "  1. Registrate en /login de tu app"
echo "  2. Ejecuta:"
echo "     UPDATE public.profiles SET role = 'admin' WHERE email = 'TU_EMAIL@DOMINIO.COM';"
echo "  3. Listo!"
echo ""