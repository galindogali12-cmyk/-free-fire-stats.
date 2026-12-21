# FREE FIRE STATS — paquete para publicar

## Qué incluye
- `public/index.html`: la página web.
- `server.js`: servidor Node.js que consulta la API desde el servidor y evita que el navegador tenga que llamar directamente al proveedor.
- `render.yaml`: configuración inicial para Render.
- `package.json`: configuración de ejecución.

## Región y proveedor
La región está configurada como `US` (Norteamérica). El proveedor configurado es una API comunitaria no oficial:
`https://freefireinfo-zy9l.onrender.com/api/v1`

La disponibilidad, los datos y los permisos del proveedor pueden cambiar. El proxy no puede garantizar que la API responda ni convertirla en una API oficial de Garena.

## Probar en un ordenador
Requiere Node.js 18 o posterior:
1. Descomprime el ZIP.
2. Abre una terminal dentro de la carpeta.
3. Ejecuta `npm start`.
4. Abre `http://localhost:3000`.

## Publicarla en Internet
El archivo `render.yaml` sirve como punto de partida para un despliegue en un servicio compatible con Node.js:
1. Sube el contenido de esta carpeta a un repositorio Git.
2. En el proveedor de hosting, crea un servicio web desde ese repositorio.
3. Usa `npm install` como comando de compilación y `npm start` como comando de inicio.
4. Cuando el despliegue termine, abre la URL HTTPS que te asigne el proveedor.

El plan gratuito de algunos proveedores puede suspender servicios inactivos y tardar en arrancar. No compartas contraseñas de cuentas de juego ni claves privadas.
