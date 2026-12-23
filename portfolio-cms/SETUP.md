# Setup de Supabase para Portfolio CMS

## Paso 1 - Ejecutar el schema

Abre tu Supabase self-hosted y ve a **SQL Editor**.

1. Pega el contenido de `supabase-schema.sql`
2. Ejecuta todo el archivo

Esto crea:
- Tablas: `profiles`, `sections`, `content_items`, `assets`, `revisions`
- Enum: `publish_status` (solo si no existe)
- Funciones helpers: `get_role()`, `is_admin()`, `is_editor_or_admin()`
- RLS policies en todas las tablas
- Bucket `portfolio-assets` en Storage
- Trigger auto-profile: cada vez que crees un usuario en Auth, se crea su perfil automaticamente

## Paso 2 - Configurar variables de entorno

En `portfolio-cms/.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://tu-supabase.tudominio.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
```

## Paso 3 - Crear tu cuenta de admin

1. Abre `http://localhost:3000/login` (o tu dominio en produccion)
2. Registrate con tu correo y contrasena
3. Ve a **SQL Editor** de Supabase y ejecuta:

```sql
update public.profiles
set role = 'admin'
where email = 'tu-email@dominio.com';
```

4. Recarga la pagina del admin y ya tendras acceso completo

## Paso 4 - Crear secciones iniciales

Desde `/admin/sections`, crea estas secciones:

| Key | Titulo |
|---|---|
| hero | Inicio / Hero |
| about | Sobre mi |
| projects | Proyectos |
| ai | Data Science & AI |
| certifications | Certificaciones |
| contact | Contacto |

## Paso 5 - Cargar contenido inicial

Desde `/admin/content`, agrega items a cada seccion.

Para AI projects, por ejemplo:

```json
{
  "image_url": "https://...",
  "image_alt": "Machine Learning",
  "github_url": "https://github.com/danilodev",
  "vps_url": "",
  "badges": ["Python", "Scikit-Learn"],
  "gallery": [],
  "stack": ["Python", "Pandas", "Scikit-Learn", "Jupyter"],
  "cardDescription": "Modelos de clasificacion y regresion aplicados a datos reales.",
  "shortDescription": "Proyecto enfocado en clasificacion y regresion para apoyar decisiones."
}
```

## Estructura de data_json por tipo de seccion

### projects / ai
```json
{
  "image_url": "URL de imagen principal",
  "image_alt": "Texto alternativo",
  "github_url": "URL de GitHub",
  "vps_url": "URL de demo/VPS (opcional)",
  "badges": ["Badge1", "Badge2"],
  "gallery": ["URL img 1", "URL img 2"],
  "stack": ["Tech1", "Tech2"],
  "cardDescription": "Texto corto para la tarjeta",
  "shortDescription": "Texto del modal"
}
```

### certifications
```json
{
  "image_url": "URL de imagen del certificado",
  "image_alt": "Texto alternativo",
  "issuer": "Proveedor (ej: AWS, Azure, DataCamp)",
  "cert_url": "URL del certificado oficial (opcional)",
  "repos": [
    { "label": "Repo Cloud Labs", "url": "https://github.com/..." },
    { "label": "Demo VPS", "url": "https://tu-demo.com" }
  ],
  "area": "Cloud",
  "icon": "bi-cloud-check",
  "description": "Descripcion del area de certificacion"
}
```

### contact
```json
{
  "email": "rivera.informatica17@gmail.com",
  "phone": "+504 9492-7229",
  "linkedin": "https://linkedin.com/in/danilorivera17",
  "github": "https://github.com/danilodev"
}
```

## Comandos SQL utiles

```sql
-- Ver todos los usuarios
select id, email, role from public.profiles;

-- Cambiar rol a otro usuario
update public.profiles set role = 'admin' where email = 'otro@email.com';

-- Ver todas las secciones
select * from public.sections order by order_index;

-- Ver todos los items de una seccion
select * from public.content_items where section_id = 'UUID_AQUI' order by order_index;

-- Ver ultimas revisiones
select * from public.revisions order by created_at desc limit 20;

-- Hacer rollback de una seccion
update public.sections set is_enabled = false where key = 'hero';

-- Reset orden de secciones
with ranked as (
  select id, row_number() over (order by order_index) as new_order
  from public.sections
)
update public.sections set order_index = ranked.new_order from ranked
where public.sections.id = ranked.id;

-- Verificar roles disponibles
select role, count(*) from public.profiles group by role;

-- Forzar ser admin si se perdio acceso
update public.profiles set role = 'admin' where email = 'tu-email@dominio.com';
```