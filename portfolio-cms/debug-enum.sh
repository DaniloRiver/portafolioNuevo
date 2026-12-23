#!/bin/bash
# ==================================================================
# Portfolio CMS - Debug enum (ejecutar en VPS para ver valores reales)
# ==================================================================

set -e

SUPABASE_DB_HOST="${SUPABASE_DB_HOST:-localhost}"
SUPABASE_DB_PORT="${SUPABASE_DB_PORT:-5432}"
SUPABASE_DB_USER="${SUPABASE_DB_USER:-postgres}"
SUPABASE_DB_NAME="${SUPABASE_DB_NAME:-postgres}"
SUPABASE_DB_PASSWORD="${SUPABASE_DB_PASSWORD:-}"

if [ -z "$SUPABASE_DB_PASSWORD" ]; then
  echo -n "Contrasena de PostgreSQL: "
  read -rs SUPABASE_DB_PASSWORD
  echo ""
fi

export PGPASSWORD="$SUPABASE_DB_PASSWORD"

echo ""
echo "==============================================="
echo " Verificando enum user_role"
echo "==============================================="
echo ""

VALUES=$(psql -h "$SUPABASE_DB_HOST" -p "$SUPABASE_DB_PORT" -U "$SUPABASE_DB_USER" -d "$SUPABASE_DB_NAME" -t -c "
SELECT string_agg(enumlabel, ', ')
FROM pg_enum
WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role');
")

echo "Valores actuales de user_role: $VALUES"
echo ""

# Verificar si profiles existe
PROFILES_EXISTS=$(psql -h "$SUPABASE_DB_HOST" -p "$SUPABASE_DB_PORT" -U "$SUPABASE_DB_USER" -d "$SUPABASE_DB_NAME" -t -c "
SELECT EXISTS (
  SELECT FROM information_table WHERE table_schema = 'public' AND table_name = 'profiles'
);
" | xargs)

if [ "$PROFILES_EXISTS" = "f" ]; then
  echo "Tabla profiles NO existe aun."
else
  echo "Tabla profiles YA existe."
fi