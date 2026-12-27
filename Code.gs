/**
 * Backend de la web de la boda (Google Apps Script).
 * Recibe cada confirmación del formulario y la añade como una fila
 * en la hoja "Respuestas". Crea también una hoja "Resumen" con totales.
 *
 * Cómo instalarlo: ver LEEME.md
 */

const HOJA = 'Respuestas';

// [clave que envía el formulario, título de la columna]
const CAMPOS = [
  ['fecha',    'Fecha de respuesta'],
  ['nombre',   'Nombre y apellidos'],
  ['contacto', 'Teléfono o email'],
  ['asiste',   '¿Viene?'],
  ['menu',     'Menú especial'],
  ['alergias', 'Alergias / intolerancias'],
  ['bus',      'Autobús'],
  ['cancion',  'Canción'],
  ['mensaje',  'Mensaje para los novios'],
];
const NUMERICOS = [];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // evita que dos respuestas simultáneas se pisen
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true });                 // bot (campo trampa relleno)
    if (!String(d.nombre || '').trim()) return json_({ ok: false, error: 'Falta el nombre' });
    if (d.asiste !== 'Sí' && d.asiste !== 'No') return json_({ ok: false, error: 'Falta la asistencia' });

    const fila = CAMPOS.map(([k]) => {
      if (k === 'fecha') return new Date();
      if (NUMERICOS.includes(k)) return Math.max(0, Math.min(20, parseInt(d[k], 10) || 0));
      return limpia_(d[k]);
    });
    hoja_().appendRow(fila);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Abrir la URL /exec en el navegador debe mostrar {"ok":true,...}: sirve para comprobar que funciona.
function doGet() {
  return json_({ ok: true, mensaje: 'El backend de la boda funciona' });
}

function hoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) sh = ss.insertSheet(HOJA, 0);
  if (sh.getLastRow() === 0) {
    sh.appendRow(CAMPOS.map(c => c[1]));
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, CAMPOS.length).setFontWeight('bold').setBackground('#f6ece9');
    sh.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
    creaResumen_(ss);
  }
  return sh;
}

function creaResumen_(ss) {
  if (ss.getSheetByName('Resumen')) return;
  const r = ss.insertSheet('Resumen');
  const R = "'" + HOJA + "'!";
  // Columnas: D = ¿Viene?, E = Menú, F = Alergias, G = Autobús
  const filas = [
    ['Respuestas recibidas',              `=COUNTA(${R}B2:B)`],
    ['Vienen',                            `=COUNTIF(${R}D2:D,"Sí")`],
    ['No vienen',                         `=COUNTIF(${R}D2:D,"No")`],
    ['Autobús Llavaneres (opción 1)',     `=COUNTIFS(${R}D2:D,"Sí",${R}G2:G,"Opción 1*")`],
    ['Autobús Barcelona (opción 2)',      `=COUNTIFS(${R}D2:D,"Sí",${R}G2:G,"Opción 2*")`],
    ['Vienen en coche propio',            `=COUNTIFS(${R}D2:D,"Sí",${R}G2:G,"No*")`],
    ['Con menú especial',                 `=COUNTIFS(${R}D2:D,"Sí",${R}E2:E,"<>Ninguno",${R}E2:E,"<>")`],
    ['Con alergias o intolerancias',      `=COUNTIFS(${R}D2:D,"Sí",${R}F2:F,"<>")`],
  ];
  r.getRange(1, 1, 1, 2).setValues([['Resumen', '']]).setFontWeight('bold');
  filas.forEach((f, i) => {
    r.getRange(i + 2, 1).setValue(f[0]);
    r.getRange(i + 2, 2).setFormula(f[1]);
  });
  r.setColumnWidth(1, 260);
}

// Recorta textos largos y evita que alguien meta fórmulas en la hoja
function limpia_(v) {
  v = String(v == null ? '' : v).trim().slice(0, 1000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
