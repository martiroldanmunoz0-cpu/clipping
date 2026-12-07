# Puesta en marcha del canal (una sola vez, ~30 min)

> ⚠️ **Nunca pegues el client secret, el refresh token ni el token de GitHub en el chat.**
> Van solo en los *secrets* de GitHub (pasos 3 y 4) y en el panel (paso 6).

## 1. Crear el canal en YouTube
1. Entra en YouTube con tu cuenta de Google → foto (arriba a la derecha) → **Configuración** →
   **Añadir o gestionar tus canales** → **Crear un canal**.
   (Así se crea como "cuenta de marca" y puedes tener varios canales con la misma cuenta.)
2. Nombre: **Dummy Tries It**. Identificador: `@dummytriesit` (alternativas en `canal/canal.md`).
3. **YouTube Studio → Personalización**:
   - *Imagen de marca*: foto `canal/marca/avatar.png`, banner `canal/marca/banner.png`
     (también se descargan desde el panel, pestaña **Canal**).
   - *Información básica*: descripción y palabras clave de `canal/canal.md`. Idioma del canal: inglés.
4. **Verifica el canal por teléfono**: <https://www.youtube.com/verify> (permite miniaturas personalizadas
   y vídeos de más de 15 min, necesarios para los largos).

## 2. Credenciales de Google (client ID y client secret)
**Si ya tienes el proyecto de Google Cloud de Youtube-auto, puedes reutilizar ese mismo ID de cliente y
secreto**: solo cambia el *refresh token* (paso 3), que es lo que dice a qué canal se sube.

Si no, créalo:
1. <https://console.cloud.google.com> → crea un proyecto (p. ej. `dummy-tries-it`).
2. **APIs y servicios → Biblioteca** → **YouTube Data API v3** → *Habilitar*.
3. **Pantalla de consentimiento OAuth** (*Google Auth Platform*): tipo **Externo**, nombre de la app
   "Dummy Tries It Publisher", tu email. En *Usuarios de prueba* añade tu email.
   Después pulsa **Publicar app** (*En producción*). Si se queda en *Prueba*, el permiso caduca cada 7 días.
   El aviso de "app no verificada" al autorizar es normal: *Configuración avanzada → Ir a…*.
   - Página principal / privacidad / términos (los pide Google): usa las de tu panel (paso 5):
     `https://martiroldanmunoz0-cpu.github.io/clipping/`, `…/privacidad.html`, `…/terminos.html` (activa antes el panel, paso 5).
4. **Credenciales → Crear credenciales → ID de cliente de OAuth** → tipo **Aplicación web** →
   URI de redireccionamiento: `https://developers.google.com/oauthplayground` → copia **ID** y **secreto**.

## 3. Refresh token (el permiso para subir al canal nuevo)
1. <https://developers.google.com/oauthplayground> → rueda ⚙️ → **Use your own OAuth credentials** →
   pega ID y secreto.
2. En *Input your own scopes*:
   ```
   https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/yt-analytics.readonly
   ```
3. **Authorize APIs** → tu cuenta → **elige el canal Dummy Tries It** (no el de Curio Lab) → permitir.
4. **Exchange authorization code for tokens** → copia el **Refresh token**.
   (`youtube.force-ssl` hace falta para LEER LOS COMENTARIOS y contar los votos A/B; sin él la API da 403.)

## 4. Guardar los secretos en GitHub
Abre <https://github.com/martiroldanmunoz0-cpu/clipping/settings/secrets/actions/new> y crea uno por fila:

| Name | Secret |
|---|---|
| `YT_CLIENT_ID` | ID de cliente |
| `YT_CLIENT_SECRET` | Secreto del cliente |
| `YT_REFRESH_TOKEN` | Refresh token del paso 3 |

## 5. Activar el panel (GitHub Pages)
Repo **clipping → Settings → Pages → Build and deployment → Source: GitHub Actions**.
Después: **Actions → «Actualizar panel» → Run workflow**. El panel queda en
`https://martiroldanmunoz0-cpu.github.io/clipping/`.

## 6. Conectar el panel
Abre el panel → **⚙︎ Conectar** y sigue las instrucciones (token de GitHub con permisos *Actions* y
*Contents* solo para el repo `clipping`). Se guarda únicamente en tu navegador.

## 7. Auditoría de la API (para que los vídeos salgan públicos solos)
Igual que en Youtube-auto: los proyectos nuevos sin auditar dejan en **privado** lo que suben por API.
- Formulario (gratis, tarda días o semanas): <https://support.google.com/youtube/contact/yt_api_form>
- Mientras tanto: el vídeo se sube privado con título, descripción y etiquetas; en **YouTube Studio →
  Contenido** lo cambias a *Programado* en dos toques.

---

# Uso diario
1. Yo escribo el guion (`guiones/shorts/NNN-tema.json`) y lo subo.
2. Panel → **Producir** (≈ 30 min: voz clonada, efectos y animación 3D en GitHub).
3. Panel → miras el vídeo → **Publicar** → eliges fecha y hora → se sube programado a YouTube.
