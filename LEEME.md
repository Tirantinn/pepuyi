# Web de la boda: Pepe y Julia

Dos partes:

- **Frontend** (`index.html`): la web que ven los invitados. Es un único archivo, sin compilar nada.
- **Backend** (`Code.gs`): un script de Google Apps Script pegado a una hoja de cálculo. Recibe cada confirmación y la añade como fila. Crea también una hoja **Resumen** con totales (personas, niños, autobuses, alergias).

Las respuestas quedan en una hoja de Google Sheets. Para tenerlas en Excel: **Archivo → Descargar → Microsoft Excel (.xlsx)**, cuando queráis.

---

## 1. Backend (10 min)

1. Entra en sheets.google.com y crea una hoja nueva, por ejemplo "Confirmaciones boda".
2. Menú **Extensiones → Apps Script**.
3. Borra lo que hay en `Código.gs` y pega el contenido de `Code.gs`. Guarda (icono del disquete).
4. Arriba a la derecha: **Implementar → Nueva implementación**.
   - Tipo (rueda dentada): **Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier usuario**. Es necesario para que los invitados puedan enviar sin cuenta de Google; solo pueden *añadir* filas, no leer la hoja.
5. Pulsa **Implementar** y autoriza los permisos. Google avisará de que la app "no está verificada": **Configuración avanzada → Ir a … (no seguro)**. Es normal, porque el script es tuyo.
6. Copia la **URL de la aplicación web** (termina en `/exec`).
7. Para comprobarlo, abre esa URL en el navegador. Debe aparecer `{"ok":true,"mensaje":"El backend de la boda funciona"}`.

> Si más adelante cambias `Code.gs`: **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: Nueva versión → Implementar**. Así la URL no cambia.

## 2. Frontend

1. Abre `index.html` con un editor de texto y, al final, en el bloque `CONFIG`, pega la URL:
   ```js
   scriptUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```
2. Rellena el resto de `CONFIG`: horarios, dirección de Can Magí, hoteles, IBAN, teléfonos y preguntas. Todo lo pendiente pone **POR CONFIRMAR** o **ejemplo**.
3. Imágenes opcionales, en la misma carpeta que `index.html`:
   - `logo.png`: el monograma PJ. Mejor en PNG con fondo transparente y letras claras, porque va sobre fondo granate. Si no está, sale "PJ" en texto.
   - `ilustracion.jpg`: vuestra ilustración del save the date, en vertical. Si no está, sale el dibujo de la iglesia.
   - `preview.jpg`: la imagen que aparece al compartir el enlace por WhatsApp, de unos 1200×630.

## 3. Publicarla (gratis)

**Opción rápida: Netlify Drop**
1. Ve a app.netlify.com/drop.
2. Arrastra la carpeta entera (`index.html` + imágenes).
3. Te da un enlace. Crea una cuenta gratuita para que no caduque y para poder cambiarle el nombre (p. ej. `pepeyjulia.netlify.app`).
4. Para actualizarla: en el panel del sitio, **Deploys**, arrastra otra vez la carpeta.

**Opción GitHub Pages**
1. Crea un repositorio, sube los archivos y en **Settings → Pages** elige la rama `main`.
2. Queda en `tuusuario.github.io/repositorio`.

Dominio propio (opcional, ~10 €/año): se compra en cualquier registrador y se conecta desde Netlify (**Domain settings**).

## 4. Prueba antes de mandarla

- Envía una confirmación de prueba desde el móvil y comprueba que aparece en la hoja.
- Después borra esa fila (la hoja Resumen se actualiza sola).

## Notas

- El formulario se cierra solo al pasar `fechaLimite`.
- Tiene un campo oculto anti-spam: si un bot lo rellena, la respuesta se descarta.
- Si alguien envía dos veces, verás dos filas; borrad la que sobre.
