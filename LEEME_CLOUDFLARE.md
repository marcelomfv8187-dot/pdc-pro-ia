# PDC Pro IA – Publicar en Cloudflare (aplicación Worker)

Esta versión funciona con el panel nuevo de Cloudflare («Crear aplicación»).
La base de datos se crea y se enlaza SOLA la primera vez que se publica: no hay que configurar enlaces.

## 1. Actualizar tu repositorio de GitHub
1. Abre tu repositorio `pdc-pro-ia` en GitHub.
2. Borra lo que subiste antes (sobre todo la carpeta `functions`).
3. Sube el contenido de esta carpeta: `src`, `public`, `wrangler.jsonc`, `package.json` y esta guía.
   `wrangler.jsonc` y `package.json` deben quedar en la raíz, no dentro de otra carpeta.
4. Toca **Commit changes**.

## 2. Crear la aplicación en Cloudflare
1. **Workers y Pages → Crear aplicación → Desde repositorio Git**.
2. Conecta GitHub y elige `pdc-pro-ia`.
3. Nombre del proyecto: **pdc-pro-ia** (debe ser igual al `name` de `wrangler.jsonc`).
4. Comando de compilación: vacío. Comando de implementación: `npx wrangler deploy` (viene así por defecto).
5. Toca **Crear e implementar** y espera a que termine (1–3 minutos).

Si ya existe una aplicación `pdc-pro-ia` conectada a tu repositorio, no crees otra: al hacer el paso 1 se vuelve a publicar sola.

## 3. Comprobar
Abre `https://pdc-pro-ia.TU-CUENTA.workers.dev/api/estado`
- Si ves `{"instalado":false,...` → todo bien. Abre la dirección sin `/api/estado` y crea tu administrador.
- Luego: Configuración → IA → Gemini → pega tu clave de https://aistudio.google.com/apikey → Probar conexión → Guardar IA.

La dirección exacta aparece en la aplicación, en «Dominios y rutas» o en la parte superior de la página de la aplicación.

## Notas
- La base `pdc-db` que creaste a mano no se usa; puedes borrarla. Cloudflare crea una nueva automáticamente.
- Cada cambio en GitHub se publica solo y los datos se conservan.
- Errores: en la aplicación → **Implementaciones** (ver el registro de compilación) o **Registros**.
