# Publicar la demostración en Vercel (Windows)

> **Importante:** esta versión guarda los datos solo en el navegador y el enlace es público.
> **No cargues datos reales de socios aquí.** Para el piloto con datos reales se construye antes el backend (base de datos, login y guardado).

## 0. Requisitos (una sola vez)
- **Git:** https://git-scm.com/download/win (instalar con las opciones por defecto).
- **Cuenta de GitHub:** https://github.com
- **Cuenta de Vercel:** https://vercel.com, entrando con "Continue with GitHub".
- Recomendado: mueve la carpeta fuera de OneDrive, por ejemplo a `C:\proyectos\gym-cloud`.

## 1. Subir el código a GitHub
1. En GitHub: **New repository** → nombre `gym-cloud` → marca **Private** → *Create repository* (sin README).
2. En la terminal de VS Code, dentro de la carpeta `gym-cloud` (la que contiene `web`, `db` y `README.md`):

```powershell
git config --global user.name "Tu Nombre"
git config --global user.email "tu-correo@ejemplo.com"
git init
git add .
git commit -m "Prototipo Tu Gym Bro"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/gym-cloud.git
git push -u origin main
```
Reemplaza `TU_USUARIO` por tu usuario de GitHub. La primera vez se abre una ventana para iniciar sesión.

## 2. Publicar en Vercel
1. En Vercel: **Add New… → Project** → elige el repositorio `gym-cloud` → **Import**.
2. En **Root Directory** pulsa **Edit** y selecciona la carpeta **`web`**. (Es el paso que más se olvida.)
3. *Framework Preset* debe decir **Next.js**. No agregues variables de entorno.
4. Pulsa **Deploy**. En 1 o 2 minutos te da una dirección como `https://gym-cloud-xxxx.vercel.app`.

## 3. Probar
Abre la dirección, usa el **acceso rápido** y recorre `DEMO.md`. Si algo falla, copia el error de la pestaña *Deployments → Build Logs*.

## 4. Actualizar la demostración
Cada cambio nuevo:
```powershell
git add .
git commit -m "Describe el cambio"
git push
```
Vercel vuelve a publicar solo.

## 5. Dominio propio (opcional)
Vercel → tu proyecto → **Settings → Domains** → agrega, por ejemplo, `demo.tudominio.com` y sigue las instrucciones de DNS.

## Notas
- La demostración **no aparece en Google** (está marcada como no indexable).
- El plan gratuito *Hobby* de Vercel es solo para uso personal y no comercial. Para el piloto con un gimnasio real conviene el plan **Pro**.
- Para el piloto real se creará un proyecto aparte con `NEXT_PUBLIC_MODO_DEMO=0`, que oculta el acceso rápido.
