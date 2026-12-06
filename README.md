# SimplePay

Página web de compra y venta de USDT, USD, Saldo Móvil Cubano (SMC) y saldos de juegos.

## Cómo publicar en GitHub Pages

1. Crea un repositorio en GitHub llamado `simplepay`.
2. Sube los archivos `index.html`, `styles.css`, `script.js` y `README.md`.
3. Ve a **Settings → Pages**.
4. En "Source" selecciona **Deploy from a branch** → `main` → `/root`.
5. Guarda. En 1-2 minutos tu web estará en:
   `https://TUUSUARIO.github.io/simplepay/`

## Cómo actualizar precios

Abre `index.html`, busca la sección `<!-- PRECIOS -->` y edita los valores.
Luego sube los cambios con:

```bash
git add .
git commit -m "Actualizar precios"
git push