# Publicar también en TikTok (con el mismo botón «Publicar»)

Código: `herramientas/tiktok.py`, workflow «Conectar TikTok» (`.github/workflows/tiktok.yml`) y paso «Subir también a
TikTok» en `publicar.yml`. Si TikTok no está conectado, «Publicar» sigue subiendo solo a YouTube.

## Pasos (una sola vez)
1. **developers.tiktok.com** → «Log in» con la cuenta de TikTok del canal → acepta ser desarrollador.
2. Arriba a la derecha, tu foto → **Manage apps** → **Connect an app** → tipo **Individual** → nombre «Dummy Tries It Publisher» → Confirm.
3. En la app, rellena «Basic information»:
   - App icon: 1024×1024 (vale la portada del canal).
   - Category: Entertainment. Description: «Uploads my own animated videos from my channel to my TikTok account.»
   - Terms of Service URL: `https://martiroldanmunoz0-cpu.github.io/clipping/terminos.html`
   - Privacy Policy URL: `https://martiroldanmunoz0-cpu.github.io/clipping/privacidad.html`
   - Platforms: **Web** → Website URL: `https://martiroldanmunoz0-cpu.github.io/clipping/`
4. **Add products** → añade **Login Kit** y **Content Posting API**.
   - Login Kit → Redirect URI (Web): `https://martiroldanmunoz0-cpu.github.io/clipping/`
   - Content Posting API → activa **Direct Post**.
   - Scopes: `user.info.basic`, `video.upload`, `video.publish`.
5. Arriba, cambia de **Production** a **Sandbox** → **Create Sandbox** → en «Target users» añade tu cuenta de TikTok.
   (En sandbox funciona ya, sin esperar revisión; los vídeos salen en PRIVADO.)
6. Copia el **Client key** y el **Client secret** del sandbox.
7. GitHub → github.com/settings/personal-access-tokens → **Generate new token** (fine-grained) → solo el repo `clipping`
   → Permissions: **Secrets: Read and write** → caducidad 1 año → copia el token.
8. Repo `clipping` → Settings → Secrets and variables → Actions → **New repository secret** (3 secretos):
   `TT_CLIENT_KEY`, `TT_CLIENT_SECRET` y `GH_PAT` (el token del paso 7).
9. Actions → **Conectar TikTok** → Run workflow (sin escribir nada) → abre la ejecución → en el resumen sale un enlace.
10. Abre ese enlace con la cuenta del canal → **Authorize** → te lleva a la página del panel: **copia la dirección
    completa** de la barra (lleva `?code=...`). Tienes ~5 minutos.
11. Actions → **Conectar TikTok** → Run workflow → pega la dirección en «direccion» → sale «OK: TikTok conectado».
12. Listo: el botón «Publicar» del panel sube a YouTube (programado) y a TikTok (al momento, en privado). En la app de
    TikTok, ábrelo y ponlo en **Todos** a la hora que toque.

## Para que salga público directamente (más adelante)
TikTok solo deja publicar en público a apps auditadas: en la app → Production → **Submit for review** y luego pedir la
**auditoría de Content Posting API** (piden un vídeo enseñando cómo se usa). Cuando la aprueben: crear la variable de
repo `TT_PRIVACIDAD` = `PUBLIC_TO_EVERYONE` y cambiar los secretos por el Client key/secret de Production (y repetir 9–11).
