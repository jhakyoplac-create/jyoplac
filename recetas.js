/* Receta medica del paciente. La pidio Oral Clinik (Dr. Degnis Munoz,
   2026-10-22) a partir de las recetas de su sistema anterior, y es de todos
   los consultorios. No es un modulo aparte: es una pestana mas de la historia
   del paciente, al lado de la hoja de evolucion y el consentimiento.

   El doctor escribe como en el papel: el diagnostico, los medicamentos y la
   receta (como tomar cada uno) van en cajas grandes, una linea por cosa, con
   su guion. Cada receta queda guardada en el paciente (patient.recetas) con
   su folio correlativo del consultorio y el doctor que la firma, y se imprime
   en A4 con el membrete del consultorio y el COP del doctor. Del papel de
   muestra se tacharon la talla y la presion arterial: no salen.

   Es el mismo archivo que js/render/recetas.js del dental de EmpresaFacil,
   sin imports y envuelto para que sus nombres no choquen con los de app.js:
   usa de app.js state, patientById, savePatientApi y demas, y de
   hojas-extra.js la fecha y el membrete. Al corregir uno, corregir el otro. */


(function () {
/* Los diagnosticos odontologicos del CIE-10 (capitulo K00 a K14, mas los
   traumatismos dentales y el examen de rutina). Se buscan por codigo o por
   nombre en el campo CIE-10 de la receta. */
const CIE10_ODONTOLOGICOS = [
  ["K00.0", "Anodoncia"],
  ["K00.1", "Dientes supernumerarios"],
  ["K00.2", "Anomalías del tamaño y de la forma del diente"],
  ["K00.3", "Dientes moteados (fluorosis)"],
  ["K00.4", "Alteraciones en la formación dentaria"],
  ["K00.5", "Alteraciones hereditarias de la estructura dentaria"],
  ["K00.6", "Alteraciones en la erupción dentaria"],
  ["K00.7", "Síndrome de la erupción dentaria"],
  ["K00.9", "Trastorno del desarrollo de los dientes, no especificado"],
  ["K01.0", "Dientes incluidos"],
  ["K01.1", "Dientes impactados"],
  ["K02.0", "Caries limitada al esmalte"],
  ["K02.1", "Caries de la dentina"],
  ["K02.2", "Caries del cemento"],
  ["K02.3", "Caries dentaria detenida"],
  ["K02.4", "Odontoclasia"],
  ["K02.8", "Otras caries dentales"],
  ["K02.9", "Caries dental, no especificada"],
  ["K03.0", "Atrición excesiva de los dientes"],
  ["K03.1", "Abrasión de los dientes"],
  ["K03.2", "Erosión de los dientes"],
  ["K03.3", "Reabsorción patológica de los dientes"],
  ["K03.4", "Hipercementosis"],
  ["K03.5", "Anquilosis dental"],
  ["K03.6", "Depósitos (acreciones) en los dientes"],
  ["K03.7", "Cambios posteruptivos del color de los tejidos dentales duros"],
  ["K03.8", "Otras enfermedades de los tejidos duros de los dientes"],
  ["K03.9", "Enfermedad de los tejidos duros de los dientes, no especificada"],
  ["K04.0", "Pulpitis"],
  ["K04.1", "Necrosis de la pulpa"],
  ["K04.2", "Degeneración de la pulpa"],
  ["K04.3", "Formación anormal de tejido duro en la pulpa"],
  ["K04.4", "Periodontitis apical aguda originada en la pulpa"],
  ["K04.5", "Periodontitis apical crónica"],
  ["K04.6", "Absceso periapical con fístula"],
  ["K04.7", "Absceso periapical sin fístula"],
  ["K04.8", "Quiste radicular"],
  ["K04.9", "Otras enfermedades de la pulpa y del tejido periapical"],
  ["K05.0", "Gingivitis aguda"],
  ["K05.1", "Gingivitis crónica"],
  ["K05.2", "Periodontitis aguda"],
  ["K05.3", "Periodontitis crónica"],
  ["K05.4", "Periodontosis"],
  ["K05.5", "Otras enfermedades periodontales"],
  ["K05.6", "Enfermedad del periodonto, no especificada"],
  ["K06.0", "Retracción gingival"],
  ["K06.1", "Hiperplasia gingival"],
  ["K06.2", "Lesiones de la encía y del reborde alveolar asociadas con traumatismo"],
  ["K06.8", "Otros trastornos de la encía y del reborde alveolar"],
  ["K06.9", "Trastorno de la encía y del reborde alveolar, no especificado"],
  ["K07.0", "Anomalías evidentes del tamaño de los maxilares"],
  ["K07.1", "Anomalías de la relación maxilobasilar"],
  ["K07.2", "Anomalías de la relación entre los arcos dentarios"],
  ["K07.3", "Anomalías de la posición del diente"],
  ["K07.4", "Maloclusión de tipo no especificado"],
  ["K07.5", "Anomalías dentofaciales funcionales"],
  ["K07.6", "Trastornos de la articulación temporomaxilar"],
  ["K07.8", "Otras anomalías dentofaciales"],
  ["K07.9", "Anomalía dentofacial, no especificada"],
  ["K08.0", "Exfoliación de los dientes debida a causas sistémicas"],
  ["K08.1", "Pérdida de dientes debida a accidente, extracción o enfermedad periodontal local"],
  ["K08.2", "Atrofia del reborde alveolar desdentado"],
  ["K08.3", "Raíz dental retenida"],
  ["K08.8", "Otras afecciones especificadas de los dientes y de sus estructuras de sostén"],
  ["K08.9", "Trastorno de los dientes y de sus estructuras de sostén, no especificado"],
  ["K09.0", "Quistes originados por el desarrollo de los dientes"],
  ["K09.1", "Quistes de las fisuras (no odontogénicos) de la región bucal"],
  ["K09.2", "Otros quistes de los maxilares"],
  ["K09.8", "Otros quistes de la región bucal, no clasificados en otra parte"],
  ["K09.9", "Quiste de la región bucal, sin otra especificación"],
  ["K10.0", "Trastornos del desarrollo de los maxilares"],
  ["K10.1", "Granuloma central de células gigantes"],
  ["K10.2", "Afecciones inflamatorias de los maxilares"],
  ["K10.3", "Alveolitis del maxilar"],
  ["K10.8", "Otras enfermedades especificadas de los maxilares"],
  ["K10.9", "Enfermedad de los maxilares, no especificada"],
  ["K11.2", "Sialoadenitis"],
  ["K11.3", "Absceso de glándula salival"],
  ["K11.5", "Sialolitiasis"],
  ["K11.7", "Alteraciones de la secreción salival"],
  ["K11.9", "Enfermedad de glándula salival, no especificada"],
  ["K12.0", "Estomatitis aftosa recurrente"],
  ["K12.1", "Otras formas de estomatitis"],
  ["K12.2", "Celulitis y absceso de boca"],
  ["K12.3", "Mucositis oral (ulcerativa)"],
  ["K13.0", "Enfermedades de los labios"],
  ["K13.1", "Mordedura del carrillo y del labio"],
  ["K13.2", "Leucoplasia y otras alteraciones del epitelio bucal, incluyendo la lengua"],
  ["K13.3", "Leucoplasia pilosa"],
  ["K13.4", "Granuloma y lesiones semejantes de la mucosa bucal"],
  ["K13.5", "Fibrosis de la submucosa bucal"],
  ["K13.6", "Hiperplasia irritativa de la mucosa bucal"],
  ["K13.7", "Otras lesiones y las no especificadas de la mucosa bucal"],
  ["K14.0", "Glositis"],
  ["K14.1", "Lengua geográfica"],
  ["K14.2", "Glositis romboidea mediana"],
  ["K14.3", "Hipertrofia de las papilas linguales"],
  ["K14.4", "Atrofia de las papilas linguales"],
  ["K14.5", "Lengua plegada"],
  ["K14.6", "Glosodinia"],
  ["K14.8", "Otras enfermedades de la lengua"],
  ["K14.9", "Enfermedad de la lengua, no especificada"],
  ["S02.5", "Fractura de los dientes"],
  ["S03.2", "Luxación de diente"],
  ["S01.5", "Herida del labio y de la cavidad bucal"],
  ["B37.0", "Estomatitis candidiásica (candidiasis oral)"],
  ["B00.2", "Gingivoestomatitis y faringoamigdalitis herpética"],
  ["Z01.2", "Examen odontológico"],
  ["Z46.3", "Prueba y ajuste de prótesis dental"],
  ["Z46.4", "Prueba y ajuste de dispositivo ortodóncico"]
];

/* Del 2026-10-22 al 2026-10-29 solo la tuvo Aurea, mientras el usuario la
   ajustaba; desde el 2026-10-29 la tienen todos los consultorios. */
function tieneReceta() {
  return true;
}

/* La receta en dos bloques (pedido de Oral Clinik, 2026-12-02): arriba, en
   Medicamentos, solo que se receta y cuanto (medicamento, dosis, presentacion
   y cantidad); abajo, en Indicaciones, una linea por cada medicamento con
   cuanto tomar, la via, la frecuencia y los dias, y debajo el texto libre.
   En EmpresaFacil la tienen Oral Clinik y Aurea; aqui, CM (2026-12-02). */
function recetaEnDosBloques() {
  return true;
}

/* Las sugerencias del buscador CIE-10: por nombre o por codigo, sin tildes,
   las ocho primeras. */
const sinTildes = (texto) => String(texto || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
function sugerenciasCie(texto) {
  const buscado = sinTildes(texto).trim();
  if (!buscado) return [];
  return CIE10_ODONTOLOGICOS
    .filter(([codigo, nombre]) => sinTildes(codigo).includes(buscado) || sinTildes(nombre).includes(buscado))
    .slice(0, 8);
}

/* Los medicamentos se escriben por filas: el nombre a mano, la dosis con
   opciones (o escrita), la presentacion de una lista y la cantidad. Al
   guardar, cada fila se vuelve una linea «Amoxicilina 500 mg · Tableta · 12»
   (pedido 2026-10-29). */
const DOSIS_COMUNES = ["125 mg", "250 mg", "400 mg", "500 mg", "600 mg", "750 mg", "875 mg", "1 g", "5 mg", "10 mg", "20 mg", "50 mg", "100 mg", "0,12 %", "2 %"];
const FRECUENCIAS = ["Cada 4 horas", "Cada 6 horas", "Cada 8 horas", "Cada 12 horas", "Cada 24 horas", "1 vez al día", "2 veces al día", "3 veces al día", "Dosis única", "Antes de dormir"];
const VIAS = ["Oral", "Tópica", "Inyectable", "Sublingual"];
const PRESENTACIONES = ["Tableta", "Cápsula", "Jarabe", "Suspensión", "Ampolla", "Gel", "Crema", "Enjuague bucal", "Gotas", "Sobre", "Otro"];

function filaDeMedicamento(item = {}, clave = uid("rxf")) {
  const enDos = recetaEnDosBloques();
  const opciones = PRESENTACIONES.map((valor) => `<option value="${escapeHtml(valor)}"${valor === (item.presentacion || "Tableta") ? " selected" : ""}>${escapeHtml(valor)}</option>`).join("");
  // la clave une cada medicamento con su linea de indicaciones
  return `<div class="rx-med-fila${enDos ? " rx-med-corta" : ""}" data-k="${escapeHtml(clave)}">
    <input data-rx="medicamento" value="${escapeHtml(item.medicamento || "")}" maxlength="80" placeholder="Medicamento" aria-label="Medicamento" autocomplete="off" />
    <select data-rx="dosis" aria-label="${enDos ? "Concentración" : "Dosis"}">
      <option value="">${enDos ? "Concentración" : "Dosis"}</option>
      ${DOSIS_COMUNES.map((valor) => `<option value="${escapeHtml(valor)}"${valor === item.dosis ? " selected" : ""}>${escapeHtml(valor)}</option>`).join("")}
      ${item.dosis && !DOSIS_COMUNES.includes(item.dosis) ? `<option value="${escapeHtml(item.dosis)}" selected>${escapeHtml(item.dosis)}</option>` : ""}
      <option value="__otra">Otra…</option>
    </select>
    <select data-rx="presentacion" aria-label="Presentación">${opciones}</select>
    <input data-rx="cantidad" value="${escapeHtml(item.cantidad || "")}" maxlength="10" inputmode="numeric" placeholder="Cant." aria-label="Cantidad" />
    ${enDos ? "" : camposDeComoTomarlo(item)}
    <!-- en la tablet el teclado no manda Enter: el + abre la fila de abajo (pedido 2026-11-09) -->
    <button class="rx-mas" type="button" title="Agregar otro medicamento debajo" aria-label="Agregar otro medicamento" data-rx-agregar>+</button>
    <button class="rx-quitar" type="button" title="Quitar este medicamento" data-rx-quitar>×</button>
  </div>`;
}

/* Via, frecuencia y dias: en la fila del medicamento o, en la receta de dos
   bloques, en su linea de indicaciones. */
function camposDeComoTomarlo(item = {}) {
  const frecuenciaEscrita = item.frecuencia && !FRECUENCIAS.includes(item.frecuencia);
  return `<select data-rx="via" aria-label="Vía">${VIAS.map((valor) => `<option value="${escapeHtml(valor)}"${valor === (item.via || "Oral") ? " selected" : ""}>${escapeHtml(valor)}</option>`).join("")}</select>
    <select data-rx="frecuencia" aria-label="Frecuencia">
      <option value="">Frecuencia</option>
      ${FRECUENCIAS.map((valor) => `<option value="${escapeHtml(valor)}"${valor === item.frecuencia ? " selected" : ""}>${escapeHtml(valor)}</option>`).join("")}
      ${frecuenciaEscrita ? `<option value="${escapeHtml(item.frecuencia)}" selected>${escapeHtml(item.frecuencia)}</option>` : ""}
      <option value="__otra">Otra…</option>
    </select>
    <input data-rx="dias" value="${escapeHtml(item.dias || "")}" maxlength="3" inputmode="numeric" placeholder="Días" aria-label="Duración en días" />`;
}

/* En Indicaciones va solo el nombre del medicamento: la concentracion (500 mg)
   ya esta arriba, en Medicamentos, y repetirla ahi estorbaba (lo pidio el
   doctor por nota de voz el 2026-12-02). */
const nombreEnIndicaciones = (item = {}) => String(item.medicamento || "").trim();

/* La linea de indicaciones de un medicamento: el nombre se pone solo y el
   doctor dice cuanto tomar cada vez, por donde, cada cuanto y cuantos dias. */
function filaDeIndicacion(item = {}, clave = "") {
  const nombre = nombreEnIndicaciones(item);
  return `<div class="rx-ind-fila" data-k="${escapeHtml(clave)}"${nombre ? "" : " hidden"}>
    <span class="rx-ind-nombre">${escapeHtml(nombre)}</span>
    <input data-rx="toma" value="${escapeHtml(item.toma || "")}" maxlength="30" placeholder="Ej: 1 tableta" aria-label="Dosis: cuánto tomar cada vez" autocomplete="off" />
    ${camposDeComoTomarlo(item)}
  </div>`;
}

/* Un dato de un medicamento: esta en su fila o en su linea de indicaciones. */
function campoDeLaFila(form, fila, clave) {
  const propio = fila.querySelector(`[data-rx="${clave}"]`);
  const deLaIndicacion = propio || !fila.dataset.k ? null
    : [...form.querySelectorAll(".rx-ind-fila")].find((linea) => linea.dataset.k === fila.dataset.k)?.querySelector(`[data-rx="${clave}"]`);
  const valor = String((propio || deLaIndicacion)?.value || "").trim();
  return valor === "__otra" ? "" : valor;
}

/* Las lineas de indicaciones siguen a los medicamentos de arriba: una por
   cada uno, en su mismo orden, con el nombre al dia. */
function acomodarIndicaciones(form) {
  const destino = form.querySelector(".rx-ind-filas");
  if (!destino) return;
  const lineasDeAntes = new Map([...destino.querySelectorAll(".rx-ind-fila")].map((linea) => [linea.dataset.k, linea]));
  let conNombre = 0;
  let anterior = null;
  form.querySelectorAll(".rx-med-fila").forEach((fila) => {
    if (!fila.dataset.k) fila.dataset.k = uid("rxf");
    let linea = lineasDeAntes.get(fila.dataset.k);
    if (!linea) {
      destino.insertAdjacentHTML("beforeend", filaDeIndicacion({}, fila.dataset.k));
      linea = destino.lastElementChild;
    }
    lineasDeAntes.delete(fila.dataset.k);
    // solo se mueve la que esta fuera de sitio: mover la que tiene el cursor le quitaria el foco
    const debeSeguirA = anterior ? anterior.nextElementSibling : destino.firstElementChild;
    if (debeSeguirA !== linea) destino.insertBefore(linea, debeSeguirA);
    anterior = linea;
    const nombre = nombreEnIndicaciones({ medicamento: campoDeLaFila(form, fila, "medicamento") });
    const etiqueta = linea.querySelector(".rx-ind-nombre");
    if (etiqueta.textContent !== nombre) etiqueta.textContent = nombre;
    linea.hidden = !nombre;
    if (nombre) conNombre += 1;
  });
  lineasDeAntes.forEach((linea) => linea.remove());
  const aviso = form.querySelector(".rx-ind-vacio");
  if (aviso) aviso.hidden = conNombre > 0;
  const cabecera = form.querySelector(".rx-ind-cabecera");
  if (cabecera) cabecera.hidden = conNombre === 0;
}

/* Este modulo escucha por su cuenta lo que pasa en el formulario de dos
   bloques, sin pedirle nada nuevo a app.js. */
if (typeof document !== "undefined" && !document.rxDosBloquesEscucha) {
  document.rxDosBloquesEscucha = true;
  /* Se acomodan todos los formularios de dos bloques que haya (uno, o
     ninguno): la × quita su fila antes de que el clic llegue aqui, y un
     boton ya quitado no sabe de que formulario era. */
  const alDia = () => {
    if (!document.querySelector("form.rx-form.rx-dos")) return;
    setTimeout(() => document.querySelectorAll("form.rx-form.rx-dos").forEach(acomodarIndicaciones), 0);
  };
  ["click", "input", "change", "keyup"].forEach((tipo) => document.addEventListener(tipo, alDia));
  // Enter en una linea de indicaciones pasa a la siguiente; no guarda la receta
  document.addEventListener("keydown", (event) => {
    const campo = event.target?.closest?.(".rx-ind-fila input, .rx-ind-fila select");
    if (!campo || event.key !== "Enter") return;
    event.preventDefault();
    let siguiente = campo.closest(".rx-ind-fila").nextElementSibling;
    while (siguiente && siguiente.hidden) siguiente = siguiente.nextElementSibling;
    (siguiente?.querySelector("input") || campo.closest("form")?.querySelector('[name="indicaciones"]'))?.focus();
  });
  // «Otra…» en la frecuencia de una linea de indicaciones: se escribe a mano
  document.addEventListener("change", (event) => {
    const lista = event.target?.closest?.('.rx-ind-fila select[data-rx="frecuencia"]');
    if (!lista || lista.value !== "__otra") return;
    const campo = document.createElement("input");
    campo.dataset.rx = "frecuencia";
    campo.maxLength = 30;
    campo.placeholder = "Frecuencia";
    campo.setAttribute("aria-label", "Frecuencia");
    campo.title = "Escribe la frecuencia. Si la dejas vacía, vuelve la lista.";
    campo.addEventListener("blur", () => {
      if (campo.value.trim()) return;
      lista.value = "";
      campo.replaceWith(lista);
    });
    lista.replaceWith(campo);
    campo.focus();
  });
}

/* Lo escrito en las filas, como lineas de texto: la hoja impresa y las
   recetas guardadas antes siguen leyendo el mismo campo. */
function medicamentosDeLasFilas(form) {
  return [...form.querySelectorAll(".rx-med-fila")].map((fila) => {
    const campo = (clave) => campoDeLaFila(form, fila, clave);
    const nombre = campo("medicamento");
    if (!nombre) return "";
    const cantidad = campo("cantidad");
    const presentacion = campo("presentacion");
    const partes = [[nombre, campo("dosis")].filter(Boolean).join(" ")];
    if (presentacion) partes.push(presentacion);
    if (cantidad) partes.push(`${cantidad} ${Number(cantidad) === 1 ? "unidad" : "unidades"}`);
    const toma = campo("toma");
    if (toma) partes.push(toma);
    const via = campo("via");
    if (via) partes.push(`vía ${via.toLowerCase()}`);
    const frecuencia = campo("frecuencia");
    if (frecuencia) partes.push(frecuencia.charAt(0).toLowerCase() + frecuencia.slice(1));
    const dias = campo("dias");
    if (dias) partes.push(`${dias} ${Number(dias) === 1 ? "día" : "días"}`);
    return partes.join(" · ");
  }).filter(Boolean).join("\n");
}

/* Las mismas filas, pero por partes: la hoja impresa las pone en una tabla
   con columnas (formato de la foto del 2026-10-29). */
function itemsDeLasFilas(form) {
  return [...form.querySelectorAll(".rx-med-fila")].map((fila) => {
    const campo = (clave) => campoDeLaFila(form, fila, clave);
    const item = { medicamento: campo("medicamento"), dosis: campo("dosis"), presentacion: campo("presentacion"), cantidad: campo("cantidad"), via: campo("via"), frecuencia: campo("frecuencia"), dias: campo("dias") };
    const toma = campo("toma");
    if (toma) item.toma = toma;
    return item.medicamento ? item : null;
  }).filter(Boolean);
}

/* Lo que se va escribiendo en la receta se recuerda mientras no se guarde.
   La pantalla del historial se vuelve a dibujar sola cada vez que otro equipo
   del consultorio registra algo (llega de la nube) y cada media hora, y el
   formulario salia otra vez en blanco: el doctor perdia la receta a medio
   escribir (lo reporto el usuario el 2026-12-02, en Aurea). Ahora el
   formulario se vuelve a dibujar con lo que ya tenia escrito, y el cursor
   vuelve al campo donde estaba. Se olvida al guardar o al cancelar. */
let borradorDeReceta = null;

function recordarBorrador(form) {
  const valor = (nombre) => String(form.elements[nombre]?.value || "");
  borradorDeReceta = {
    patientId: form.dataset.paciente || "",
    editando: form.dataset.editando || "",
    datos: { date: valor("fecha"), peso: valor("peso"), diagnostico: valor("diagnostico"), cie10: valor("cie10"), indicaciones: valor("indicaciones"), items: itemsDeLasFilas(form) }
  };
}

function olvidarBorrador() {
  borradorDeReceta = null;
}

function borradorPara(patient, editando) {
  const borrador = borradorDeReceta;
  return borrador && borrador.patientId === String(patient.id) && borrador.editando === (editando?.id || "") ? borrador.datos : null;
}

if (typeof document !== "undefined" && !document.rxBorradorEscucha) {
  document.rxBorradorEscucha = true;
  ["input", "change", "click", "keyup"].forEach((tipo) => document.addEventListener(tipo, (event) => {
    const objetivo = event.target;
    setTimeout(() => {
      const form = document.querySelector("form.rx-form");
      // un boton que ya no esta (la × de una fila) tambien cambio el formulario
      if (form && (form.contains(objetivo) || objetivo?.isConnected === false)) recordarBorrador(form);
    }, 0);
  }));
}

/* Donde estaba el cursor antes de volver a dibujar, para devolverlo ahi. */
function devolverElCursor() {
  if (typeof document === "undefined") return;
  const activo = document.activeElement;
  if (!activo?.closest?.("form.rx-form")) return;
  const fila = activo.closest(".rx-med-fila, .rx-ind-fila");
  const marca = {
    nombre: activo.name || "",
    rx: activo.dataset?.rx || "",
    clase: fila ? (fila.classList.contains("rx-ind-fila") ? ".rx-ind-fila" : ".rx-med-fila") : "",
    indice: fila ? [...fila.parentElement.children].indexOf(fila) : -1
  };
  try { marca.inicio = activo.selectionStart; marca.fin = activo.selectionEnd; } catch { /* un campo sin cursor */ }
  setTimeout(() => {
    const form = document.querySelector("form.rx-form");
    if (!form || activo.isConnected) return;
    const destino = marca.clase
      ? form.querySelectorAll(marca.clase)[marca.indice]?.querySelector(`[data-rx="${marca.rx}"]`)
      : (marca.nombre ? form.elements[marca.nombre] : null);
    if (!destino || !destino.focus) return;
    destino.focus({ preventScroll: true });
    try { if (typeof marca.inicio === "number") destino.setSelectionRange(marca.inicio, marca.fin); } catch { /* no admite cursor */ }
  }, 0);
}

const numeroDeReceta = (numero) => `REC-${String(numero || 0).padStart(4, "0")}`;

function recetasDelPaciente(patient) {
  return Array.isArray(patient?.recetas) ? patient.recetas : [];
}

// el folio sigue al ultimo de todo el consultorio, no al ultimo del paciente
function siguienteFolio() {
  const numeros = (state.patients || []).flatMap((patient) => recetasDelPaciente(patient).map((receta) => Number(receta.numero || 0)));
  return Math.max(0, ...numeros) + 1;
}

// quien firma: el usuario si es de los que atienden; si no, el doctor del paciente
function doctorPorDefecto(patient) {
  const usuario = currentUser();
  const doctores = (state.config.doctors || []).filter(Boolean);
  if (usuario?.name && doctores.includes(usuario.name)) return usuario.name;
  return nombreCompletoDelDoctor(patient.doctor) || doctores[0] || "";
}

function guardarEnElPaciente(patient) {
  savePatientApi(patient).catch((error) => uiAlert(error.message));
  if (!API_ENABLED) saveState();
}

const nombreDelCie = (codigo) => CIE10_ODONTOLOGICOS.find(([clave]) => clave === codigo)?.[1] || "";

/* Lo escrito en una caja, linea por linea. Cada linea sale con su guion,
   lo haya puesto el doctor o no: asi la hoja queda pareja. */
function lineas(texto) {
  return String(texto || "").split("\n").map((linea) => linea.trim()).filter(Boolean)
    .map((linea) => linea.replace(/^[-–•·*]+\s*/, ""));
}
const listaImpresa = (texto, clase = "") => {
  const items = lineas(texto);
  return items.length
    ? `<ul class="rx-lineas ${clase}">${items.map((linea) => `<li>${escapeHtml(linea)}</li>`).join("")}</ul>`
    : "";
};

// los codigos CIE-10 escritos en el campo, separados por coma o espacio
const codigosCie = (texto) => [...new Set(String(texto || "").toUpperCase().match(/\b[A-Z]\d{2}(?:\.\d{1,2})?\b/g) || [])];

/* Una receta guardada se puede volver a abrir en el formulario para
   corregirla (pedido 2026-11-03: un nombre a medias o un dato mal puesto).
   Mientras se edita, el formulario de arriba muestra esa receta en vez de
   una nueva; al guardar se cambia en su sitio, con el mismo folio, y queda
   anotado cuando se corrigio. */
let recetaEnEdicion = null;

function empezarAEditarReceta(patientId, recetaId) {
  const patient = patientById(patientId);
  const receta = recetasDelPaciente(patient).find((item) => item.id === recetaId);
  if (!receta || !canManageClinical()) return false;
  recetaEnEdicion = { patientId, recetaId };
  olvidarBorrador();
  return true;
}

function dejarDeEditarReceta() {
  olvidarBorrador();
  recetaEnEdicion = null;
}

function recetaEnEdicionDe(patient) {
  const marca = recetaEnEdicion;
  if (!marca || marca.patientId !== patient.id) return null;
  return recetasDelPaciente(patient).find((item) => item.id === marca.recetaId) || null;
}

/* Las filas de medicamentos de una receta guardada: por partes si las tiene,
   y si es de antes de las filas, cada linea de texto como nombre. */
function filasDeLaReceta(receta) {
  let items = Array.isArray(receta?.items) ? receta.items.filter((item) => item?.medicamento) : [];
  if (!items.length) {
    const nombres = lineas(receta?.medicamentos);
    items = (nombres.length ? nombres : [""]).map((nombre) => ({ medicamento: nombre }));
  }
  const conClave = items.map((item) => [item, uid("rxf")]);
  return {
    medicamentos: conClave.map(([item, clave]) => filaDeMedicamento(item, clave)).join(""),
    indicaciones: conClave.map(([item, clave]) => filaDeIndicacion(item, clave)).join(""),
    hayNombres: items.some((item) => item.medicamento)
  };
}

/* Guarda lo escrito en el formulario como una receta mas del paciente, o,
   si se estaba corrigiendo una guardada, la cambia en su sitio.
   Devuelve la receta guardada, o null si falto algo. */
function guardarReceta(form) {
  if (!canManageClinical()) return null;
  const patient = patientById(form.dataset.paciente);
  if (!patient) return null;
  const datos = new FormData(form);
  const texto = (clave) => String(datos.get(clave) || "").replace(/\r/g, "").trim();
  if (!lineas(texto("diagnostico")).length) {
    uiAlert("Escribe el diagnóstico de la receta.");
    return null;
  }
  const medicamentos = medicamentosDeLasFilas(form);
  if (!lineas(medicamentos).length) {
    uiAlert("Escribe al menos un medicamento.");
    return null;
  }
  const escrito = {
    date: texto("fecha") || todayISO(),
    diagnostico: texto("diagnostico"),
    cie10: codigosCie(texto("cie10")).join(", "),
    tratamiento: texto("tratamiento"),
    peso: texto("peso"),
    medicamentos,
    items: itemsDeLasFilas(form),
    indicaciones: texto("indicaciones")
  };
  /* Marca de la receta de dos bloques: la hoja impresa arma sola la linea de
     cada medicamento en Indicaciones. Las recetas de antes no la llevan y
     salen como siempre, para no repetir lo que el doctor ya habia escrito. */
  if (form.classList.contains("rx-dos")) escrito.dosBloques = true;
  const anterior = form.dataset.editando ? recetasDelPaciente(patient).find((item) => item.id === form.dataset.editando) : null;
  if (anterior) {
    // misma receta, mismo folio y mismo doctor que la firmo; solo cambia lo escrito
    const corregida = { ...anterior, ...escrito, editadaAt: new Date().toISOString() };
    patient.recetas = recetasDelPaciente(patient).map((item) => (item.id === anterior.id ? corregida : item));
    guardarEnElPaciente(patient);
    dejarDeEditarReceta();
    olvidarBorrador();
    return corregida;
  }
  const receta = {
    id: uid("rx"),
    numero: siguienteFolio(),
    hora: new Date().toTimeString().slice(0, 5),
    doctor: doctorPorDefecto(patient),
    ...escrito
  };
  patient.recetas = [...recetasDelPaciente(patient), receta];
  guardarEnElPaciente(patient);
  olvidarBorrador();
  return receta;
}

async function borrarReceta(patientId, recetaId) {
  const patient = patientById(patientId);
  if (!patient || !canManageClinical()) return false;
  const receta = recetasDelPaciente(patient).find((item) => item.id === recetaId);
  if (!receta) return false;
  if (!(await uiConfirm(`¿Borrar la receta ${numeroDeReceta(receta.numero)} de ${patient.name}?`))) return false;
  patient.recetas = recetasDelPaciente(patient).filter((item) => item.id !== recetaId);
  if (recetaEnEdicion?.recetaId === recetaId) dejarDeEditarReceta();
  guardarEnElPaciente(patient);
  return true;
}

const colorDeLaHoja = (config) => (/^#[0-9a-f]{6}$/i.test(config.primaryColor || "") ? config.primaryColor : "#0b6e76");

/* La pestana: el formulario de la receta nueva arriba (solo para quien
   atiende) y, debajo, las recetas ya guardadas del paciente. */
function hojaDeRecetas(patientId) {
  const patient = patientById(patientId);
  if (!patient) return `<p class="muted">Elige un paciente para ver sus recetas.</p>`;
  const config = state.config || {};
  const sePuedeEscribir = canManageClinical();
  const edad = ageFromBirthDate(patient.birthDate);

  // la receta que se esta corrigiendo, si hay una: el formulario sale con lo suyo
  const editando = sePuedeEscribir ? recetaEnEdicionDe(patient) : null;
  const enDos = recetaEnDosBloques();
  // lo que ya estaba escrito y sin guardar le gana a la receta guardada y al formulario en blanco
  const previo = sePuedeEscribir ? (borradorPara(patient, editando) || editando) : null;
  const filas = filasDeLaReceta(previo || {});
  if (sePuedeEscribir) devolverElCursor();

  const formulario = sePuedeEscribir
    ? `<form class="rx-form${enDos ? " rx-dos" : ""}" data-paciente="${patient.id}"${editando ? ` data-editando="${escapeHtml(editando.id)}"` : ""} autocomplete="off">
        <h4 class="rx-subtitulo">${editando ? `Corrigiendo la receta ${escapeHtml(numeroDeReceta(editando.numero))}` : "Nueva receta"}</h4>
        <!-- el doctor no se elige: firma quien esta usando el sistema si atiende, y si no, el doctor del paciente (pedido 2026-10-29) -->
        <div class="rx-campos rx-cabecera">
          <label>Fecha<input type="date" name="fecha" value="${escapeHtml(previo?.date || todayISO())}" required /></label>
          <label>Peso (kg)<input name="peso" inputmode="decimal" placeholder="Ej: 60" value="${escapeHtml(previo?.peso || "")}" /></label>
        </div>
        <label class="rx-caja-ancha">Diagnóstico (procedimiento actual) <small>una línea por diagnóstico</small><textarea name="diagnostico" rows="3" maxlength="600" placeholder="- Pulpitis en pieza 3.6&#10;- Caries de dentina en pieza 1.6" required>${escapeHtml(previo?.diagnostico || "")}</textarea></label>
        <!-- Tratamiento no va en el formulario (el usuario quiso dejarlo como estaba, 2026-10-29); en la hoja impresa el Tx. sale con un guion -->
        <!-- el CIE-10 se busca por nombre y el codigo elegido pasa al campo de la derecha (pedido 2026-10-29) -->
        <div class="rx-campos rx-cie">
          <label class="rx-buscador">Diagnóstico CIE-10 <small>escribe el nombre y elige de la lista</small><input name="cieBusqueda" maxlength="60" placeholder="Ej: caries, pulpitis, gingivitis" autocomplete="off" /><div class="rx-sugerencias" hidden></div></label>
          <label>Código CIE-10 <small>se llena al elegir; admite varios</small><input name="cie10" maxlength="60" placeholder="K02.1" value="${escapeHtml(previo?.cie10 || "")}" /></label>
        </div>
        <!-- medicamentos y receta, cada uno en un rectangulo a todo el ancho, uno debajo del otro (pedido 2026-10-29) -->
        <div class="rx-cajas rx-cajas-largas">
          <div class="rx-meds">
            <span class="rx-meds-titulo">Medicamentos <small>escribe el nombre, a la derecha la ${enDos ? "concentración" : "dosis"}, la presentación y la cantidad, y con Enter o con + pasas a la siguiente línea</small></span>
            <div class="rx-med-cuadro">
              <div class="rx-med-cabecera${enDos ? " rx-med-corta" : ""}"><span>Medicamento</span><span>${enDos ? "Concentración" : "Dosis"}</span><span>Presentación</span><span>Cant.</span>${enDos ? "" : "<span>Vía</span><span>Frecuencia</span><span>Días</span>"}<span></span><span></span></div>
              <div class="rx-med-filas">${filas.medicamentos}</div>
            </div>
          </div>
          ${enDos
            ? `<div class="rx-meds rx-ind">
            <span class="rx-meds-titulo">Indicaciones <small>cada medicamento de arriba sale aquí: pon la dosis (cuánto tomar cada vez), la vía, la frecuencia y los días; debajo puedes escribir lo que quieras</small></span>
            <div class="rx-med-cuadro">
              <div class="rx-ind-cabecera"${filas.hayNombres ? "" : " hidden"}><span>Medicamento</span><span>Dosis</span><span>Vía</span><span>Frecuencia</span><span>Días</span></div>
              <div class="rx-ind-filas">${filas.indicaciones}</div>
              <p class="rx-ind-vacio"${filas.hayNombres ? " hidden" : ""}>Escribe arriba un medicamento y aquí sale su línea.</p>
              <textarea name="indicaciones" rows="3" maxlength="1500" aria-label="Otras indicaciones" placeholder="- Tomar después de los alimentos&#10;- No mezclar con alcohol">${escapeHtml(previo?.indicaciones || "")}</textarea>
            </div>
          </div>`
            : `<label>Indicaciones <small>cómo tomar cada uno y las recomendaciones</small><textarea name="indicaciones" rows="4" maxlength="1500" placeholder="- Amoxicilina: 1 tableta vía oral cada 8 horas por 4 días&#10;- Ibuprofeno: 1 tableta cada 8 horas por 3 días, después de los alimentos&#10;- No mezclar con alcohol">${escapeHtml(previo?.indicaciones || "")}</textarea></label>`}
        </div>
        <p class="fd-acciones rx-botones">
          ${editando ? `<button class="ghost" type="button" data-rx-cancelar>Cancelar</button>` : ""}
          <button class="ghost" type="submit" data-rx-imprimir>Guardar e imprimir</button>
          <button class="primary" type="submit">${editando ? "Guardar cambios" : "Guardar receta"}</button>
        </p>
      </form>`
    : "";

  const guardadas = [...recetasDelPaciente(patient)].sort((a, b) => `${b.date || ""} ${b.hora || ""}`.localeCompare(`${a.date || ""} ${a.hora || ""}`));
  const lista = guardadas.length
    ? `<table class="rx-lista">
        <thead><tr><th>Folio</th><th>Fecha</th><th>Doctor</th><th>Diagnóstico</th><th>Medicamentos</th><th></th></tr></thead>
        <tbody>${guardadas.map((receta) => `<tr>
          <td><strong>${escapeHtml(numeroDeReceta(receta.numero))}</strong>${receta.editadaAt ? `<br><small class="muted">corregida</small>` : ""}</td>
          <td>${window.HojasExtra.fecha(receta.date)}</td>
          <td>${escapeHtml(receta.doctor || "")}</td>
          <td>${lineas(receta.diagnostico).map(escapeHtml).join("<br>")}${receta.cie10 ? ` <small>(${escapeHtml(receta.cie10)})</small>` : ""}</td>
          <td>${lineas(receta.medicamentos).map(escapeHtml).join("<br>")}</td>
          <td class="rx-acciones">
            ${sePuedeEscribir ? `<button class="ghost small-btn" type="button" data-editar-receta="${escapeHtml(receta.id)}" data-paciente="${patient.id}">Editar</button>` : ""}
            <button class="ghost small-btn" type="button" data-imagen-receta="${escapeHtml(receta.id)}" data-paciente="${patient.id}" title="La receta como imagen, para mandársela al paciente por WhatsApp">Imagen</button>
            <button class="ghost small-btn" type="button" data-imprimir-receta="${escapeHtml(receta.id)}" data-paciente="${patient.id}">Imprimir</button>
            ${sePuedeEscribir ? `<button class="rx-quitar" type="button" title="Borrar esta receta" data-borrar-receta="${escapeHtml(receta.id)}" data-paciente="${patient.id}">×</button>` : ""}
          </td>
        </tr>`).join("")}</tbody>
      </table>`
    : `<p class="muted">${escapeHtml(patient.name)} todavía no tiene recetas guardadas.</p>`;

  return `<article class="hc-hoja fd rx" style="--fd-color: ${colorDeLaHoja(config)}">
    <header class="fd-cabecera">
      ${window.HojasExtra.membrete(config)}
      <h3 class="fd-titulo">Receta médica</h3>
      <span></span>
    </header>
    <div class="ev-paciente">
      <p class="fd-dato"><span>Paciente:</span><b>${escapeHtml(patient.name)}</b></p>
      <p class="fd-dato"><span>Edad:</span><b>${edad !== null ? `${edad} años` : "—"}</b></p>
    </div>
    ${formulario}
    <h4 class="rx-subtitulo">Recetas guardadas</h4>
    ${lista}
  </article>`;
}

/* La receta como sale en el papel. Una hoja con mas presencia que la del
   sistema anterior: banda de color con el titulo, el folio y la fecha; el
   membrete y el doctor arriba; los datos del paciente en una tira; el
   diagnostico con su CIE-10 y el tratamiento; el Rp. con los medicamentos;
   la receta (como tomarlos); y la firma con el COP. */
/* Los medicamentos en tabla, con una columna por dato, como en la hoja
   que mando el usuario. Las recetas guardadas antes de las filas no tienen
   partes: esas salen como lista. */
function tablaDeMedicamentos(receta) {
  const items = Array.isArray(receta.items) ? receta.items.filter((item) => item?.medicamento) : [];
  if (!items.length) {
    return `<div class="rx-bloque-titulo"><h4><span class="rx-simbolo">Rp.</span> Medicamentos</h4></div>${listaImpresa(receta.medicamentos, "rx-medicamentos")}`;
  }
  const celda = (valor) => `<td>${escapeHtml(valor || "—")}</td>`;
  // receta de dos bloques: la tabla solo dice que se receta y cuanto
  if (receta.dosBloques) {
    return `<table class="rx-tabla-meds">
    <thead><tr><th>Medicamento</th><th>Concentración</th><th>Presentación</th><th>Cant.</th></tr></thead>
    <tbody>${items.map((item) => `<tr>
      <td class="rx-med-nombre">${escapeHtml(item.medicamento)}</td>
      ${celda(item.dosis)}${celda(item.presentacion)}${celda(item.cantidad)}
    </tr>`).join("")}</tbody>
  </table>`;
  }
  return `<table class="rx-tabla-meds">
    <thead><tr><th>Medicamento</th><th>Presentación</th><th>Dosis</th><th>Vía</th><th>Frecuencia</th><th>Días</th><th>Cant.</th></tr></thead>
    <tbody>${items.map((item) => `<tr>
      <td class="rx-med-nombre">${escapeHtml(item.medicamento)}</td>
      ${celda(item.presentacion)}${celda(item.dosis)}${celda(item.via)}${celda(item.frecuencia)}${celda(item.dias)}${celda(item.cantidad)}
    </tr>`).join("")}</tbody>
  </table>`;
}

/* En la receta de dos bloques, Indicaciones empieza con una linea por
   medicamento («Amoxicilina: 1 capsula, via oral, cada 8 horas, por
   7 dias») y sigue con lo que el doctor escribio. */
function indicacionesImpresas(receta) {
  const propias = lineas(receta.indicaciones);
  if (!receta.dosBloques) return propias;
  const items = Array.isArray(receta.items) ? receta.items.filter((item) => item?.medicamento) : [];
  const deLosMedicamentos = items.map((item) => {
    const partes = [];
    if (item.toma) partes.push(item.toma);
    if (item.via) partes.push(`vía ${item.via.toLowerCase()}`);
    if (item.frecuencia) partes.push(item.frecuencia.charAt(0).toLowerCase() + item.frecuencia.slice(1));
    if (item.dias) partes.push(`por ${item.dias} ${Number(item.dias) === 1 ? "día" : "días"}`);
    return partes.length ? `${nombreEnIndicaciones(item)}: ${partes.join(", ")}` : "";
  }).filter(Boolean);
  return [...deLosMedicamentos, ...propias];
}

function recetaImpresa(patient, receta) {
  const config = state.config || {};
  const edad = ageFromBirthDate(patient.birthDate, receta.date);
  const usuario = usuarioDelDoctor(receta.doctor);
  const doctor = nombreCompletoDelDoctor(receta.doctor);
  const sexo = patient.sexo === "F" ? "Femenino" : patient.sexo === "M" ? "Masculino" : "—";
  const cies = codigosCie(receta.cie10);
  const contacto = [config.issuerAddress, config.issuerDistrict].filter(Boolean).join(" · ");
  const telefono = config.whatsapp ? `Cel. ${config.whatsapp}` : "";
  const dato = (etiqueta, valor) => `<div class="rx-celda"><span>${etiqueta}</span><b>${valor}</b></div>`;
  return `<article class="hc-hoja fd rx-impresa" style="--fd-color: ${colorDeLaHoja(config)}">
    ${config.logoDataUrl ? `<img class="rx-marca-agua" src="${escapeHtml(config.logoDataUrl)}" alt="" />` : ""}
    <header class="rx-membrete">
      ${window.HojasExtra.membrete(config)}
      <!-- el doctor ya no va en la cabecera (pedido 2026-10-29): queda solo en la firma -->
    </header>
    <div class="rx-banda">
      <h3>Receta médica</h3>
      <div class="rx-folio">
        <span>Folio <b>${escapeHtml(numeroDeReceta(receta.numero))}</b></span>
        <span>Fecha <b>${window.HojasExtra.fecha(receta.date)}</b></span>
      </div>
    </div>
    <div class="rx-tira">
      ${dato("Paciente", escapeHtml(patient.name))}
      ${dato("Edad", edad !== null ? `${edad} años` : "—")}
      ${dato("Sexo", sexo)}
      ${dato("Peso", receta.peso ? `${escapeHtml(receta.peso)} kg` : "—")}
    </div>
    <div class="rx-tira rx-tira-dos">
      ${dato("Alergias", escapeHtml(patient.allergies || "Negadas"))}
      ${dato("Medicación actual", escapeHtml(patient.medications || "Ninguna"))}
    </div>
    <div class="rx-dos-bloques">
      <section class="rx-bloque">
        <div class="rx-bloque-titulo"><h4>Dx. Diagnóstico</h4></div>
        ${listaImpresa(receta.diagnostico)}
        ${cies.length ? `<p class="rx-cie">CIE-10: ${cies.map((codigo) => `<b>${escapeHtml(codigo)}</b>${nombreDelCie(codigo) ? ` ${escapeHtml(nombreDelCie(codigo))}` : ""}`).join(" · ")}</p>` : ""}
      </section>
      <section class="rx-bloque">
        <div class="rx-bloque-titulo"><h4>Tx. Tratamiento</h4></div>
        ${listaImpresa(receta.tratamiento) || `<p class="rx-vacio">—</p>`}
      </section>
    </div>
    <section class="rx-bloque rx-rp">
      ${tablaDeMedicamentos(receta)}
    </section>
    ${indicacionesImpresas(receta).length ? `<section class="rx-bloque">
      <div class="rx-bloque-titulo"><h4>Indicaciones</h4></div>
      ${listaImpresa(indicacionesImpresas(receta).join("\n"))}
    </section>` : ""}
    <footer class="rx-pie">
      <div class="rx-firma">
        <span class="rx-linea"></span>
        <strong>${escapeHtml(doctor)}</strong>
        ${usuario?.cop ? `<span>CCDP ${escapeHtml(usuario.cop)}</span>` : ""}
      </div>
      <p class="rx-pie-clinica">${escapeHtml([config.clinicName, contacto, telefono].filter(Boolean).join(" · "))}</p>
    </footer>
  </article>`;
}

function imprimirReceta(patientId, recetaId, paraImagen = false) {
  const patient = patientById(patientId);
  const receta = recetasDelPaciente(patient).find((item) => item.id === recetaId);
  if (!patient || !receta) return;
  const ventana = window.open("", "_blank", "width=900,height=1100");
  if (!ventana) {
    uiAlert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes de esta página.");
    return;
  }
  const hojasDeEstilo = [...document.querySelectorAll('link[rel="stylesheet"][href]')]
    .map((link) => `<link rel="stylesheet" href="${escapeHtml(link.href)}">`)
    .join("");
  const nombreDelArchivo = `Receta ${numeroDeReceta(receta.numero)} - ${String(patient.name || "paciente").replace(/[\\/:*?"<>|]/g, " ").trim()}`;
  ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
    <base href="${escapeHtml(location.href)}">
    <title>Receta ${escapeHtml(numeroDeReceta(receta.numero))} ${escapeHtml(patient.name)}</title>
    ${hojasDeEstilo}
    <style>
      @page { size: A4; margin: 0; }
      html, body { background: #fff !important; }
      body { display: block !important; min-height: 0 !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .hc-hoja.fd { border: 0 !important; border-radius: 0 !important; box-shadow: none !important; padding: 12mm 15mm !important; max-width: 210mm; min-height: 297mm; box-sizing: border-box; margin: 0 auto; }
      /* para la imagen (2026-11-08): una A4 exacta de 794 x 1123; si no cabe, la hoja se encoge con transform, que html2canvas si dibuja bien */
      #hojaParaImagen { width: 794px; height: 1123px; overflow: hidden; margin: 0 auto; background: #fff; position: relative; }
      #hojaParaImagen .hc-hoja.fd { width: 794px; max-width: none; min-height: 0; transform-origin: top left; }
      .ci-acciones { max-width: 794px; margin: 0 auto 24px; padding: 0 60px; text-align: right; box-sizing: border-box; }
      .ci-whatsapp { display: inline-block; padding: 8px 16px; border: 0; border-radius: 6px; background: #1fa855; color: #fff; font-family: Arial, sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; }
      .ci-whatsapp:disabled { opacity: 0.7; cursor: wait; }
      .ci-aviso { margin: 6px 0 0; font-family: Arial, sans-serif; font-size: 12px; color: #4b5563; }
    </style></head><body>
    ${paraImagen ? '<div id="hojaParaImagen">' : ""}
    ${recetaImpresa(patient, receta)}
    ${paraImagen ? `</div>
    <div class="ci-acciones">
      <button class="ci-whatsapp" id="enviarWhatsapp" type="button" data-archivo="${escapeHtml(nombreDelArchivo)}">Enviar imagen por WhatsApp</button>
      <p class="ci-aviso" id="avisoWhatsapp"></p>
    </div>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script>
    <script>
      (function () {
        /* La hoja cabe en la A4: si el texto se pasa, se encoge lo justo y se
           ensancha en la misma medida, para que siga ocupando la hoja. */
        window.addEventListener("load", function () {
          var hoja = document.querySelector("#hojaParaImagen .hc-hoja");
          if (!hoja) return;
          function aplicar(escala) {
            hoja.style.width = (794 / escala) + "px";
            hoja.style.transform = "scale(" + escala + ")";
            return hoja.scrollHeight * escala <= 1118;
          }
          if (hoja.scrollHeight <= 1118) return;
          var cabe = 0.6, noCabe = 1;
          for (var i = 0; i < 7; i++) {
            var medio = (cabe + noCabe) / 2;
            if (aplicar(medio)) cabe = medio; else noCabe = medio;
          }
          aplicar(cabe);
        });
        var boton = document.getElementById("enviarWhatsapp");
        var aviso = document.getElementById("avisoWhatsapp");
        var puedeCompartir = Boolean(navigator.canShare && navigator.share);
        var textoBoton = puedeCompartir ? "Enviar imagen por WhatsApp" : "Descargar imagen";
        boton.textContent = textoBoton;
        function listo(mensaje) { boton.disabled = false; boton.textContent = textoBoton; aviso.textContent = mensaje || ""; }
        boton.addEventListener("click", function () {
          if (!window.html2canvas) { listo("Para armar la imagen hace falta internet. Mientras tanto, imprime la receta."); return; }
          boton.disabled = true;
          boton.textContent = "Preparando imagen…";
          var nombre = boton.dataset.archivo + ".png";
          window.html2canvas(document.getElementById("hojaParaImagen"), { scale: 2, backgroundColor: "#ffffff", logging: false, windowWidth: 794 }).then(function (lienzo) {
            lienzo.toBlob(function (imagen) {
              if (!imagen) return listo("No se pudo armar la imagen.");
              var archivo = new File([imagen], nombre, { type: "image/png" });
              if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
                navigator.share({ files: [archivo], title: boton.dataset.archivo }).then(function () { listo(""); }).catch(function (error) {
                  listo(error && error.name === "AbortError" ? "" : "No se pudo compartir la imagen.");
                });
                return;
              }
              var enlace = document.createElement("a");
              enlace.href = URL.createObjectURL(imagen);
              enlace.download = nombre;
              enlace.click();
              setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 4000);
              listo("La imagen se descargó (" + nombre + "). Adjúntala en WhatsApp.");
            }, "image/png");
          }).catch(function () { listo("No se pudo armar la imagen."); });
        });
      })();
    <\/script>` : `<script>window.addEventListener("load", function () { setTimeout(function () { window.print(); }, 350); });<\/script>`}
    </body></html>`);
  ventana.document.close();
}

window.Recetas = { CIE10_ODONTOLOGICOS, sugerenciasCie, DOSIS_COMUNES, FRECUENCIAS, VIAS, PRESENTACIONES, filaDeMedicamento, medicamentosDeLasFilas, itemsDeLasFilas, numeroDeReceta, lineas, tieneReceta, guardarReceta, borrarReceta, empezarAEditarReceta, dejarDeEditarReceta, hojaDeRecetas, recetaImpresa, imprimirReceta };
})();
