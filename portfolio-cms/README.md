# Portfolio CMS

Primera base del dashboard de administracion para tu portafolio usando Next.js + Supabase.

## Incluye en esta fase

- Login con Supabase Auth (`/login`)
- Proteccion de rutas admin con `src/proxy.ts`
- Dashboard admin (`/admin`)
- CRUD de secciones (`/admin/sections`)
- CRUD base de contenido (`/admin/content`)
- Gestor de assets con upload/borrado (`/admin/assets`)
- Selector de imagenes desde assets en el formulario de contenido
- Campos asistidos en `data_json` (image, links, badges, gallery, repos)
- Reordenamiento de secciones e items (subir/bajar + drag and drop)
- Revisiones y rollback (`/admin/revisions`)
- Vista publica (`/`) que consume solo contenido publicado
- Dockerfile listo para deploy en Swarm + Traefik

## Variables de entorno

1. Copia `.env.example` a `.env.local`
2. Completa:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (se usara en fases siguientes)

## Base de datos

Usa el SQL que te comparti para crear:

- `profiles`
- `sections`
- `content_items`
- politicas RLS

Luego promueve tu usuario a admin en SQL:

```sql
update public.profiles
set role = 'admin'
where email = 'tu-email@dominio.com';
```

## Desarrollo local

```bash
npm install
npm run dev
```

App en `http://localhost:3000`.

## Siguiente fase sugerida

- Historial con filtros por entidad/fecha
- Pulir roles por modulo (`admin`/`editor`) en frontend
- Reglas de validacion por tipo de seccion (plantillas mas estrictas)

## Deploy en Swarm

1. Construir y subir imagen al registry:

```bash
docker build -t registry.local/portfolio-cms:latest .
docker push registry.local/portfolio-cms:latest
```

2. Copiar `deploy/.env.swarm.example` a `deploy/.env.swarm` y completar valores.

3. Desplegar stack:

```bash
docker stack deploy -c deploy/swarm-stack.yml --with-registry-auth portfolio
```

4. Verificar estado:

```bash
docker service ls
docker service ps portfolio_portfolio-cms
```
