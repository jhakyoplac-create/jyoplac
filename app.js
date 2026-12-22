const STORAGE_KEY = "cm-dental-system-v3";
const API_TOKEN_KEY = `${STORAGE_KEY}-api-token`;
const API_TOKEN_EXPIRES_KEY = `${STORAGE_KEY}-api-token-expires`;
const API_USER_KEY = `${STORAGE_KEY}-api-user`;
const API_ENABLED = location.protocol === "http:" || location.protocol === "https:";
const API_SESSION_MS = 4 * 60 * 60 * 1000;
/* Los resultados de una llamada, con las mismas claves que acepta el servidor
   (/api/patient-contact). Desde el 2026-08-06 el codigo los usaba sin que
   estuvieran escritos en ningun lado: por eso «Registrar llamada», el archivo
   de pacientes y el de pacientes por llamar fallaban sin avisar. Se noto el
   2026-12-08 al probar el Excel de pacientes. */
const RESULTADOS_LLAMADA = {
  VOLVERA: "Quedó en venir",
  NO_CONTESTO: "No contestó",
  NUMERO_ERRADO: "Número equivocado",
  NO_INTERESA: "No le interesa",
  SIN_RESULTADO: "Sin resultado",
};

const seedData = {
  config: {
    clinicName: "CM Odontologia Estetica",
    start: "09:00",
    end: "20:00",
    interval: 30,
    lunchStart: "13:00",
    lunchEnd: "15:00",
    inactiveDays: 30,
    lockAfterMinutes: 60,
    lockElegido: false,
    whatsapp: "930914176",
    doctors: ["Carlos", "Maghy", "Tercero (por contratar)"],
    units: ["Unidad 1", "Unidad 2"],
    statuses: ["RESERVADA", "CONFIRMADA", "EN_ATENCION", "ATENDIDA", "NO_ASISTIO", "CANCELADA", "REPROGRAMADA"],
    paymentMethods: ["EFECTIVO", "YAPE", "PLIN", "TARJETA", "TRANSFERENCIA"],
    treatmentStatuses: ["PRESUPUESTADO", "EN_PROCESO", "TERMINADO", "PAUSADO"],
    expenseSources: ["INGRESO_DEL_DIA", "CAJA_CHICA", "CAJA_GENERAL"],
    staffPaymentTypes: ["DOCTOR", "ASISTENTE", "DOCTOR_EXTERNO", "CONTADOR", "LABORATORIO", "OTRO"],
    issuerRuc: "10766704391",
    issuerLegalName: "TORRES LLANOS MAGHY CAROL",
    issuerTradeName: "C.O CM ODONTOLOGIA ESTETICA",
    issuerAddress: "JR. PEDRO PASCASIO NORIEGA 891",
    issuerDistrict: "MOYOBAMBA",
    issuerProvince: "MOYOBAMBA",
    issuerDepartment: "SAN MARTIN",
    receiptSeriesBoleta: "EB01",
    receiptSeriesFactura: "E001",
    receiptStartBoleta: 1113,
    receiptStartFactura: 17,
    generalCashOpening: 9000,
    generalBankOpening: 10000,
    generalUtilityOpening: 0,
    monthlyOpenings: {},
    enableAgendaPayments: true,
    servicesCustomized: false
  },
  services: [
    { name: "Consulta", category: "General", duration: 20, price: 30, active: true },
    { name: "Evaluacion", category: "General", duration: 30, price: 0, active: true },
    { name: "Profilaxis / Limpieza", category: "Periodoncia", duration: 30, price: 50, active: true },
    { name: "Destartraje / Limpieza General", category: "Periodoncia", duration: 60, price: 80, active: true },
    { name: "Frenectomia", category: "Periodoncia", duration: 60, price: 400, active: true },
    { name: "Gingivectomia", category: "Periodoncia", duration: 60, price: 300, active: true },
    { name: "Instalacion de Brackets Orthodontic", category: "Ortodoncia", duration: 90, price: 300, active: true },
    { name: "Instalacion de Brackets Orthometric", category: "Ortodoncia", duration: 90, price: 400, active: true },
    { name: "Instalacion de Brackets Morelli", category: "Ortodoncia", duration: 90, price: 500, active: true },
    { name: "Instalacion de Brackets Mor / autoliga", category: "Ortodoncia", duration: 90, price: 1000, active: true },
    { name: "Instalacion de Brackets Zafiro", category: "Ortodoncia", duration: 90, price: 2000, active: true },
    { name: "Control de Ortodoncia", category: "Ortodoncia", duration: 30, price: 80, active: true },
    { name: "Retiro de Brackets", category: "Ortodoncia", duration: 60, price: 0, active: true },
    { name: "Endodoncia", category: "Endodoncia", duration: 60, price: 600, active: true },
    { name: "Curaciones Simples", category: "Operatoria", duration: 30, price: 40, active: true },
    { name: "Curaciones Compuestas", category: "Operatoria", duration: 60, price: 60, active: true },
    { name: "Restauraciones Esteticas", category: "Operatoria", duration: 60, price: 90, active: true },
    { name: "Carillas de Resinas", category: "Operatoria", duration: 60, price: 150, active: true },
    { name: "Carillas de Ceramicas", category: "Operatoria", duration: 90, price: 900, active: true },
    { name: "Perno Dental", category: "Rehabilitacion Oral", duration: 60, price: 150, active: true },
    { name: "PPR Removible", category: "Rehabilitacion Oral", duration: 30, price: 500, active: true },
    { name: "Corona Zirconio", category: "Rehabilitacion Oral", duration: 30, price: 900, active: true },
    { name: "Corona Porcelana", category: "Rehabilitacion Oral", duration: 30, price: 500, active: true },
    { name: "Extraccion Simple", category: "Cirugia", duration: 30, price: 50, active: true },
    { name: "Extraccion Tercer Molar", category: "Cirugia", duration: 30, price: 300, active: true }
  ],
  patients: [
    { id: "p1", dni: "00831463", name: "BRISSA CORDOVA VILCA", phone: "980420884", doctor: "Maghy", mainTreatment: "Control de Ortodoncia", createdAt: "2026-05-06", notes: "" },
    { id: "p2", dni: "41097373", name: "MIRIAN CUBAS", phone: "916082948", doctor: "Maghy", mainTreatment: "Consulta", createdAt: "2026-05-06", notes: "" },
    { id: "p3", dni: "NIÑO", name: "LIAM CUBAS", phone: "916082948", doctor: "Maghy", mainTreatment: "Consulta", createdAt: "2026-05-06", notes: "" },
    { id: "p4", dni: "75713685", name: "JADI CRUZ TINEO", phone: "927361283", doctor: "Maghy", mainTreatment: "Control de Ortodoncia", createdAt: "2026-05-06", notes: "" },
    { id: "p5", dni: "61098463", name: "ALEXANDRA LOPEZ", phone: "983829630", doctor: "Carlos", mainTreatment: "Control de Ortodoncia", createdAt: "2026-05-06", notes: "" },
    { id: "p6", dni: "60160195", name: "JUAN GARCIA", phone: "999761941", doctor: "Maghy", mainTreatment: "Control de Ortodoncia", createdAt: "2026-05-06", notes: "" },
    { id: "p7", dni: "00000001", name: "PIERO NEIRA PERALTA", phone: "999111222", doctor: "Carlos", mainTreatment: "Evaluacion", createdAt: "2026-05-09", notes: "" },
    { id: "p8", dni: "00000002", name: "PAOLA ROJAS", phone: "988222333", doctor: "Carlos", mainTreatment: "Control de Ortodoncia", createdAt: "2026-05-10", notes: "" }
  ],
  appointments: [
    { id: "CI-000001", date: "2026-06-06", time: "10:00", unit: "Unidad 1", doctor: "Maghy", patientId: "p1", service: "Control de Ortodoncia", status: "CONFIRMADA", notes: "" },
    { id: "CI-000002", date: "2026-06-05", time: "03:00", unit: "Unidad 1", doctor: "Maghy", patientId: "p1", service: "Control de Ortodoncia", status: "ATENDIDA", notes: "" },
    { id: "CI-000003", date: "2026-05-09", time: "12:00", unit: "Unidad 2", doctor: "Carlos", patientId: "p7", service: "Evaluacion", status: "RESERVADA", notes: "" },
    { id: "CI-000004", date: "2026-06-06", time: "10:00", unit: "Unidad 2", doctor: "Carlos", patientId: "p8", service: "Control de Ortodoncia", status: "CONFIRMADA", notes: "" },
    { id: "CI-000005", date: "2026-05-15", time: "09:30", unit: "Unidad 1", doctor: "Carlos", patientId: "p5", service: "Control de Ortodoncia", status: "CONFIRMADA", notes: "" },
    { id: "CI-000006", date: "2026-05-15", time: "11:00", unit: "Unidad 2", doctor: "Maghy", patientId: "p2", service: "Consulta", status: "RESERVADA", notes: "" }
  ],
  treatments: [
    { id: "t1", patientId: "p1", service: "Control de Ortodoncia", teeth: "General", budget: 800, status: "EN_PROCESO", notes: "Control mensual de brackets.", createdAt: "2026-05-06" },
    { id: "t2", patientId: "p5", service: "Control de Ortodoncia", teeth: "General", budget: 800, status: "EN_PROCESO", notes: "", createdAt: "2026-05-06" },
    { id: "t3", patientId: "p2", service: "Consulta", teeth: "", budget: 30, status: "PRESUPUESTADO", notes: "Evaluar plan integral.", createdAt: "2026-05-06" }
  ],
  payments: [
    { id: "pay1", patientId: "p1", historyId: "h1", date: "2026-05-15", amount: 80, cashReceived: 100, change: 20, method: "YAPE", receipt: "Control mayo" },
    { id: "pay2", patientId: "p5", historyId: "", date: "2026-05-15", amount: 80, cashReceived: 80, change: 0, method: "EFECTIVO", receipt: "Control mayo" }
  ],
  electronicReceipts: [],
  clinicalHistory: [
    { id: "h1", patientId: "p1", date: "2026-05-15", attendedBy: "Maghy", attended: true, reason: "Control de ortodoncia", anamnesis: "Sin cambios relevantes.", exam: "Higiene regular.", diagnosis: "Evolución favorable", plan: "Continuar controles.", procedure: "Cambio de ligas y revisión de brackets.", instructions: "Mantener higiene y volver en 30 días.", agreedPrice: 80 },
    { id: "h2", patientId: "p2", date: "2026-05-15", attendedBy: "Maghy", attended: true, reason: "Consulta inicial", anamnesis: "Niega alergias.", exam: "Evaluacion intraoral inicial.", diagnosis: "Evaluacion pendiente", plan: "Solicitar radiografia.", procedure: "Revisión clínica general.", instructions: "Tomar radiografia panoramica.", agreedPrice: 50 }
  ],
  odontogramSnapshots: [],
  proformas: [],
  consentimientos: [],
  profesionales: [],
  // lo que el consultorio escribe en la ventana de Precios
  listaDePrecios: [],
  odontogram: [
    { patientId: "p1", tooth: "11", condition: "Obturado", note: "Control ortodontico" },
    { patientId: "p1", tooth: "26", condition: "Cariado", note: "Revisar restauracion" },
    { patientId: "p2", tooth: "36", condition: "Cariado", note: "Programar curacion" }
  ],
  cashSessions: [],
  dailyClosures: [],
  expenses: [],
  inventoryProducts: [],
  inventoryMovements: [],
  pettyCashAllocations: [],
  auditEvents: [],
  users: [
    { id: "u-admin", name: "Administrador principal", username: "admin", password: "admin123", role: "ADMIN", active: true }
  ]
};

const odontogramRows = [
  { label: "Superior derecha", teeth: ["18", "17", "16", "15", "14", "13", "12", "11"] },
  { label: "Superior izquierda", teeth: ["21", "22", "23", "24", "25", "26", "27", "28"] },
  { label: "Inferior derecha", teeth: ["48", "47", "46", "45", "44", "43", "42", "41"] },
  { label: "Inferior izquierda", teeth: ["31", "32", "33", "34", "35", "36", "37", "38"] }
];
const teeth = odontogramRows.flatMap((row) => row.teeth);
const toothConditions = ["Sano", "Cariado", "Obturado", "Perdido", "Ausente", "Por extraer", "Extraido", "Corona", "Endodoncia", "Implante", "Sellante", "Ortodoncia", "Protesis", "Observacion"];

let state = loadState();
let currentView = "dashboard";
let currentUserId = localStorage.getItem(`${STORAGE_KEY}-current-user`) || "";
let apiToken = localStorage.getItem(API_TOKEN_KEY) || "";
let apiUser = loadApiUser();
let apiBootstrapped = false;
let apiRefreshing = false;
/* Recordatorios automaticos por WhatsApp: lo que dice el servidor cada vez que
   se pide la agenda. null = sin el servicio (o todavia no se sabe). */
let whatsappAutomatico = null;
let apiCashRefreshing = false;
let patientSaving = false;
let historySaving = false;
let paymentSaving = false;
let rescheduleSaving = false;
let pendingPaymentContext = null;
let forcedPaymentHistoryId = "";
// seleccion del cobro para la que ya se contesto el aviso de deuda
let deudaAvisadaPara = "";
// cita a la que vuelve el formulario despues de cobrar una deuda desde el aviso
let volverAlCobro = "";
let lastSavedPatientId = "";
let patientEditingId = "";
let expandedPatientInfoId = "";
const patientAppointmentHistoryLoaded = new Set();
let selectedCashViewDate = "";
let selectedProductSaleItems = [];
// servicios escritos a mano en el cobro que se esta armando: { texto, monto }
let serviciosExtra = [];
let selectedCashReportRange = null;
/* Lo que el servidor sabe de la facturacion electronica. Vive aparte del estado
   guardado porque depende del servidor, no de este navegador. */
let sunatStatus = {
  configurado: false,
  modo: "",
  ruc: "",
  serieBoleta: "",
  serieFactura: "",
  boletasPendientes: 0,
  resumenesSinRespuesta: 0
};
let sunatOcupado = false;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function clearApiSession() {
  apiToken = "";
  apiUser = null;
  localStorage.removeItem(API_TOKEN_KEY);
  localStorage.removeItem(API_TOKEN_EXPIRES_KEY);
  localStorage.removeItem(API_USER_KEY);
}

function loadApiUser() {
  try {
    return JSON.parse(localStorage.getItem(API_USER_KEY) || "null");
  } catch {
    return null;
  }
}

function rememberApiUser(user) {
  apiUser = user || null;
  if (apiUser) {
    currentUserId = apiUser.id || currentUserId;
    localStorage.setItem(API_USER_KEY, JSON.stringify(apiUser));
    localStorage.setItem(`${STORAGE_KEY}-current-user`, currentUserId);
  } else {
    localStorage.removeItem(API_USER_KEY);
  }
}

function rememberApiSession(token, expiresAt, user = null) {
  apiToken = token || "";
  if (!apiToken) {
    clearApiSession();
    return;
  }
  const fallbackExpires = Date.now() + API_SESSION_MS;
  const normalizedExpires = Number(expiresAt) || fallbackExpires;
  localStorage.setItem(API_TOKEN_KEY, apiToken);
  localStorage.setItem(API_TOKEN_EXPIRES_KEY, String(normalizedExpires));
  if (user) rememberApiUser(user);
}

function apiSessionExpired() {
  const expiresAt = Number(localStorage.getItem(API_TOKEN_EXPIRES_KEY) || 0);
  return Boolean(expiresAt && Date.now() >= expiresAt);
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return normalizeState(structuredClone(seedData));
  try {
    const base = structuredClone(seedData);
    const parsed = JSON.parse(saved);
    const merged = { ...base, ...parsed, config: { ...base.config, ...(parsed.config || {}) } };
    for (const key of ["services", "patients", "appointments", "treatments", "payments", "electronicReceipts", "clinicalHistory", "odontogram", "odontogramSnapshots", "cashSessions", "dailyClosures", "expenses", "inventoryProducts", "inventoryMovements", "pettyCashAllocations", "auditEvents", "users"]) {
      if (!Array.isArray(merged[key])) merged[key] = base[key];
    }
    return normalizeState(merged);
  } catch {
    return normalizeState(structuredClone(seedData));
  }
}

function normalizeState(data) {
  const defaults = seedData.config;
  if (!Array.isArray(data.proformas)) data.proformas = [];
  if (!Array.isArray(data.consentimientos)) data.consentimientos = [];
  if (!Array.isArray(data.profesionales)) data.profesionales = [];
  if (!Array.isArray(data.listaDePrecios)) data.listaDePrecios = [];
  data.config = { ...defaults, ...(data.config || {}) };
  if (!Array.isArray(data.services) || !data.services.length) data.services = structuredClone(seedData.services);
  if (!data.config.servicesCustomized && !data.services.some((service) => String(service.name || "").toLowerCase() === "retiro de brackets")) {
    data.services.push({ name: "Retiro de Brackets", category: "Ortodoncia", duration: 60, price: 0, active: true });
  }
  if (!Array.isArray(data.config.doctors) || !data.config.doctors.filter(Boolean).length) data.config.doctors = [...defaults.doctors];
  if (!Array.isArray(data.config.units) || !data.config.units.filter(Boolean).length) data.config.units = [...defaults.units];
  if (!Array.isArray(data.config.statuses) || !data.config.statuses.filter(Boolean).length) data.config.statuses = [...defaults.statuses];
  if (!Array.isArray(data.config.paymentMethods) || !data.config.paymentMethods.filter(Boolean).length) data.config.paymentMethods = [...defaults.paymentMethods];
  if (!Array.isArray(data.config.treatmentStatuses) || !data.config.treatmentStatuses.filter(Boolean).length) data.config.treatmentStatuses = [...defaults.treatmentStatuses];
  if (!Array.isArray(data.config.expenseSources) || !data.config.expenseSources.filter(Boolean).length) data.config.expenseSources = [...defaults.expenseSources];
  if (!Array.isArray(data.config.staffPaymentTypes) || !data.config.staffPaymentTypes.filter(Boolean).length) data.config.staffPaymentTypes = [...defaults.staffPaymentTypes];
  data.config.doctors = data.config.doctors.map((item) => String(item).trim()).filter(Boolean);
  data.config.units = data.config.units.map((item) => String(item).trim()).filter(Boolean);
  data.config.staffPaymentTypes = data.config.staffPaymentTypes.map((item) => String(item).trim()).filter(Boolean);
  data.config.start = validTime(data.config.start) ? data.config.start : defaults.start;
  data.config.end = validTime(data.config.end) ? data.config.end : defaults.end;
  data.config.lunchStart = validTime(data.config.lunchStart) ? data.config.lunchStart : defaults.lunchStart;
  data.config.lunchEnd = validTime(data.config.lunchEnd) ? data.config.lunchEnd : defaults.lunchEnd;
  data.config.interval = Number(data.config.interval) > 0 ? Number(data.config.interval) : defaults.interval;
  data.config.inactiveDays = Number(data.config.inactiveDays) > 0 ? Number(data.config.inactiveDays) : defaults.inactiveDays;
  /* Minutos sin uso antes de pedir la clave otra vez (igual que el dental de
     EmpresaFacil). Nace en 1 hora: hay historias clinicas abiertas en una compu
     que usa mas de una persona. lockElegido se marca al guardar Configuracion;
     sin esa marca un 0 se lee como 1 hora. Quien elige "Nunca" y guarda, queda
     en nunca. */
  data.config.lockElegido = data.config.lockElegido === true || String(data.config.lockElegido).toLowerCase() === "true";
  data.config.lockAfterMinutes = Number(data.config.lockAfterMinutes) > 0
    ? Number(data.config.lockAfterMinutes)
    : (data.config.lockElegido ? 0 : 60);
  data.config.generalCashOpening = Number(data.config.generalCashOpening ?? defaults.generalCashOpening);
  data.config.generalBankOpening = Number(data.config.generalBankOpening ?? defaults.generalBankOpening);
  data.config.generalUtilityOpening = Number(data.config.generalUtilityOpening ?? defaults.generalUtilityOpening ?? 0);
  if (!data.config.monthlyOpenings || typeof data.config.monthlyOpenings !== "object" || Array.isArray(data.config.monthlyOpenings)) {
    data.config.monthlyOpenings = {};
  }
  if (!data.config.monthlyOpenings["2026-06"]) {
    data.config.monthlyOpenings["2026-06"] = {
      cash: Number(data.config.generalCashOpening || 0),
      bank: Number(data.config.generalBankOpening || 0)
    };
  }
  data.config.monthlyOpenings = Object.fromEntries(Object.entries(data.config.monthlyOpenings).map(([month, opening]) => [month, {
    cash: Number(opening?.cash || 0),
    bank: Number(opening?.bank || 0)
  }]));
  data.config.enableAgendaPayments = String(data.config.enableAgendaPayments).toLowerCase() !== "false";
  if (!Array.isArray(data.users) || !data.users.length) data.users = structuredClone(seedData.users);
  if (!Array.isArray(data.electronicReceipts)) data.electronicReceipts = [];
  if (!Array.isArray(data.inventoryProducts)) data.inventoryProducts = [];
  if (!Array.isArray(data.inventoryMovements)) data.inventoryMovements = [];
  if (!Array.isArray(data.pettyCashAllocations)) data.pettyCashAllocations = [];
  if (!Array.isArray(data.auditEvents)) data.auditEvents = [];
  data.auditEvents = data.auditEvents.filter((event) => event.eventDate === todayISO());
  data.users = data.users.map((user, index) => ({
    id: user.id || uid("user"),
    name: String(user.name || user.username || `Usuario ${index + 1}`).trim(),
    username: String(user.username || "").trim(),
    password: String(user.password || ""),
    role: ["ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(user.role) ? user.role : "RECEPCION",
    active: user.active !== false,
    /* Lo que sale impreso bajo su firma. Va aqui a proposito: esta lista se
       rehace campo por campo, y lo que no se nombre se pierde. */
    cop: String(user.cop || "").trim(),
    sello: String(user.sello || "")
  })).filter((user) => user.username);
  return data;
}

function validTime(value) {
  return typeof value === "string" && /^\d{2}:\d{2}$/.test(value);
}

function saveState() {
  state = normalizeState(state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function apiFetch(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(apiToken ? { Authorization: `Bearer ${apiToken}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Revisa internet o espera que Render termine de despertar.");
  }
  const responseText = await response.text();
  let payload = {};
  try {
    payload = responseText ? JSON.parse(responseText) : {};
  } catch {
    payload = {};
  }
  if (response.status === 401) {
    clearApiSession();
    throw new Error("Sesión vencida. Cierra sesión e ingresa nuevamente.");
  }
  if (!response.ok) throw new Error(payload.error || responseText || `Servidor respondio con error ${response.status}.`);
  return payload;
}

function onlyDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

async function lookupExternalDni(dni) {
  return apiFetch(`/api/external/dni?numero=${encodeURIComponent(dni)}`);
}

async function lookupExternalRuc(ruc) {
  return apiFetch(`/api/external/ruc?numero=${encodeURIComponent(ruc)}`);
}

function parsePresupuesto(valor) {
  if (!valor) return null;
  if (typeof valor === "object") return valor;
  try {
    return JSON.parse(valor);
  } catch (error) {
    return null;
  }
}


/* La proforma llega con sus lineas en texto JSON: se congelaron el dia en que
   se entrego y no se vuelven a calcular. */
/* El consentimiento viaja con la firma dibujada dentro: es una imagen en
   texto, larga, pero sin ella el documento no vale nada. */
function mapApiConsentimiento(row) {
  return {
    id: row.id,
    patientId: row.patient_id || row.patientId || "",
    tipo: row.tipo || "",
    fecha: (row.fecha || "").slice(0, 10),
    firma: row.firma || "",
    firmante: row.firmante || "",
    doctor: row.doctor || "",
    registradoPor: row.registrado_por || row.registradoPor || "",
    firmaDoctor: row.firma_doctor || row.firmaDoctor || "",
    fechaDoctor: (row.fecha_doctor || row.fechaDoctor || "").slice(0, 10),
    doctorFirmante: row.doctor_firmante || row.doctorFirmante || "",
    createdAt: row.created_at || row.createdAt || "",
  };
}


/* Las firmas de la proforma viajan en una sola columna JSON del servidor. */
function firmasDeLaProforma(row) {
  let firmas = row.firmas;
  if (typeof firmas === "string") {
    try { firmas = JSON.parse(firmas); } catch (error) { firmas = null; }
  }
  return firmas && typeof firmas === "object" ? firmas : {};
}

function mapApiProforma(row) {
  let lineas = row.lineas;
  if (typeof lineas === "string") {
    try {
      lineas = JSON.parse(lineas);
    } catch (error) {
      lineas = [];
    }
  }
  return {
    ...firmasDeLaProforma(row),
    id: row.id,
    patientId: row.patient_id || row.patientId || "",
    patientName: row.patient_name || row.patientName || "",
    numero: Number(row.numero || 0),
    date: (row.date || "").slice(0, 10),
    lineas: Array.isArray(lineas) ? lineas : [],
    descuento: Number(row.descuento || 0),
    doctor: row.doctor || "",
    cop: row.cop || "",
    aceptadaEl: (row.aceptada_el || row.aceptadaEl || "").slice(0, 10),
    tratamientoId: row.tratamiento_id || row.tratamientoId || "",
    // el odontograma tal como estaba el dia que se dio la proforma
    ficha: row.ficha || ""
  };
}


/* La lista de precios son objetos, no textos: parseApiList los volveria
   "[object Object]". */
function parseListaDePrecios(value, fallback) {
  if (!value) return fallback;
  let lista = value;
  if (typeof lista === "string") {
    try {
      lista = JSON.parse(lista);
    } catch (error) {
      return fallback;
    }
  }
  if (!Array.isArray(lista)) return fallback;
  return lista
    .filter((linea) => linea && linea.name)
    .map((linea) => ({ name: String(linea.name).trim(), price: Number(linea.price || 0) }));
}


/* Lo que las hojas extra guardan en el paciente: la Hoja de evolucion escrita
   a mano y los datos de la Ficha estomatologica. En el servidor van juntos, en
   JSON, en la columna hojas. */
const CAMPOS_DE_LAS_HOJAS = [
  "firmaFicha", "firmaFichaFecha", "firmaFichaPor", "firmaEstomatologica", "firmaEstomatologicaFecha", "firmaEstomatologicaPor",
  "evolucion", "estTalla", "estPeso", "estImpresion", "estCabeza", "estCuello", "estMejillas",
  "estLengua", "estPisoDeBoca", "estPaladar", "estEncias", "estVestibulo",
  "estEspecificaciones", "estObservaciones", "estInforme", "estAuxiliares", "estCie",
  // lo que se escribe sobre la Ficha de datos y no tiene columna propia
  "district", "email", "fdComoNosConocio", "fdDentistaAnterior", "fdMedicoConfianza", "fdAmbulancia",
  "fdNombreMedico", "fdFrecuencia", "fdTraumatica", "fdExtracciones", "fdAnestesia", "fdSangrado",
  "fdProfilaxis", "fdUltimaAtencion", "fdChasquidos", "fdSiNo",
  // las recetas medicas del paciente (recetas.js)
  "recetas"
];

function hojasDelPaciente(valor) {
  let hojas = valor;
  if (typeof valor === "string") {
    try { hojas = JSON.parse(valor); } catch { hojas = null; }
  }
  if (!hojas || typeof hojas !== "object") return {};
  return Object.fromEntries(CAMPOS_DE_LAS_HOJAS.filter((campo) => hojas[campo] !== undefined).map((campo) => [campo, hojas[campo]]));
}

function mapApiPatient(row) {
  return {
    ...hojasDelPaciente(row.hojas),
    id: row.id,
    dni: row.dni,
    name: row.name,
    phone: row.phone || "",
    birthDate: row.birth_date || row.birthDate || "",
    doctor: row.doctor || "",
    mainTreatment: row.main_treatment || row.mainTreatment || "",
    status: row.status || "NUEVO",
    notes: row.notes || "",
    createdById: row.created_by_id || row.createdById || "",
    createdByName: row.created_by_name || row.createdByName || "",
    createdByRole: row.created_by_role || row.createdByRole || "",
    hideFromReceptionNew: Boolean(row.hide_from_reception_new ?? row.hideFromReceptionNew ?? false),
    contactDate: row.contact_date || row.contactDate || "",
    contactResult: row.contact_result || row.contactResult || "",
    contactNote: row.contact_note || row.contactNote || "",
    contactSnooze: (row.contact_snooze || row.contactSnooze || "").slice(0, 10),
    contactBy: row.contact_by || row.contactBy || "",
    /* El presupuesto del paciente viaja como texto JSON desde el servidor: el
       precio que se dejo en cada linea, el descuento y lo elegido a mano. */
    presupuesto: parsePresupuesto(row.presupuesto),
    /* Los datos de la historia clinica del Colegio: domicilio, el
       representante del menor y los antecedentes. */
    address: row.address || row.address || "",
    sexo: row.sexo || row.sexo || "",
    birthPlace: row.birth_place || row.birthPlace || "",
    origin: row.origin || row.origin || "",
    education: row.education || row.education || "",
    maritalStatus: row.marital_status || row.maritalStatus || "",
    occupation: row.occupation || row.occupation || "",
    travels: row.travels || row.travels || "",
    emergencyContact: row.emergency_contact || row.emergencyContact || "",
    chiefComplaint: row.chief_complaint || row.chiefComplaint || "",
    companion: row.companion || row.companion || "",
    allergies: row.allergies || row.allergies || "",
    medications: row.medications || row.medications || "",
    personalHistory: row.personal_history || row.personalHistory || "",
    familyHistory: row.family_history || row.familyHistory || "",
    currentIllness: row.current_illness || row.currentIllness || "",
    illnessTime: row.illness_time || row.illnessTime || "",
    symptoms: row.symptoms || row.symptoms || "",
    anamnesis: row.anamnesis || row.anamnesis || "",
    biologicalFunctions: row.biological_functions || row.biologicalFunctions || "",
    guardianName: row.guardian_name || row.guardianName || "",
    guardianDni: row.guardian_dni || row.guardianDni || "",
    guardianRelation: row.guardian_relation || row.guardianRelation || "",
    guardianPhone: row.guardian_phone || row.guardianPhone || "",
    guardianAddress: row.guardian_address || row.guardianAddress || "",
    // calculados por el servidor: el navegador no tiene todas las citas
    lastAttended: (row.last_attended || row.lastAttended || "").slice(0, 10),
    // el tratamiento de esa ultima atencion: sale en el archivo de pacientes
    lastService: row.last_service || row.lastService || "",
    nextAppointment: (row.next_appointment || row.nextAppointment || "").slice(0, 10),
    totalAppointments: Number(row.total_appointments ?? row.totalAppointments ?? 0),
    estado: row.estado || "",
    historiaNumero: Number(row.historia_numero ?? row.historiaNumero ?? 0) || 0,
    historiaDesde: row.historia_desde || row.historiaDesde || "",
    historiaHora: row.historia_hora || row.historiaHora || "",
    createdAt: (row.created_at || "").slice(0, 10)
  };
}

function mapApiAuditEvent(row) {
  return {
    id: row.id,
    eventDate: row.event_date || row.eventDate || "",
    action: row.action || "",
    detail: row.detail || "",
    patientId: row.patient_id || row.patientId || "",
    userId: row.user_id || row.userId || "",
    userName: row.user_name || row.userName || "",
    userRole: row.user_role || row.userRole || "",
    createdAt: row.created_at || row.createdAt || ""
  };
}

/* Lo que dejo el recordatorio automatico por WhatsApp: si salio, si llego y
   que contesto el paciente. Lo escribe el servidor (backend/recordatorios.py)
   y llega como texto JSON desde la base. */
function leerWhatsappDeCita(valor) {
  if (!valor) return null;
  if (typeof valor === "object") return valor;
  try {
    const leido = JSON.parse(valor);
    return leido && typeof leido === "object" ? leido : null;
  } catch {
    return null;
  }
}

function mapApiAppointment(row) {
  return {
    id: row.id,
    date: row.date,
    time: row.time,
    unit: row.unit,
    doctor: row.doctor,
    patientId: row.patient_id || row.patientId,
    service: row.service,
    duration: row.duration,
    status: row.status,
    notes: row.notes || "",
    followUpStatus: row.follow_up_status || row.followUpStatus || "",
    followUpComment: row.follow_up_comment || row.followUpComment || "",
    newAppointmentId: row.new_appointment_id || row.newAppointmentId || "",
    reminderSentAt: row.reminder_sent_at || row.reminderSentAt || "",
    reminderSentBy: row.reminder_sent_by || row.reminderSentBy || "",
    // la base la guarda como 0 o 1; en el navegador se trabaja con si o no
    confirmada: Boolean(row.confirmada),
    whatsapp: leerWhatsappDeCita(row.whatsapp)
  };
}

function mapApiClinicalHistory(row) {
  return {
    id: row.id,
    patientId: row.patient_id || row.patientId,
    date: row.date,
    attendedBy: row.attended_by || row.attendedBy || "",
    attended: Boolean(row.attended),
    reason: row.reason || "",
    anamnesis: row.anamnesis || "",
    exam: row.exam || "",
    diagnosis: row.diagnosis || "",
    plan: row.plan || "",
    procedure: row.procedure_done || row.procedure || "",
    instructions: row.instructions || "",
    agreedPrice: Number(row.agreed_price ?? row.agreedPrice ?? 0),
    creditPending: Boolean(row.credit_pending ?? row.creditPending ?? false),
    creditAmount: Number(row.credit_amount ?? row.creditAmount ?? 0),
    creditDueDate: row.credit_due_date || row.creditDueDate || "",
    creditNote: row.credit_note || row.creditNote || "",
    planBudget: Number(row.plan_budget ?? row.planBudget ?? 0),
    /* Lo que pide el formato del Colegio: la enfermedad actual, los
       antecedentes, los signos vitales, el pronostico y la firma. */
    currentIllness: row.current_illness || row.currentIllness || "",
    illnessTime: row.illness_time || row.illnessTime || "",
    symptoms: row.symptoms || row.symptoms || "",
    biologicalFunctions: row.biological_functions || row.biologicalFunctions || "",
    familyHistory: row.family_history || row.familyHistory || "",
    personalHistory: row.personal_history || row.personalHistory || "",
    bloodPressure: row.blood_pressure || row.bloodPressure || "",
    pulse: row.pulse || row.pulse || "",
    temperature: row.temperature || row.temperature || "",
    heartRate: row.heart_rate || row.heartRate || "",
    respRate: row.resp_rate || row.respRate || "",
    oralExam: row.oral_exam || row.oralExam || "",
    finalDiagnosis: row.final_diagnosis || row.finalDiagnosis || "",
    workPlan: row.work_plan || row.workPlan || "",
    prognosis: row.prognosis || row.prognosis || "",
    recommendations: row.recommendations || row.recommendations || "",
    followUp: row.follow_up || row.followUp || "",
    professional: row.professional || row.professional || "",
    firma: row.firma || row.firma || "",
    firmadaPor: row.firmada_por || row.firmadaPor || "",
    firmadaEl: row.firmada_el || row.firmadaEl || "",
    discharged: Boolean(row.discharged),
    hora: row.hora || "",
    // solo si se corrigio sobre la hoja de evolucion: si no, sale el procedimiento de siempre
    ...(row.evolucion != null ? { evolucion: row.evolucion } : {}),
    ...(row.cie10 != null ? { cie10: row.cie10 } : {}),
    // lo escrito en "Alta del paciente"; sin escribir, la hoja pone la fecha del alta
    ...(row.alta_paciente != null ? { altaPaciente: row.alta_paciente } : {}),
    // la fila se quito de la Hoja de evolucion con su «x»; la nota sigue entera
    ...(row.fuera_de_evolucion ? { fueraDeEvolucion: true } : {}),
  };
}

function mapApiTreatment(row) {
  return {
    id: row.id,
    patientId: row.patient_id || row.patientId,
    service: row.service || "",
    teeth: row.teeth || "",
    budget: Number(row.budget || 0),
    status: row.status || "",
    notes: row.notes || "",
    createdAt: (row.created_at || row.createdAt || "").slice(0, 10)
  };
}

function mapApiOdontogram(row) {
  return {
    id: row.id,
    patientId: row.patient_id || row.patientId,
    tooth: row.tooth,
    condition: row.condition || "Sano",
    note: row.note || "",
    findings: row.findings || ""
  };
}

function mapApiOdontogramSnapshot(row) {
  return {
    id: row.id,
    patientId: row.patient_id || row.patientId,
    sheet: row.sheet === "evolucion" ? "evolucion" : "inicial",
    date: (row.date || "").slice(0, 10),
    savedAt: row.saved_at || row.savedAt || "",
    doctor: row.doctor || "",
    note: row.note || "",
    ficha: row.ficha || ""
  };
}

// el servidor los guarda como texto JSON; la copia local ya los trae como lista
function serviciosExtraDeLaFila(row) {
  const valor = row.servicios_extra ?? row.serviciosExtra;
  if (Array.isArray(valor)) return valor;
  try {
    const lista = JSON.parse(valor || "[]");
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function mapApiPayment(row) {
  return {
    id: row.id,
    patientId: row.patient_id || row.patientId,
    historyId: row.history_id || row.historyId || "",
    appointmentId: row.appointment_id || row.appointmentId || "",
    date: row.date,
    amount: Number(row.amount || 0),
    productAmount: Number(row.product_total ?? row.productAmount ?? 0),
    serviciosExtra: serviciosExtraDeLaFila(row),
    extrasAmount: Number(row.extras_total ?? row.extrasAmount ?? 0),
    cashReceived: Number(row.cash_received ?? row.cashReceived ?? 0),
    change: Number(row.change_amount ?? row.change ?? 0),
    method: row.method,
    cashAmount: Number(row.cash_amount ?? row.cashAmount ?? 0),
    yapeAmount: Number(row.yape_amount ?? row.yapeAmount ?? 0),
    plinAmount: Number(row.plin_amount ?? row.plinAmount ?? 0),
    cardAmount: Number(row.card_amount ?? row.cardAmount ?? 0),
    transferAmount: Number(row.transfer_amount ?? row.transferAmount ?? 0),
    receipt: row.receipt || "",
    comprobante: row.comprobante || "",
    registeredBy: row.registered_by || row.registeredBy || "",
    attendedBy: row.attended_by || row.attendedBy || "",
    treatmentId: row.treatment_id || row.treatmentId || "",
    tipo: row.tipo || "",
    descontado: Number(row.descontado ?? 0),
    closed: Boolean(row.closed)
  };
}

function mapApiElectronicReceipt(row) {
  return {
    id: row.id,
    paymentId: row.payment_id || row.paymentId || "",
    patientId: row.patient_id || row.patientId || "",
    type: row.type || "BOLETA",
    series: row.series || "",
    number: Number(row.number || 0),
    issueDate: row.issue_date || row.issueDate || "",
    customerDocType: row.customer_doc_type || row.customerDocType || "",
    customerDoc: row.customer_doc || row.customerDoc || "",
    customerName: row.customer_name || row.customerName || "",
    customerAddress: row.customer_address || row.customerAddress || "",
    description: row.description || "",
    quantity: Number(row.quantity || 1),
    unitValue: Number(row.unit_value ?? row.unitValue ?? 0),
    total: Number(row.total || 0),
    taxCondition: row.tax_condition || row.taxCondition || "EXONERADO",
    igv: Number(row.igv || 0),
    status: row.status || "BORRADOR",
    notes: row.notes || "",
    sunatEstado: row.sunat_estado || row.sunatEstado || "",
    sunatCodigo: row.sunat_codigo || row.sunatCodigo || "",
    sunatDescripcion: row.sunat_descripcion || row.sunatDescripcion || "",
    sunatTicket: row.sunat_ticket || row.sunatTicket || "",
    sunatEnviadoAt: row.sunat_enviado_at || row.sunatEnviadoAt || "",
    createdAt: row.created_at || row.createdAt || ""
  };
}

function mapApiInventoryProduct(row) {
  return {
    id: row.id,
    name: row.name || "",
    unit: row.unit || "Unidad",
    price: Number(row.price || 0),
    stock: Number(row.stock || 0),
    minStock: Number(row.min_stock ?? row.minStock ?? 0),
    active: row.active !== 0 && row.active !== false,
    createdAt: row.created_at || row.createdAt || "",
    updatedAt: row.updated_at || row.updatedAt || ""
  };
}

function mapApiInventoryMovement(row) {
  return {
    id: row.id,
    productId: row.product_id || row.productId || "",
    date: row.date || "",
    type: row.type || "",
    quantity: Number(row.quantity || 0),
    unitPrice: Number(row.unit_price ?? row.unitPrice ?? 0),
    total: Number(row.total || 0),
    detail: row.detail || "",
    paymentId: row.payment_id || row.paymentId || "",
    createdAt: row.created_at || row.createdAt || ""
  };
}

function mapApiExpense(row) {
  return {
    id: row.id,
    date: row.date,
    detail: row.detail || "",
    amount: Number(row.amount || 0),
    method: row.method || "",
    source: row.source || "",
    receipt: row.receipt || "",
    category: row.category || "",
    person: row.person || "",
    type: row.type || "",
    // en que se fue («¿En qué se fue?»); vacio = sin clasificar
    tipo: row.tipo || "",
    closed: Boolean(row.closed),
    // cuando se registro: de ahi se cuentan los dias para poder corregirlo
    createdAt: (row.created_at || row.createdAt || "").slice(0, 10)
  };
}

function mapApiCashSession(row) {
  return {
    id: row.id,
    date: row.date,
    openingCash: Number(row.opening_cash ?? row.openingCash ?? 0),
    openedAt: row.opened_at || row.openedAt || "",
    closedAt: row.closed_at || row.closedAt || "",
    closingCash: Number(row.closing_cash ?? row.closingCash ?? 0),
    difference: Number(row.difference || 0),
    incomeTotal: Number(row.income_total ?? row.incomeTotal ?? 0),
    expenseTotal: Number(row.expense_total ?? row.expenseTotal ?? 0)
  };
}

function mapApiPettyCash(row) {
  return {
    id: row.id,
    date: row.date,
    amount: Number(row.amount || 0)
  };
}

function mapApiUser(row) {
  return {
    id: row.id,
    name: row.name || "",
    username: row.username || "",
    password: "",
    role: row.role || "RECEPCION",
    active: row.active !== 0 && row.active !== false,
    // lo que sale impreso bajo su firma
    cop: row.cop || "",
    sello: row.sello || ""
  };
}

function parseApiList(value, fallback) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map((item) => String(item).trim()).filter(Boolean);
  } catch {
    return String(value).split(",").map((item) => item.trim()).filter(Boolean);
  }
  return fallback;
}

function parseApiServices(value, fallback) {
  if (!value) return fallback;
  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    if (Array.isArray(parsed)) {
      return parsed.map((item) => {
        if (typeof item === "string") return { name: item.trim(), category: "General", duration: 30, price: 0, active: true };
        return {
          name: String(item.name || "").trim(),
          category: item.category || "General",
          duration: Number(item.duration || 30),
          price: Number(item.price || 0),
          active: item.active !== false
        };
      }).filter((service) => service.name);
    }
  } catch {
    return String(value).split(",").map((name) => name.trim()).filter(Boolean).map((name) => ({ name, category: "General", duration: 30, price: 0, active: true }));
  }
  return fallback;
}

function applyApiBootstrap(payload) {
  state.patients = (payload.patients || []).map(mapApiPatient);
  state.deletedPatients = Array.isArray(payload.deletedPatients) ? payload.deletedPatients : (state.deletedPatients || []);
  state.appointments = (payload.appointments || []).map(mapApiAppointment);
  state.clinicalHistory = (payload.clinicalHistory || []).map(mapApiClinicalHistory);
  state.treatments = (payload.treatments || []).map(mapApiTreatment);
  state.odontogram = (payload.odontogram || []).map(mapApiOdontogram);
  state.odontogramSnapshots = (payload.odontogramSnapshots || []).map(mapApiOdontogramSnapshot);
  state.proformas = (payload.proformas || []).map(mapApiProforma);
  state.consentimientos = (payload.consentimientos || []).map(mapApiConsentimiento);
  state.payments = (payload.payments || []).map(mapApiPayment);
  state.electronicReceipts = (payload.electronicReceipts || []).map(mapApiElectronicReceipt);
  refreshSunatStatus();
  state.expenses = (payload.expenses || []).map(mapApiExpense);
  state.inventoryProducts = (payload.inventoryProducts || []).map(mapApiInventoryProduct);
  state.inventoryMovements = (payload.inventoryMovements || []).map(mapApiInventoryMovement);
  state.cashSessions = (payload.cashSessions || []).map(mapApiCashSession);
  state.pettyCashAllocations = (payload.pettyCashAllocations || []).map(mapApiPettyCash);
  state.auditEvents = (payload.auditEvents || []).map(mapApiAuditEvent);
  if (Array.isArray(payload.users) && payload.users.length) {
    state.users = payload.users.map(mapApiUser);
  }
  /* Los que pueden firmar una hoja, con su colegiatura y su sello. Van aparte
     de los usuarios porque esos solo los ve el administrador, y el COP tiene
     que salir impreso lo mire quien lo mire. */
  state.profesionales = (payload.profesionales || []).map(mapApiUser);
  if (payload.config) {
    state.config.generalCashOpening = Number(payload.config.generalCashOpening ?? state.config.generalCashOpening);
    state.config.generalBankOpening = Number(payload.config.generalBankOpening ?? state.config.generalBankOpening);
    state.config.generalUtilityOpening = Number(payload.config.generalUtilityOpening ?? state.config.generalUtilityOpening);
    if (payload.config.monthlyOpenings !== undefined) {
      try {
        state.config.monthlyOpenings = typeof payload.config.monthlyOpenings === "string"
          ? JSON.parse(payload.config.monthlyOpenings)
          : payload.config.monthlyOpenings;
      } catch {
        state.config.monthlyOpenings = state.config.monthlyOpenings || {};
      }
    }
    state.config.clinicName = payload.config.clinicName || state.config.clinicName;
    state.config.start = payload.config.start || state.config.start;
    state.config.end = payload.config.end || state.config.end;
    state.config.interval = Number(payload.config.interval ?? state.config.interval);
    state.config.inactiveDays = Number(payload.config.inactiveDays ?? state.config.inactiveDays);
    if (payload.config.lockElegido !== undefined) {
      state.config.lockElegido = String(payload.config.lockElegido).toLowerCase() === "true";
    }
    if (payload.config.lockAfterMinutes !== undefined) {
      state.config.lockAfterMinutes = Number(payload.config.lockAfterMinutes) || 0;
    }
    if (!state.config.lockElegido && !(Number(state.config.lockAfterMinutes) > 0)) state.config.lockAfterMinutes = 60;
    if (payload.config.enableAgendaPayments !== undefined) {
      state.config.enableAgendaPayments = String(payload.config.enableAgendaPayments).toLowerCase() !== "false";
    }
    state.config.whatsapp = payload.config.whatsapp || state.config.whatsapp;
    if (payload.config.fichaOdontogramaColegio !== undefined) {
      state.config.fichaOdontogramaColegio = String(payload.config.fichaOdontogramaColegio).toLowerCase() === "true";
    }
    ["issuerRuc", "issuerLegalName", "issuerTradeName", "issuerAddress", "issuerDistrict", "issuerProvince", "issuerDepartment", "receiptSeriesBoleta", "receiptSeriesFactura", "receiptStartBoleta", "receiptStartFactura"].forEach((key) => {
      if (payload.config[key] !== undefined) state.config[key] = payload.config[key];
    });
    state.config.doctors = parseApiList(payload.config.doctors, state.config.doctors);
    state.config.units = parseApiList(payload.config.units, state.config.units);
    if (payload.config.services) {
      state.services = parseApiServices(payload.config.services, state.services);
      state.config.servicesCustomized = true;
    } else {
      state = normalizeState(state);
    }
    /* La lista de precios del consultorio: lo que se escribio en la ventana de
       Precios. Viaja como texto JSON, igual que los servicios. */
    state.listaDePrecios = parseListaDePrecios(payload.config.listaDePrecios, state.listaDePrecios || []);
    if (payload.config.commissions) {
      try {
        const comisiones = typeof payload.config.commissions === "string" ? JSON.parse(payload.config.commissions) : payload.config.commissions;
        if (comisiones && typeof comisiones === "object") state.config.commissions = comisiones;
      } catch {}
    }
    // que servicio de la lista eligio el consultorio para cada trabajo del odontograma
    if (payload.config.preciosElegidos) {
      try {
        const elegidos = typeof payload.config.preciosElegidos === "string" ? JSON.parse(payload.config.preciosElegidos) : payload.config.preciosElegidos;
        if (elegidos && typeof elegidos === "object") state.config.preciosElegidos = elegidos;
      } catch {}
    }
  }
  state = normalizeState(state);
  rememberApiUser(payload.user || apiUser);
  apiBootstrapped = true;
  render();
}

/* El estado entero para el respaldo: la base completa que entrega el servidor,
   pasada por los mismos traductores que el arranque, sobre una copia de lo que
   hay en pantalla (la configuracion, los servicios, los cierres del dia). No
   toca el estado con el que se esta trabajando. */
async function respaldoCompleto() {
  const todo = await apiFetch("/api/export-completo");
  if (!Array.isArray(todo.patients) || !Array.isArray(todo.appointments)) {
    throw new Error("El servidor no entregó la base completa.");
  }
  const lista = (clave, traducir) => (Array.isArray(todo[clave]) ? todo[clave] : []).map(traducir);
  const estado = structuredClone(state);
  Object.assign(estado, {
    patients: lista("patients", mapApiPatient),
    appointments: lista("appointments", mapApiAppointment),
    clinicalHistory: lista("clinicalHistory", mapApiClinicalHistory),
    treatments: lista("treatments", mapApiTreatment),
    odontogram: lista("odontogram", mapApiOdontogram),
    odontogramSnapshots: lista("odontogramSnapshots", mapApiOdontogramSnapshot),
    proformas: lista("proformas", mapApiProforma),
    consentimientos: lista("consentimientos", mapApiConsentimiento),
    payments: lista("payments", mapApiPayment),
    electronicReceipts: lista("electronicReceipts", mapApiElectronicReceipt),
    expenses: lista("expenses", mapApiExpense),
    inventoryProducts: lista("inventoryProducts", mapApiInventoryProduct),
    inventoryMovements: lista("inventoryMovements", mapApiInventoryMovement),
    cashSessions: lista("cashSessions", mapApiCashSession),
    pettyCashAllocations: lista("pettyCashAllocations", mapApiPettyCash),
    auditEvents: lista("auditEvents", mapApiAuditEvent),
    users: lista("users", mapApiUser),
    profesionales: lista("profesionales", mapApiUser)
  });
  const fotos = (Array.isArray(todo.fotos) ? todo.fotos : [])
    .filter((fila) => fila?.foto)
    .map((fila) => ({ patientId: fila.patient_id, foto: fila.foto }));
  return { estado, fotos };
}

function applyApiCashState(payload) {
  if (Array.isArray(payload.cashSessions)) {
    state.cashSessions = payload.cashSessions.map(mapApiCashSession);
  }
  if (Array.isArray(payload.pettyCashAllocations)) {
    state.pettyCashAllocations = payload.pettyCashAllocations.map(mapApiPettyCash);
  }
  if (payload.config) {
    state.config.generalCashOpening = Number(payload.config.generalCashOpening ?? state.config.generalCashOpening);
    state.config.generalBankOpening = Number(payload.config.generalBankOpening ?? state.config.generalBankOpening);
    state.config.generalUtilityOpening = Number(payload.config.generalUtilityOpening ?? state.config.generalUtilityOpening);
    if (payload.config.monthlyOpenings !== undefined) {
      try {
        state.config.monthlyOpenings = typeof payload.config.monthlyOpenings === "string"
          ? JSON.parse(payload.config.monthlyOpenings)
          : payload.config.monthlyOpenings;
      } catch {
        state.config.monthlyOpenings = state.config.monthlyOpenings || {};
      }
    }
  }
  state = normalizeState(state);
}

async function loadFromApi() {
  if (!API_ENABLED || !apiToken || apiRefreshing) return;
  apiRefreshing = true;
  try {
    const payload = await apiFetch("/api/bootstrap");
    applyApiBootstrap(payload);
  } catch {
    clearApiSession();
    render();
  } finally {
    apiRefreshing = false;
  }
}

function replaceDateRange(list, items, from, to) {
  const incoming = items.map((item) => ({ ...item }));
  return dedupeById([
    ...list.filter((item) => item.date < from || item.date > to),
    ...incoming
  ]);
}

function replacePatientAppointments(list, items, patientId) {
  const incoming = items.map((item) => ({ ...item }));
  return dedupeById([
    ...list.filter((item) => String(item.patientId || "") !== String(patientId || "")),
    ...incoming
  ]);
}

function dedupeById(items) {
  const map = new Map();
  items.forEach((item) => {
    const key = item?.id || JSON.stringify(item);
    map.set(key, item);
  });
  return [...map.values()];
}

function queryRange(from, to) {
  const params = new URLSearchParams();
  params.set("from", from);
  params.set("to", to);
  return params.toString();
}

/* Antes, si ya habia una carga en vuelo la nueva se descartaba en silencio. Al
   cambiar la fecha de la agenda en ese momento justo, la peticion se perdia y
   nadie la reintentaba: la pantalla quedaba vacia por mas que se esperara. Las
   que nacen de una accion de la persona ahora hacen cola en vez de perderse. */
let colaDeRefresco = Promise.resolve();

function enFilaDeRefresco(tarea) {
  const turno = colaDeRefresco.then(tarea, tarea);
  colaDeRefresco = turno.then(() => {}, () => {});
  return turno;
}

async function refreshOperationalRangeApi(from, to, { rerender = true, esperarTurno = false } = {}) {
  if (!API_ENABLED || !apiToken || !from || !to) return;
  /* El refresco automatico es oportunista: si hay algo en vuelo se saltea, que
     para eso vuelve a correr solo a los pocos segundos. */
  if (!esperarTurno && apiRefreshing) return;
  return enFilaDeRefresco(() => cargarRangoOperativo(from, to, rerender));
}

async function cargarRangoOperativo(from, to, rerender) {
  apiRefreshing = true;
  try {
    const query = queryRange(from, to);
    const [appointmentsResult, paymentsResult, expensesResult] = await Promise.all([
      apiFetch(`/api/appointments?${query}`),
      apiFetch(`/api/payments?${query}`),
      apiFetch(`/api/expenses?${query}`)
    ]);
    if (Array.isArray(appointmentsResult.appointments)) {
      state.appointments = replaceDateRange(state.appointments, appointmentsResult.appointments.map(mapApiAppointment), from, to);
    }
    if ("whatsappAuto" in appointmentsResult) whatsappAutomatico = appointmentsResult.whatsappAuto || null;
    if (Array.isArray(paymentsResult.payments)) {
      state.payments = replaceDateRange(state.payments, paymentsResult.payments.map(mapApiPayment), from, to);
    }
    if (Array.isArray(expensesResult.expenses)) {
      state.expenses = replaceDateRange(state.expenses, expensesResult.expenses.map(mapApiExpense), from, to);
    }
    if (rerender) render();
  } finally {
    apiRefreshing = false;
  }
}

async function refreshRangeThenRender(from, to, renderFn = render) {
  if (!from || !to) return;
  try {
    /* Siempre sale de un cambio de filtro hecho a mano, asi que espera turno. */
    await refreshOperationalRangeApi(from, to, { rerender: false, esperarTurno: true });
    renderFn();
  } catch {
    // El refresco por rango es una mejora de velocidad; no debe bloquear la pantalla.
  }
}

async function refreshPatientAppointmentsApi(patientId) {
  if (!API_ENABLED || !apiToken || !patientId || patientAppointmentHistoryLoaded.has(patientId)) return;
  /* Esto sale de abrir las citas de un paciente. Si se descartaba por haber otra
     carga en vuelo, la ficha se quedaba mostrando que no tiene citas cuando en
     realidad no habian llegado todavia. */
  return enFilaDeRefresco(() => cargarCitasDePaciente(patientId));
}

async function cargarCitasDePaciente(patientId) {
  if (patientAppointmentHistoryLoaded.has(patientId)) return;
  apiRefreshing = true;
  try {
    const result = await apiFetch(`/api/appointments?patientId=${encodeURIComponent(patientId)}`);
    if (Array.isArray(result.appointments)) {
      state.appointments = replacePatientAppointments(state.appointments, result.appointments.map(mapApiAppointment), patientId);
      patientAppointmentHistoryLoaded.add(patientId);
      renderPatients();
    }
  } catch {
    // Si falla la carga puntual, se mantiene la informacion ya visible.
  } finally {
    apiRefreshing = false;
  }
}

function activeViewRefreshRange() {
  const today = todayISO();
  if (currentView === "agenda") {
    const date = $("#agendaDate")?.value || today;
    return { from: date, to: date };
  }
  if (currentView === "pagos") {
    const dates = cashOperationDates(cashViewDate()).sort();
    return { from: dates[0] || today, to: dates[dates.length - 1] || today };
  }
  if (currentView === "recordatorios") {
    return { from: today, to: addDaysISO(today, 2) };
  }
  if (currentView === "dashboard" || currentView === "panel") {
    return { from: today, to: today };
  }
  if (currentView === "caja-general" && selectedCashReportRange?.from && selectedCashReportRange?.to) {
    return { from: selectedCashReportRange.from, to: selectedCashReportRange.to };
  }
  if (currentView === "caja-general") {
    return { from: today, to: today };
  }
  if (currentView === "reportes") {
    /* El registro de hoy cambia mientras se mira. Un dia anterior ya esta
       cerrado y no se vuelve a pedir. */
    if (!bitacora.dia || bitacora.dia === today) cargarBitacora(bitacora.dia);
    const month = $("#reportMonth")?.value || today.slice(0, 7);
    const compareMonth = $("#compareMonth")?.value || previousMonth(month);
    return reportRefreshRange(month, compareMonth);
  }
  return null;
}

async function refreshCashStateApi({ rerender = true } = {}) {
  if (!API_ENABLED || !apiToken || apiCashRefreshing) return;
  apiCashRefreshing = true;
  try {
    const payload = await apiFetch("/api/cash-state");
    applyApiCashState(payload);
    if (rerender) render();
  } finally {
    apiCashRefreshing = false;
  }
}

/* porAccionDelUsuario distingue el refresco de fondo -que puede saltearse- de
   uno pedido a mano al cambiar de fecha o de vista, que no se puede perder. */
async function refreshActiveViewApi({ porAccionDelUsuario = false } = {}) {
  const range = activeViewRefreshRange();
  if (!range) return;
  const opciones = { rerender: false, esperarTurno: porAccionDelUsuario };
  try {
    if (currentView === "pagos") {
      await Promise.all([
        refreshOperationalRangeApi(range.from, range.to, opciones),
        refreshCashStateApi({ rerender: false })
      ]);
      renderPayments();
      return;
    }
    if (currentView === "caja-general") {
      await Promise.all([
        refreshOperationalRangeApi(range.from, range.to, opciones),
        refreshCashStateApi({ rerender: false })
      ]);
      renderGeneralCash();
      return;
    }
    await refreshOperationalRangeApi(range.from, range.to, { ...opciones, rerender: true });
  } catch {
    // El refresco liviano no debe cerrar sesion ni interrumpir el trabajo.
  }
}

/* Elegir una fecha o un filtro no es cargar informacion: son controles para
   mirar. Como quedan enfocados despues de usarlos, tratarlos como captura
   congelaba el refresco justo cuando mas falta hace -al cambiar la fecha de la
   agenda- y la pantalla no se actualizaba hasta tocar otra cosa. */
const FILTROS_DE_VISTA = new Set([
  "agendaDate", "doctorFilter", "unitFilter", "globalSearch",
  "reportMonth", "compareMonth",
  "cashTitleMonthPicker", "cashTitleFrom", "cashTitleTo",
  "generalSummaryFrom", "generalSummaryTo", "staffPaymentMonth"
]);

function focoEnCapturaDeDatos({ incluirSelect }) {
  const activo = document.activeElement;
  if (!activo) return false;
  if (FILTROS_DE_VISTA.has(activo.id)) return false;
  /* Las rayas de la historia clinica se escriben encima: no son un input, son
     el propio texto de la hoja. Sin esto el refresco automatico redibujaba la
     hoja a media frase y se perdia lo escrito, que desde fuera parecia que el
     campo no dejaba escribir. */
  if (activo.isContentEditable) return true;
  const etiquetas = incluirSelect ? ["INPUT", "TEXTAREA", "SELECT"] : ["INPUT", "TEXTAREA"];
  return etiquetas.includes(activo.tagName);
}

function shouldAutoRefreshApi() {
  if (!API_ENABLED || !apiToken) return false;
  if (document.hidden) return false;
  if ($("dialog[open]")) return false;
  return !focoEnCapturaDeDatos({ incluirSelect: true });
}

function shouldFastRefreshCriticalApi() {
  if (!API_ENABLED || !apiToken) return false;
  if (document.hidden) return false;
  if (!["pagos", "caja-general", "agenda"].includes(currentView)) return false;
  if ($("dialog[open]")) return false;
  /* El desplegable «En qué se fue» de un egreso vive dentro de la lista que
     este refresco redibuja cada pocos segundos: con el abierto, redibujarla
     lo cerraria a media eleccion. */
  if (document.activeElement?.matches?.("select[data-tipo-expense]")) return false;
  return !focoEnCapturaDeDatos({ incluirSelect: false });
}

async function refreshPatientsThenRender() {
  try {
    await refreshPatientsApi();
    render();
  } catch {
    // Refresco liviano de pacientes; si falla se mantiene la lista ya cargada.
  }
}

function setupApiAutoRefresh() {
  if (!API_ENABLED) return;
  window.addEventListener("focus", () => {
    if (shouldAutoRefreshApi()) { refreshActiveViewApi(); refreshPatientsThenRender(); }
  });
  document.addEventListener("visibilitychange", () => {
    if (shouldAutoRefreshApi()) { refreshActiveViewApi(); refreshPatientsThenRender(); }
  });
  setInterval(() => {
    if (shouldAutoRefreshApi()) { refreshActiveViewApi(); refreshPatientsThenRender(); }
  }, 30000);
  setInterval(() => {
    if (shouldFastRefreshCriticalApi()) refreshActiveViewApi();
  }, 5000);
}

async function savePatientApi(patient) {
  if (!API_ENABLED || !apiToken) return;
  const payload = {
    id: patient.id,
    dni: patient.dni,
    name: patient.name,
    phone: patient.phone,
    birthDate: patient.birthDate || "",
    doctor: patient.doctor,
    mainTreatment: patient.mainTreatment,
    status: patient.status || "NUEVO",
    notes: patient.notes,
    hideFromReceptionNew: Boolean(patient.hideFromReceptionNew),
    presupuesto: patient.presupuesto || null,
    historiaHora: patient.historiaHora || "",
    address: patient.address || "",
    sexo: patient.sexo || "",
    birthPlace: patient.birthPlace || "",
    origin: patient.origin || "",
    education: patient.education || "",
    maritalStatus: patient.maritalStatus || "",
    occupation: patient.occupation || "",
    travels: patient.travels || "",
    emergencyContact: patient.emergencyContact || "",
    chiefComplaint: patient.chiefComplaint || "",
    companion: patient.companion || "",
    allergies: patient.allergies || "",
    medications: patient.medications || "",
    personalHistory: patient.personalHistory || "",
    familyHistory: patient.familyHistory || "",
    currentIllness: patient.currentIllness || "",
    illnessTime: patient.illnessTime || "",
    symptoms: patient.symptoms || "",
    anamnesis: patient.anamnesis || "",
    biologicalFunctions: patient.biologicalFunctions || "",
    guardianName: patient.guardianName || "",
    guardianDni: patient.guardianDni || "",
    guardianRelation: patient.guardianRelation || "",
    guardianPhone: patient.guardianPhone || "",
    guardianAddress: patient.guardianAddress || "",
    hojas: Object.fromEntries(CAMPOS_DE_LAS_HOJAS.filter((campo) => patient[campo] !== undefined).map((campo) => [campo, patient[campo]])),
  };
  const result = await apiFetch("/api/patients", { method: "POST", body: JSON.stringify(payload) });
  if (result.id) patient.id = result.id;
}

async function saveProformaApi(proforma) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/proformas", { method: "POST", body: JSON.stringify(proforma) });
}


async function saveConsentimientoApi(consentimiento) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/consentimientos", { method: "POST", body: JSON.stringify(consentimiento) });
}


async function deleteProformaApi(id, patientId) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/proformas", { method: "POST", body: JSON.stringify({ id, patientId, borrar: true }) });
}


async function refreshPatientsApi() {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/patients");
  if (Array.isArray(result.patients)) {
    state.patients = result.patients.map(mapApiPatient);
  }
  if (Array.isArray(result.deletedPatients)) state.deletedPatients = result.deletedPatients;
}

async function deletePatientApi(id) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/patients", { method: "POST", body: JSON.stringify({ id, delete: true }) });
}

async function hideReceptionNewPatientApi(id) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/patients", { method: "POST", body: JSON.stringify({ id, hideReceptionNew: true }) });
}

async function saveAppointmentApi(appointment) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/appointments", { method: "POST", body: JSON.stringify(appointment) });
  if (result.id) appointment.id = result.id;
}

async function deleteAppointmentApi(id) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/appointments", { method: "POST", body: JSON.stringify({ id, delete: true }) });
}

async function saveClinicalHistoryApi(entry) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/clinical-history", { method: "POST", body: JSON.stringify(entry) });
  if (result.id) entry.id = result.id;
}

async function saveReceivableApi(entry, options = {}) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/receivables", { method: "POST", body: JSON.stringify({ ...entry, ...options }) });
  if (result.id) entry.id = result.id;
}

async function deleteReceivableApi(id) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/receivables", { method: "POST", body: JSON.stringify({ id, delete: true }) });
}

/* Corrige solo quien atendio en un cobro ya guardado. Se uso para cuadrar
   octubre, cuando el formulario dejaba el nombre del cobro anterior. */
async function corregirDoctorDelCobro(id, attendedBy) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/payments", { method: "POST", body: JSON.stringify({ id, attendedBy, soloAtendio: true }) });
  const pago = state.payments.find((item) => item.id === id);
  if (pago) pago.attendedBy = attendedBy;
}
window.corregirDoctorDelCobro = corregirDoctorDelCobro;

async function saveTreatmentApi(treatment) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/treatments", { method: "POST", body: JSON.stringify(treatment) });
  if (result.id) treatment.id = result.id;
}

async function saveOdontogramApi(record) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/odontogram", { method: "POST", body: JSON.stringify(record) });
  if (result.id) record.id = result.id;
}

async function saveOdontogramSnapshotApi(copia) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/odontogram-snapshots", { method: "POST", body: JSON.stringify(copia) });
  if (result.id) copia.id = result.id;
}

async function savePaymentApi(payment) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/payments", { method: "POST", body: JSON.stringify(payment) });
  if (result.id) payment.id = result.id;
  applyInventoryApiPayload(result);
}

async function saveElectronicReceiptApi(receipt) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/electronic-receipts", { method: "POST", body: JSON.stringify(receipt) });
  if (result.id) receipt.id = result.id;
  // con la facturacion encendida el correlativo lo asigna el servidor
  if (result.series) receipt.series = result.series;
  if (Number(result.number) > 0) receipt.number = Number(result.number);
}

async function refreshSunatStatus() {
  if (!API_ENABLED || !apiToken) return sunatStatus;
  try {
    const estado = await apiFetch("/api/sunat/estado");
    if (estado) sunatStatus = { ...sunatStatus, ...estado };
  } catch {
    // si no se puede preguntar, la pantalla sigue mostrando lo ultimo que supo
  }
  return sunatStatus;
}

async function refreshElectronicReceiptsApi() {
  if (!API_ENABLED || !apiToken) return;
  const payload = await apiFetch("/api/electronic-receipts");
  state.electronicReceipts = (payload.electronicReceipts || []).map(mapApiElectronicReceipt);
}

async function emitReceiptToSunatApi(id) {
  return apiFetch("/api/sunat/emitir", { method: "POST", body: JSON.stringify({ id }) });
}

async function sendSunatSummaryApi(fecha) {
  return apiFetch("/api/sunat/resumen", { method: "POST", body: JSON.stringify({ fecha }) });
}

async function checkSunatSummariesApi() {
  return apiFetch("/api/sunat/revisar", { method: "POST", body: JSON.stringify({}) });
}

async function deletePaymentApi(id) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/payments", { method: "POST", body: JSON.stringify({ id, delete: true }) });
  applyInventoryApiPayload(result);
}

function applyInventoryApiPayload(result) {
  if (Array.isArray(result?.inventoryProducts)) state.inventoryProducts = result.inventoryProducts.map(mapApiInventoryProduct);
  if (Array.isArray(result?.inventoryMovements)) state.inventoryMovements = result.inventoryMovements.map(mapApiInventoryMovement);
}

async function saveInventoryProductApi(product) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/inventory-products", { method: "POST", body: JSON.stringify(product) });
  if (result.id) product.id = result.id;
  applyInventoryApiPayload(result);
}

async function saveInventoryMovementApi(movement) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/inventory-movements", { method: "POST", body: JSON.stringify(movement) });
  if (result.id) movement.id = result.id;
  applyInventoryApiPayload(result);
}

async function saveExpenseApi(expense) {
  if (!API_ENABLED || !apiToken) return;
  /* Sin tipo no se manda la clave: asi el servidor conserva el que el egreso
     ya tuviera (otro equipo pudo clasificarlo mientras tanto). */
  const { tipo, ...resto } = expense;
  const result = await apiFetch("/api/expenses", { method: "POST", body: JSON.stringify(tipo ? expense : resto) });
  if (result.id) expense.id = result.id;
}

async function deleteExpenseApi(id) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/expenses", { method: "POST", body: JSON.stringify({ id, delete: true }) });
}

async function savePettyCashApi(date, amount) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/petty-cash", { method: "POST", body: JSON.stringify({ date, amount }) });
}

async function saveConfigApi(values) {
  if (!API_ENABLED || !apiToken || !Object.keys(values).length) return;
  await apiFetch("/api/config", { method: "POST", body: JSON.stringify(values) });
}

/* Borrar un usuario es quitarle la cuenta, no su rastro: su nombre se queda
   escrito en las atenciones que firmo y en el registro de accesos, porque eso
   ya ocurrio. Lo que se va es la llave para entrar. */
async function deleteUserApi(id) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/users", { method: "POST", body: JSON.stringify({ id, delete: true }) });
}


async function saveUserApi(user) {
  if (!API_ENABLED || !apiToken) return;
  const payload = {
    id: user.id,
    name: user.name,
    username: user.username,
    password: user.password,
    role: user.role,
    active: user.active,
    cop: user.cop || "",
    sello: user.sello || ""
  };
  const result = await apiFetch("/api/users", { method: "POST", body: JSON.stringify(payload) });
  if (result.id) user.id = result.id;
}

async function resetOperationalApi() {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/reset-operational", { method: "POST", body: JSON.stringify({}) });
}

async function openCashApi(session) {
  if (!API_ENABLED || !apiToken) return;
  const result = await apiFetch("/api/cash/open", { method: "POST", body: JSON.stringify(session) });
  if (result.id) session.id = result.id;
}

async function closeCashApi(payload) {
  if (!API_ENABLED || !apiToken) return null;
  return apiFetch("/api/cash/close", { method: "POST", body: JSON.stringify(payload) });
}

async function reopenCashApi(id) {
  if (!API_ENABLED || !apiToken) return null;
  return apiFetch("/api/cash/reopen", { method: "POST", body: JSON.stringify({ id }) });
}

function blankStateFromCurrent() {
  return normalizeState({
    ...structuredClone(seedData),
    config: {
      ...state.config,
      generalCashOpening: 0,
      generalBankOpening: 0,
      generalUtilityOpening: 0
    },
    services: structuredClone(state.services.length ? state.services : seedData.services),
    users: structuredClone(state.users.length ? state.users : seedData.users),
    patients: [],
    appointments: [],
    treatments: [],
    payments: [],
    electronicReceipts: [],
    inventoryProducts: [],
    inventoryMovements: [],
    clinicalHistory: [],
    odontogram: [],
    odontogramSnapshots: [],
    proformas: [],
    consentimientos: [],
    listaDePrecios: [],
    cashSessions: [],
    dailyClosures: [],
    expenses: [],
    pettyCashAllocations: []
  });
}

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function appointmentId() {
  return `CI-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

function money(value) {
  return `S/ ${Number(value || 0).toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function todayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysISO(date, days) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  parsed.setDate(parsed.getDate() + days);
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function utcTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

function activeOpenCashSession() {
  return state.cashSessions
    .filter((session) => !session.closedAt)
    .sort((a, b) => String(a.openedAt || "").localeCompare(String(b.openedAt || "")))[0];
}

function operatingDate() {
  const openSession = activeOpenCashSession();
  return openSession?.date || todayISO();
}

function cashOperationDates(date = operatingDate()) {
  const dates = [date];
  const realDate = todayISO();
  const utcDate = utcTodayISO();
  const hasOpenSession = state.cashSessions.some((session) => session.date === date && !session.closedAt);
  if (hasOpenSession && realDate !== date) dates.push(realDate);
  if (hasOpenSession && utcDate !== date) dates.push(utcDate);
  return [...new Set(dates)];
}

function formatDate(date) {
  if (!date) return "";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
}

function reminderDateLabel(date) {
  if (!date) return "";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
}

function reminderTimeLabel(time) {
  if (!time) return "";
  const [hourText, minuteText = "00"] = String(time).split(":");
  const hour = Number(hourText);
  if (Number.isNaN(hour)) return time;
  const suffix = hour >= 12 ? "p. m." : "a. m.";
  const displayHour = hour % 12 || 12;
  return `${String(displayHour).padStart(2, "0")}:${minuteText.padStart(2, "0")} ${suffix}`;
}

/* La hora como se lee en las tarjetas de Recordatorios: "5:00 p. m." y no
   "05:00 p. m.". Con el cero, "Enviado 05:00 p. m. · Confirmó 09:32 p. m." no
   entraba en un renglon. El texto del recordatorio que se manda a mano usa la
   otra y se queda como esta. */
function horaDeTarjeta(time) {
  return reminderTimeLabel(time).replace(/^0/, "");
}

function politeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

function reminderClinicName(name) {
  return String(name || "CM Odontología Estética")
    .replace(/Odontologia/g, "Odontología")
    .replace(/Estetica/g, "Estética");
}

function friendlyName(name) {
  return String(name || "").toLowerCase().replace(/\b[\p{L}]/gu, (letter) => letter.toUpperCase());
}

function appointmentDayPhrase(date) {
  const target = new Date(`${date}T00:00:00`);
  const today = new Date(`${todayISO()}T00:00:00`);
  if (Number.isNaN(target.getTime())) return `el ${formatDate(date)}`;
  const diffDays = Math.round((target - today) / 86400000);
  const label = reminderDateLabel(date);
  return diffDays === 1 ? `mañana ${label}` : `el ${label}`;
}

function appointmentReminderMessage(appointment, patient) {
  const patientName = friendlyName(patient?.name || "");
  const clinicName = reminderClinicName(state.config.clinicName);
  const service = appointment.service || "su cita";
  const dayPhrase = appointmentDayPhrase(appointment.date);
  const hour = reminderTimeLabel(appointment.time);
  return `${politeGreeting()} *${patientName}*, te saludamos del consultorio odontológico *${clinicName}*, para hacerte recordar que ${dayPhrase} tienes ${service} a las ${hour}. Agradeceríamos tu confirmación por favor.`;
}

function ageFromBirthDate(birthDate, referenceDate = todayISO()) {
  if (!birthDate) return null;
  const birth = new Date(`${birthDate}T00:00:00`);
  const reference = new Date(`${referenceDate}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || birth > reference) return null;
  let age = reference.getFullYear() - birth.getFullYear();
  const hadBirthday = reference.getMonth() > birth.getMonth() || (reference.getMonth() === birth.getMonth() && reference.getDate() >= birth.getDate());
  if (!hadBirthday) age -= 1;
  return age;
}

function patientAgeText(patient, referenceDate = todayISO()) {
  const age = ageFromBirthDate(patient?.birthDate, referenceDate);
  return age === null ? "" : `${age} años`;
}

function validISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return false;
  const parsed = new Date(`${value}T00:00:00`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validatePatientData(data) {
  const errors = [];
  const dni = String(data.dni || "").trim();
  const phone = String(data.phone || "").trim();
  const name = String(data.name || "").trim().replace(/\s+/g, " ");
  const birthDate = String(data.birthDate || "").trim();
  if (!/^\d{8}$/.test(dni)) errors.push("El DNI debe tener exactamente 8 digitos.");
  if (!/^9\d{8}$/.test(phone)) errors.push("El celular debe tener 9 digitos y empezar con 9.");
  if (!name || name.split(" ").filter(Boolean).length < 2) errors.push("Ingresa nombres y apellidos completos del paciente.");
  if (!/^[A-ZÁÉÍÓÚÜÑ ]+$/i.test(name)) errors.push("El nombre solo debe contener letras y espacios.");
  if (!validISODate(birthDate)) errors.push("Ingresa una fecha de nacimiento válida.");
  else {
    const age = ageFromBirthDate(birthDate);
    if (age === null) errors.push("La fecha de nacimiento no puede ser futura.");
    else if (age > 120) errors.push("La fecha de nacimiento no parece correcta. Verifica el anio.");
  }
  return { errors, values: { dni, phone, name, birthDate } };
}

function patientAgeGroup(patient, referenceDate = todayISO()) {
  const age = ageFromBirthDate(patient?.birthDate, referenceDate);
  if (age === null) return "Sin fecha";
  if (age <= 12) return "Ninos 0-12";
  if (age <= 17) return "Adolescentes 13-17";
  if (age <= 29) return "Jovenes 18-29";
  if (age <= 59) return "Adultos 30-59";
  return "Adultos mayores 60+";
}

/* Si no esta entre los pacientes se busca entre los eliminados que dejaron
   pagos: de ellos queda el nombre y el DNI, para que la caja siga diciendo de
   quien fue cada cobro. No vuelven a salir en ninguna lista de pacientes. */
function patientById(id) {
  return state.patients.find((patient) => patient.id === id)
    || (state.deletedPatients || []).find((patient) => patient.id === id);
}

function serviceByName(name) {
  return state.services.find((service) => service.name === name);
}

function inventoryProductById(id) {
  return state.inventoryProducts.find((product) => product.id === id);
}

function activeInventoryProducts() {
  return state.inventoryProducts
    .filter((product) => product.active !== false)
    .slice()
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
}

function paymentProductTotal() {
  return selectedProductSaleItems.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0), 0);
}

function productSaleDescription(items = selectedProductSaleItems) {
  return items
    .filter((item) => Number(item.quantity || 0) > 0)
    .map((item) => `${Number(item.quantity || 0)} ${item.name}`)
    .join(", ");
}

function buildPaymentReceiptText(receipt, appointment, productItems = []) {
  const parts = [];
  const receiptText = String(receipt || "").trim();
  if (receiptText) parts.push(receiptText);
  else if (appointment) parts.push(`Cita del dia: ${appointment.service || "Servicio"}`);
  const products = productSaleDescription(productItems);
  if (products) parts.push(`Productos: ${products}`);
  return parts.join(" | ");
}

function treatmentById(id) {
  return state.treatments.find((treatment) => treatment.id === id);
}

function minutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function timeFromMinutes(total) {
  const hour = Math.floor(total / 60).toString().padStart(2, "0");
  const minute = (total % 60).toString().padStart(2, "0");
  return `${hour}:${minute}`;
}

function agendaTimeLabel(time) {
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  const displayHour = hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${minute}`;
}

function agendaTimesForDay(date, start, end) {
  const interval = Number(state.config.interval || 30);
  const lunchStart = minutes(state.config.lunchStart || "13:00");
  const lunchEnd = minutes(state.config.lunchEnd || "15:00");
  const times = [];
  for (let cursor = start; cursor < end; cursor += interval) {
    const isLunch = cursor >= lunchStart && cursor < lunchEnd;
    if (!isLunch || cursor % 60 === 0) times.push(timeFromMinutes(cursor));
  }
  if (dayOfWeek(date) === 6 && end === lunchStart) {
    const closingTime = timeFromMinutes(end);
    if (!times.includes(closingTime)) times.push(closingTime);
  }
  state.appointments
    .filter((appointment) => appointment.date === date)
    .forEach((appointment) => {
      if (!times.includes(appointment.time)) times.push(appointment.time);
    });
  return times.sort((a, b) => minutes(a) - minutes(b));
}

function dayOfWeek(date) {
  return new Date(`${date}T00:00:00`).getDay();
}

function businessDayInfo(date) {
  const day = dayOfWeek(date);
  if (day === 0) return { open: false, start: null, end: null, message: "Domingo no laborable" };
  const start = minutes(state.config.start);
  const normalEnd = minutes(state.config.end);
  const end = day === 6 ? Math.min(normalEnd, minutes("13:00")) : normalEnd;
  return {
    open: start < end,
    start,
    end,
    message: day === 6 ? "Sábado: atención hasta la 1:00 p.m." : ""
  };
}

function appointmentAvailabilityError(candidate) {
  const day = dayOfWeek(candidate.date);
  const info = businessDayInfo(candidate.date);
  if (!info.open) return "No hay atención los domingos. Selecciona otra fecha.";
  const appointmentStart = minutes(candidate.time);
  const service = serviceByName(candidate.service);
  const appointmentEnd = appointmentStart + Number(candidate.duration || service?.duration || state.config.interval);
  const lunchStart = minutes(state.config.lunchStart);
  const lunchEnd = minutes(state.config.lunchEnd);
  if (day === 6) {
    if (appointmentStart < info.start || appointmentStart > info.end) {
      return info.message || `La atención solo está disponible de ${timeFromMinutes(info.start)} a ${timeFromMinutes(info.end)}.`;
    }
    return "";
  }
  if (appointmentStart < info.start || appointmentEnd > info.end) {
    return info.message || `La atención solo está disponible de ${timeFromMinutes(info.start)} a ${timeFromMinutes(info.end)}.`;
  }
  if (appointmentStart < lunchEnd && appointmentEnd > lunchStart) {
    return `No hay atención de ${agendaTimeLabel(state.config.lunchStart)} a ${agendaTimeLabel(state.config.lunchEnd)} por horario de almuerzo.`;
  }
  return "";
}

function patientDebt(patientId) {
  const budget = state.treatments.filter((t) => t.patientId === patientId).reduce((sum, t) => sum + Number(t.budget || 0), 0);
  const historyDebt = state.clinicalHistory.filter((h) => h.patientId === patientId).reduce((sum, h) => sum + historyBalance(h.id), 0);
  const treatmentPaid = state.payments.filter((p) => p.patientId === patientId && !p.historyId && !isAgendaPayment(p)).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  return Math.max(0, budget - treatmentPaid) + historyDebt;
}

function isAgendaPayment(payment) {
  return Boolean(payment?.appointmentId || String(payment?.receipt || "").startsWith("Cita del dia:"));
}

function historyById(id) {
  return state.clinicalHistory.find((entry) => entry.id === id);
}

function historyPaid(historyId) {
  return state.payments
    .filter((payment) => payment.historyId === historyId)
    // lo descontado del tratamiento tambien cubre la atencion, aunque no sea dinero
    .reduce((sum, payment) => sum + Math.max(0, Number(payment.amount || 0) - Number(payment.productAmount || 0) - Number(payment.extrasAmount || 0)) + Number(payment.descontado || 0), 0);
}

function historyBalance(historyId) {
  const entry = historyById(historyId);
  if (!entry) return 0;
  return Math.max(0, Number(entry.agreedPrice || 0) - historyPaid(historyId));
}

/* Tratamiento con costo total. La nota clinica solo lo crea -plan y costo
   total- y el dinero se maneja en Pagos y caja, como una cuenta con dos
   movimientos:
   - Pagado: cobros con treatmentId que entran a caja con su boleta.
   - Usado: lo que recepcion descuenta en cada control. No es dinero que entra:
     se guarda como un movimiento de S/ 0 que lleva aparte lo descontado, asi
     ninguna suma de caja ni de reportes lo cuenta.
   Reemplaza a la pantalla Tratamientos, donde ningun pago podia asignarse y lo
   pagado siempre marcaba S/ 0. */
const DESCUENTO_TRATAMIENTO = "DESCUENTO_TRATAMIENTO";

function esDescuentoDeTratamiento(payment) {
  return payment?.tipo === DESCUENTO_TRATAMIENTO;
}

/* Una ficha que solo lleva una deuda de Cuentas por cobrar no es una atencion:
   la crea ese modulo con el motivo "Cuenta por cobrar" y nada clinico escrito. */
function esSoloDeuda(entry) {
  if (!entry) return false;
  const vacio = (valor) => !String(valor || "").trim();
  return String(entry.reason || "").trim() === "Cuenta por cobrar"
    && vacio(entry.anamnesis) && vacio(entry.exam) && vacio(entry.diagnosis)
    && vacio(entry.plan) && vacio(entry.procedure) && vacio(entry.instructions);
}

function esTratamiento(entry) {
  return Boolean(entry && !esSoloDeuda(entry) && String(entry.plan || "").trim() && Number(entry.planBudget || 0) > 0);
}

function avanceDelTratamiento(tratamiento) {
  const movimientos = state.payments.filter((payment) => payment.treatmentId && payment.treatmentId === tratamiento.id);
  const pagado = movimientos
    .filter((payment) => !esDescuentoDeTratamiento(payment))
    .reduce((suma, payment) => suma + Math.max(0, Number(payment.amount || 0) - Number(payment.productAmount || 0) - Number(payment.extrasAmount || 0)), 0);
  const usado = movimientos
    .filter(esDescuentoDeTratamiento)
    .reduce((suma, payment) => suma + Number(payment.descontado || 0), 0);
  const presupuesto = Number(tratamiento.planBudget || 0);
  return {
    presupuesto,
    pagado,
    usado,
    porPagar: Math.max(0, presupuesto - pagado),
    disponible: Math.max(0, pagado - usado),
    terminado: presupuesto > 0 && usado >= presupuesto
  };
}

function tratamientosDelPaciente(patientId) {
  return state.clinicalHistory
    .filter((entry) => entry.patientId === patientId && esTratamiento(entry))
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .map((entry) => ({ entry, ...avanceDelTratamiento(entry) }));
}

function tratamientoPorId(id) {
  const entry = historyById(id);
  return esTratamiento(entry) ? { entry, ...avanceDelTratamiento(entry) } : null;
}

// el tratamiento mas reciente que todavia tiene dinero pagado sin usar
function tratamientoParaDescontar(patientId) {
  return tratamientosDelPaciente(patientId).find((t) => t.disponible > 0) || null;
}

function descripcionDelTratamiento(payment) {
  const entry = payment?.treatmentId ? historyById(payment.treatmentId) : null;
  return entry?.plan ? `Tratamiento de ${entry.plan}` : "";
}

function pendingHistories() {
  return state.clinicalHistory.filter((entry) => entry.attended && historyBalance(entry.id) > 0);
}

function pendingCashHistories() {
  return pendingHistories().filter((entry) => !entry.creditPending || entry.id === forcedPaymentHistoryId);
}

function receivableEntries() {
  return pendingHistories()
    .filter((entry) => entry.creditPending)
    .map((entry) => ({
      entry,
      patient: patientById(entry.patientId),
      balance: historyBalance(entry.id),
      dueDate: entry.creditDueDate || entry.date
    }))
    .sort((a, b) => `${a.dueDate} ${a.patient?.name || ""}`.localeCompare(`${b.dueDate} ${b.patient?.name || ""}`));
}

/* Las deudas del paciente elegido que este cobro NO incluye: las de Cuentas
   por cobrar, menos la que se este cobrando ahora mismo, que es la que marca
   la lista «Atención pendiente». Cobrando la cita del dia no se descuenta
   ninguna: ahi la lista no elige deudas. */
function deudasFueraDeEsteCobro(seleccion) {
  if (!seleccion || esVentaDeMostrador(seleccion)) return [];
  const paciente = patientIdFromPaymentSelection(seleccion);
  const enCobro = String(seleccion).startsWith("appt:") ? "" : String($('#paymentForm select[name="historyId"]')?.value || "");
  return receivableEntries()
    .filter((item) => item.entry.patientId === paciente && item.entry.id !== enCobro)
    .sort((a, b) => String(a.entry.date).localeCompare(String(b.entry.date)));
}

/* La ventana de aviso de deuda. Salta al elegir al paciente y, si nadie la
   vio, al guardar. Devuelve lo que se eligio:
     "cobrar:<id>"  cobrar esa deuda (la trae al formulario)
     "seguir"       seguir con el cobro que se estaba haciendo
     "revisar"      (solo al guardar) volver al formulario sin guardar
   Lleva la clase ui-dialogo para verse como las demas ventanas del sistema. */
function avisarDeudaDelCobro(seleccion, { alGuardar = false, monto = 0 } = {}) {
  const deudas = deudasFueraDeEsteCobro(seleccion);
  if (!deudas.length) return Promise.resolve("seguir");
  const paciente = patientById(patientIdFromPaymentSelection(seleccion));
  const total = deudas.reduce((suma, item) => suma + item.balance, 0);
  const una = deudas.length === 1;
  const hoy = todayISO();
  const filas = deudas.map(({ entry, balance, dueDate }) => {
    const vence = dueDate && dueDate !== entry.date ? ` · ${dueDate < hoy ? "venció" : "vence"} el ${formatDate(dueDate)}` : "";
    return `<li>
      <span>${escapeHtml(String(entry.reason || "").trim() || "Atención")}<small>${formatDate(entry.date)}${vence}</small></span>
      <b>${money(balance)}</b>
      ${una || alGuardar ? "" : `<button type="button" data-cobrar="${escapeHtml(entry.id)}">Cobrar</button>`}
    </li>`;
  }).join("");
  const nota = alGuardar
    ? `Este pago de ${money(monto)} no incluye ${una ? "esa deuda, que seguirá pendiente" : "esas deudas, que seguirán pendientes"}.`
    : `El cobro de hoy no ${una ? "la" : "las"} incluye: se cobra${una ? "" : "n"} aparte.`;
  const botones = alGuardar
    ? `<button type="button" class="ghost ui-dialogo-boton" value="revisar">Revisar</button>
       <button type="button" class="primary ui-dialogo-boton" value="seguir">Guardar este pago</button>`
    : `<button type="button" class="ghost ui-dialogo-boton" value="seguir">Seguir con este cobro</button>
       ${una ? `<button type="button" class="primary ui-dialogo-boton" value="cobrar:${escapeHtml(deudas[0].entry.id)}">Cobrar la deuda</button>` : ""}`;
  return new Promise((resolver) => {
    const dlg = document.createElement("dialog");
    dlg.className = "ui-dialogo aviso-deuda";
    dlg.innerHTML = `
      <div class="ui-dialogo-caja">
        <div class="ui-dialogo-cabeza">
          <span class="ui-dialogo-icono" aria-hidden="true"></span>
          <h2 class="ui-dialogo-titulo">${una ? "Tiene una deuda pendiente" : `Tiene ${deudas.length} deudas pendientes`}</h2>
        </div>
        <p class="ui-dialogo-texto"><strong>${escapeHtml(paciente?.name || "El paciente")}</strong> debe <strong>${money(total)}</strong> en Cuentas por cobrar.</p>
        <ul class="aviso-deuda-lista">${filas}</ul>
        <p class="aviso-deuda-nota">${nota}</p>
        <menu class="ui-dialogo-botones">${botones}</menu>
      </div>`;
    let resuelto = false;
    const terminar = (valor) => {
      if (resuelto) return;
      resuelto = true;
      dlg.close();
      dlg.remove();
      resolver(valor);
    };
    dlg.addEventListener("click", (event) => {
      const fila = event.target.closest("[data-cobrar]");
      if (fila) return terminar(`cobrar:${fila.dataset.cobrar}`);
      const boton = event.target.closest(".ui-dialogo-boton");
      if (boton) terminar(boton.value);
    });
    // Esc no decide nada por nadie: es «seguir» al elegir y «revisar» al guardar
    dlg.addEventListener("cancel", (event) => { event.preventDefault(); terminar(alGuardar ? "revisar" : "seguir"); });
    document.body.appendChild(dlg);
    dlg.showModal();
    setTimeout(() => dlg.querySelector(".primary.ui-dialogo-boton, .ui-dialogo-boton")?.focus(), 30);
  });
}

function pendingPatientIds() {
  return [...new Set(pendingCashHistories().map((entry) => entry.patientId))];
}

function pendingCashDebtForPatient(patientId) {
  return pendingCashHistories()
    .filter((entry) => entry.patientId === patientId)
    .reduce((sum, entry) => sum + historyBalance(entry.id), 0);
}

function pendingCashDebtTotal() {
  return pendingCashHistories().reduce((sum, entry) => sum + historyBalance(entry.id), 0);
}

function cashSessionToday() {
  return activeOpenCashSession();
}

/* La caja que se puede reabrir: la ultima, si ya se cerro y no hay otra
   abierta. Puede ser la de hoy o la del dia anterior -se cerro el sabado y el
   lunes se recuerda un pago-; en cuanto se abre la caja siguiente, la anterior
   ya no se reabre. Es la misma regla que aplica el servidor en
   /api/cash/reopen. */
function cajaQueSePuedeReabrir() {
  if (activeOpenCashSession()) return null;
  const ultima = [...state.cashSessions].sort((a, b) =>
    String(b.date || "").localeCompare(String(a.date || "")) ||
    String(b.openedAt || "").localeCompare(String(a.openedAt || "")))[0];
  return ultima?.closedAt ? ultima : null;
}

/* La caja de hoy, ya cerrada. Mientras exista no se abre otra: una caja por
   dia. Lo que cabe es reabrirla (administrador o doctor). */
function cajaDeHoyCerrada() {
  const ultima = cajaQueSePuedeReabrir();
  return ultima && ultima.date === todayISO() ? ultima : null;
}

function cashSessionsToday() {
  return state.cashSessions.filter((session) => session.date === operatingDate());
}

function cashViewDate() {
  return selectedCashViewDate || operatingDate();
}

function cashSessionForDate(date) {
  const active = activeOpenCashSession();
  if (active && active.date !== date) {
    return state.cashSessions
      .filter((session) => session.date === date && session.closedAt)
      .sort((a, b) => String(b.openedAt || "").localeCompare(String(a.openedAt || "")))[0];
  }
  return state.cashSessions
    .filter((session) => session.date === date)
    .sort((a, b) => String(b.openedAt || "").localeCompare(String(a.openedAt || "")))[0];
}

function pettyCashAllocation(date = todayISO()) {
  return state.pettyCashAllocations.find((item) => item.date === date);
}

function pettyCashAmount(date = todayISO()) {
  return Number(pettyCashAllocation(date)?.amount || 0);
}

function setPettyCashAllocation(date, amount) {
  const existing = pettyCashAllocation(date);
  if (existing) existing.amount = Number(amount || 0);
  else state.pettyCashAllocations.push({ id: uid("petty"), date, amount: Number(amount || 0) });
}

function pettyCashDeliveredTotal(month = null, fromDate = null) {
  const dates = [...new Set([
    ...state.pettyCashAllocations.map((item) => item.date),
    ...state.cashSessions.map((session) => session.date)
  ])].filter((date) => (!month || String(date || "").startsWith(month)) && (!fromDate || String(date || "") >= fromDate));
  return dates.reduce((sum, date) => sum + pettyCashDeliveredForDate(date), 0);
}

function pettyCashDeliveredForDate(date) {
  const session = state.cashSessions.filter((item) => item.date === date).slice(-1)[0];
  if (session?.closedAt) return 0;
  return Number(session?.openingCash ?? pettyCashAmount(date) ?? 0);
}

const paymentSplitFields = [
  { method: "EFECTIVO", key: "cashAmount", label: "Efectivo" },
  { method: "YAPE", key: "yapeAmount", label: "Yape" },
  { method: "PLIN", key: "plinAmount", label: "Plin" },
  { method: "TARJETA", key: "cardAmount", label: "Tarjeta" },
  { method: "TRANSFERENCIA", key: "transferAmount", label: "Transferencia" }
];

function cents(value) {
  return Math.round(Number(value || 0) * 100);
}

function paymentSplit(payment) {
  const amount = Number(payment.amount || 0);
  const split = paymentSplitFields.reduce((result, field) => {
    result[field.method] = Number(payment[field.key] || 0);
    return result;
  }, {});
  const explicitSplit = paymentSplitFields.some((field) => Number(payment[field.key] || 0) > 0);
  const method = String(payment.method || "").toUpperCase();
  if (explicitSplit || method === "MIXTO") return split;
  if (Object.prototype.hasOwnProperty.call(split, method)) split[method] = amount;
  return split;
}

function paymentAmountForMethods(payment, methods) {
  const split = paymentSplit(payment);
  return methods
    .map((method) => String(method || "").toUpperCase())
    .reduce((sum, method) => sum + Number(split[method] || 0), 0);
}

function paymentMethodLabel(payment) {
  const method = String(payment.method || "").toUpperCase();
  if (method !== "MIXTO") return payment.method || "";
  const split = paymentSplit(payment);
  const walletAmount = Number(split.YAPE || 0) + Number(split.PLIN || 0) + Number(split.TRANSFERENCIA || 0);
  const parts = [
    Number(split.EFECTIVO || 0) > 0 ? `Efectivo ${money(split.EFECTIVO)}` : "",
    walletAmount > 0 ? `Yape/Plin/Transf. ${money(walletAmount)}` : "",
    Number(split.TARJETA || 0) > 0 ? `Tarjeta ${money(split.TARJETA)}` : ""
  ].filter(Boolean);
  return parts.length ? `MIXTO (${parts.join(" + ")})` : "MIXTO";
}

function receiptFullNumber(receipt) {
  return `${receipt.series}-${Number(receipt.number || 0)}`;
}

function nextReceiptNumber(type) {
  const isInvoice = type === "FACTURA";
  const series = isInvoice ? state.config.receiptSeriesFactura : state.config.receiptSeriesBoleta;
  const start = Number(isInvoice ? state.config.receiptStartFactura : state.config.receiptStartBoleta) || 1;
  const used = state.electronicReceipts
    .filter((receipt) => receipt.type === type && receipt.series === series)
    .map((receipt) => Number(receipt.number || 0));
  return Math.max(start - 1, ...used) + 1;
}

function receiptSeriesForType(type) {
  return type === "FACTURA" ? state.config.receiptSeriesFactura : state.config.receiptSeriesBoleta;
}

function paymentCashPortion(payment) {
  const method = String(payment?.method || "").toUpperCase();
  if (method === "MIXTO") return Number(payment?.cashAmount || 0);
  return method === "EFECTIVO" ? Number(payment?.amount || 0) : 0;
}

function incomeForDate(date, method = null) {
  return state.payments
    .filter((payment) => payment.date === date)
    .reduce((sum, payment) => sum + (method ? paymentAmountForMethods(payment, [method]) : Number(payment.amount || 0)), 0);
}

function openIncomeForDate(date, method = null) {
  return openPaymentsForDate(date)
    .reduce((sum, payment) => sum + (method ? paymentAmountForMethods(payment, [method]) : Number(payment.amount || 0)), 0);
}

function todayIncome(method = null) {
  return openIncomeForDate(operatingDate(), method);
}

function incomeByMethodsForDate(date, methods) {
  return openPaymentsForDate(date)
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, methods), 0);
}

function todayIncomeByMethods(methods) {
  return incomeByMethodsForDate(operatingDate(), methods);
}

function expenseByMethodsForDate(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return expensesForDate(date)
    .filter((expense) => expenseAffectsDaily(expense) && normalized.includes(String(expense.method || "").toUpperCase()))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function operationalExpenseByMethodsForDate(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return expensesForDate(date)
    .filter((expense) =>
      expenseAffectsDaily(expense) &&
      normalized.includes(String(expense.method || "").toUpperCase())
    )
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function generalCashExpenseByMethodsForDate(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return expensesForDate(date)
    .filter((expense) =>
      isGeneralCashExpense(expense) &&
      normalized.includes(String(expense.method || "").toUpperCase())
    )
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function totalExpenseByMethodsForDate(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return expensesForDate(date)
    .filter((expense) => normalized.includes(String(expense.method || "").toUpperCase()))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function cashBoxDetailExpenseByMethodsForDate(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return expensesForDate(date)
    .filter((expense) =>
      normalized.includes(String(expense.method || "").toUpperCase()) &&
      !isUtilityContribution(expense) &&
      !isUtilityPurchase(expense)
    )
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function todayExpenseByMethods(methods) {
  return expenseByMethodsForDate(operatingDate(), methods);
}

function expensesForDate(date) {
  return state.expenses.filter((expense) => expense.date === date);
}

function openPaymentsForDate(date) {
  const dates = cashOperationDates(date);
  return state.payments.filter((payment) => dates.includes(payment.date) && !payment.closed);
}

function openExpensesForDate(date) {
  const dates = cashOperationDates(date);
  return state.expenses.filter((expense) => dates.includes(expense.date) && !expense.closed);
}

function paymentsForCashView(date) {
  const session = cashSessionForDate(date);
  if (session && !session.closedAt) return openPaymentsForDate(date);
  return state.payments.filter((payment) => payment.date === date);
}

function expensesForCashView(date) {
  const session = cashSessionForDate(date);
  if (session && !session.closedAt) return openExpensesForDate(date);
  return expensesForDate(date);
}

function visiblePaymentsForCashView(date) {
  const dates = cashOperationDates(date);
  return state.payments.filter((payment) => dates.includes(payment.date));
}

function visibleExpensesForCashView(date) {
  const dates = cashOperationDates(date);
  return state.expenses.filter((expense) => dates.includes(expense.date));
}

function visibleIncomeForCashView(date, method = null) {
  return visiblePaymentsForCashView(date)
    .reduce((sum, payment) => sum + (method ? paymentAmountForMethods(payment, [method]) : Number(payment.amount || 0)), 0);
}

function visibleIncomeByMethodsForCashView(date, methods) {
  return visiblePaymentsForCashView(date)
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, methods), 0);
}

function visibleExpenseByMethodsForCashView(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return visibleExpensesForCashView(date)
    .filter((expense) => expenseAffectsDaily(expense) && normalized.includes(String(expense.method || "").toUpperCase()))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function visibleCashAffectingExpenseTotalForView(date) {
  return visibleExpensesForCashView(date)
    .filter((expense) => expenseAffectsDaily(expense))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function hasOnlyClosedVisibleCashMovements(date) {
  const pendingIncome = cents(incomeForCashView(date));
  const pendingExpenses = cents(cashAffectingExpenseTotalForView(date));
  const visibleIncome = cents(visibleIncomeForCashView(date));
  const visibleExpenses = cents(visibleCashAffectingExpenseTotalForView(date));
  return pendingIncome === 0 && pendingExpenses === 0 && (visibleIncome !== 0 || visibleExpenses !== 0);
}

function incomeForCashView(date, method = null) {
  return paymentsForCashView(date)
    .reduce((sum, payment) => sum + (method ? paymentAmountForMethods(payment, [method]) : Number(payment.amount || 0)), 0);
}

function incomeByMethodsForCashView(date, methods) {
  return paymentsForCashView(date)
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, methods), 0);
}

function expenseByMethodsForCashView(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return expensesForCashView(date)
    .filter((expense) => expenseAffectsDaily(expense) && normalized.includes(String(expense.method || "").toUpperCase()))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function cashAffectingExpenseTotalForView(date) {
  return expensesForCashView(date)
    .filter((expense) => expenseAffectsDaily(expense))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function expenseAffectsDaily(expense) {
  return !["CAJA_GENERAL", "UTILIDAD"].includes(expense.source);
}

function isUtilityContribution(expense) {
  return expense.category === "UTILIDAD_APORTE";
}

function isUtilityPurchase(expense) {
  return expense.category === "UTILIDAD_COMPRA";
}

function isGeneralCashExpense(expense) {
  return expense.source === "CAJA_GENERAL" && !isUtilityContribution(expense) && !isUtilityPurchase(expense);
}

/* Egresos que ya tienen su propio sitio en Caja general: el aporte y la compra
   de utilidad, el pago al personal y la comision del POS. No salen del dinero
   del dia, y verlos en Pagos y caja hacia pensar que si -de ahi venia la
   sensacion de que la compra con la utilidad se restaba dos veces-.

   Un egreso suelto marcado como caja general si se queda: la lista del dia es
   el unico lugar donde se puede ver y borrar, y esconderlo seria perderlo. */
function expenseBelongsToGeneralCashView(expense) {
  return isUtilityContribution(expense)
    || isUtilityPurchase(expense)
    || isCardFee(expense)
    || expense.category === "PERSONAL_TERCERO";
}

/* El POS deposita la venta del dia siguiente ya descontada, y la comision no es
   fija. Como el dia ya cerro y no se puede corregir el cobro, la diferencia se
   cuadra al final del mes contra lo que realmente entro a la cuenta. */
function isCardFee(expense) {
  return expense.category === "COMISION_TARJETA";
}

/* ---------- En que se fue la plata («¿En qué se fue?») ----------
   Antes el egreso solo tenia un detalle libre y Reportes juntaba todo en tres
   bolsas: no se podia saber cuanto se va en materiales y cuanto en el local.
   Son los mismos tipos del dental de EmpresaFacil (Aurea), en el idioma del
   consultorio; el dueno pidio que CM funcione igual (2026-12-22).

   El retiro del dueno va aparte a proposito: no es un gasto del negocio. */
const TIPOS_DE_GASTO = [
  { id: "MATERIALES", nombre: "Materiales e insumos", ejemplo: "resinas, anestesia, guantes, brackets", color: "#2a78d6" },
  { id: "LABORATORIO", nombre: "Laboratorio", ejemplo: "coronas, prótesis, alineadores", color: "#eb6834" },
  { id: "PERSONAL", nombre: "Personal y honorarios", ejemplo: "asistenta, doctor por porcentaje, limpieza", color: "#1baf7a" },
  { id: "LOCAL", nombre: "Local (alquiler)", ejemplo: "alquiler, vigilancia, arreglos del local", color: "#eda100" },
  { id: "SERVICIOS", nombre: "Servicios (luz, agua, internet)", ejemplo: "luz, agua, internet, teléfono, gas", color: "#0ea5b7" },
  { id: "PUBLICIDAD", nombre: "Publicidad", ejemplo: "anuncios en Facebook e Instagram, volantes, letrero", color: "#d946a8" },
  { id: "IMPUESTOS", nombre: "Impuestos", ejemplo: "SUNAT, renta, IGV, arbitrios, licencia municipal", color: "#b45309" },
  { id: "RESIDUOS_SOLIDOS", nombre: "Residuos sólidos", ejemplo: "recojo de residuos biocontaminados", color: "#65a30d" },
  { id: "EQUIPOS", nombre: "Equipos y mantenimiento", ejemplo: "compra o reparación de equipos, muebles", color: "#e87ba4" },
  { id: "OFICINA", nombre: "Oficina y otros", ejemplo: "comisión del POS, contador, movilidad, útiles", color: "#6250d6" },
  { id: "RETIRO", nombre: "Retiro del dueño", ejemplo: "plata que se lleva el dueño, gastos personales", color: "#8a8f98" }
];

function tipoDeGastoPorId(id) {
  return TIPOS_DE_GASTO.find((tipo) => tipo.id === id) || null;
}

/* Palabras que delatan el tipo. Se comparan sin tildes y por el comienzo de
   cada palabra, asi "guantes" y "guante" son lo mismo. Los tipos mas
   especificos van primero. */
const PISTAS_DE_GASTO = [
  ["LABORATORIO", ["laboratorio", "lab", "corona", "protesis", "alineador", "puente", "placa", "ferula", "carilla", "incrustacion", "tecnico dental"]],
  ["EQUIPOS", ["equipo", "compresor", "autoclave", "sillon", "unidad dental", "lampara", "rayos", "radiograf", "reparacion", "tecnico", "mueble", "computadora", "laptop", "tablet", "impresora", "ventilador", "pieza de mano", "micromotor", "turbina", "escaner", "mantenimiento"]],
  ["RESIDUOS_SOLIDOS", ["residuo", "residuos", "basura", "biocontaminado", "recojo"]],
  ["PUBLICIDAD", ["publicidad", "facebook", "instagram", "tiktok", "meta", "anuncio", "volante", "letrero", "marketing", "promocion"]],
  ["IMPUESTOS", ["sunat", "impuesto", "igv", "renta", "arbitrios", "predial", "licencia", "municipalidad", "tributo"]],
  ["SERVICIOS", ["luz", "electricidad", "energia", "agua", "internet", "telefono", "linea", "celular", "wifi", "cable", "directv", "gas", "recibo"]],
  ["OFICINA", ["banco", "pos", "niubiz", "izipay", "culqi", "comision", "contador", "contabilidad", "notaria", "seguro", "software", "empresafacil", "movilidad", "taxi", "pasaje", "gasolina", "utiles", "papel", "tinta", "tarjetas"]],
  ["LOCAL", ["alquiler", "arrendamiento", "vigilancia", "local", "limpieza del local"]],
  ["RETIRO", ["retiro", "dueno", "duena", "propietario", "familia", "casa", "gasto personal", "uso personal", "prestamo"]],
  ["PERSONAL", ["sueldo", "asistenta", "asistente", "doctor", "doctora", "dra", "dr", "honorario", "limpieza", "planilla", "gratificacion", "adelanto", "personal", "recepcionista"]],
  ["MATERIALES", ["resina", "anestesia", "guante", "mascarilla", "bracket", "insumo", "material", "ionomero", "composite", "aguja", "carpule", "algodon", "gasa", "eyector", "fresa", "lima", "cemento", "acido", "adhesivo", "alginato", "yeso", "silicona", "hilo", "dique", "sutura", "lidocaina", "articaina", "implante", "deposito dental", "dental", "campo", "babero", "fluor", "sellante", "blanqueamiento", "gel"]]
];

function textoLlanoDeGasto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tienePistaDeGasto(llano, pista) {
  if (pista.includes(" ")) return llano.includes(pista);
  const palabras = llano.split(" ");
  if (pista.length <= 3) return palabras.includes(pista);
  return palabras.some((palabra) => palabra.startsWith(pista));
}

function tipoDeGastoPorPistas(llano) {
  for (const [id, pistas] of PISTAS_DE_GASTO) {
    if (pistas.some((pista) => tienePistaDeGasto(llano, pista))) return id;
  }
  return "";
}

/* Primero la memoria: si ya se anoto un egreso con el mismo detalle y se le
   puso tipo, es ese. Despues las pistas. Si nada encaja devuelve "" y la
   persona elige. */
function sugerirTipoDeGasto(detalle) {
  const llano = textoLlanoDeGasto(detalle);
  if (!llano) return "";
  const recordado = [...state.expenses].reverse().find((expense) => expense.tipo && textoLlanoDeGasto(expense.detail) === llano);
  if (recordado) return recordado.tipo;
  return tipoDeGastoPorPistas(llano);
}

/* Un pago a terceros anotado como «Otro» no dice en que se fue: el tipo sale
   de lo que dicen el detalle y la persona, y lo que no se reconoce queda «Sin
   clasificar» para que alguien lo elija. «Retiro del dueno» no se adivina
   nunca: no entra al total de gastos, y una suposicion no puede mover el
   total. */
function esPagoSinTipo(expense) {
  return Boolean(expense)
    && expense.category === "PERSONAL_TERCERO"
    && String(expense.type || "OTRO").toUpperCase() === "OTRO"
    && !tipoDeGastoPorId(expense.tipo);
}

function tipoDelPagoSinTipo(expense) {
  const tipo = tipoDeGastoPorPistas(textoLlanoDeGasto(`${expense.person || ""} ${expense.detail || ""}`));
  return tipo === "RETIRO" ? "" : tipo;
}

/* El tipo efectivo de cualquier egreso. Los pagos a personal y terceros ya
   dicen a quien se le pago, y de ahi sale el tipo sin preguntar de nuevo; la
   comision del POS es de oficina. Los movimientos de utilidad no son gasto de
   la operacion y devuelven null para quedar fuera. "" es «Sin clasificar». */
function tipoDeGasto(expense) {
  if (!expense) return null;
  if (isUtilityContribution(expense) || isUtilityPurchase(expense)) return null;
  if (expense.tipo && tipoDeGastoPorId(expense.tipo)) return expense.tipo;
  if (isCardFee(expense)) return "OFICINA";
  if (expense.category === "PERSONAL_TERCERO") {
    const quien = String(expense.type || "OTRO").toUpperCase();
    if (quien === "CONTADOR") return "OFICINA";
    if (["LABORATORIO", "MATERIALES", "PUBLICIDAD", "SERVICIOS", "RESIDUOS_SOLIDOS", "IMPUESTOS"].includes(quien)) return quien;
    if (esPagoSinTipo(expense)) return tipoDelPagoSinTipo(expense);
    return "PERSONAL";
  }
  return "";
}

function selectorDeTipoDeGasto(expense, elegido = "") {
  return `<select class="tipo-gasto-select" data-tipo-expense="${escapeHtml(expense.id)}" aria-label="En qué se fue este egreso">
    <option value="">Sin clasificar</option>
    ${TIPOS_DE_GASTO.map((tipo) => `<option value="${tipo.id}"${tipo.id === elegido ? " selected" : ""}>${escapeHtml(tipo.nombre)}</option>`).join("")}
  </select>`;
}

/* La celda «En qué se fue» de las listas. Sin tipo sale el desplegable para
   elegirlo; el tipo que el sistema supuso de un pago «Otro» sale en el
   desplegable ya elegido, para poder corregirlo; lo demas, como etiqueta. */
function celdaDelTipoDeGasto(expense) {
  const tipo = tipoDeGasto(expense);
  if (tipo === null) return "";
  if (tipo === "") return canManageExpenses() ? selectorDeTipoDeGasto(expense) : `<span class="muted">Sin clasificar</span>`;
  if (esPagoSinTipo(expense) && canManageExpenses()) return selectorDeTipoDeGasto(expense, tipo);
  const info = tipoDeGastoPorId(tipo);
  return `<span class="tipo-gasto-chip"><i style="background:${info.color}"></i>${escapeHtml(info.nombre)}</span>`;
}

/* Clasificar un egreso ya anotado. Solo cambia la etiqueta: no toca monto,
   fecha ni caja, por eso no importa si el dia ya se cerro. */
async function clasificarEgresoApi(id, tipo) {
  if (!API_ENABLED || !apiToken) return;
  await apiFetch("/api/expenses", { method: "POST", body: JSON.stringify({ id, clasificar: true, tipo }) });
}

function cardChargedForMonth(month) {
  if (!month) return 0;
  return state.payments
    .filter((payment) => String(payment.date || "").slice(0, 7) === month)
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, ["TARJETA"]), 0);
}

/* La comision se guarda con fecha del ultimo dia del mes que cuadra, asi que el
   mes sale de la propia fecha y no hace falta un campo aparte. */
function cardFeeMonth(expense) {
  return String(expense.date || "").slice(0, 7);
}

function cardFeesForMonth(month) {
  if (!month) return [];
  return state.expenses.filter((expense) => isCardFee(expense) && cardFeeMonth(expense) === month);
}

function cardFeeTotalForMonth(month) {
  return cardFeesForMonth(month).reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function lastDayOfMonth(month) {
  const [year, monthNumber] = String(month || "").split("-").map(Number);
  if (!year || !monthNumber) return todayISO();
  const dia = new Date(year, monthNumber, 0).getDate();
  return `${year}-${String(monthNumber).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/* Los saldos solo cuentan movimientos hasta hoy. Si se cuadra el mes en curso,
   fechar la comision el ultimo dia del mes la dejaria en el futuro y el saldo de
   tarjeta no bajaria, asi que en ese caso se fecha hoy. */
function cardFeeDateForMonth(month) {
  const ultimo = lastDayOfMonth(month);
  const hoy = todayISO();
  return ultimo > hoy ? hoy : ultimo;
}

function utilityContributionTotalForDate(date) {
  return expensesForDate(date)
    .filter(isUtilityContribution)
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function utilityContributionByMethodsForDate(date, methods) {
  const normalized = methods.map((method) => method.toUpperCase());
  return expensesForDate(date)
    .filter((expense) => isUtilityContribution(expense) && normalized.includes(String(expense.method || "").toUpperCase()))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function dailyExpenseTotal(date, includeGeneral = false) {
  return expensesForDate(date)
    .filter((expense) => includeGeneral || expenseAffectsDaily(expense))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function dailyGeneralExpenseTotal(date) {
  return expensesForDate(date)
    .filter(isGeneralCashExpense)
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function dailyCashAffectingExpenseTotal(date) {
  return openExpensesForDate(date)
    .filter((expense) => expenseAffectsDaily(expense))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function allDatesWithCashActivity() {
  return [...new Set([
    ...state.payments.map((payment) => payment.date),
    ...state.expenses.map((expense) => expense.date),
    ...state.pettyCashAllocations.map((item) => item.date),
    ...state.cashSessions.map((session) => session.date),
    ...state.dailyClosures.map((closure) => closure.date)
  ])].filter(Boolean).sort();
}

function lastAppointment(patientId) {
  return state.appointments
    .filter((appointment) => appointment.patientId === patientId && appointment.status === "ATENDIDA")
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

function hasUpcomingActiveAppointment(patientId) {
  const today = todayISO();
  const activeStatuses = new Set(["RESERVADA", "CONFIRMADA", "EN_ATENCION", "REPROGRAMADA"]);
  return state.appointments.some((appointment) => {
    if (appointment.patientId !== patientId || !appointment.date) return false;
    return appointment.date >= today && activeStatuses.has(String(appointment.status || "").toUpperCase());
  });
}

function appointmentSortKey(appointment) {
  return `${appointment.date || ""} ${appointment.time || ""}`;
}

function appointmentStatusText(status) {
  const labels = {
    RESERVADA: "Reservada",
    CONFIRMADA: "Confirmada",
    EN_ATENCION: "En atención",
    ATENDIDA: "Atendida",
    NO_ASISTIO: "No asistió",
    CANCELADA: "Cancelada",
    REPROGRAMADA: "Reprogramada"
  };
  const normalized = String(status || "").trim().toUpperCase();
  return labels[normalized] || normalized.replace(/_/g, " ") || "Reservada";
}

function appointmentAuditEvent(existingAppointment, appointment) {
  const status = String(appointment.status || "").trim().toUpperCase();
  const patient = patientById(appointment.patientId);
  const patientLabel = patient?.name || "Paciente";
  const dateText = `${appointment.date || ""} ${appointment.time || ""}`.trim();
  const notes = String(appointment.notes || "").trim().toLowerCase();
  if (!existingAppointment) {
    if (!["CANCELADA", "REPROGRAMADA", "NO_ASISTIO"].includes(status) && !notes.startsWith("reprogramada desde")) {
      return {
        action: "APPOINTMENT_CREATED",
        detail: `Agendo cita: ${patientLabel} ${dateText}`
      };
    }
    return null;
  }
  const previousStatus = String(existingAppointment.status || "").trim().toUpperCase();
  if (status !== previousStatus) {
    const statusEvents = {
      NO_ASISTIO: ["APPOINTMENT_NO_SHOW", "Marco no asistio"],
      CANCELADA: ["APPOINTMENT_CANCELLED", "Cancelo cita"],
      REPROGRAMADA: ["APPOINTMENT_RESCHEDULED", "Reprogramo cita"]
    };
    if (statusEvents[status]) {
      const [action, label] = statusEvents[status];
      return { action, detail: `${label}: ${patientLabel} ${dateText}` };
    }
  }
  if (
    !["CANCELADA", "REPROGRAMADA", "NO_ASISTIO"].includes(status) &&
    (existingAppointment.date !== appointment.date || existingAppointment.time !== appointment.time)
  ) {
    return {
      action: "APPOINTMENT_RESCHEDULED",
      detail: `Reprogramo cita: ${patientLabel} ${dateText}`
    };
  }
  return null;
}

function patientAppointmentSummary(patientId) {
  const appointments = state.appointments
    .filter((appointment) => String(appointment.patientId) === String(patientId))
    .slice()
    .sort((a, b) => appointmentSortKey(a).localeCompare(appointmentSortKey(b)));
  const next = appointments.find((appointment) => {
    const status = String(appointment.status || "").toUpperCase();
    return appointment.date >= todayISO() && !["ATENDIDA", "CANCELADA", "NO_ASISTIO"].includes(status);
  });
  if (next) {
    const status = String(next.status || "").toUpperCase();
    return {
      className: status === "REPROGRAMADA" ? "rescheduled" : "scheduled",
      title: status === "REPROGRAMADA" ? "Reprogramada" : "Citado",
      detail: `${formatDate(next.date)}${next.time ? ` | ${agendaTimeLabel(next.time)}` : ""}${next.unit ? ` | ${next.unit}` : ""} | ${appointmentStatusText(next.status)}`
    };
  }
  const last = appointments.slice().reverse()[0];
  if (last) {
    const status = String(last.status || "").toUpperCase();
    const detail = `Última: ${formatDate(last.date)}${last.time ? ` | ${agendaTimeLabel(last.time)}` : ""}`;
    if (status === "CANCELADA") return { className: "cancelled", title: "Cita cancelada", detail };
    if (status === "NO_ASISTIO") return { className: "missed", title: "No asistió", detail };
    if (status === "REPROGRAMADA") return { className: "rescheduled", title: "Reprogramada", detail };
  }
  return { className: "none", title: "No citado", detail: "Sin cita futura registrada" };
}

function renderPatientAppointmentSummary(patientId) {
  const summary = patientAppointmentSummary(patientId);
  return `<div class="patient-appointment patient-appointment-${summary.className}">
    <strong>${escapeHtml(summary.title)}</strong>
    <span>${escapeHtml(summary.detail)}</span>
  </div>`;
}

function appointmentDetailText(appointment) {
  return `${formatDate(appointment.date)}${appointment.time ? ` | ${agendaTimeLabel(appointment.time)}` : ""}${appointment.unit ? ` | ${appointment.unit}` : ""}${appointment.doctor ? ` | Dr(a). ${appointment.doctor}` : ""}`;
}

/* Reparte los pagos del paciente entre sus citas, cada pago en una sola.

   El que apunta a una cita va a esa. El que no apunta a ninguna -se cobro
   desde Pagos y caja y no desde la agenda- se le da a UNA cita del mismo dia:
   la ultima atendida, o la ultima del dia si ninguna se atendio. Repartirlo a
   todas las del dia seria lo facil, pero un dia con dos citas mostraria el
   mismo cobro dos veces y pareceria el doble de dinero.

   Los que no caen en ningun dia con cita -un adelanto, una cuota que se pago
   sin venir- se devuelven aparte para que salgan igual. Lo que se ve en el
   historial tiene que sumar lo mismo que Pagos y caja: la caja es la que dice
   cuanto entro de verdad, y un cobro que no aparece ahi es un cobro que
   alguien va a terminar buscando a mano. */
function pagosPorCita(patientId, appointments) {
  const porCita = new Map(appointments.map((cita) => [cita.id, []]));
  const porRepartir = [];
  for (const pago of state.payments) {
    if (String(pago.patientId || "") !== String(patientId)) continue;
    const idCita = String(pago.appointmentId || "");
    if (idCita) {
      if (porCita.has(idCita)) porCita.get(idCita).push(pago);
    } else {
      porRepartir.push(pago);
    }
  }
  const sueltos = [];
  for (const pago of porRepartir) {
    const delDia = appointments
      .filter((cita) => cita.date === pago.date)
      .sort((a, b) => appointmentSortKey(a).localeCompare(appointmentSortKey(b)));
    if (!delDia.length) {
      sueltos.push(pago);
      continue;
    }
    const atendidas = delDia.filter((cita) => String(cita.status || "").toUpperCase() === "ATENDIDA");
    const candidatas = atendidas.length ? atendidas : delDia;
    const elegida = candidatas[candidatas.length - 1];
    porCita.get(elegida.id).push(pago);
  }
  return { porCita, sueltos };
}


/* Lo cobrado, para la esquina derecha de la fila. Sin nada cobrado devuelve
   cadena vacia y no se muestra importe, que es distinto de mostrar S/ 0: una
   cita reservada todavia no tiene por que haber cobrado nada. */
function resumenDePagos(payments) {
  const total = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  if (!payments.length || cents(total) === 0) return "";
  const methods = [...new Set(payments.map((payment) => String(payment.method || "").trim()).filter(Boolean))].join(", ");
  return methods ? `${money(total)} | ${methods}` : money(total);
}

function renderPatientAppointmentDetail(patientId) {
  const patient = patientById(patientId);
  const summary = patientAppointmentSummary(patientId);
  const appointments = state.appointments
    .filter((appointment) => String(appointment.patientId) === String(patientId))
    .slice()
    .sort((a, b) => appointmentSortKey(b).localeCompare(appointmentSortKey(a)));
  const { porCita, sueltos } = pagosPorCita(patientId, appointments);
  /* Lo que se le hizo ese dia, para guiarse sin abrir otra pantalla. Sale de
     donde de verdad esta escrito: primero la nota del cobro, y si el paciente
     se atendio sin pagar -queda en S/ 0, que pasa seguido- del motivo de
     consulta de su historia clinica de esa fecha. */
  const notaDelDia = (appointment, pagos) => {
    const deLosPagos = pagos.map((pago) => String(pago.receipt || "").trim()).filter(Boolean).join(" · ");
    if (deLosPagos) return deLosPagos;
    const historia = state.clinicalHistory.find((entrada) =>
      String(entrada.patientId) === String(patientId) && entrada.date === appointment.date);
    return String(historia?.reason || "").trim();
  };

  /* El numero de la boleta o factura que salio de ese cobro. Va en la linea de
     la fecha, al costado del doctor, aprovechando el sitio que ahi sobra: asi
     no se confunde con la nota ni le agrega una linea a la fila. */
  const comprobantesDe = (pagos) =>
    pagos.map((pago) => String(pago.comprobante || "").trim()).filter(Boolean).join(" · ");
  /* Citas y pagos sueltos van en una sola lista ordenada por fecha, para que
     el historial se lea de corrido y no haya que cruzar dos bloques. */
  const entradas = [
    ...appointments.map((appointment) => {
      const status = appointmentStatusText(appointment.status);
      const comment = appointment.notes || appointment.note || appointment.followUpComment || "";
      const pagos = porCita.get(appointment.id) || [];
      const paymentText = resumenDePagos(pagos);
      const nota = notaDelDia(appointment, pagos);
      const comprobantes = comprobantesDe(pagos);
      /* La nota va en el hueco que queda entre el estado y el importe, en una
         sola linea y en letra chica: la fila no crece de alto, y el texto
         completo se ve al pasar el mouse. */
      return {
        orden: appointmentSortKey(appointment),
        html: `<div class="patient-appointment-item">
      <div class="patient-appointment-item-head">
        <strong>${escapeHtml(status)}</strong>
        ${nota ? `<span class="patient-appointment-note" title="${escapeHtml(nota)}">${escapeHtml(nota)}</span>` : ""}
        ${paymentText ? `<strong class="patient-appointment-payment">${escapeHtml(paymentText)}</strong>` : ""}
      </div>
      <span class="patient-appointment-line"><span class="patient-appointment-when">${escapeHtml(appointmentDetailText(appointment))}</span>${comprobantes ? `<span class="patient-appointment-note" title="${escapeHtml(comprobantes)}">${escapeHtml(comprobantes)}</span>` : ""}</span>
      <span>${escapeHtml(appointment.service || patient?.mainTreatment || "Consulta")}</span>
      ${comment && comment !== nota ? `<span class="muted">${escapeHtml(comment)}</span>` : ""}
    </div>`
      };
    }),
    ...sueltos.map((pago) => ({
      // sin hora: cae junto a las citas de su dia, que no las hay
      orden: `${pago.date || ""} `,
      html: `<div class="patient-appointment-item">
      <div class="patient-appointment-item-head">
        <strong>Pago sin cita</strong>
        ${pago.comprobante ? `<span class="patient-appointment-note" title="${escapeHtml(pago.comprobante)}">${escapeHtml(pago.comprobante)}</span>` : ""}
        <strong class="patient-appointment-payment">${escapeHtml(resumenDePagos([pago]))}</strong>
      </div>
      <span>${escapeHtml(formatDate(pago.date))}</span>
      <span>${escapeHtml(pago.receipt || pago.concept || "Cobro registrado en caja")}</span>
    </div>`
    }))
  ].sort((a, b) => b.orden.localeCompare(a.orden));
  const list = entradas.map((entrada) => entrada.html).join("") || `<p class="muted">No tiene citas ni pagos registrados.</p>`;
  return `<div class="patient-appointment-panel patient-appointment-${summary.className}">
    <div class="patient-appointment-status">
      <strong>${escapeHtml(summary.title)}</strong>
      <span>${escapeHtml(summary.detail)}</span>
    </div>
    <div class="patient-appointment-grid">
      <span><strong>Paciente</strong>${escapeHtml(patient?.name || "-")}</span>
      <span><strong>DNI</strong>${escapeHtml(patient?.dni || "-")}</span>
      <span><strong>Celular</strong>${escapeHtml(patient?.phone || "-")}</span>
      <span><strong>Doctor</strong>${escapeHtml(patient?.doctor || "-")}</span>
    </div>
    <div class="patient-appointment-list">${list}</div>
  </div>`;
}

function daysSince(date) {
  if (!date) return null;
  const desde = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(desde.getTime())) return null;
  return Math.floor((new Date(`${todayISO()}T00:00:00`) - desde) / 86400000);
}

const CLASE_ESTADO = {
  ACTIVO: "",
  NUEVO: "warn",
  "SIN CITA": "warn",
  "CONTROL VENCIDO": "danger",
  INACTIVO: "danger",
};
const TITULO_ESTADO = {
  "SIN CITA": "Se atendió pero no tiene próxima cita agendada",
  "CONTROL VENCIDO": "Su tratamiento necesita control periodico y ya paso la fecha",
  INACTIVO: "Sin venir desde hace más del límite configurado",
};

/* Traduce el estado a lo que hay que hacer con ese paciente. En el CSV el
   estado solo dice como esta; esta columna dice que le falta, que es lo que
   recepcion necesita para trabajar la lista. */
function queLeFalta(patient, estado, dias) {
  if (patient.nextAppointment) return `Citado para ${formatDate(patient.nextAppointment)}`;
  if (estado === "CONTROL VENCIDO") return `Control vencido hace ${dias} días, llamar`;
  if (estado === "SIN CITA") return "Falta agendarle la próxima cita";
  if (estado === "INACTIVO") {
    return dias === null
      ? "No ha venido nunca, va a promociones"
      : `No viene hace ${dias} días, va a promociones`;
  }
  if (estado === "NUEVO") return "Registrado, todavía no viene";
  return "";
}

function patientStatus(patient) {
  if (!patient?.id) return patient?.status || "NUEVO";
  // el servidor lo calcula con todas las citas a la vista; aqui solo se muestra
  if (patient.estado) return patient.estado;
  const limite = Number(state.config.inactiveDays);

  /* Se usan la proxima cita y la ultima atencion que calcula el servidor. El
     navegador solo recibe las citas de los proximos dias, asi que por su
     cuenta no puede saberlo: un paciente con cita para dentro de dos semanas
     salia INACTIVO en la lista y solo se corregia al abrir sus citas, que es
     cuando el frontend las descarga. Si no vienen (modo local sin API), se
     recurre a lo que haya cargado en memoria. */
  const proxima = patient.nextAppointment || null;
  const atendida = patient.lastAttended || null;
  const tieneDatosDelServidor = "totalAppointments" in patient;

  if (proxima || (!tieneDatosDelServidor && hasUpcomingActiveAppointment(patient.id))) return "ACTIVO";

  const ultima = atendida || (tieneDatosDelServidor ? null : lastAppointment(patient.id)?.date);
  if (!ultima) {
    // Nunca se atendio. Antes se quedaba como NUEVO para siempre, aunque
    // llevara meses registrado sin venir, y esos pacientes no aparecian en
    // ninguna lista para llamarlos.
    const desdeRegistro = daysSince(patient.createdAt);
    if (desdeRegistro !== null && desdeRegistro > limite) return "INACTIVO";
    return patient.status || "NUEVO";
  }
  const diff = daysSince(ultima);
  return diff !== null && diff > limite ? "INACTIVO" : "ACTIVO";
}

/* ---- Pacientes que hay que llamar --------------------------------------
   El estado activo/inactivo no basta para saber a quien llamar: un paciente
   atendido hace dos semanas sin proxima cita figura como ACTIVO y no aparece
   en ninguna lista, justo cuando todavia es facil recuperarlo. Aqui se separa
   el motivo concreto de cada caso.

   Los tratamientos con control periodico (ortodoncia) tienen su propio plazo:
   esperar el mes general es demasiado para un paciente con brackets. */
/* ---- Seguimiento de pacientes ------------------------------------------
   Las dos listas (a quien llamar y a quien reactivar con una promocion) las
   calcula el servidor en /api/patients-to-call. No se hacen aqui porque el
   navegador solo recibe las citas de los proximos dias: sin el historial
   completo, un paciente atendido hace tres meses parecia no haber venido
   nunca. */

/* La utilidad no es dinero fisico: vive en una cuenta. Pasar dinero a utilidad
   puede salir de cualquier bolsa -de ahi se descuenta, asi que el metodo importa
   y estan todos-, pero una compra hecha con la utilidad se paga desde esa
   cuenta, nunca con billetes. Ofrecer EFECTIVO ahi solo servia para elegirlo por
   error, que es como quedaron registradas las compras de agosto. */
const METODOS_DE_COMPRA_CON_UTILIDAD = ["YAPE", "PLIN", "TRANSFERENCIA"];

function utilityMethodOptions() {
  const tipo = $('#utilityForm select[name="type"]')?.value || "APORTE";
  if (tipo !== "COMPRA") return state.config.paymentMethods;
  return state.config.paymentMethods
    .filter((metodo) => METODOS_DE_COMPRA_CON_UTILIDAD.includes(String(metodo).toUpperCase()));
}

function fillSelect(select, options, selected = "") {
  if (!select) return;
  const cleanOptions = options.map((option) => String(option ?? "").trim()).filter(Boolean);
  select.innerHTML = cleanOptions.map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join("");
  if (selected && cleanOptions.includes(selected)) select.value = selected;
  else if (cleanOptions.length) select.value = cleanOptions[0];
}

function fillPatientSelect(select, selected = "", includeBlank = false) {
  if (!select) return;
  const blankOption = includeBlank ? `<option value="">Selecciona paciente</option>` : "";
  select.innerHTML = blankOption + state.patients
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((patient) => `<option value="${patient.id}">${escapeHtml(patient.name)} - ${escapeHtml(patient.dni)}</option>`)
    .join("");
  if (selected && state.patients.some((patient) => patient.id === selected)) select.value = selected;
  else if (includeBlank) select.value = "";
  else if (state.patients[0]) select.value = state.patients[0].id;
}

function fillPaymentPatientSelect(select, selected = "") {
  if (!select) return;
  // tambien entra quien solo tiene un tratamiento por pagar, sin deuda de notas
  const porPagarDe = (patientId) => tratamientosDelPaciente(patientId).reduce((suma, t) => suma + t.porPagar, 0);
  const conTratamiento = [...new Set(state.clinicalHistory.filter(esTratamiento).map((entry) => entry.patientId))]
    .filter((patientId) => porPagarDe(patientId) > 0);
  const ids = [...new Set([...pendingPatientIds(), ...conTratamiento])];
  const patients = state.patients
    .filter((patient) => ids.includes(patient.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const debtOptions = patients.map((patient) => {
    const deuda = pendingCashDebtForPatient(patient.id);
    const detalle = deuda > 0 ? `deuda ${money(deuda)}` : `tratamiento por pagar ${money(porPagarDe(patient.id))}`;
    return `<option value="${patient.id}">${escapeHtml(patient.name)} - ${detalle}</option>`;
  });
  const agendaOptions = agendaPaymentAppointments()
    .map((appointment) => {
      const patient = patientById(appointment.patientId);
      return `<option value="appt:${escapeHtml(appointment.id)}">${agendaTimeLabel(appointment.time)} - ${escapeHtml(patient?.name || "Paciente")} - ${escapeHtml(appointment.service || "")}</option>`;
    });
  const usedIds = new Set([...patients.map((patient) => patient.id), ...agendaPaymentAppointments().map((appointment) => appointment.patientId)]);
  const selectedPatient = selected && !String(selected).startsWith("appt:") ? patientById(selected) : null;
  const selectedOption = selectedPatient && !usedIds.has(selectedPatient.id)
    ? `<option value="${selectedPatient.id}">${escapeHtml(selectedPatient.name)} - ${escapeHtml(selectedPatient.dni || "")}</option>`
    : "";
  const groups = [];
  if (selectedOption) groups.push(`<optgroup label="Paciente seleccionado">${selectedOption}</optgroup>`);
  if (debtOptions.length) groups.push(`<optgroup label="Atenciones pendientes">${debtOptions.join("")}</optgroup>`);
  if (agendaOptions.length) groups.push(`<optgroup label="Citas del día">${agendaOptions.join("")}</optgroup>`);
  // la venta de mostrador va primera y siempre: sin citas del dia es lo unico que queda
  select.innerHTML = `<option value="${VENTA_DE_MOSTRADOR}">Venta de mostrador (sin paciente)</option>` + groups.join("");
  /* La venta de mostrador solo se queda elegida si alguien la eligio a mano o
     no hay a quien cobrar: la lista se arma antes de que lleguen las citas y,
     sin esto, se quedaba pegada en mostrador con la agenda llena. */
  const mostradorAMano = select.dataset.mostradorAMano === "1";
  const hayAQuienCobrar = patients.length > 0 || agendaOptions.length > 0;
  const seQueda = selected && paymentSelectionExists(selected) && (!esVentaDeMostrador(selected) || mostradorAMano || !hayAQuienCobrar);
  if (seQueda) select.value = selected;
  else if (patients[0]) select.value = patients[0].id;
  else if (agendaOptions.length) select.value = agendaPaymentAppointments()[0]?.id ? `appt:${agendaPaymentAppointments()[0].id}` : VENTA_DE_MOSTRADOR;
  else select.value = VENTA_DE_MOSTRADOR;
}

function agendaPaymentAppointments() {
  if (state.config.enableAgendaPayments === false) return [];
  const date = operatingDate();
  const seen = new Set();
  return state.appointments
    .filter((appointment) => {
      const status = String(appointment.status || "").toUpperCase();
      return appointment.date === date
        && !["CANCELADA", "NO_ASISTIO", "REPROGRAMADA", "ATENDIDA"].includes(status)
        && !appointmentHasRegisteredPayment(appointment);
    })
    .filter((appointment) => {
      const key = [
        appointment.patientId || "",
        appointment.date || "",
        appointment.time || "",
        appointment.unit || "",
        appointment.service || ""
      ].join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => `${a.time || ""} ${patientById(a.patientId)?.name || ""}`.localeCompare(`${b.time || ""} ${patientById(b.patientId)?.name || ""}`));
}

function appointmentHasRegisteredPayment(appointment) {
  if (!appointment) return false;
  const patientDateAppointments = state.appointments.filter((item) => (
    String(item.patientId || "") === String(appointment.patientId || "")
    && item.date === appointment.date
  )).length;
  return state.payments.some((payment) => {
    /* Un descuento del tratamiento no cobra la cita: si la cubre entera ya la
       dejo ATENDIDA, y si no la cubre la cita debe seguir en la lista para
       cobrar el resto como pago normal. */
    if (esDescuentoDeTratamiento(payment)) return false;
    if (String(payment.appointmentId || "") === String(appointment.id || "")) return true;
    if (payment.appointmentId) return false;
    return patientDateAppointments === 1
      && String(payment.patientId || "") === String(appointment.patientId || "")
      && payment.date === appointment.date
      && isAgendaPayment(payment);
  });
}

function appointmentFromPaymentSelection(value) {
  const id = String(value || "").startsWith("appt:") ? String(value).slice(5) : "";
  return id ? state.appointments.find((appointment) => appointment.id === id) : null;
}

/* Venta de mostrador (pedido 2026-11-08): un cepillo o una pasta que se
   vende a quien entra de la calle, sin cita ni ficha. En la lista de cobro es
   la primera opcion. Aqui el servidor exige que todo pago apunte a un
   paciente, asi que estas ventas van a un paciente de sistema con este mismo
   id, que el servidor crea solo y nunca devuelve en la lista de pacientes. */
const VENTA_DE_MOSTRADOR = "mostrador";

function esPagoDeMostrador(payment) {
  return !payment?.patientId || payment.patientId === VENTA_DE_MOSTRADOR;
}

function esVentaDeMostrador(value) {
  return value === VENTA_DE_MOSTRADOR;
}

function patientIdFromPaymentSelection(value) {
  if (esVentaDeMostrador(value)) return VENTA_DE_MOSTRADOR;
  const appointment = appointmentFromPaymentSelection(value);
  return appointment?.patientId || value || "";
}

/* Como se llama a quien pago: el paciente, o «Venta de mostrador» cuando el
   cobro no lleva paciente. */
function nombreDelPagador(payment) {
  if (!payment) return "";
  if (esPagoDeMostrador(payment)) return "Venta de mostrador";
  return patientById(payment.patientId)?.name || "Paciente";
}

/* Lo vendido en un cobro sin paciente, para la boleta. */
function descripcionDeVentaDeMostrador(payment) {
  return (payment?.productItems || [])
    .filter((item) => Number(item.quantity || 0) > 0)
    .map((item) => `${Number(item.quantity)} ${item.name || inventoryProductById(item.productId)?.name || "Producto"}`)
    .join(", ");
}

function paymentSelectionExists(value) {
  if (!value) return false;
  if (esVentaDeMostrador(value)) return true;
  if (appointmentFromPaymentSelection(value)) return true;
  return state.patients.some((patient) => patient.id === value);
}

function fillAppointmentPatientSelectForDate(select, date, selected = "") {
  if (!select) return;
  const historyCountByPatient = state.clinicalHistory
    // una ficha que solo lleva una deuda no es una atencion: no quita al
    // paciente de la lista, o la doctora no podria escribirle su nota
    .filter((entry) => entry.date === date && entry.attended && !esSoloDeuda(entry) && entry.id !== $("#historyForm")?.id?.value)
    .reduce((map, entry) => {
      map[entry.patientId] = (map[entry.patientId] || 0) + 1;
      return map;
    }, {});
  const appointmentCountByPatient = state.appointments
    .filter((appointment) => appointment.date === date && isSlotBlockingAppointment(appointment))
    .reduce((map, appointment) => {
      map[appointment.patientId] = (map[appointment.patientId] || 0) + 1;
      return map;
    }, {});
  /* Quien todavia tiene una cita sin atender ese dia sale siempre. Contar notas
     no alcanza: escribir en la hoja de la historia o aceptar un presupuesto
     abren una atencion del dia sin tocar la cita, y con eso el paciente dejaba
     de salir aqui con su cita todavia reservada -no habia como anotarlo-. */
  const conCitaSinAtender = new Set(state.appointments
    .filter((appointment) => appointment.date === date && isSlotBlockingAppointment(appointment)
      && String(appointment.status || "").toUpperCase() !== "ATENDIDA")
    .map((appointment) => appointment.patientId));
  const ids = Object.entries(appointmentCountByPatient)
    .filter(([patientId, count]) => conCitaSinAtender.has(patientId) || Number(count) > Number(historyCountByPatient[patientId] || 0))
    .map(([patientId]) => patientId);
  const patients = state.patients
    .filter((patient) => ids.includes(patient.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  select.innerHTML = patients.length
    ? patients.map((patient) => `<option value="${patient.id}">${escapeHtml(patient.name)} - ${escapeHtml(patient.dni)}</option>`).join("")
    : `<option value="">Sin pacientes pendientes de atención en esta fecha</option>`;
  if (selected && patients.some((patient) => patient.id === selected)) select.value = selected;
  else if (patients[0]) select.value = patients[0].id;
  syncAssignedDoctor();
}

/* La atencion que abrio la hoja de la historia al escribirle el primer dato:
   no tiene motivo -el formulario lo exige-, ni procedimiento, ni cobro, ni
   deuda, ni pagos. La Nota clinica de ese dia la completa en vez de abrir otra
   al lado: una sola atencion por visita, con lo clinico y el motivo juntos. */
function atencionAbiertaPorLaHoja(patientId, date) {
  const vacio = (valor) => !String(valor || "").trim();
  return state.clinicalHistory.find((entry) =>
    entry.patientId === patientId && entry.date === date && entry.attended
    && vacio(entry.reason) && vacio(entry.procedure)
    && !Number(entry.agreedPrice || 0) && !Number(entry.planBudget || 0) && !entry.creditPending
    && !state.payments.some((payment) => payment.historyId === entry.id || payment.treatmentId === entry.id)) || null;
}

/* La cita "abierta" del paciente en una fecha: se dejan fuera las canceladas,
   las reprogramadas, las que no asistieron y las ya atendidas. Con hasta, solo
   las que ya empezaron o empiezan antes de esa hora. */
function citaAbiertaDelPaciente(patientId, date, hasta = "") {
  if (!patientId || !date) return null;
  return state.appointments
    .filter((appointment) => {
      if (appointment.patientId !== patientId || appointment.date !== date) return false;
      const status = String(appointment.status || "").toUpperCase();
      if (["CANCELADA", "NO_ASISTIO", "REPROGRAMADA", "ATENDIDA"].includes(status)) return false;
      return !hasta || String(appointment.time || "") <= hasta;
    })
    .sort((a, b) => String(a.time || "").localeCompare(String(b.time || "")))[0] || null;
}

/* La cita que se pone en verde al guardar una nota clinica. Antes el servidor
   marcaba todas las citas del paciente ese dia: una cancelada volvia como
   atendida. Cada nota del dia explica una cita atendida; si ya hay tantas
   verdes como notas no se toca nada -asi editar una nota vieja no marca otra-.
   Si falta, la unica cita viva que tenga ese dia -aunque falten horas para su
   turno-; con varias, la primera que ya empezo o empieza dentro de la hora,
   para que la de la tarde no se marque con la nota de la manana. */
function citaParaLaNota(patientId, date, notaId = "") {
  const hoy = todayISO();
  if (!patientId || !date || date > hoy) return null;
  const atendidas = state.appointments.filter((cita) =>
    cita.patientId === patientId && cita.date === date &&
    String(cita.status || "").toUpperCase() === "ATENDIDA").length;
  // la nota que se guarda cuenta aunque todavia no este en la lista
  const notas = state.clinicalHistory.filter((entry) =>
    entry.patientId === patientId && entry.date === date && entry.attended &&
    !esSoloDeuda(entry) && entry.id !== notaId).length + 1;
  if (atendidas >= notas) return null;
  /* Las citas vivas del paciente ese dia. Las canceladas, las no asistidas y
     las reprogramadas ya salieron de la agenda y liberaron el espacio, asi que
     ni se consideran. */
  const abiertas = state.appointments.filter((cita) => {
    if (cita.patientId !== patientId || cita.date !== date) return false;
    const status = String(cita.status || "").toUpperCase();
    return !SLOT_FREE_STATUSES.includes(status) && status !== "ATENDIDA";
  });
  if (!abiertas.length) return null;
  /* Con una sola cita viva no hay nada que confundir: es esa, aunque falten
     horas para su turno. Es lo normal en el que ya adelanto el pago: se
     atiende, hoy no paga nada y la nota es la unica constancia de que vino.
     Con dos o mas se exige que ya haya empezado o empiece dentro de la hora,
     para que la nota de la manana no se lleve la cita de la tarde. */
  const hasta = date !== hoy || abiertas.length === 1
    ? ""
    : timeFromMinutes(minutes(new Date().toTimeString().slice(0, 5)) + 60);
  return citaAbiertaDelPaciente(patientId, date, hasta);
}

/* La fecha de atencion que se propone al anotar una deuda: la cita mas
   reciente del paciente hasta hoy, mirando una semana atras. Cubre al que se
   atendio ayer y recien hoy se recuerda que debia; mas atras se propone hoy,
   para no colgar una deuda nueva de una atencion de hace un mes. Se puede
   cambiar a mano. */
function fechaDeAtencionSugerida(patientId) {
  const hoy = todayISO();
  const desde = addDaysISO(hoy, -7);
  const fechas = state.appointments
    .filter((appointment) => {
      if (String(appointment.patientId) !== String(patientId)) return false;
      if (appointment.date > hoy || appointment.date < desde) return false;
      const status = String(appointment.status || "").toUpperCase();
      return !["CANCELADA", "NO_ASISTIO", "REPROGRAMADA"].includes(status);
    })
    .map((appointment) => appointment.date)
    .sort();
  return fechas.length ? fechas[fechas.length - 1] : hoy;
}

/* La cita que se pone en verde al anotar la deuda de quien se atendio. Con las
   reglas del cobro: si ese dia ya tiene una cita atendida no se toca nada -el
   que se atendio ayer en S/ 0 y hoy se le anota lo que debe-, una cita que
   todavia no empieza no se da por atendida, y una fecha futura nunca. */
function citaParaLaDeuda(patientId, date) {
  const hoy = todayISO();
  if (!patientId || !date || date > hoy) return null;
  const yaAtendida = state.appointments.some((appointment) =>
    String(appointment.patientId) === String(patientId) && appointment.date === date &&
    String(appointment.status || "").toUpperCase() === "ATENDIDA");
  if (yaAtendida) return null;
  return citaAbiertaDelPaciente(patientId, date, date === hoy ? new Date().toTimeString().slice(0, 5) : "");
}

/* Aviso, nada mas: si el paciente elegido ya tiene una cuenta por cobrar ese
   dia, se le recuerda a quien escribe la nota. La deuda ya lleva el monto; si
   en la nota se vuelve a poner, el paciente quedaria debiendo dos veces. */
/* El aviso sale solo cuando el cobro doble esta por ocurrir: el paciente ya
   tiene una cuenta por cobrar de ese mismo dia y ademas se escribio un cobro en
   la nota. Antes aparecia apenas se elegia al paciente y estorbaba todo el
   rato. La nota que se esta corrigiendo no se avisa a si misma. */
function avisoDeDeudaDelDia() {
  const form = $("#historyForm");
  const aviso = $("#historyDebtNotice");
  if (!form || !aviso) return;
  const patientId = form.elements.namedItem("patientId")?.value || "";
  const date = form.elements.namedItem("date")?.value || "";
  const cobro = Number(form.elements.namedItem("agreedPrice")?.value || 0);
  const editando = form.elements.namedItem("id")?.value || "";
  const deudas = state.clinicalHistory.filter((entry) =>
    entry.patientId === patientId && entry.date === date && entry.id !== editando && esSoloDeuda(entry));
  const total = deudas.reduce((suma, entry) => suma + Number(entry.agreedPrice || 0), 0);
  const choca = Boolean(deudas.length) && cobro > 0;
  aviso.hidden = !choca;
  aviso.textContent = choca
    ? `Ojo: este paciente ya tiene una cuenta por cobrar de ${money(total)} de hoy. Si este cobro es el mismo, deja «Cobro de hoy» en S/ 0: la deuda ya lleva el monto.`
    : "";
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

/* "Doctor" es el dueno: ve todo, configuracion incluida, y puede eliminar
   pagos. Usuarios, respaldo y reiniciar siguen siendo del administrador.
   "Trabajador / Caja" es el codigo DOCTOR_TRABAJADOR de siempre, con sus
   mismos accesos. "Doctor trabajador" -DOCTOR_ATENCION- solo atiende: no
   cobra y en el inicio no ve la caja del dia ni el saldo pendiente. */
const roleLabels = {
  ADMIN: "Administrador",
  DOCTOR: "Doctor",
  DOCTOR_ATENCION: "Doctor trabajador",
  DOCTOR_TRABAJADOR: "Trabajador / Caja",
  RECEPCION: "Recepcion"
};

const roleViews = {
  ADMIN: ["dashboard", "pacientes", "agenda", "historial", "odontograma", "inventario", "pagos", "productos", "comprobantes", "caja-general", "cuentas-cobrar", "seguimiento-citas", "panel", "recordatorios", "reportes", "campanas", "configuracion"],
  DOCTOR: ["dashboard", "pacientes", "agenda", "historial", "odontograma", "inventario", "pagos", "productos", "comprobantes", "caja-general", "cuentas-cobrar", "seguimiento-citas", "panel", "recordatorios", "reportes", "campanas", "configuracion"],
  DOCTOR_ATENCION: ["dashboard", "pacientes", "agenda", "historial", "odontograma", "inventario", "cuentas-cobrar", "seguimiento-citas", "panel", "recordatorios", "campanas"],
  DOCTOR_TRABAJADOR: ["dashboard", "pacientes", "agenda", "historial", "odontograma", "inventario", "pagos", "productos", "cuentas-cobrar", "seguimiento-citas", "panel", "recordatorios"],
  // recepcion ve el historial clinico para consultarlo e imprimirlo; no escribe nada clinico
  RECEPCION: ["dashboard", "pacientes", "agenda", "historial", "odontograma", "inventario", "pagos", "productos", "comprobantes", "cuentas-cobrar", "seguimiento-citas", "panel", "recordatorios"]
};

function currentUser() {
  if (API_ENABLED) return apiUser;
  return state.users.find((user) => user.id === currentUserId && user.active);
}

/* Los trabajadores -doctor trabajador, caja y recepcion- pueden actualizar
   los precios (2026-12-16, igual que en EmpresaFacil). Entran a Configuracion,
   pero ahi ven solo eso: la lista de servicios, sus precios y el boton de
   guardar. Lo demas -horario, doctores, usuarios, respaldo- sigue siendo del
   dueno; el servidor tampoco les recibe otra cosa. */
const ROLES_SOLO_PRECIOS = ["DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"];

function soloPreciosEnConfig() {
  return ROLES_SOLO_PRECIOS.includes(currentUser()?.role);
}

function hasRoleView(view) {
  const user = currentUser();
  if (view === "configuracion" && soloPreciosEnConfig()) return true;
  return Boolean(user && (roleViews[user.role] || []).includes(view));
}

function isAdmin() {
  return currentUser()?.role === "ADMIN";
}

/* Crear y manejar usuarios: el administrador y el dueno (desde el
   2026-10-31). Las cuentas de administrador solo las toca el administrador;
   el servidor revisa lo mismo. */
function puedeAdministrarUsuarios() {
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

function puedeConfigurar() {
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

function puedeEliminarPagos() {
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

function veDineroEnInicio() {
  return currentUser()?.role !== "DOCTOR_ATENCION";
}

/* Lo que la pantalla quiere dejar anotado: abrir una historia, firmarla,
   descontar de un tratamiento. Con servidor se manda alla, que es donde vive el
   registro de los siete dias; antes se salia por aqui sin hacer nada y todo
   esto no quedaba anotado en ninguna parte. */
function addLocalAuditEvent(action, detail, patientId = "") {
  if (API_ENABLED) {
    if (!apiToken) return;
    fetch("/api/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiToken}` },
      body: JSON.stringify({ action, detail, patientId })
    }).catch(() => {});
    return;
  }
  const user = currentUser();
  state.auditEvents = state.auditEvents.filter((event) => event.eventDate === todayISO());
  state.auditEvents.unshift({
    id: uid("audit"),
    eventDate: todayISO(),
    action,
    detail,
    patientId,
    userId: user?.id || "",
    userName: user?.name || "Usuario",
    userRole: user?.role || "",
    createdAt: new Date().toISOString()
  });
}

function canManageAppointments() {
  return ["ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

/* Recepcion tambien escribe en la historia desde el 2026-11-03 (pedido del
   usuario); el servidor deja pasar lo mismo en backend/server.py. */
function canManageClinical() {
  return ["ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

/* Escribir la nota clinica y la hoja del Colegio, que es otra cosa que manejar
   lo clinico entero. Recepcion entra aqui -toma los datos mientras el paciente
   espera y el doctor dicta- pero no al odontograma, al presupuesto, a las
   proformas ni a las firmas de consentimiento, que es donde esta el dinero y
   la responsabilidad del profesional. */
function canEditClinicalNote() {
  return ["ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

function canEditReceivableAmount() {
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

function canManagePayments() {
  return ["ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

function canManageExpenses() {
  return ["ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

function canManageCash() {
  return ["ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

/* Reabrir una caja cerrada deshace un cierre ya cuadrado: le toca al
   administrador o al doctor. Recepcion, una vez cerrada, ya no la abre. */
function puedeReabrirCaja() {
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

function canManageInventory() {
  return ["ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

function canCreatePatients() {
  return ["ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"].includes(currentUser()?.role);
}

function canDeletePatients() {
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

/* Eliminar un producto del inventario lo saca de las ventas y de la lista;
   recepcion puede registrarlos y moverlos, pero quitarlos queda para el
   doctor o el administrador, igual que eliminar un paciente. */
function canDeleteInventoryProducts() {
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

function applyAuthState() {
  const user = currentUser();
  document.body.classList.toggle("locked", !user);
  if (!user) return;
  $("#sessionUser").textContent = user.name;
  $("#sessionRole").textContent = roleLabels[user.role] || user.role;
  $$(".nav-item").forEach((button) => {
    button.hidden = !hasRoleView(button.dataset.view);
  });
  const quickAppointmentBtn = $("#quickAppointmentBtn");
  if (quickAppointmentBtn) {
    quickAppointmentBtn.hidden = currentView === "cuentas-cobrar" ? false : !canManageAppointments();
    quickAppointmentBtn.textContent = currentView === "cuentas-cobrar" ? "Buscar" : "Nueva cita";
  }
  const patientTopActions = $("#patientTopActions");
  if (patientTopActions) patientTopActions.hidden = currentView !== "pacientes";
  const agendaAppointmentBtn = $("#newAppointmentBtn");
  if (agendaAppointmentBtn) agendaAppointmentBtn.hidden = !canManageAppointments();
  const quickPatientBtn = $("#quickPatientBtn");
  if (quickPatientBtn) quickPatientBtn.hidden = !canCreatePatients();
  $("#backupBtn").hidden = !isAdmin();
  $(".file-label").hidden = !isAdmin();
  const userAdminPanel = $("#userAdminPanel");
  if (userAdminPanel) userAdminPanel.hidden = !puedeAdministrarUsuarios();
  /* Quien entra a Configuracion solo por los precios: la hoja se recorta a
     eso (lo esconde styles.css con esta clase) y el titulo y el boton dicen
     lo que es. Los campos escondidos no se validan ni se guardan. */
  const soloPrecios = soloPreciosEnConfig();
  const hojaConfig = $("#configuracion");
  if (hojaConfig) {
    const yaEstaba = hojaConfig.classList.contains("solo-precios");
    hojaConfig.classList.toggle("solo-precios", soloPrecios);
    const formConfig = $("#configForm");
    if (formConfig) {
      formConfig.noValidate = soloPrecios;
      const titulo = formConfig.querySelector(".panel-head h2");
      if (titulo) titulo.textContent = soloPrecios ? "Tratamientos y precios" : "Configuración del consultorio";
      const guardar = formConfig.querySelector('button[type="submit"]');
      if (guardar) guardar.textContent = soloPrecios ? "Guardar precios" : "Guardar configuración";
      // vienen a esto: la lista de precios se les muestra abierta
      if (soloPrecios && !yaEstaba) formConfig.querySelector(".config-precios")?.setAttribute("open", "");
    }
  }
  // el dueno no crea administradores: la opcion solo la ve el administrador
  const opcionAdmin = $('#userForm select[name="role"] option[value="ADMIN"]');
  if (opcionAdmin) opcionAdmin.hidden = !isAdmin();
  const openExpenseBtn = $("#openExpenseBtn");
  if (openExpenseBtn) openExpenseBtn.hidden = !canManageExpenses();
  if (!hasRoleView(currentView)) setView((roleViews[user.role] || ["dashboard"])[0]);
}

/* La cabecera sube con la pagina, como cualquier otra cosa. Lo que se apunta
   aqui no es cuanto mide, sino cuanto de ella sigue viendose: es desde ahi
   donde empieza el menu, para no montarsele encima mientras el logo este a la
   vista y para pegarse arriba en cuanto se haya ido. */
function medirCabecera() {
  const cabecera = document.querySelector(".topbar");
  const visible = cabecera ? Math.max(0, Math.round(cabecera.getBoundingClientRect().bottom)) : 0;
  document.documentElement.style.setProperty("--alto-cabecera", `${visible}px`);
}

window.addEventListener("resize", medirCabecera);
window.addEventListener("scroll", medirCabecera, { passive: true });


/* El sello del profesional se sube en su usuario y se guarda con el. Antes de
   guardarlo se encoge: una foto de camara pesa megas y aqui viaja dentro del
   usuario, asi que la llevamos a 480 px de ancho, que es mas de lo que ocupa
   un sello en la hoja. */
/* El sello llega como foto: el papel sale gris y en la hoja se ve el
   rectangulo. Se borra el papel y queda solo la tinta. El papel es casi toda
   la foto, asi que su brillo es el de la mayoria de los puntos; la tinta, el
   de los mas oscuros. Lo cercano al papel queda transparente, lo cercano a la
   tinta se queda, y en medio se desvanece para que los bordes no salgan
   serruchados. Una imagen que ya trae transparencia no se toca. */
function quitarFondoDelSello(lienzo) {
  const pincel = lienzo.getContext("2d");
  const datos = pincel.getImageData(0, 0, lienzo.width, lienzo.height);
  const puntos = datos.data;
  const total = puntos.length / 4;
  const brillo = new Uint8Array(total);
  const conteo = new Array(256).fill(0);
  let transparentes = 0;
  for (let i = 0; i < total; i += 1) {
    if (puntos[i * 4 + 3] < 250) transparentes += 1;
    const valor = Math.round(0.299 * puntos[i * 4] + 0.587 * puntos[i * 4 + 1] + 0.114 * puntos[i * 4 + 2]);
    brillo[i] = valor;
    conteo[valor] += 1;
  }
  if (transparentes > total * 0.1) return false;
  const nivel = (parte) => {
    let suma = 0;
    for (let valor = 0; valor < 256; valor += 1) {
      suma += conteo[valor];
      if (suma >= total * parte) return valor;
    }
    return 255;
  };
  const papel = nivel(0.6);
  const tinta = nivel(0.03);
  const rango = Math.max(40, papel - tinta);
  for (let i = 0; i < total; i += 1) {
    const lejos = (papel - brillo[i]) / rango;
    const opaco = lejos <= 0.2 ? 0 : lejos >= 0.6 ? 255 : Math.round(((lejos - 0.2) / 0.4) * 255);
    puntos[i * 4 + 3] = Math.min(puntos[i * 4 + 3], opaco);
  }
  pincel.putImageData(datos, 0, 0);
  return true;
}

/* Para un sello ya guardado con su papel gris: se le quita el fondo en el
   formulario y queda puesto al guardar el usuario. */
function quitarFondoAlSelloGuardado() {
  const form = $("#userForm");
  const actual = form?.sello?.value || "";
  if (!actual) {
    uiAlert("Este usuario todavía no tiene sello.");
    return;
  }
  const imagen = new Image();
  imagen.onload = () => {
    const lienzo = document.createElement("canvas");
    lienzo.width = imagen.width;
    lienzo.height = imagen.height;
    lienzo.getContext("2d").drawImage(imagen, 0, 0);
    if (!quitarFondoDelSello(lienzo)) {
      uiAlert("Este sello ya no tiene fondo.");
      return;
    }
    /* En WebP cuando pesa menos, igual que al subirlo: aqui se guardaba
       siempre en PNG, que pesa casi el triple (2026-11-16). */
    const selloWebp = lienzo.toDataURL("image/webp", 0.85);
    const selloPng = lienzo.toDataURL("image/png");
    mostrarSelloDelUsuario(selloWebp.startsWith("data:image/webp") && selloWebp.length < selloPng.length ? selloWebp : selloPng);
  };
  imagen.onerror = () => uiAlert("No se pudo abrir el sello guardado.");
  imagen.src = actual;
}


function ponerSelloDelUsuario(input) {
  if (!puedeConfigurar()) {
    uiAlert("Solo el administrador o el doctor pueden cambiar el sello.");
    input.value = "";
    return;
  }
  const archivo = input.files?.[0];
  if (!archivo) return;
  if (!archivo.type.startsWith("image/")) {
    uiAlert("Selecciona una imagen válida para el sello.");
    input.value = "";
    return;
  }
  const lector = new FileReader();
  lector.onload = () => {
    const imagen = new Image();
    imagen.onload = () => {
      const escala = Math.min(1, 480 / (imagen.width || 480));
      const lienzo = document.createElement("canvas");
      lienzo.width = Math.max(1, Math.round((imagen.width || 480) * escala));
      lienzo.height = Math.max(1, Math.round((imagen.height || 240) * escala));
      const pincel = lienzo.getContext("2d");
      pincel.imageSmoothingQuality = "high";
      pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      quitarFondoDelSello(lienzo);
      const webp = lienzo.toDataURL("image/webp", 0.85);
      const png = lienzo.toDataURL("image/png");
      mostrarSelloDelUsuario(webp.startsWith("data:image/webp") && webp.length < png.length ? webp : png);
      input.value = "";
    };
    imagen.onerror = () => {
      uiAlert("No se pudo procesar esa imagen (suele pasar con fotos HEIC de iPhone). Toma una captura de pantalla de la foto y sube esa captura.");
      input.value = "";
    };
    imagen.src = String(lector.result || "");
  };
  lector.onerror = () => {
    uiAlert("No se pudo leer esa imagen.");
    input.value = "";
  };
  lector.readAsDataURL(archivo);
}


/* El sello vive en el formulario hasta que se guarda el usuario: asi se puede
   cambiar de idea y salir sin dejarlo puesto. */
function mostrarSelloDelUsuario(imagen) {
  const form = $("#userForm");
  if (form?.sello) form.sello.value = imagen || "";
  const muestra = $("#userSealPreview");
  const vacio = $("#userSealEmpty");
  if (muestra) {
    muestra.src = imagen || "";
    muestra.hidden = !imagen;
  }
  if (vacio) vacio.hidden = Boolean(imagen);
}


function setView(view) {
  if (!hasRoleView(view)) view = (roleViews[currentUser()?.role] || ["dashboard"])[0];
  // si se sale de Configuracion sin guardar, lo escrito se descarta
  if (currentView === "configuracion" && view !== "configuracion") olvidarCambiosDeConfig();
  currentView = view;
  if (view === "historial") {
    const historyDate = $('#historyForm input[name="date"]');
    const agendaDate = $("#agendaDate");
    if (historyDate && agendaDate?.value) historyDate.value = agendaDate.value;
  }
  $$(".view").forEach((element) => element.classList.toggle("active", element.id === view));
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  /* Registrar paciente es la ficha mas larga del sistema: ahi el menu se va a
     la izquierda para que la ficha se lleve el ancho entero, y sus campos se
     reparten en dos columnas. El menu vuelve por el borde izquierdo y se queda
     hasta que se entre otra vez aqui. En los demas modulos, todo normal. */
  const enRegistro = view === "pacientes";
  // el menu arranca donde termine la cabecera, y eso cambia al cambiar de vista
  setTimeout(medirCabecera, 0);
  document.body.classList.toggle("ficha-en-dos-columnas", enRegistro);
  document.body.classList.toggle("sin-menu", enRegistro);
  if (enRegistro) document.body.classList.remove("menu-a-la-vista");
  $("#viewTitle").textContent = {
    dashboard: "Dashboard",
    agenda: "Agenda diaria",
    pacientes: "Registrar paciente",
    historial: "Historial clínico dental",
    odontograma: "Odontograma",
    inventario: "Inventario",
    pagos: "Pagos y caja",
    comprobantes: "Comprobantes electrónicos",
    productos: "Venta de productos",
    "caja-general": "Caja general",
    "cuentas-cobrar": "Cuentas por cobrar",
    panel: "Panel para doctores y recepción",
    recordatorios: "Recordatorios de citas",
    reportes: "Reportes diarios y mensuales",
    campanas: "Campañas",
    configuracion: "Configuración"
  }[view];
  const cashPeriodButton = $("#openCashPeriodBtn");
  if (cashPeriodButton) cashPeriodButton.hidden = view !== "caja-general";
  const cashRangeControls = $("#cashTitleRangeControls");
  if (cashRangeControls) cashRangeControls.hidden = view !== "caja-general";
  render();
  refreshActiveViewApi({ porAccionDelUsuario: true });
}

function render() {
  state = normalizeState(state);
  applyAuthState();
  if (!currentUser()) return;
  const todayLabel = $("#todayLabel");
  if (todayLabel) todayLabel.textContent = `${state.config.clinicName} | ${formatDate(todayISO())}`;
  hydrateForms();
  renderActiveView();
}

function renderActiveView() {
  switch (currentView) {
    case "dashboard":
      renderDashboard();
      break;
    case "agenda":
      renderAgenda();
      break;
    case "pacientes":
      renderPatients();
      break;
    case "historial":
      renderClinicalHistory();
      renderOdontogramSnapshots();
      break;
    case "odontograma":
      renderOdontogram();
      break;
    case "inventario":
      renderInventory();
      break;
    case "pagos":
      renderPayments();
      break;
    case "productos":
      renderProductSales();
      break;
    case "comprobantes":
      renderElectronicReceipts();
      refreshSunatStatus().then(renderElectronicReceipts);
      break;
    case "caja-general":
      renderGeneralCash();
      break;
    case "cuentas-cobrar":
      renderReceivables();
      break;
    case "seguimiento-citas":
      renderAppointmentFollowUps();
      renderPatientsToCall();
      refreshPatientsToCall().then(renderPatientsToCall);
      break;
    case "panel":
      renderStaffPanel();
      break;
    case "recordatorios":
      renderReminders();
      break;
    case "reportes":
      renderReports();
      // el registro de actividad vive en el servidor: se pide al entrar
      cargarBitacora(bitacora.dia || "");
      break;
    case "campanas":
      renderCampaigns();
      break;
    case "configuracion":
      renderConfig();
      break;
    default:
      renderDashboard();
      break;
  }
}

function renderFullApp() {
  renderDashboard();
  renderAgenda();
  renderPatients();
  renderClinicalHistory();
  renderOdontogramSnapshots();
  renderOdontogram();
  renderInventory();
  renderProductSales();
  renderPayments();
  renderElectronicReceipts();
  renderGeneralCash();
  renderReceivables();
  renderAppointmentFollowUps();
  renderPatientsToCall();
  renderStaffPanel();
  renderReminders();
  renderReports();
  renderCampaigns();
  renderConfig();
}

/* Los estados que se eligen a mano en la cita. Confirmada tiene su boton,
   reprogramada su propia ventana, y atendida y en atencion salen solas del
   cobro: en la lista solo confundian. Si la cita ya esta en uno de esos, se
   muestra igual, para que al guardar no se pierda. */
const ESTADOS_DE_CITA_A_MANO = ["RESERVADA", "NO_ASISTIO", "CANCELADA"];

function estadosDeCitaAMano(actual = "") {
  return state.config.statuses.filter((estado) => ESTADOS_DE_CITA_A_MANO.includes(estado) || estado === actual);
}

function hydrateForms() {
  const serviceNames = state.services.filter((service) => service.active).map((service) => service.name);
  $$('select[name="doctor"]').forEach((select) => fillSelect(select, state.config.doctors, select.value));
  $$('select[name="unit"]').forEach((select) => fillSelect(select, state.config.units, select.value));
  $$('select[name="service"], select[name="mainTreatment"]').forEach((select) => fillSelect(select, serviceNames, select.value));
  $$('select[name="status"]').forEach((select) => {
    const options = select.closest("#treatmentForm") ? state.config.treatmentStatuses : estadosDeCitaAMano(select.value);
    fillSelect(select, options, select.value);
  });
  $$('select[name="method"]').forEach((select) => {
    if (select.closest("#utilityForm")) return fillSelect(select, utilityMethodOptions(), select.value);
    const methods = select.closest("#paymentForm")
      ? [...state.config.paymentMethods, "MIXTO"].filter((value, index, list) => list.indexOf(value) === index)
      : state.config.paymentMethods;
    fillSelect(select, methods, select.value);
  });
  $$('select[name="source"]').forEach((select) => fillSelect(select, state.config.expenseSources, select.value));
  $$('#staffPaymentForm select[name="type"]').forEach((select) => fillSelect(select, state.config.staffPaymentTypes, select.value));
  $$('select[name="attendedBy"]').forEach((select) => {
    // el del cobro lo arma sugerirDoctorDelPago, que ademas lo ordena
    if (select.closest("#paymentForm")) return;
    fillSelect(select, state.config.doctors, select.value);
  });
  $$('select[name="patientId"]').forEach((select) => {
    if (select.closest("#paymentForm")) return;
    if (select.closest("#historyForm")) return;
    fillPatientSelect(select, select.value);
  });
  fillAppointmentPatientSelectForDate($('#historyForm select[name="patientId"]'), $('#historyForm input[name="date"]')?.value || todayISO(), $('#historyForm select[name="patientId"]')?.value || "");
  avisoDeDeudaDelDia();
  fillPaymentPatientSelect($('#paymentForm select[name="patientId"]'), $('#paymentForm select[name="patientId"]')?.value || "");
  /* En blanco hasta que alguien busque: antes caia en el primer paciente por
     orden alfabetico, un nombre al azar que ademas dejaba su hoja lista para
     que se escribiera encima sin querer. */
  fillPatientSelect($("#historyPatientFilter"), $("#historyPatientFilter").value, true);
  // el buscador de la historia muestra al paciente elegido, salvo mientras se escribe en el
  const buscadorDeHistoria = $("#historyPatientSearch");
  if (buscadorDeHistoria && document.activeElement !== buscadorDeHistoria) {
    const elegido = state.patients.find((patient) => patient.id === $("#historyPatientFilter").value);
    buscadorDeHistoria.value = elegido ? `${elegido.name} - ${elegido.dni}` : "";
  }
  $$('select[name="tooth"]').forEach((select) => fillSelect(select, teeth, select.value));
  $$('select[name="condition"]').forEach((select) => fillSelect(select, toothConditions, select.value));
  fillSelect($("#doctorFilter"), ["Todos los doctores", ...state.config.doctors], $("#doctorFilter").value);
  fillSelect($("#unitFilter"), ["Todas las unidades", ...state.config.units], $("#unitFilter").value);
  renderTreatmentPaymentOptions();
  fillInventoryProductSelects();
  toggleMixedPaymentFields();
}

/* Lo que falta pagar de cada tratamiento del paciente, para cobrarlo como
   una atencion mas. */
function opcionesDeCobroDeTratamiento(patientId) {
  return tratamientosDelPaciente(patientId)
    .filter((t) => t.porPagar > 0)
    .map((t) => `<option value="trat:${escapeHtml(t.entry.id)}">Tratamiento ${escapeHtml(t.entry.plan)} - por pagar ${money(t.porPagar)}</option>`)
    .join("");
}

function renderTreatmentPaymentOptions() {
  const patientSelect = $('#paymentForm select[name="patientId"]');
  const historySelect = $('#paymentForm select[name="historyId"]');
  if (!patientSelect || !historySelect) return;
  /* La lista se vuelve a armar en cada dibujo y lo elegido no debe perderse,
     pero solo mientras siga el mismo paciente o cita: al pasar de cobrar el
     tratamiento a la cita del dia, quedaba marcado el cobro del tratamiento. */
  const mismaSeleccion = historySelect.dataset.seleccion === patientSelect.value;
  const previo = mismaSeleccion ? historySelect.value : "";
  historySelect.dataset.seleccion = patientSelect.value;
  const existe = (valor) => [...historySelect.options].some((option) => option.value === valor);
  /* Venta de mostrador: no hay atencion que cobrar ni saldo; la fila de la
     atencion se esconde y el monto es la suma de los productos. */
  const filaDeAtencion = $("#paymentForm .payment-attention-row");
  if (filaDeAtencion) filaDeAtencion.hidden = esVentaDeMostrador(patientSelect.value);
  if (esVentaDeMostrador(patientSelect.value)) {
    historySelect.innerHTML = `<option value="">Venta de mostrador</option>`;
    historySelect.disabled = true;
    forcedPaymentHistoryId = "";
    const form = $("#paymentForm");
    if (form?.amount) form.amount.readOnly = false;
    if (form?.amountDue) ponerSaldoBase(form, 0);
    if (form?.date) form.date.value = operatingDate();
    if (form) {
      form.dataset.paymentMode = "mostrador";
      form.dataset.basePaymentAmount = 0;
    }
    const clearDebtBtn = $("#clearHistoryDebtBtn");
    if (clearDebtBtn) clearDebtBtn.hidden = true;
    applyProductTotalToPaymentForm();
    updatePaymentChange();
    aplicarCuadroDeDescuento();
    return;
  }
  const appointment = appointmentFromPaymentSelection(patientSelect.value);
  if (appointment) {
    const amount = Number(serviceByName(appointment.service)?.price || 0);
    const cobros = opcionesDeCobroDeTratamiento(appointment.patientId);
    historySelect.innerHTML = `<option value="">Cita del dia - ${escapeHtml(appointment.service || "Servicio")}</option>${cobros}`;
    // con un tratamiento por pagar se puede elegir cobrarlo en vez de la cita
    historySelect.disabled = !cobros;
    // mismaSeleccion y no previo: la opcion de la cita vale cadena vacia, y
    // tomarla como "no eligio nada" impedia pasar del plan a la cita a mano
    if (mismaSeleccion && existe(previo)) historySelect.value = previo;
    else if (cobros) {
      /* Con un plan aceptado con saldo, el cobro de la cita va contra el
         plan: es a lo que viene el paciente. La cita se marca atendida
         igual, solo cambia de donde se descuenta el dinero. */
      const plan = [...historySelect.options].find((option) => option.value.startsWith("trat:"));
      if (plan) historySelect.value = plan.value;
    }
    if (String(historySelect.value).startsWith("trat:")) {
      updatePaymentDue();
      return;
    }
    const form = $("#paymentForm");
    if (form?.amount) form.amount.readOnly = false;
    if (form?.amountDue) ponerSaldoBase(form, amount || 0);
    if (form?.date) form.date.value = appointment.date || operatingDate();
    /* Al pasar de la cita de un paciente a la de otro tambien entra el precio
       nuevo: antes se quedaba el monto del anterior y habia que corregirlo a
       mano. El monto escrito se respeta solo mientras siga la misma cita. */
    const precioNuevo = form?.amount && (!mismaSeleccion || !Number(form.amount.value || 0) || form.dataset.paymentMode !== "agenda");
    if (precioNuevo) form.amount.value = amount || "";
    if (form) {
      form.dataset.paymentMode = "agenda";
      /* Si el monto ya estaba puesto, trae sumados los productos y servicios:
         la base es lo que queda sin ellos, o se volverian a sumar. */
      form.dataset.basePaymentAmount = precioNuevo
        ? Number(form.amount?.value || 0)
        : Math.max(0, Number(form.amount?.value || 0) - paymentProductTotal() - serviciosExtraTotal());
      applyProductTotalToPaymentForm();
    }
    const clearDebtBtn = $("#clearHistoryDebtBtn");
    if (clearDebtBtn) clearDebtBtn.hidden = true;
    updatePaymentChange();
    aplicarCuadroDeDescuento();
    /* El doctor de la cita, puesto solo. Sin esto quedaba el del cobro
       anterior y la comision se le acreditaba a quien no atendio. */
    sugerirDoctorDelPago();
    return;
  }
  const patientId = patientIdFromPaymentSelection(patientSelect.value);
  const pending = pendingCashHistories().filter((entry) => entry.patientId === patientId);
  const cobros = opcionesDeCobroDeTratamiento(patientId);
  historySelect.disabled = false;
  historySelect.innerHTML = pending.length || cobros
    ? pending.map((entry) => `<option value="${entry.id}">${formatDate(entry.date)} - ${escapeHtml(entry.reason)} - saldo ${money(historyBalance(entry.id))}</option>`).join("") + cobros
    : `<option value="">Sin atenciones pendientes</option>`;
  if (forcedPaymentHistoryId && pending.some((entry) => entry.id === forcedPaymentHistoryId)) historySelect.value = forcedPaymentHistoryId;
  else if (previo && existe(previo)) historySelect.value = previo;
  const form = $("#paymentForm");
  if (form) form.dataset.paymentMode = "debt";
  updatePaymentDue();
}

function updatePaymentDue() {
  recalcularSaldoDelPago();
  sugerirDoctorDelPago();
}

/* "Atendio" llega puesto solo, con la misma cadena que reparte la comision: lo
   que muestra el formulario es exactamente a quien le va a tocar el dinero si
   nadie lo cambia. Recepcion solo lo toca el dia que atendio otra persona. */
function sugerirDoctorDelPago() {
  const form = $("#paymentForm");
  const select = form?.elements.namedItem("attendedBy");
  if (!select) return;
  const seleccion = form.patientId.value;
  const valor = String(form.historyId.value || "");
  const esTratamiento = valor.startsWith("trat:");
  const sugerido = doctorDelPago({
    patientId: patientIdFromPaymentSelection(seleccion),
    appointmentId: appointmentFromPaymentSelection(seleccion)?.id || "",
    historyId: esTratamiento ? "" : valor,
    treatmentId: esTratamiento ? valor.slice(5) : ""
  });
  const actual = sugerido || select.value;
  /* El que ya atiende va primero y debajo quedan solo los que lo pueden
     reemplazar, que es como se lee la lista: "atiende Maghy, o en su lugar
     Carlos o Mili". Se queda en la lista aunque este elegido, para poder
     volver atras si alguien se equivoco al cambiarlo. */
  const lista = [actual, ...state.config.doctors.filter((doctor) => doctor && doctor !== actual)];
  fillSelect(select, lista.filter(Boolean), actual);
}

function recalcularSaldoDelPago() {
  const form = $("#paymentForm");
  if (!form) return;
  const clearDebtBtn = $("#clearHistoryDebtBtn");
  const valor = String(form.historyId.value || "");
  if (valor.startsWith("trat:")) {
    /* Cobrar el tratamiento: llega con lo que falta pagar del costo total. Se
       puede cobrar menos -un adelanto parcial-, no mas. Entra a caja con su
       boleta, como cualquier cobro. */
    const tratamiento = tratamientoPorId(valor.slice(5));
    const porPagar = tratamiento ? tratamiento.porPagar : 0;
    ponerSaldoBase(form, porPagar);
    form.amount.value = porPagar || "";
    form.amount.readOnly = false;
    form.dataset.paymentMode = "tratamiento";
    form.dataset.basePaymentAmount = Number(form.amount.value || 0);
    if (clearDebtBtn) clearDebtBtn.hidden = true;
    applyProductTotalToPaymentForm();
    updatePaymentChange();
    aplicarCuadroDeDescuento();
    return;
  }
  if (appointmentFromPaymentSelection(form.patientId.value)) {
    // se dejo de cobrar el tratamiento: vuelve el precio de la cita
    if (form.dataset.paymentMode === "tratamiento") {
      renderTreatmentPaymentOptions();
      return;
    }
    form.amount.readOnly = false;
    form.dataset.basePaymentAmount = Math.max(0, Number(form.amount.value || 0) - paymentProductTotal() - serviciosExtraTotal());
    applyProductTotalToPaymentForm();
    updatePaymentChange();
    aplicarCuadroDeDescuento();
    return;
  }
  const due = historyBalance(form.historyId.value);
  ponerSaldoBase(form, due || 0);
  form.amount.value = due || "";
  form.dataset.paymentMode = "debt";
  form.dataset.basePaymentAmount = Number(form.amount.value || 0);
  /* Llega con la deuda entera puesta, que es lo mas comun, pero se puede
     cambiar: el paciente que debe 110 y trae 30 abona esos 30 y queda debiendo
     80. El saldo no es un numero guardado -se saca de lo acordado menos lo que
     ya pago-, asi que va bajando solo hasta que la cuenta desaparece de la
     lista. Lo que no deja el guardado es pasarse del saldo ni poner cero. */
  form.amount.readOnly = false;
  if (clearDebtBtn) clearDebtBtn.hidden = !isAdmin() || !form.historyId.value || due <= 0;
  applyProductTotalToPaymentForm();
  updatePaymentChange();
  aplicarCuadroDeDescuento();
}

/* El check "Descontar del tratamiento". Solo aparece si el paciente tiene
   dinero pagado de un tratamiento que todavia no se uso, y si hay algo que
   descontar: una cita del dia o una atencion pendiente. Marcado, se van los
   campos de dinero -no se recibe nada- y el boton dice cuanto se descuenta. */
function aplicarCuadroDeDescuento() {
  const form = $("#paymentForm");
  const caja = $("#treatmentDiscountBox");
  const info = $("#treatmentDiscountInfo");
  if (!form || !caja || !info) return;
  const check = form.elements.namedItem("descontarTratamiento");
  const seleccion = form.patientId.value;
  const valor = String(form.historyId.value || "");
  // cobrar el tratamiento y descontar de el a la vez no tiene sentido
  const hayAtencion = !valor.startsWith("trat:") && Boolean(appointmentFromPaymentSelection(seleccion) || valor);
  const tratamiento = hayAtencion ? tratamientoParaDescontar(patientIdFromPaymentSelection(seleccion)) : null;
  caja.hidden = !tratamiento;
  if (!tratamiento && check) check.checked = false;
  const activo = Boolean(tratamiento && check?.checked);
  form.classList.toggle("modo-descuento", activo);
  ["cashReceived", "change", "method"].forEach((nombre) => {
    const etiqueta = form.elements.namedItem(nombre)?.closest("label");
    if (etiqueta) etiqueta.hidden = activo;
  });
  const mixto = $("#mixedPaymentFields");
  if (mixto && activo) mixto.hidden = true;
  else if (mixto) toggleMixedPaymentFields();
  const etiquetaMonto = form.amount.closest("label")?.firstChild;
  if (etiquetaMonto?.nodeType === Node.TEXT_NODE) etiquetaMonto.nodeValue = activo ? "Monto a descontar S/" : "Monto que paga S/";
  const boton = form.querySelector('button[type="submit"]');
  if (!activo) {
    info.hidden = true;
    if (boton && !paymentSaving) boton.textContent = "Guardar pago";
    return;
  }
  if (Number(form.amount.value || 0) > tratamiento.disponible) form.amount.value = tratamiento.disponible;
  const monto = Number(form.amount.value || 0);
  info.hidden = false;
  info.innerHTML = `<strong>${escapeHtml(tratamiento.entry.plan)}</strong>` +
    `<span>Disponible ${money(tratamiento.disponible)} → queda ${money(Math.max(0, tratamiento.disponible - monto))}</span>` +
    `<span>No entra a caja · sin boleta</span>`;
  if (boton && !paymentSaving) boton.textContent = `Descontar ${money(monto)}`;
}

async function guardarDescuentoDeTratamiento({ form, data, restorePaymentButton }) {
  const appointment = appointmentFromPaymentSelection(data.patientId);
  const patientId = patientIdFromPaymentSelection(data.patientId);
  const patient = patientById(patientId);
  const tratamiento = tratamientoParaDescontar(patientId);
  const monto = Math.round(Number(data.amount || 0) * 100) / 100;
  const fallar = (mensaje) => {
    uiAlert(mensaje);
    restorePaymentButton();
    aplicarCuadroDeDescuento();
  };
  if (!tratamiento) return fallar("Este paciente ya no tiene saldo disponible en su tratamiento.");
  if ((selectedProductSaleItems || []).some((item) => Number(item.quantity || 0) > 0)) {
    return fallar("Los productos se cobran aparte: quítalos o desmarca el descuento.");
  }
  if (serviciosExtraTotal() > 0) {
    return fallar("Los servicios agregados se cobran aparte: quítalos o desmarca el descuento.");
  }
  if (monto <= 0 || monto > tratamiento.disponible) {
    return fallar(`El monto debe ser mayor a cero y no pasar de lo disponible (${money(tratamiento.disponible)}).`);
  }
  const historyId = appointment ? "" : String(data.historyId || "");
  const pendiente = appointment ? Number(form.amountDue.value || 0) : historyBalance(historyId);
  if (!appointment && monto > pendiente) return fallar("El monto no puede superar el saldo de la atención.");
  const resto = Math.max(0, pendiente - monto);
  const payment = {
    id: uid("pay"),
    patientId,
    historyId,
    appointmentId: appointment?.id || "",
    date: appointment?.date || operatingDate(),
    amount: 0,
    productAmount: 0,
    cashReceived: 0,
    change: 0,
    method: "TRATAMIENTO",
    cashAmount: 0,
    yapeAmount: 0,
    plinAmount: 0,
    cardAmount: 0,
    transferAmount: 0,
    tipo: DESCUENTO_TRATAMIENTO,
    treatmentId: tratamiento.entry.id,
    descontado: monto,
    // la cita se da por atendida solo si el descuento la cubre entera
    marcarCita: Boolean(appointment) && resto <= 0,
    productItems: [],
    receipt: String(data.receipt || "").trim() || `Descontado de ${tratamiento.entry.plan}`,
    registeredBy: currentUser()?.name || ""
  };
  try {
    await savePaymentApi(payment);
  } catch (error) {
    return fallar(error.message);
  }
  upsert(state.payments, payment);
  addLocalAuditEvent("TRATAMIENTO_DESCUENTO", `Descontó ${money(monto)} de ${tratamiento.entry.plan}: ${patient?.name || "Paciente"}`, patientId);
  if (appointment && resto <= 0 && state.config.enableAgendaPayments !== false) {
    appointment.status = "ATENDIDA";
    addLocalAuditEvent(
      "APPOINTMENT_ATTENDED",
      `Marco atendida desde descuento de tratamiento: ${patient?.name || "Paciente"} ${appointment.date} ${appointment.time}`,
      patientId
    );
  }
  if (!API_ENABLED) saveState();
  restorePaymentButton();
  /* Si el control cuesta mas de lo que quedaba, la cita sigue en la lista y el
     formulario queda listo para cobrar el resto como un pago normal. */
  if (resto > 0) {
    form.elements.namedItem("descontarTratamiento").checked = false;
    render();
    if (appointment) form.amount.value = resto;
    else if (form.historyId) {
      form.historyId.value = historyId;
      updatePaymentDue();
    }
    aplicarCuadroDeDescuento();
    updatePaymentChange();
    uiAlert(`Se descontaron ${money(monto)} del tratamiento. Falta cobrar ${money(resto)} como pago normal.`);
    return;
  }
  form.reset();
  selectedProductSaleItems = [];
  renderPaymentProductSummary();
  form.date.value = operatingDate();
  render();
}

/* Venta de productos (pedido 2026-11-08). Cada producto cobrado con
   «+ Producto» sale en su propia fila, con el paciente que lo compro; el
   precio de la atencion no entra. Aqui el servidor guarda cada venta como un
   movimiento VENTA del inventario con el id del cobro; el paciente se saca
   del cobro, que viene entero en la carga inicial. */
function mesDeVentasDeProductos() {
  return $("#productSalesMonth")?.value || "";
}

function mesesConVentasDeProductos() {
  return [...new Set((state.inventoryMovements || [])
    .filter((movement) => movement.type === "VENTA")
    .map((movement) => String(movement.date || "").slice(0, 7)))]
    .filter(Boolean)
    .sort()
    .reverse();
}

/* Por donde entro la plata de cada producto (pedido 2026-11-15, replica de
   EmpresaFacil): una columna para Yape y otra para Efectivo en lugar del
   precio unitario, y el total. Plin va con Yape, que para la caja es lo mismo:
   billetera del celular. Tarjeta y transferencia no tienen columna y se avisan
   junto al total.

   Un cobro mixto no dice que parte de cada medio fue al producto y cual a la
   atencion, asi que el producto se reparte en la misma proporcion que el cobro
   entero: si se pago un tercio en efectivo, un tercio del producto va a
   Efectivo. Es un estimado y la fila lo marca con «≈». */
function repartoDelCobro(payment) {
  if (!payment) return { yape: 0, efectivo: 0, otro: 1, nombreDelOtro: "sin medio anotado", mixto: false };
  const partes = paymentSplit(payment);
  const yape = Number(partes.YAPE || 0) + Number(partes.PLIN || 0);
  const efectivo = Number(partes.EFECTIVO || 0);
  const otros = [["TARJETA", "Tarjeta"], ["TRANSFERENCIA", "Transferencia"]].filter(([clave]) => Number(partes[clave] || 0) > 0);
  const otro = otros.reduce((suma, [clave]) => suma + Number(partes[clave] || 0), 0);
  const todo = yape + efectivo + otro;
  if (todo <= 0) return { yape: 0, efectivo: 0, otro: 1, nombreDelOtro: "sin medio anotado", mixto: false };
  return {
    yape: yape / todo,
    efectivo: efectivo / todo,
    otro: otro / todo,
    nombreDelOtro: otros.map(([, nombre]) => nombre).join(" y "),
    mixto: [yape, efectivo, otro].filter((monto) => monto > 0).length > 1
  };
}

const redondeoDeVenta = (monto) => Math.round(monto * 100) / 100;

/* «Yape S/ 55 · Efectivo S/ 55»: cuanto de lo vendido entro por cada medio. */
function ventasPorMedio(filas) {
  const suma = (campo) => redondeoDeVenta(filas.reduce((total, fila) => total + fila[campo], 0));
  const partes = [`Yape ${money(suma("yape"))}`, `Efectivo ${money(suma("efectivo"))}`];
  if (suma("otro") > 0) partes.push(`Otros medios ${money(suma("otro"))}`);
  return partes.join(" · ");
}

/* La celda de Yape o de Efectivo: vacia si por ahi no entro nada, y con «≈»
   delante cuando sale de repartir un cobro mixto. */
function montoDeMedio(fila, medio) {
  if (!(fila[medio] > 0)) return "";
  // en una sola linea: en la tablet «≈ S/ 16» se partia en dos renglones
  return `<span style="white-space:nowrap">${fila.mixto ? "≈ " : ""}${escapeHtml(money(fila[medio]))}</span>`;
}

function ventasDeProductos(mes = mesDeVentasDeProductos()) {
  return (state.inventoryMovements || [])
    .filter((movement) => movement.type === "VENTA" && Number(movement.quantity || 0) > 0 && (!mes || String(movement.date || "").slice(0, 7) === mes))
    .sort((a, b) => `${b.date || ""}${b.createdAt || ""}`.localeCompare(`${a.date || ""}${a.createdAt || ""}`))
    .map((movement) => {
      const pago = movement.paymentId ? state.payments.find((payment) => payment.id === movement.paymentId) : null;
      const cantidad = Number(movement.quantity || 0);
      const precio = Number(movement.unitPrice || 0) || (cantidad ? Number(movement.total || 0) / cantidad : 0);
      const total = redondeoDeVenta(Number(movement.total || cantidad * precio));
      const reparto = repartoDelCobro(pago);
      const yape = redondeoDeVenta(total * reparto.yape);
      const otro = redondeoDeVenta(total * reparto.otro);
      return {
        fecha: movement.date,
        paciente: (pago && patientById(pago.patientId)?.name) || "Venta de mostrador",
        producto: inventoryProductById(movement.productId)?.name || "Producto",
        cantidad,
        precio,
        total,
        yape,
        // lo que sobra va a efectivo, para que las tres partes sumen el total
        efectivo: redondeoDeVenta(total - yape - otro),
        otro,
        nombreDelOtro: otro > 0 ? reparto.nombreDelOtro : "",
        mixto: reparto.mixto
      };
    });
}

function renderMesesDeVentasDeProductos() {
  const select = $("#productSalesMonth");
  if (!select) return;
  const meses = mesesConVentasDeProductos();
  const elegido = select.value;
  select.innerHTML = `<option value="">Todos los meses</option>` +
    meses.map((mes) => `<option value="${escapeHtml(mes)}">${escapeHtml(monthLabel(mes))}</option>`).join("");
  if (meses.includes(elegido)) select.value = elegido;
  else if (select.dataset.tocado) select.value = "";
  else if (meses.length) select.value = meses[0];
}

function renderProductSales() {
  const cuerpo = $("#productSalesTable");
  if (!cuerpo) return;
  renderMesesDeVentasDeProductos();
  const mes = mesDeVentasDeProductos();
  const filas = ventasDeProductos(mes);
  const total = filas.reduce((suma, fila) => suma + fila.total, 0);
  const resumen = $("#productSalesTotal");
  if (resumen) {
    resumen.textContent = filas.length
      ? `${filas.length} producto${filas.length === 1 ? "" : "s"} vendido${filas.length === 1 ? "" : "s"} en ${mes ? monthLabel(mes) : "todos los meses"} · total ${money(total)} · ${ventasPorMedio(filas)}${filas.some((fila) => fila.mixto) ? " · ≈ cobro mixto, repartido en su proporción" : ""}`
      : "";
  }
  cuerpo.innerHTML = filas.map((fila) => `<tr>
      <td>${formatDate(fila.fecha)}</td>
      <td>${escapeHtml(fila.paciente)}</td>
      <td>${escapeHtml(fila.producto)}</td>
      <td>${fila.cantidad}</td>
      <td>${montoDeMedio(fila, "yape")}</td>
      <td>${montoDeMedio(fila, "efectivo")}</td>
      <td><strong>${money(fila.total)}</strong>${fila.otro > 0 ? ` <span class="muted">${escapeHtml(fila.nombreDelOtro)}</span>` : ""}</td>
    </tr>`).join("") || `<tr><td colspan="7">${mes ? "Sin productos vendidos en el mes elegido." : "Aún no se vendió ningún producto. Se cobran con «+ Producto» en Pagos y caja."}</td></tr>`;
}

function exportarVentasDeProductos() {
  const mes = mesDeVentasDeProductos();
  const filas = ventasDeProductos(mes);
  if (!filas.length) return;
  exportCsv(`venta-productos-${mes || "todos"}.csv`, filas.map((fila) => ({
    Fecha: formatDate(fila.fecha),
    Paciente: fila.paciente,
    Producto: fila.producto,
    Cantidad: fila.cantidad,
    "Precio S/": fila.precio.toFixed(2),
    "Yape S/": fila.yape.toFixed(2),
    "Efectivo S/": fila.efectivo.toFixed(2),
    "Otros medios S/": fila.otro.toFixed(2),
    "Total S/": fila.total.toFixed(2),
    "Cobro mixto (reparto estimado)": fila.mixto ? "Sí" : ""
  })));
}

function imprimirVentasDeProductos() {
  const mes = mesDeVentasDeProductos();
  const filas = ventasDeProductos(mes);
  const total = filas.reduce((suma, fila) => suma + fila.total, 0);
  const ventana = window.open("", "_blank");
  if (!ventana) return;
  const cuerpo = filas.map((fila) => `<tr><td>${escapeHtml(formatDate(fila.fecha))}</td><td>${escapeHtml(fila.paciente)}</td><td>${escapeHtml(fila.producto)}</td><td class="num">${fila.cantidad}</td><td class="num">${montoDeMedio(fila, "yape")}</td><td class="num">${montoDeMedio(fila, "efectivo")}</td><td class="num">${escapeHtml(money(fila.total))}${fila.otro > 0 ? ` (${escapeHtml(fila.nombreDelOtro)})` : ""}</td></tr>`).join("")
    || `<tr><td colspan="7">Sin productos vendidos.</td></tr>`;
  ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Venta de productos ${escapeHtml(mes ? monthLabel(mes) : "")}</title><style>
    body{font-family:Arial,sans-serif;padding:24px;color:#111}
    h1{margin:0 0 4px;font-size:22px}
    p{margin:0 0 18px}
    table{width:100%;border-collapse:collapse;font-size:14px}
    td,th{border:1px solid #cfcfcf;padding:8px 10px;text-align:left}
    th{background:#eaf7fa;font-weight:700}
    .num{text-align:right;white-space:nowrap}
    tr.total td{font-weight:700}
    @media print{body{padding:12px}}
  </style></head><body>
    <h1>Venta de productos · ${escapeHtml(mes ? monthLabel(mes) : "todos los meses")}</h1>
    <p>${escapeHtml(state.config?.clinicName || "CM Odontología Estética")}</p>
    <table><thead><tr><th>Fecha</th><th>Paciente</th><th>Producto</th><th class="num">Cant.</th><th class="num">Yape</th><th class="num">Efec.</th><th class="num">Total</th></tr></thead>
    <tbody>${cuerpo}<tr class="total"><td colspan="4">Total</td><td class="num">${escapeHtml(money(filas.reduce((suma, fila) => suma + fila.yape, 0)))}</td><td class="num">${escapeHtml(money(filas.reduce((suma, fila) => suma + fila.efectivo, 0)))}</td><td class="num">${escapeHtml(money(total))}</td></tr></tbody></table>
    ${filas.some((fila) => fila.mixto) ? `<p style="margin-top:10px;font-size:12px">≈ Cobro mixto: el producto se repartió entre Yape y Efectivo en la misma proporción del cobro.</p>` : ""}
    <script>window.addEventListener("load", function () { setTimeout(function () { window.print(); }, 250); });<\/script>
  </body></html>`);
  ventana.document.close();
}

function mesesConMovimientos() {
  return [...new Set(state.inventoryMovements.map((movement) => String(movement.date || "").slice(0, 7)))]
    .filter(Boolean)
    .sort()
    .reverse();
}

function mesElegidoDeMovimientos() {
  return $("#inventoryMovementMonth")?.value || "";
}

function renderMesesDeMovimientos() {
  const select = $("#inventoryMovementMonth");
  if (!select) return;
  const meses = mesesConMovimientos();
  const elegido = select.value;
  select.innerHTML = `<option value="">Todos los meses</option>` +
    meses.map((mes) => `<option value="${escapeHtml(mes)}">${escapeHtml(monthLabel(mes))}</option>`).join("");
  /* Al entrar se muestra el mes mas reciente; despues manda lo que haya
     elegido, aunque sea "todos". */
  if (meses.includes(elegido)) select.value = elegido;
  else if (select.dataset.tocado) select.value = "";
  else if (meses.length) select.value = meses[0];
}

function renderInventory() {
  fillInventoryProductSelects();
  const productRows = $("#inventoryProductsTable");
  const movementRows = $("#inventoryMovementsTable");
  if (!productRows || !movementRows) return;
  const products = activeInventoryProducts();
  productRows.innerHTML = products.map((product) => {
    const lowStock = Number(product.stock || 0) <= Number(product.minStock || 0) && Number(product.minStock || 0) > 0;
    return `<tr>
      <td><strong>${escapeHtml(product.name)}</strong><br><span class="muted">${escapeHtml(product.unit || "Unidad")}</span></td>
      <td><span class="status ${lowStock ? "danger" : ""}">${Number(product.stock || 0)}</span></td>
      <td>${money(product.price)}</td>
      <td>${Number(product.minStock || 0)}</td>
      <td class="row-actions"><button class="small-btn" data-edit-product="${product.id}">Editar</button>${canDeleteInventoryProducts() ? `<button class="small-btn danger-btn icon-btn" type="button" data-delete-product="${product.id}" title="Eliminar producto" aria-label="Eliminar ${escapeHtml(product.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>` : ""}</td>
    </tr>`;
  }).join("") || `<tr><td colspan="5">Aun no hay productos registrados.</td></tr>`;

  renderMesesDeMovimientos();
  const mes = mesElegidoDeMovimientos();
  const movements = state.inventoryMovements
    .filter((movement) => !mes || String(movement.date || "").slice(0, 7) === mes)
    .sort((a, b) => `${b.date || ""}${b.createdAt || ""}`.localeCompare(`${a.date || ""}${a.createdAt || ""}`));
  const resumen = $("#inventoryMovementTotal");
  if (resumen) {
    const ventas = movements.filter((movement) => movement.type === "VENTA").reduce((suma, movement) => suma + Number(movement.total || 0), 0);
    resumen.textContent = movements.length
      ? `${movements.length} movimiento${movements.length === 1 ? "" : "s"} en ${mes ? monthLabel(mes) : "todos los meses"} · ventas ${money(ventas)}`
      : "";
  }
  // con un mes elegido se ve el mes entero; "todos" se corta para no colgar la pantalla
  movementRows.innerHTML = movements.slice(0, mes ? movements.length : 300).map((movement) => {
    const product = inventoryProductById(movement.productId);
    return `<tr>
      <td>${formatDate(movement.date)}</td>
      <td>${escapeHtml(product?.name || "Producto")}</td>
      <td><span class="status ${movement.type === "SALIDA" || movement.type === "VENTA" ? "danger" : ""}">${escapeHtml(movement.type)}</span></td>
      <td>${Number(movement.quantity || 0)}</td>
      <td>${money(movement.total)}</td>
      <td>${escapeHtml(movement.detail || "")}</td>
    </tr>`;
  }).join("") || `<tr><td colspan="6">${state.inventoryMovements.length ? "Sin movimientos en el mes elegido." : "Sin movimientos de inventario."}</td></tr>`;
}

function applyProductTotalToPaymentForm() {
  const form = $("#paymentForm");
  if (!form) return;
  const base = Number(form.dataset.basePaymentAmount || form.amount?.value || 0);
  const productTotal = paymentProductTotal();
  const extras = serviciosExtraTotal();
  const total = base + productTotal + extras;
  if (form.amount) form.amount.value = total ? cents(total) / 100 : "";
  /* Los servicios agregados se suman al saldo: el saldo de la atencion queda
     guardado aparte para no sumarlos dos veces al redibujar. */
  if (form.amountDue) {
    const saldoBase = Number(form.amountDue.dataset.base ?? form.amountDue.value ?? 0);
    form.amountDue.dataset.base = saldoBase;
    form.amountDue.value = cents(saldoBase + extras) / 100;
  }
  renderPaymentProductSummary();
  updatePaymentChange();
}

/* Servicios escritos a mano en el cobro -una consulta, una radiografia-, con
   su precio. Se suman al saldo y al monto que paga, entran a caja, y no abonan
   a la deuda ni al tratamiento que se cobra. */
function serviciosExtraTotal() {
  return serviciosExtra.reduce((suma, item) => suma + Math.max(0, Number(item.monto || 0)), 0);
}

// el saldo de la atencion, sin los servicios: esos se suman encima
function ponerSaldoBase(form, saldo) {
  form.amountDue.dataset.base = Number(saldo || 0);
  form.amountDue.value = Number(saldo || 0) + serviciosExtraTotal();
}

// solo se dibuja al agregar o quitar; al escribir no, para no perder el cursor
function renderServiciosExtra() {
  const caja = $("#serviciosExtra");
  if (!caja) return;
  caja.hidden = !serviciosExtra.length;
  caja.innerHTML = serviciosExtra.map((item, index) => `<div class="servicio-extra-fila">
      <input data-servicio-texto="${index}" value="${escapeHtml(item.texto || "")}" placeholder="Servicio, ej. Radiografia" aria-label="Servicio" maxlength="80" />
      <input data-servicio-monto="${index}" value="${item.monto === "" || item.monto === undefined ? "" : escapeHtml(String(item.monto))}" type="number" min="0" step="0.01" placeholder="S/ 0.00" aria-label="Precio" />
      <button type="button" class="servicio-extra-quitar" data-servicio-quitar="${index}" title="Quitar" aria-label="Quitar servicio">×</button>
    </div>`).join("");
}

function renderPaymentProductSummary() {
  const summary = $("#paymentProductSummary");
  if (!summary) return;
  if (!selectedProductSaleItems.length) {
    summary.hidden = true;
    summary.innerHTML = "";
    return;
  }
  summary.hidden = false;
  summary.innerHTML = `
    <strong>Productos: ${money(paymentProductTotal())}</strong>
    <span>${escapeHtml(productSaleDescription())}</span>
    <button type="button" class="inline-edit-btn" id="removePaymentProductsBtn">Quitar</button>
  `;
}

function fillInventoryProductSelects() {
  const products = activeInventoryProducts();
  const options = products.map((product) => `${product.name} - stock ${Number(product.stock || 0)}`);
  const values = products.map((product) => product.id);
  $$('#inventoryMovementForm select[name="productId"]').forEach((select) => {
    const selected = select.value;
    select.innerHTML = values.map((value, index) => `<option value="${value}">${escapeHtml(options[index])}</option>`).join("");
    if (selected && values.includes(selected)) select.value = selected;
  });
}

function openProductSaleDialog() {
  const dialog = $("#productSaleDialog");
  if (!dialog) return;
  renderProductSaleDialog();
  dialog.showModal();
}

function productSaleItemById(productId) {
  return selectedProductSaleItems.find((item) => item.productId === productId);
}

function setProductSaleQuantity(productId, quantity) {
  const product = inventoryProductById(productId);
  if (!product) return;
  const normalizedQty = Math.max(0, Math.min(Number(product.stock || 0), Number(quantity || 0)));
  const existing = productSaleItemById(productId);
  if (normalizedQty <= 0) {
    selectedProductSaleItems = selectedProductSaleItems.filter((item) => item.productId !== productId);
  } else if (existing) {
    existing.quantity = normalizedQty;
    existing.price = Number(product.price || 0);
    existing.name = product.name;
  } else {
    selectedProductSaleItems.push({
      productId,
      name: product.name,
      quantity: normalizedQty,
      price: Number(product.price || 0)
    });
  }
  renderProductSaleDialog();
  applyProductTotalToPaymentForm();
}

function renderProductSaleDialog() {
  const list = $("#productSaleList");
  const total = $("#productSaleTotal");
  const summary = $("#productSaleModalSummary");
  if (!list || !total) return;
  const products = activeInventoryProducts().filter((product) => Number(product.stock || 0) > 0);
  list.innerHTML = products.map((product) => {
    const selected = productSaleItemById(product.id);
    const qty = Number(selected?.quantity || 0);
    return `<article class="product-sale-card ${qty ? "selected" : ""}">
      <div>
        <strong>${escapeHtml(product.name)}</strong>
        <span>${money(product.price)} · Stock ${Number(product.stock || 0)}</span>
      </div>
      <div class="qty-stepper">
        <button type="button" data-product-step="${product.id}" data-step="-1">-</button>
        <input type="number" min="0" max="${Number(product.stock || 0)}" step="1" value="${qty}" data-product-qty="${product.id}" />
        <button type="button" data-product-step="${product.id}" data-step="1">+</button>
      </div>
    </article>`;
  }).join("") || `<p class="muted">No hay productos con stock disponible.</p>`;
  total.textContent = `Total ${money(paymentProductTotal())}`;
  if (summary) summary.textContent = selectedProductSaleItems.length ? productSaleDescription() : "Selecciona productos en stock.";
}

async function clearSelectedHistoryDebt() {
  if (!isAdmin()) return;
  const form = $("#paymentForm");
  const history = historyById(form?.historyId?.value);
  if (!history) return;
  const balance = historyBalance(history.id);
  if (balance <= 0) return;
  const patient = patientById(history.patientId);
  if (!(await uiConfirm(`¿Quitar la deuda pendiente de ${patient?.name || "paciente"} por ${money(balance)}? La atención y la agenda quedarán registradas.`))) return;
  const updated = {
    ...history,
    agreedPrice: historyPaid(history.id),
    creditPending: false,
    creditAmount: 0,
    creditDueDate: "",
    creditNote: ""
  };
  try {
    await saveClinicalHistoryApi(updated);
  } catch (error) {
    uiAlert(error.message);
    return;
  }
  upsert(state.clinicalHistory, updated);
  if (forcedPaymentHistoryId === history.id) forcedPaymentHistoryId = "";
  if (!API_ENABLED) saveState();
  render();
}

function updatePaymentChange() {
  const form = $("#paymentForm");
  if (!form) return;
  const amount = Number(form.amount.value || 0);
  const method = String(form.method?.value || "").toUpperCase();
  const cashPortion = method === "MIXTO" ? Number(form.cashAmount?.value || 0) : method === "EFECTIVO" ? amount : 0;
  if (cashPortion <= 0) {
    form.cashReceived.value = "";
    form.cashReceived.disabled = true;
    form.change.value = "";
    updateMixedPaymentSummary();
    return;
  }
  form.cashReceived.disabled = false;
  const received = Number(form.cashReceived.value || cashPortion || 0);
  form.change.value = Math.max(0, received - cashPortion).toFixed(2);
  updateMixedPaymentSummary();
}

function mixedPaymentTotalFromDialog() {
  const dialogForm = $("#mixedPaymentForm");
  if (!dialogForm) return 0;
  return Number(dialogForm.cashAmount.value || 0) + Number(dialogForm.walletAmount.value || 0);
}

function updateMixedPaymentDialogSummary() {
  const paymentForm = $("#paymentForm");
  const dialogSummary = $("#mixedPaymentDialogSummary");
  if (!paymentForm || !dialogSummary) return;
  const amount = Number(paymentForm.amount.value || 0);
  const total = mixedPaymentTotalFromDialog();
  const diff = amount - total;
  dialogSummary.textContent = cents(diff) === 0
    ? `Distribuido ${money(total)} completo.`
    : `${diff > 0 ? "Falta" : "Sobra"} ${money(Math.abs(diff))}`;
  dialogSummary.classList.toggle("invalid", cents(diff) !== 0);
}

function openMixedPaymentDialog() {
  const paymentForm = $("#paymentForm");
  const dialog = $("#mixedPaymentDialog");
  const dialogForm = $("#mixedPaymentForm");
  if (!paymentForm || !dialog || !dialogForm) return;
  dialogForm.cashAmount.value = Number(paymentForm.cashAmount?.value || 0) || "";
  dialogForm.walletAmount.value = Number(paymentForm.yapeAmount?.value || 0) || "";
  updateMixedPaymentDialogSummary();
  dialog.showModal();
}

function applyMixedPaymentDialog() {
  const paymentForm = $("#paymentForm");
  const dialog = $("#mixedPaymentDialog");
  const dialogForm = $("#mixedPaymentForm");
  if (!paymentForm || !dialogForm) return;
  const amount = Number(paymentForm.amount.value || 0);
  const cashAmount = Number(dialogForm.cashAmount.value || 0);
  const walletAmount = Number(dialogForm.walletAmount.value || 0);
  if (cents(cashAmount + walletAmount) !== cents(amount)) {
    uiAlert("La suma del pago mixto debe coincidir con el monto que paga.");
    updateMixedPaymentDialogSummary();
    return;
  }
  paymentForm.cashAmount.value = cashAmount || "";
  paymentForm.yapeAmount.value = walletAmount || "";
  paymentForm.plinAmount.value = "";
  paymentForm.cardAmount.value = "";
  paymentForm.transferAmount.value = "";
  updatePaymentChange();
  dialog?.close();
}

function toggleMixedPaymentFields() {
  const form = $("#paymentForm");
  const fields = $("#mixedPaymentFields");
  if (!form || !fields) return;
  const isMixed = String(form.method?.value || "").toUpperCase() === "MIXTO";
  fields.hidden = !isMixed;
  if (isMixed) openMixedPaymentDialog();
  updateMixedPaymentSummary();
}

function updateMixedPaymentSummary() {
  const form = $("#paymentForm");
  const summary = $("#mixedPaymentSummary");
  if (!form || !summary) return;
  const isMixed = String(form.method?.value || "").toUpperCase() === "MIXTO";
  if (!isMixed) {
    summary.textContent = "";
    summary.classList.remove("invalid");
    return;
  }
  const amount = Number(form.amount.value || 0);
  const total = paymentSplitFields.reduce((sum, field) => sum + Number(form[field.key]?.value || 0), 0);
  const diff = amount - total;
  summary.textContent = cents(diff) === 0
    ? `Mixto: efectivo ${money(Number(form.cashAmount?.value || 0))} + Yape/Plin/Transferencia ${money(Number(form.yapeAmount?.value || 0))}.`
    : `${diff > 0 ? "Falta" : "Sobra"} ${money(Math.abs(diff))}`;
  summary.classList.toggle("invalid", cents(diff) !== 0);
}

function paymentSplitFromForm(data, amount) {
  const method = String(data.method || "").toUpperCase();
  const split = { cashAmount: 0, yapeAmount: 0, plinAmount: 0, cardAmount: 0, transferAmount: 0 };
  if (method === "MIXTO") {
    paymentSplitFields.forEach((field) => {
      split[field.key] = Number(data[field.key] || 0);
    });
    const total = Object.values(split).reduce((sum, value) => sum + Number(value || 0), 0);
    if (cents(total) !== cents(amount)) {
      return { error: "La suma del pago mixto debe coincidir con el monto que paga.", split };
    }
    return { split };
  }
  const field = paymentSplitFields.find((item) => item.method === method);
  if (field) split[field.key] = amount;
  return { split };
}

function openPaymentForHistory(historyId) {
  const history = historyById(historyId);
  if (!history) return;
  forcedPaymentHistoryId = historyId;
  setView("pagos");
  fillPaymentPatientSelect($('#paymentForm select[name="patientId"]'), history.patientId);
  renderTreatmentPaymentOptions();
  const historySelect = $('#paymentForm select[name="historyId"]');
  if (historySelect) historySelect.value = historyId;
  const form = $("#paymentForm");
  if (form?.date) form.date.value = operatingDate();
  updatePaymentDue();
  setTimeout(() => $('#paymentForm input[name="cashReceived"]')?.focus(), 0);
}

function receivableEntryFromForm(data) {
  const patient = patientById(data.patientId);
  const amount = Number(data.creditAmount || 0);
  return {
    id: uid("h"),
    patientId: data.patientId,
    /* La fecha de la atencion, no la de hoy. Antes siempre era hoy: la deuda de
       quien se atendio ayer quedaba colgando del dia equivocado, y si ese
       paciente tenia cita hoy lo sacaba de la lista de Historial de hoy. */
    date: data.attentionDate || todayISO(),
    /* Lo que se eligio en el formulario, que normalmente es el doctor asignado
       pero puede ser quien lo reemplazo ese dia. De aqui sale la comision
       cuando el paciente venga a pagar, asi que no se deduce: se anota. */
    attendedBy: String(data.attendedBy || "").trim() || patient?.doctor || currentUser()?.name || "",
    attended: true,
    reason: "Cuenta por cobrar",
    anamnesis: "",
    exam: "",
    diagnosis: "",
    plan: "",
    procedure: "",
    instructions: "",
    agreedPrice: amount,
    creditPending: true,
    creditAmount: amount,
    creditDueDate: data.creditDueDate || todayISO(),
    creditNote: data.creditNote || ""
  };
}

function receivablePatientMatches(query) {
  const normalized = String(query || "").trim().toLowerCase();
  if (normalized.length < 3) return [];
  return state.patients
    .filter((patient) => [patient.name, patient.dni, patient.phone].join(" ").toLowerCase().includes(normalized))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 12);
}

function patientOptionLabel(patient) {
  return `${patient.name} - ${patient.dni}`;
}

function selectReceivablePatient(patient) {
  const form = $("#manualReceivableForm");
  if (!form || !patient) return;
  form.patientId.value = patient.id;
  form.patientSearch.value = patientOptionLabel(patient);
  if (form.attentionDate) form.attentionDate.value = fechaDeAtencionSugerida(patient.id);
  sugerirDoctorDeLaCuenta();
  const suggestions = $("#receivablePatientSuggestions");
  if (suggestions) suggestions.innerHTML = "";
}

/* Quien atendio queda anotado el dia que se atendio, por quien estuvo ahi. Es
   lo que hace que la comision caiga bien cuando el paciente viene a pagar
   semanas despues: para entonces nadie se acuerda de quien lo vio. Igual que en
   el cobro, el asignado va arriba y debajo los que lo reemplazan. */
function sugerirDoctorDeLaCuenta() {
  const form = $("#manualReceivableForm");
  const select = form?.elements.namedItem("attendedBy");
  if (!select) return;
  const asignado = patientById(form.patientId.value)?.doctor || "";
  const actual = asignado || select.value;
  const lista = [actual, ...state.config.doctors.filter((doctor) => doctor && doctor !== actual)];
  fillSelect(select, lista.filter(Boolean), actual);
}

function renderReceivablePatientSuggestions() {
  const form = $("#manualReceivableForm");
  const suggestions = $("#receivablePatientSuggestions");
  if (!form || !suggestions) return;
  const query = form.patientSearch.value;
  const matches = receivablePatientMatches(query);
  if (form.patientId.value) {
    const selected = patientById(form.patientId.value);
    if (!selected || form.patientSearch.value !== patientOptionLabel(selected)) form.patientId.value = "";
  }
  suggestions.innerHTML = matches.map((patient) => `
    <button type="button" data-select-receivable-patient="${patient.id}">
      <strong>${escapeHtml(patient.name)}</strong>
      <span>${escapeHtml(patient.dni)}${patient.phone ? ` | ${escapeHtml(patient.phone)}` : ""}</span>
    </button>
  `).join("");
}

async function updateReceivableAmount(entry, amount) {
  const updated = { ...entry, agreedPrice: amount, creditAmount: amount };
  await saveReceivableApi(updated, { editAmount: true });
  upsert(state.clinicalHistory, updated);
  if (!API_ENABLED) saveState();
  render();
}

/* Anular una deuda que ya no corresponde -anotada por error, perdonada-. No
   se borra: la ficha queda, solo deja de estar pendiente y sale de la agenda
   de cobro. Lo que ya se abono sigue en caja. */
async function voidReceivable(entry) {
  /* Anotada por error o duplicada: se borra. Antes solo se le apagaba la marca
     de pendiente y el monto seguia en pie, asi que el paciente la seguia
     debiendo y la deuda reaparecia en Caja como atencion pendiente -Cuentas
     por cobrar lista las que tienen la marca y Caja las que no-, o sea que
     anular la mudaba de lista en vez de cancelarla.

     Si ya tiene cobros no se puede borrar sin dejar ese dinero huerfano: en
     ese caso se le pone de precio lo ya pagado, que deja el saldo en cero y
     no toca la caja. */
  if (historyPaid(entry.id) <= 0) {
    await deleteReceivableApi(entry.id);
    state.clinicalHistory = state.clinicalHistory.filter((item) => item.id !== entry.id);
    if (!API_ENABLED) saveState();
    render();
    return;
  }
  const updated = { ...entry, creditPending: false, creditAmount: 0, agreedPrice: historyPaid(entry.id) };
  await saveReceivableApi(updated, { editAmount: true });
  upsert(state.clinicalHistory, updated);
  if (!API_ENABLED) saveState();
  render();
}

function openCreditDialog() {
  const historyForm = $("#historyForm");
  const creditForm = $("#creditForm");
  if (!historyForm || !creditForm) return;
  creditForm.creditAmount.value = historyForm.agreedPrice.value || historyForm.creditAmount.value || "";
  creditForm.creditDueDate.value = historyForm.creditDueDate.value || todayISO();
  creditForm.creditNote.value = historyForm.creditNote.value || "";
  $("#creditDialog").showModal();
}

function updateCreditSummary() {
  const form = $("#historyForm");
  const summary = $("#creditSummary");
  if (!form || !summary) return;
  const checked = Boolean(form.creditPending.checked);
  summary.hidden = !checked;
  summary.textContent = checked
    ? `Pago pendiente: ${money(Number(form.creditAmount.value || form.agreedPrice.value || 0))} para ${form.creditDueDate.value ? formatDate(form.creditDueDate.value) : "fecha por definir"}${form.creditNote.value ? ` - ${form.creditNote.value}` : ""}`
    : "";
}

function syncAssignedDoctor() {
  const historyForm = $("#historyForm");
  if (historyForm?.patientId && historyForm?.attendedBy) {
    const patient = patientById(historyForm.patientId.value);
    historyForm.attendedBy.value = patient?.doctor || "";
  }
}

function syncAppointmentDoctor() {
  const form = $("#appointmentForm");
  if (!form?.patientId || !form?.doctor) return;
  const patient = patientById(form.patientId.value);
  if (patient?.doctor) form.doctor.value = patient.doctor;
}

function normalizedPatientName(patient) {
  return String(patient?.name || "").trim().replace(/\s+/g, " ").toUpperCase();
}

function patientPaymentMissingFields(patient) {
  const missing = [];
  if (!String(patient?.name || "").trim()) missing.push("nombre completo");
  if (!String(patient?.dni || "").trim()) missing.push("DNI");
  if (!String(patient?.phone || "").trim()) missing.push("número de celular");
  if (!String(patient?.birthDate || "").trim()) missing.push("fecha de nacimiento");
  return missing;
}

const SLOT_FREE_STATUSES = ["CANCELADA", "NO_ASISTIO", "REPROGRAMADA"];

function isSlotBlockingAppointment(appointment) {
  return Boolean(appointment && !SLOT_FREE_STATUSES.includes(appointment.status));
}

/* El aviso de WhatsApp de esta cita, o null. Si la cita se movio de dia
   despues del aviso, ese aviso ya no habla de ella. */
function whatsappDeCita(cita) {
  const info = cita?.whatsapp;
  if (!info || info.fecha !== cita.date) return null;
  return info;
}

/* El paciente toco «Reprogramar» y nadie del consultorio lo atendio todavia.
   No cambia el estado de la cita -sigue ocupando su turno- porque el
   consultorio es quien llama y decide; solo se avisa en la agenda y entra a
   Seguimiento de citas. */
function pideReprogramarPorWhatsapp(cita) {
  const info = whatsappDeCita(cita);
  return Boolean(info && info.respuesta === "REPROGRAMAR" && !info.atendidoAt && isSlotBlockingAppointment(cita));
}

function confirmoPorWhatsapp(cita) {
  const info = whatsappDeCita(cita);
  return Boolean(info && info.respuesta === "CONFIRMA");
}

function hayWhatsappAutomatico() {
  return Boolean(whatsappAutomatico?.activo);
}

function horaDelAviso(iso) {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return horaDeTarjeta(`${String(fecha.getHours()).padStart(2, "0")}:${String(fecha.getMinutes()).padStart(2, "0")}`);
}

/* Para la tarjeta de Recordatorios: una frase corta con lo que paso. */
function resumenWhatsapp(cita) {
  const info = whatsappDeCita(cita);
  if (!info) return null;
  if (info.entrega === "fallido") {
    /* Lo que devuelve Meta viene en ingles y no le dice nada a recepcion.
       «Message undeliverable» es el de siempre: ese numero no tiene WhatsApp,
       lo tiene sin actualizar o bloqueo a los negocios. */
    const motivo = /undeliverable/i.test(info.error || "")
      ? "el número no tiene WhatsApp o lo tiene desactualizado"
      : info.error || "";
    return { clase: "wa-fallido", texto: `WhatsApp no pudo entregarlo${motivo ? `: ${motivo}` : ""}. Avísale a mano.` };
  }
  const envio = `Enviado ${horaDelAviso(info.enviadoAt)}`;
  if (info.respuesta === "CONFIRMA") return { clase: "wa-confirma", texto: `${envio} · Confirmó ${horaDelAviso(info.respondidoAt)}` };
  if (info.respuesta === "REPROGRAMAR") {
    return { clase: "wa-reprogramar", texto: `${envio} · Pidió reprogramar ${horaDelAviso(info.respondidoAt)}${info.atendidoAt ? " · atendido" : ""}` };
  }
  if (info.respuesta === "OTRO") return { clase: "wa-otro", texto: `${envio} · Escribió: ${info.respuestaTexto || "…"}` };
  const entrega = info.entrega === "leido" ? "leído" : info.entrega === "entregado" ? "entregado" : "enviado";
  return { clase: "wa-pendiente", texto: `${envio} · ${entrega}, sin respuesta` };
}

/* Lo que el recordatorio dejo dicho y la agenda tiene que mostrar, en el mismo
   sitio y con la misma letra: confirmado (por WhatsApp o a mano), pidio
   reprogramar, o el aviso no salio. Confirmada manda sobre lo demas: si el
   aviso no salio y recepcion llamo y el paciente confirmo, se lee «Confirmó».
   Esa etiqueta reemplaza al boton: un clic sobre ella deshace la confirmacion. */
function avisoWhatsappEnAgenda(appointment) {
  if (appointment.confirmada) {
    return `<button type="button" class="wa-badge wa-confirmado" data-confirm-appointment="${appointment.id}" title="${confirmoPorWhatsapp(appointment) ? "El paciente confirmó por WhatsApp." : "El paciente confirmó."} Clic para deshacer.">Confirmó</button>`;
  }
  if (pideReprogramarPorWhatsapp(appointment)) {
    return `<span class="wa-badge wa-reprogramar" title="Pidió reprogramar por WhatsApp. Está en Seguimiento de citas.">Pidió reprog.</span>`;
  }
  const info = whatsappDeCita(appointment);
  if (info?.entrega === "fallido") {
    return `<span class="wa-badge wa-fallido" title="El recordatorio por WhatsApp no se pudo enviar${info.error ? `: ${escapeHtml(info.error)}` : ""}. Avísele a mano.">Sin aviso</span>`;
  }
  return "";
}

function appointmentFollowUpStatus(appointment) {
  if (!appointment) return "";
  if (appointment.followUpStatus) return appointment.followUpStatus;
  if (["CANCELADA", "NO_ASISTIO"].includes(appointment.status)) return "PENDIENTE_REPROGRAMAR";
  if (appointment.status === "REPROGRAMADA") return appointment.newAppointmentId ? "REPROGRAMADO" : "PENDIENTE_REPROGRAMAR";
  return "";
}

function relatedFollowUpAppointments(appointment) {
  if (!appointment) return [];
  return state.appointments
    .filter((item) => {
      if (item.id === appointment.id || item.patientId !== appointment.patientId) return false;
      // desde la misma franja en adelante: el paciente puede tener dos
      // registros a la misma hora, el que se cancelo y el que si se atendio
      if (appointmentSortKey(item) < appointmentSortKey(appointment)) return false;
      return !["CANCELADA", "NO_ASISTIO", "REPROGRAMADA"].includes(String(item.status || "").toUpperCase());
    })
    .sort((a, b) => appointmentSortKey(a).localeCompare(appointmentSortKey(b)));
}

function attendedAfterFollowUp(appointment) {
  return relatedFollowUpAppointments(appointment).find((item) => String(item.status || "").toUpperCase() === "ATENDIDA");
}

function nextAppointmentAfterFollowUp(appointment) {
  return relatedFollowUpAppointments(appointment).find((item) => String(item.status || "").toUpperCase() !== "ATENDIDA") || null;
}

/* Una cita que se reprograma y vuelve a fallar deja dos filas: la vieja, que ya
   no aporta nada, y la nueva, que es el caso vivo. Con tres reprogramaciones son
   tres filas del mismo paciente. Solo interesa la ultima. */
/* La cita a la que se paso esta al reprogramarla, si se conoce. */
function citaNuevaDe(appointment) {
  if (!appointment?.newAppointmentId) return null;
  return state.appointments.find((item) => item.id === appointment.newAppointmentId) || null;
}

function citaQueFallo(appointment) {
  return ["CANCELADA", "NO_ASISTIO", "REPROGRAMADA"].includes(String(appointment?.status || "").toUpperCase());
}

/* Siguiendo las reprogramaciones desde una cita, ¿se llega a la otra? El orden
   de una cadena lo da ese enlace y no el reloj: una cita se puede reprogramar
   para media hora ANTES el mismo dia, y por la hora la vieja parecia la ultima. */
function reprogramaHacia(desde, hasta) {
  let paso = citaNuevaDe(desde);
  for (let i = 0; paso && i < 12; i += 1) {
    if (paso.id === hasta.id) return true;
    paso = citaNuevaDe(paso);
  }
  return false;
}

function haySeguimientoMasReciente(appointment) {
  return state.appointments.some((item) => {
    if (item.id === appointment.id || item.patientId !== appointment.patientId) return false;
    if (appointmentSortKey(item) <= appointmentSortKey(appointment)) return false;
    // la cita de la que viene esta no es "mas reciente", aunque su hora sea posterior
    if (reprogramaHacia(item, appointment)) return false;
    if (String(item.followUpStatus || "").toUpperCase() === "CERRADO") return false;
    return ["CANCELADA", "NO_ASISTIO", "REPROGRAMADA"].includes(String(item.status || "").toUpperCase());
  });
}

function isFollowUpOpen(appointment) {
  const status = appointmentFollowUpStatus(appointment);
  if (!status || status === "CERRADO") return false;
  /* Si la cita termino atendida no hay nada que reprogramar: el paciente vino.
     Pasa al cancelar y que despues venga igual -cobrarla la marca atendida- y
     antes se quedaba en la lista de llamar para siempre. */
  if (String(appointment.status || "").toUpperCase() === "ATENDIDA") return false;
  if (attendedAfterFollowUp(appointment)) return false;
  if (haySeguimientoMasReciente(appointment)) return false;
  /* Se reprogramo y la cita nueva tampoco se dio -la cancelaron, no vino o se
     volvio a mover-: lo que vale es esa ultima, que tiene su propia fila. Esta
     se quedaba en ambar diciendo "reprogramado" con una cita ya cancelada al
     lado. Si la nueva la cerraron a mano, el caso esta cerrado para las dos. */
  if (citaQueFallo(citaNuevaDe(appointment))) return false;
  if (status === "REPROGRAMADO") {
    const next = appointment.newAppointmentId ? state.appointments.find((item) => item.id === appointment.newAppointmentId) : null;
    return !next || next.status !== "ATENDIDA";
  }
  return status === "PENDIENTE_REPROGRAMAR";
}

function appointmentFollowUps() {
  return state.appointments
    .filter((appointment) => isFollowUpOpen(appointment) || pideReprogramarPorWhatsapp(appointment))
    .sort((a, b) => appointmentSortKey(b).localeCompare(appointmentSortKey(a)));
}

function followUpLabel(appointment) {
  if (pideReprogramarPorWhatsapp(appointment)) return "PIDE REPROG.";
  if (nextAppointmentAfterFollowUp(appointment)) return "REPROG.";
  return appointmentFollowUpStatus(appointment) === "REPROGRAMADO" ? "REPROG." : "PENDIENTE";
}

function followUpClass(appointment) {
  if (pideReprogramarPorWhatsapp(appointment)) return "followup-pending";
  return nextAppointmentAfterFollowUp(appointment) || appointmentFollowUpStatus(appointment) === "REPROGRAMADO" ? "followup-rescheduled" : "followup-pending";
}

function followUpNextText(appointment) {
  if (pideReprogramarPorWhatsapp(appointment)) return "Pidió reprogramar por WhatsApp; la cita sigue en agenda";
  const next = (appointment.newAppointmentId ? state.appointments.find((item) => item.id === appointment.newAppointmentId) : null) || nextAppointmentAfterFollowUp(appointment);
  return next ? `${formatDate(next.date)} ${agendaTimeLabel(next.time)} | ${appointmentStatusText(next.status)}` : "Pendiente";
}

function whatsappPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("51") ? digits : `51${digits}`;
}

function findAppointmentConflict(candidate) {
  const candidatePatient = patientById(candidate.patientId);
  const candidateName = normalizedPatientName(candidatePatient);
  const duplicatePatientAppointment = state.appointments.find((appointment) => {
    if (appointment.id === candidate.id || appointment.date !== candidate.date || !isSlotBlockingAppointment(appointment)) return false;
    if (String(appointment.patientId) === String(candidate.patientId)) return true;
    return Boolean(candidateName && normalizedPatientName(patientById(appointment.patientId)) === candidateName);
  });
  if (duplicatePatientAppointment) {
    return {
      type: "patient",
      message: `${candidatePatient?.name || "Este paciente"} ya tiene una cita activa el ${formatDate(duplicatePatientAppointment.date)} a las ${agendaTimeLabel(duplicatePatientAppointment.time)}. Revisa la agenda antes de duplicar el nombre.`
    };
  }
  const sameDateTime = state.appointments.filter((appointment) =>
    appointment.id !== candidate.id &&
    appointment.date === candidate.date &&
    appointment.time === candidate.time &&
    isSlotBlockingAppointment(appointment)
  );
  const unitConflict = sameDateTime.find((appointment) => appointment.unit === candidate.unit);
  if (unitConflict) {
    return {
      type: "unit",
      message: `La ${candidate.unit} ya esta ocupada a las ${candidate.time}. Cambia a otra unidad disponible, por ejemplo Unidad 2 si esta libre.`
    };
  }
  const doctorConflict = sameDateTime.find((appointment) => appointment.doctor === candidate.doctor);
  if (doctorConflict) {
    const patient = patientById(doctorConflict.patientId);
    return {
      type: "doctor",
      message: `${candidate.doctor} ya tiene una cita a las ${candidate.time} con ${patient?.name || "otro paciente"}. Cambia la hora o selecciona otro doctor.`
    };
  }
  return null;
}

/* Cumpleaños de hoy en el Inicio, debajo de las alertas (2026-12-19, igual
   que en EmpresaFacil). Se compara solo mes y dia. Al nacido un 29 de febrero
   se le muestra el 28 en los años que no son bisiestos, que si no solo saldria
   una vez cada cuatro años. Quien nacio hoy mismo no cumple nada todavia. De
   la fecha se toman los diez primeros caracteres por si el servidor la manda
   con hora. */
function pacientesDeCumpleanios(fecha = todayISO()) {
  const [anio, mes, dia] = String(fecha).split("-").map(Number);
  const bisiesto = (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
  return state.patients
    .filter((patient) => {
      const nacimiento = String(patient?.birthDate || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(nacimiento) || nacimiento >= fecha) return false;
      const suMes = Number(nacimiento.slice(5, 7));
      const suDia = Number(nacimiento.slice(8, 10));
      if (suMes === mes && suDia === dia) return true;
      return !bisiesto && suMes === 2 && suDia === 29 && mes === 2 && dia === 28;
    })
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
}

/* Van en su propio bloque dentro del panel de Alertas, debajo de la lista y
   solo con el nombre: asi lo pidio el usuario, con el aspecto de una alerta
   pero sin mezclarlos con ellas. */
function renderCumpleanios(today) {
  const lista = $("#birthdayList");
  if (!lista) return;
  const cumplen = pacientesDeCumpleanios(today);
  lista.innerHTML = cumplen.length
    ? cumplen.map((patient) => `<div class="appointment-card"><strong>${escapeHtml(patient.name)}</strong></div>`).join("")
    : `<p class="muted">Hoy ningún paciente cumple años.</p>`;
}

function renderDashboard() {
  const today = todayISO();
  renderCumpleanios(today);
  const appointmentsToday = state.appointments.filter((appointment) => appointment.date === today);
  const cashToday = state.payments.filter((payment) => payment.date === today).reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const totalDebtValue = state.patients.reduce((sum, patient) => sum + patientDebt(patient.id), 0);
  $("#kpiToday").textContent = appointmentsToday.length;
  $("#kpiActive").textContent = state.patients.filter((patient) => patientStatus(patient) !== "INACTIVO").length;
  $("#kpiCash").textContent = money(cashToday);
  $("#kpiDebt").textContent = money(totalDebtValue);
  const veDinero = veDineroEnInicio();
  document.querySelectorAll("[data-kpi-dinero]").forEach((tarjeta) => { tarjeta.hidden = !veDinero; });

  $("#todayAppointments").innerHTML = appointmentsToday.length
    ? appointmentsToday.map(appointmentCard).join("")
    : `<p class="muted">No hay citas registradas para hoy.</p>`;

  const debtors = state.patients.filter((patient) => patientDebt(patient.id) > 0).slice(0, 4);
  const inactive = state.patients.filter((patient) => patientStatus(patient) === "INACTIVO");
  $("#alertsList").innerHTML = [
    `<div class="appointment-card"><strong>${inactive.length} pacientes inactivos</strong><p class="muted">Listos para campana de WhatsApp.</p></div>`,
    ...debtors.map((patient) => `<div class="appointment-card"><strong>${escapeHtml(patient.name)}</strong><p class="muted">Saldo pendiente: ${money(patientDebt(patient.id))}</p></div>`)
  ].join("");
}

function appointmentCard(appointment) {
  const patient = patientById(appointment.patientId);
  const statusClass = ["NO_ASISTIO", "CANCELADA"].includes(appointment.status) ? "danger" : appointment.status === "RESERVADA" ? "warn" : "";
  return `<article class="appointment-card">
    <div class="card-title">
      <strong>${appointment.time} | ${escapeHtml(patient?.name || "Paciente")}</strong>
      <span class="status ${statusClass}">${escapeHtml(appointment.status)}</span>
    </div>
    <p class="muted">${escapeHtml(appointment.service)} | ${escapeHtml(appointment.doctor)} | ${escapeHtml(appointment.unit)}</p>
  </article>`;
}

/* Cada doctor con su color en la agenda, para ver de un vistazo de quien es
   cada cita: Carlos azul, Maghy rosado, Mily verde turquesa. Se busca por el
   comienzo del nombre -sin el "Dr." o "Dra."-, asi que vale "Mily", "Mili" o
   el nombre completo. Un doctor que no este en la lista sale con los colores
   de siempre.
   El primer color es el de la franja; el fondo sale de aclararlo, salvo que
   el doctor traiga el suyo: Maghy pidio el rosado #FFC0CB tal cual. */
const COLORES_POR_DOCTOR = [
  [/^carl/i, "#2563eb"],
  [/^magh/i, "#ec4899", "#ffc0cb"],
  [/^mil/i, "#14b8a6"]
];

function colorDelDoctor(doctor) {
  const nombre = String(doctor || "").trim().replace(/^(dra?\.?|doctora?)\s+/i, "");
  const fila = COLORES_POR_DOCTOR.find(([patron]) => patron.test(nombre));
  if (!fila) return "";
  return `--doctor-color: ${fila[1]}; --doctor-texto: ${letraSobreColor(fila[1])};${fila[2] ? ` --doctor-fondo: ${fila[2]};` : ""}`;
}

/* La cita atendida se pinta entera con el color encendido de su doctor, y la
   letra tiene que leerse encima: blanca sobre los tonos oscuros (el azul) y
   oscura sobre los claros (rosado, turquesa). Se elige la que mas contrasta. */
function letraSobreColor(hex) {
  const canal = (desde) => {
    const valor = parseInt(String(hex).slice(desde, desde + 2), 16) / 255;
    return valor <= 0.03928 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
  };
  const luz = 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
  return 1.05 / (luz + 0.05) >= (luz + 0.05) / 0.063 ? "#ffffff" : "#16202a";
}

// las citas cuya confirmacion esta viajando al servidor (ver el clic en la agenda)
const confirmacionesEnCurso = new Set();

function renderAgenda() {
  if (!$("#agendaDate").value) $("#agendaDate").value = todayISO();
  const date = $("#agendaDate").value;
  const doctor = $("#doctorFilter").value;
  const unit = $("#unitFilter").value;
  const dayInfo = businessDayInfo(date);
  if (!dayInfo.open) {
    $("#agendaBoard").innerHTML = `<div class="appointment-card nonwork-day"><strong>Domingo no laborable</strong><p class="muted">Selecciona otra fecha para registrar citas.</p></div>`;
    return;
  }
  const start = dayInfo.start;
  const end = dayInfo.end;
  const units = state.config.units.length ? state.config.units : seedData.config.units;
  const rows = dayInfo.message ? [`<div class="agenda-notice">${dayInfo.message}</div>`] : [];
  const appointmentsForDay = state.appointments.filter((item) => item.date === date && isSlotBlockingAppointment(item));
  agendaTimesForDay(date, start, end).forEach((time) => {
    const cursor = minutes(time);
    const slots = units.map((unitName) => {
      const appointment = appointmentsForDay.find((item) => {
        const doctorOk = !doctor || doctor === "Todos los doctores" || item.doctor === doctor;
        const unitOk = !unit || unit === "Todas las unidades" || item.unit === unit;
        return item.time === time && item.unit === unitName && doctorOk && unitOk;
      });
      const isLunch = dayOfWeek(date) !== 6 && cursor >= minutes(state.config.lunchStart) && cursor < minutes(state.config.lunchEnd);
      if (appointment) {
        const patient = patientById(appointment.patientId);
        const debt = patient ? patientDebt(patient.id) : 0;
        const statusText = appointment.status === "ATENDIDA" ? "ATENDIDO" : appointment.status;
        /* El boton de confirmado va aparte del estado de la cita. Que el
           paciente conteste el recordatorio no es lo mismo que haber venido:
           una cita confirmada sigue siendo RESERVADA hasta que se atiende, y
           por eso la franja no cambia de color. Al confirmar, el boton de la
           derecha se esconde y en su lugar sale la etiqueta «Confirmó» junto
           al estado, igual que en EmpresaFacil; un clic en ella lo deshace. */
        const colorDoctor = colorDelDoctor(appointment.doctor);
        return `<div class="slot busy status-${appointment.status.toLowerCase()}${colorDoctor ? " del-doctor" : ""}" ${colorDoctor ? `style="${colorDoctor}"` : ""} data-edit-appointment="${appointment.id}">
          <div class="slot-main">
            <strong>${escapeHtml(patient?.name || "Paciente")}</strong>
            <span>${escapeHtml(appointment.service)}</span>
          </div>
          ${appointment.confirmada
            ? ""
            : `<button class="slot-confirm" type="button" data-confirm-appointment="${appointment.id}" aria-pressed="false" title="Marcar que el paciente confirmó">Confir</button>`}
          <div class="slot-meta">
            <span>${escapeHtml(appointment.doctor)}</span>
            <span>${escapeHtml(statusText)}</span>
            <span>${money(debt)}</span>
            ${avisoWhatsappEnAgenda(appointment)}
          </div>
        </div>`;
      }
      return `<div class="slot ${isLunch ? "lunch" : ""}" ${isLunch ? "" : `data-new-at="${time}" data-unit="${escapeHtml(unitName)}"`}>
        <div class="slot-main">
          <strong>${escapeHtml(unitName)}</strong>
          <span class="muted">${isLunch ? "Almuerzo flexible" : "Disponible"}</span>
        </div>
      </div>`;
    });
    rows.push(`<div class="agenda-row" style="grid-template-columns: 50px repeat(${units.length}, minmax(0, 1fr));"><div class="time-cell">${agendaTimeLabel(time)}</div>${slots.join("")}</div>`);
  });
  $("#agendaBoard").innerHTML = rows.join("") || `<div class="appointment-card"><strong>No se pudo construir la agenda.</strong><p class="muted">Revisa horario de inicio, fin e intervalo en Configuración.</p></div>`;
}

function renderPatients() {
  const query = ($("#globalSearch")?.value || "").trim().toLowerCase();
  const filteredPatients = state.patients
    .filter((patient) => [patient.name, patient.dni, patient.phone, patient.birthDate].join(" ").toLowerCase().includes(query));
  /* Las citas se abren solo cuando alguien pulsa "Ver citas". Antes se abrian
     solas al escribir en el buscador, que sorprendia: se buscaba un paciente y
     la fila se desplegaba sin pedirlo. Lo unico que queda es cerrar la que
     estaba abierta si el filtro la dejo fuera de la lista. */
  if (expandedPatientInfoId && !filteredPatients.some((patient) => patient.id === expandedPatientInfoId)) {
    expandedPatientInfoId = "";
  }
  const counter = $("#patientCount");
  if (counter) {
    counter.textContent = query ? `${filteredPatients.length} de ${state.patients.length} pacientes` : `${state.patients.length} pacientes`;
  }
  const rows = filteredPatients
    .map((patient) => {
      const status = patientStatus(patient);
      const ageText = patientAgeText(patient);
      const highlight = patient.id === lastSavedPatientId ? "row-highlight" : "";
      const expanded = expandedPatientInfoId === patient.id;
      const detailButton = `<button class="small-btn" data-toggle-patient-info="${patient.id}">${expanded ? "Ocultar citas" : "Ver citas"}</button>`;
      const mainRow = `<tr class="${highlight}" data-patient-row="${patient.id}">
        <td><strong>${escapeHtml(patient.name)}</strong><br><span class="muted">${escapeHtml(patient.dni)}</span></td>
        <td>${escapeHtml(patient.phone)}${patient.birthDate ? `<br><span class="muted">${formatDate(patient.birthDate)}${ageText ? ` | ${ageText}` : ""}</span>` : ""}</td>
        <td>${escapeHtml(patient.doctor)}</td>
        <td><span class="status ${CLASE_ESTADO[status] ?? ""}" ${TITULO_ESTADO[status] ? `title="${TITULO_ESTADO[status]}"` : ""}>${status}</span></td>
        <td>${money(patientDebt(patient.id))}</td>
        <td class="row-actions"><button class="small-btn" data-edit-patient="${patient.id}">Editar</button>${detailButton}${canDeletePatients() ? `<button class="small-btn danger-btn" data-delete-patient="${patient.id}">Eliminar</button>` : ""}</td>
      </tr>`;
      const detailRow = expanded ? `<tr class="patient-detail-row"><td colspan="6">${renderPatientAppointmentDetail(patient.id)}</td></tr>` : "";
      return mainRow + detailRow;
    });
  $("#patientsTable").innerHTML = rows.join("") || `<tr><td colspan="6">No hay pacientes para mostrar.</td></tr>`;
}

/* ============ Historia clinica del paciente ============
   Antes el historial era una tira de tarjetas sueltas: sin orden y sin forma
   de entregarsela al paciente. Ahora es una hoja con secciones -datos,
   tratamiento en curso, odontograma, atenciones y deudas- que se ve igual en
   pantalla y en papel: lo que se mira es lo que se imprime. */

const numeroDeHistoria = (numero) => `HC N.° ${String(numero).padStart(4, "0")}`;

let vistaDeLaHoja = null;
let lienzoDeLaHoja = null;

/* El dibujo sale del mismo modulo del odontograma, en una copia de solo
   lectura fuera de la vista, igual que hace su propia hoja de impresion. Asi
   no se toca odontograma.js, que esta copiado a mano en los dos sistemas. Se
   usa la ultima copia guardada; si no hay ninguna, el odontograma actual. */
/* El dibujo de una ficha cualquiera, no solo la del paciente: el presupuesto
   lo necesita para poner la boca al lado de los precios. Devuelve el html del
   arco, los hallazgos y las especificaciones, igual que la hoja. */
function dibujoDelOdontograma(ficha, { completo = false, enBlanco = false } = {}) {
  if (typeof Odontograma === "undefined" || !ficha) return null;
  const compacta = fichaCompacta(ficha);
  // enBlanco: se dibuja aunque no haya nada marcado (la hoja para llenar a mano)
  if (!enBlanco && !Object.keys(compacta.dientes).length && !compacta.spans.length && !compacta.esp && !compacta.nino) return null;
  prepararVistaDeLaHoja();
  vistaDeLaHoja.cargar(ficha);
  const arco = lienzoDeLaHoja.querySelector(".odo-arco");
  /* completo: las permanentes arriba y abajo y las de leche en medio, como el
     formato del Colegio. Se dibuja una vez con cada denticion y se juntan. */
  let html = arco ? arco.innerHTML : "";
  if (completo && arco) {
    vistaDeLaHoja.cargar({ ...ficha, nino: false });
    const permanente = arco.querySelector(".odo-permanente")?.cloneNode(true);
    vistaDeLaHoja.cargar({ ...ficha, nino: true });
    const leche = arco.querySelector(".odo-leche")?.cloneNode(true);
    if (permanente && leche) {
      permanente.hidden = false;
      leche.hidden = false;
      const abajo = permanente.querySelector("#odo-down-wrap");
      if (abajo) permanente.insertBefore(leche, abajo);
      else permanente.appendChild(leche);
      html = permanente.outerHTML;
    }
    vistaDeLaHoja.cargar(ficha);
  }
  return {
    html,
    hallazgos: (Odontograma.PIEZAS || [])
      .map((pieza) => ({ pieza, texto: vistaDeLaHoja.resumenPieza(pieza) }))
      .filter((item) => item.texto),
    especificaciones: ficha.esp || ""
  };
}


/* La copia de solo lectura fuera de la vista donde se dibuja: una sola para
   todo el sistema, que se vuelve a cargar con cada ficha. */
function prepararVistaDeLaHoja() {
  if (vistaDeLaHoja) return;
  const caja = document.createElement("div");
  caja.className = "hc-odontograma-oculto";
  caja.setAttribute("aria-hidden", "true");
  const cabecera = document.createElement("div");
  lienzoDeLaHoja = document.createElement("div");
  caja.append(cabecera, lienzoDeLaHoja);
  document.body.appendChild(caja);
  vistaDeLaHoja = Odontograma.crear({ barra: null, cabecera, lienzo: lienzoDeLaHoja, rutaImagenes: "assets/dientes/" });
  vistaDeLaHoja.setPacientes([], "");
  vistaDeLaHoja.setSoloLectura(true);
}



/* El grafico mide lo mismo que en la pantalla del odontograma, mas ancho que
   la hoja: se reduce hasta que entre. Sin ancho -la pantalla oculta- no se
   toca, porque quedaria en cero. */
function ajustarGraficos(raiz) {
  raiz.querySelectorAll(".hc-grafico").forEach((caja) => {
    const lienzo = caja.firstElementChild;
    if (!lienzo || !caja.clientWidth) return;
    lienzo.style.zoom = "1";
    const ancho = lienzo.scrollWidth;
    // data-alto-max: ademas del ancho, el dibujo no pasa de ese alto (la ficha estomatologica)
    const altoMax = Number(caja.dataset.altoMax || 0);
    const alto = lienzo.scrollHeight;
    let zoom = ancho ? Math.min(1, caja.clientWidth / ancho) : 1;
    if (altoMax && alto) zoom = Math.min(zoom, altoMax / alto);
    if (ancho) lienzo.style.zoom = String(zoom);
  });
}

/* La hoja es la HISTORIA CLINICA ODONTOLOGICA del formato 2019: los mismos
   titulos, en el mismo orden y con las mismas rayas de puntos. En pantalla se
   escribe encima -cada raya es el campo, y al salir de ella se guarda sola-;
   impresa es el papel, con sus renglones en blanco para llenarlos a mano.
   La filiacion sale del registro del paciente y la fecha y hora de su cita; lo
   clinico, de su atencion. */
/* Lo que la norma pide en la historia clinica y que solo escribe el doctor. Se
   llena en la primera atencion -los controles siguen con la nota corta- y por
   eso la hoja lo busca en la atencion mas antigua que tenga algo escrito.
   Los nombres anamnesis, exam y diagnosis vienen de fichas viejas: se
   reaprovechan para que lo ya guardado vuelva a verse. */
const CAMPOS_CLINICOS = [
  "currentIllness", "illnessTime", "symptoms", "anamnesis", "biologicalFunctions",
  "familyHistory", "personalHistory",
  "bloodPressure", "pulse", "temperature", "heartRate", "respRate", "exam", "oralExam",
  "diagnosis", "finalDiagnosis", "workPlan", "prognosis", "recommendations", "followUp"
];


/* Guardar la historia es abrirla: se le da su numero y la fecha de apertura, y
   ese numero la acompana el resto de su vida. Por eso se pregunta antes: no hay
   vuelta atras y los numeros no se repiten. El numero lo da el servidor, para
   que dos equipos no entreguen el mismo. */
async function guardarHistoriaClinica(patientId) {
  const patient = patientById(patientId);
  if (!patient || patient.historiaNumero || !canEditClinicalNote()) return;
  if (!(await uiConfirm(`Se abre la historia clínica de ${patient.name}.

Se le asigna su número, que queda fijo y no se puede cambiar. ¿Continuar?`))) return;
  try {
    if (API_ENABLED && apiToken) {
      const resultado = await apiFetch("/api/patients", { method: "POST", body: JSON.stringify({ id: patient.id, asignarHistoria: true }) });
      patient.historiaNumero = Number(resultado.historiaNumero || 0);
      patient.historiaDesde = resultado.historiaDesde || todayISO();
      patient.historiaHora = resultado.historiaHora || new Date().toTimeString().slice(0, 5);
    } else {
      patient.historiaNumero = Math.max(0, ...state.patients.map((item) => Number(item.historiaNumero || 0))) + 1;
      patient.historiaDesde = todayISO();
      // la hoja pide fecha y hora de apertura, y son las de este momento
      patient.historiaHora = new Date().toTimeString().slice(0, 5);
      saveState();
    }
  } catch (error) {
    uiAlert(error.message);
    return;
  }
  addLocalAuditEvent("HISTORIA_CLINICA_NUMERO", `Abrió la ${numeroDeHistoria(patient.historiaNumero)} de ${patient.name}`, patient.id);
  renderClinicalHistory();
}


/* Guarda lo que se acaba de escribir sobre una raya de la historia clinica. El
   campo dice a que registro pertenece -la atencion o la ficha del paciente- y
   solo se guarda si cambio, para no escribir en la nube en cada clic. */
function guardarCampoDeLaHoja(campo) {
  const { destino, campo: nombre, registro } = campo.dataset;
  if (campo.dataset.cancelado) {
    delete campo.dataset.cancelado;
    return;
  }
  if (!destino || !nombre || !registro) return;
  if (!canEditClinicalNote()) return;
  const valor = String(campo.innerText || "").replace(/ /g, " ").trim();
  if (destino === "paciente") {
    const paciente = patientById(registro);
    if (!paciente || String(paciente[nombre] || "") === valor) return;
    paciente[nombre] = valor;
    savePatientApi(paciente).catch((error) => uiAlert(error.message));
    if (!API_ENABLED) saveState();
    renderClinicalHistory();
    return;
  }
  /* El paciente aun no tenia atencion: este primer dato clinico abre la de
     hoy, sin cobro, a nombre de su doctor (o de quien escribe). */
  if (destino === "notanueva") {
    const paciente = patientById(registro);
    if (!paciente || !valor) return;
    const nueva = {
      id: uid("h"),
      patientId: paciente.id,
      date: todayISO(),
      attendedBy: paciente.doctor || currentUser()?.name || "",
      attended: true,
      /* La hoja de la historia clinica es un documento de llenado aparte: no
         tiene nada que ver con la agenda ni con los pagos. Quien marca la cita
         como atendida es la Nota clinica, no esto. Con "" el servidor no toca
         ninguna cita; sin la clave las marcaria todas. */
      appointmentId: "",
      reason: "",
      procedure: "",
      agreedPrice: 0,
      creditPending: false,
      creditAmount: 0,
      hora: new Date().toTimeString().slice(0, 5),
      [nombre]: valor
    };
    state.clinicalHistory.push(nueva);
    saveClinicalHistoryApi(nueva).catch((error) => uiAlert(error.message));
    if (!API_ENABLED) saveState();
    renderClinicalHistory();
    return;
  }
  const entrada = state.clinicalHistory.find((item) => item.id === registro);
  if (!entrada || String(entrada[nombre] || "") === valor) return;
  entrada[nombre] = valor;
  /* Corregir la hoja no es atender a nadie: sin appointmentId el servidor
     volvia a marcar ATENDIDAS las citas del paciente de ese dia. Con "" no
     toca ninguna; la cita ya la marco el formulario cuando se guardo la nota. */
  saveClinicalHistoryApi({ ...entrada, appointmentId: "" }).catch((error) => uiAlert(error.message));
  if (!API_ENABLED) saveState();
  renderClinicalHistory();
}


function hojaDeLaHistoria(patientId, { pantalla = false } = {}) {
  const patient = patientById(patientId);
  if (!patient) return `<p class="muted">Elige un paciente para ver su historia.</p>`;
  const config = state.config || {};
  const edad = ageFromBirthDate(patient.birthDate);
  const notas = state.clinicalHistory
    .filter((entry) => entry.patientId === patientId)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const atenciones = notas.filter((entry) => !esSoloDeuda(entry));
  const primeraAtencion = atenciones.length ? atenciones[atenciones.length - 1] : null;
  /* La historia se escribe en la primera atencion y desde ahi acompana al
     paciente: por eso se busca en la atencion mas antigua que tenga algo
     escrito y, si ninguna lo tiene, en la primera. Los controles siguen con la
     nota corta y salen en Control y evolucion. */
  const nota = [...atenciones].reverse().find((entry) =>
    CAMPOS_CLINICOS.some((campo) => String(entry[campo] || "").trim())) || primeraAtencion || {};
  const alta = notas.find((entry) => entry.discharged);
  /* La hora no la escribe nadie dos veces: es la de la cita de ese dia. */
  const citaDeLaAtencion = primeraAtencion
    ? (state.appointments || [])
      .filter((cita) => cita.patientId === patientId && cita.date === primeraAtencion.date)
      .sort((a, b) => String(a.time || "").localeCompare(String(b.time || "")))[0]
    : null;

  /* La fecha y la hora de la hoja son las de cuando se abrio la historia, que
     es cuando se pulsa Guardar y se le da su numero. Mientras no se haya
     guardado se adelanta lo que ya se sabe -el dia de la primera atencion y la
     hora de su cita-, para que la hoja no salga en blanco. */
  const fechaDeApertura = patient.historiaDesde
    ? formatDate(patient.historiaDesde)
    : (primeraAtencion ? formatDate(primeraAtencion.date) : "");
  /* La hora se puede escribir a mano sobre la raya: las historias que se
     abrieron antes de que se apuntara sola no tienen ninguna, y no habria
     forma de completarlas. */
  const horaDeApertura = patient.historiaHora || citaDeLaAtencion?.time || "";

  const texto = (valor) => escapeHtml(String(valor || "").trim());
  /* Un campo se escribe en la hoja cuando se esta viendo en pantalla y hay
     donde guardarlo. En el papel es solo la raya. */
  const sePuedeEscribir = pantalla && canEditClinicalNote();
  /* Sin atencion guardada, lo clinico igual se escribe: el primer dato crea
     la atencion de hoy (sin cobro) y desde ahi la hoja sigue sobre ella. Igual
     que en el dental de EmpresaFacil. */
  const deNota = (campo) => (nota.id ? `nota|${campo}|${nota.id}` : `notanueva|${campo}|${patient.id}`);
  const dePaciente = (campo) => `paciente|${campo}|${patient.id}`;
  const escribible = (destino, pista = "") => {
    if (!sePuedeEscribir || !destino) return "";
    const [tipo, campo, registro] = destino.split("|");
    return ` class="hcf-escribible" contenteditable="plaintext-only" role="textbox" tabindex="0"`
      + ` data-destino="${tipo}" data-campo="${campo}" data-registro="${escapeHtml(registro)}"`
      + (pista ? ` data-pista="${escapeHtml(pista)}"` : "");
  };

  /* Una fila del formato: el rotulo y su raya de puntos al lado, como en el
     papel. Varios rotulos en la misma fila cuando el formato los junta. */
  const fila = (...pares) => `<p class="hcf-fila">${pares
    .map(([rotulo, valor, ancho = 1, destino = ""]) =>
      `<span>${rotulo}</span><b style="flex:${ancho}"${escribible(destino)}>${texto(valor)}</b>`)
    .join("")}</p>`;
  /* Lo que se escribe largo va debajo del rotulo. En pantalla es una caja que
     crece; en el papel, los renglones en blanco del formato. */
  const bloque = (rotulo, valor, renglones = 2, destino = "") => {
    const escrito = String(valor || "").trim();
    const cabeza = rotulo ? `<span>${rotulo}</span>` : "";
    if (sePuedeEscribir && destino) {
      return `<div class="hcf-bloque">${cabeza}<b class="hcf-caja"${escribible(destino)}
        style="min-height:${renglones * 17}px">${escapeHtml(escrito)}</b></div>`;
    }
    return `<div class="hcf-bloque">
      ${cabeza}
      ${escrito ? `<b>${escapeHtml(escrito)}</b>` : ""}
      ${Array.from({ length: escrito ? 1 : renglones }, () => `<i class="hcf-raya"></i>`).join("")}
    </div>`;
  };
  const titulo = (nombre) => `<h4 class="hcf-titulo">${nombre}</h4>`;
  const subtitulo = (nombre) => `<p class="hcf-subtitulo">${nombre}</p>`;

  /* Al lado del logo, guardar la historia: ahi se le asigna su numero y ese
     numero ya no cambia nunca. Antes lo daba la impresion, que es un momento
     raro para abrir un registro: se imprime tambien en blanco, o dos veces. */
  const cabecera = `<header class="hc-cabecera">
      <div class="hc-clinica">
        <img class="hc-logo" src="assets/logo-cm.png" alt="" onerror="this.remove()" />
        <div>
          <h3>${escapeHtml(config.clinicName || "CM Odontología Estética")}</h3>
          <p>${escapeHtml(config.issuerAddress || "")}</p>
        </div>
      </div>
      ${pantalla
        ? `<div class="hc-numero">
            ${patient.historiaNumero
              ? `<strong>${escapeHtml(numeroDeHistoria(patient.historiaNumero))}</strong>
                 <p>Abierta el ${formatDate(patient.historiaDesde || patient.createdAt || "")}</p>`
              : sePuedeEscribir
                ? `<button class="primary" type="button" data-guardar-historia="${patient.id}">Guardar</button>
                   <p>Al guardar se le asigna su número de historia</p>`
                : `<strong>Sin N.° de historia</strong>`}
          </div>`
        : ""}
    </header>`;

  /* Sin una atencion guardada no hay donde escribir lo clinico: la historia se
     cuelga de la atencion, no del aire. */
  const aviso = sePuedeEscribir && !nota.id
    ? `<p class="hcf-aviso">Escribe aquí mismo sobre cada línea: se guarda solo al salir del campo. Este paciente aún no tiene atención registrada: el primer dato clínico que escribas abre la atención de hoy, sin cobro.</p>`
    : sePuedeEscribir
      ? `<p class="hcf-aviso">Escribe aquí mismo sobre cada línea: se guarda solo al salir del campo.</p>`
      : "";

  const lugarYFecha = [patient.birthPlace, patient.birthDate ? formatDate(patient.birthDate) : ""]
    .filter(Boolean).join(", ");

  const filiacion = `${subtitulo("Filiación:")}
    ${fila(
      ["Nombres del paciente", patient.name, 4],
      ["Edad", edad === null ? "" : `${edad} años`, 1],
      ["Sexo", patient.sexo === "F" ? "Femenino" : patient.sexo === "M" ? "Masculino" : "", 1]
    )}
    ${fila(["Lugar y fecha de nacimiento", lugarYFecha])}
    ${fila(["Dirección", patient.address, 1, dePaciente("address")])}
    ${fila(["Procedencia", patient.origin, 2, dePaciente("origin")], ["Ocupación", patient.occupation, 2, dePaciente("occupation")])}
    ${fila(["Viajes en el último año", patient.travels, 1, dePaciente("travels")])}
    ${fila(["Teléfono", patient.phone, 1, dePaciente("phone")])}
    ${fila(["En caso de emergencia comunicarse a", patient.emergencyContact, 1, dePaciente("emergencyContact")])}`;

  /* El motivo sale de lo que el paciente dijo al registrarse; si ahi no se
     anoto nada, del motivo de su primera atencion. */
  const motivo = `${titulo("Motivo de consulta")}
    ${bloque("", patient.chiefComplaint || primeraAtencion?.reason, 2, dePaciente("chiefComplaint"))}`;

  /* La enfermedad actual la puede tomar recepcion al registrar; lo que escriba
     la doctora en la atencion manda sobre eso, igual que en los antecedentes. */
  const enfermedad = `${titulo("Enfermedad actual")}
    ${bloque("", nota.currentIllness || patient.currentIllness, 2, deNota("currentIllness"))}
    ${fila(["Tiempo de enfermedad", nota.illnessTime || patient.illnessTime, 1, deNota("illnessTime")])}
    ${fila(["Signos y síntomas principales", nota.symptoms || patient.symptoms, 1, deNota("symptoms")])}
    ${fila(["Relato cronológico", nota.anamnesis || patient.anamnesis, 1, deNota("anamnesis")])}
    ${bloque("Funciones biológicas", nota.biologicalFunctions || patient.biologicalFunctions, 2, deNota("biologicalFunctions"))}`;

  /* Los antecedentes los escribe la doctora en la historia; si recepcion ya
     habia anotado algo al registrar al paciente, eso es lo que sale hasta que
     ella lo cambie. La alergia va aparte y destacada: es el dato que puede
     evitar un accidente y en una hoja larga se pierde. */
  const antecedentes = `${titulo("Antecedentes")}
    ${String(patient.allergies || "").trim() ? `<p class="hcf-alergia"><span>Alérgico a:</span> ${escapeHtml(patient.allergies)}</p>` : ""}
    ${bloque("Antecedentes familiares", nota.familyHistory || patient.familyHistory, 2, deNota("familyHistory"))}
    ${bloque("Antecedentes personales", nota.personalHistory || patient.personalHistory, 2, deNota("personalHistory"))}`;

  const examen = `${titulo("Examen clínico")}
    ${fila(
      ["Signos vitales. P.A.", nota.bloodPressure, 1, deNota("bloodPressure")],
      ["Pulso", nota.pulse, 1, deNota("pulse")],
      ["Temp.", nota.temperature, 1, deNota("temperature")],
      ["F.C.", nota.heartRate, 1, deNota("heartRate")],
      ["F. Resp.", nota.respRate, 1, deNota("respRate")]
    )}
    ${bloque("Examen clínico general", nota.exam, 2, deNota("exam"))}
    ${bloque("Examen clínico odontoestomatológico", nota.oralExam, 2, deNota("oralExam"))}`;

  const diagnostico = `${titulo("Diagnóstico (CIE 10)")}
    ${bloque("Diagnóstico presuntivo", nota.diagnosis, 2, deNota("diagnosis"))}
    ${bloque("Diagnóstico definitivo", nota.finalDiagnosis, 2, deNota("finalDiagnosis"))}`;

  const plan = `${titulo("Plan de tratamiento")}
    ${bloque("", nota.workPlan, 2, deNota("workPlan"))}`;

  const pronostico = `${titulo("Pronóstico")}
    ${bloque("", nota.prognosis, 1, deNota("prognosis"))}`;

  const recomendaciones = `${titulo("Tratamiento / Recomendaciones")}
    <p class="hcf-aclaracion">(Nombre genérico del medicamento, dosis, vía de administración, tiempo de administración, cuidados, medidas higiénico-dietéticas, preventivas)</p>
    ${bloque("", nota.recommendations, 3, deNota("recommendations"))}`;

  /* Control y evolucion tiene dos partes: lo que la doctora escribe a mano y,
     debajo, lo que cada control dejo dicho por si solo. Lo segundo no se toca:
     es lo que ya ocurrio, con su fecha. */
  const controles = atenciones
    .filter((entry) => entry.id !== nota.id)
    .slice()
    .reverse()
    .map((entry) => {
      const detalle = [entry.reason, entry.procedure, entry.followUp]
        .map((valor) => String(valor || "").trim()).filter(Boolean).join(" · ");
      return detalle ? `<li><strong>${formatDate(entry.date)}</strong> ${escapeHtml(detalle)}</li>` : "";
    })
    .filter(Boolean)
    .join("");
  const evolucion = `${titulo("Control y evolución")}
    ${bloque("", nota.followUp, controles ? 2 : 5, deNota("followUp"))}
    ${controles ? `<ul class="hcf-controles">${controles}</ul>` : ""}`;

  const altaDelPaciente = `${titulo("Alta del paciente")}
    ${bloque("", nota.altaPaciente != null ? nota.altaPaciente : alta ? `Dada de alta el ${formatDate(alta.date)}` : "", 2, deNota("altaPaciente"))}`;

  /* Quien firma la historia se elige: en un consultorio con varios doctores no
     siempre atiende el de la ficha, y el nombre del pie tiene que ser el de
     quien de verdad la cierra. */
  /* Se toma el primero que sea un usuario registrado: si la atencion quedo
     con un nombre mal escrito ("Carla" por "Karla") no se encontraba a nadie
     y la hoja salia sin COP ni sello. Si ninguno lo es, el primero escrito. */
  const nombresPosibles = [nota.professional, nota.attendedBy, patient.doctor]
    .map((nombre) => String(nombre || "").trim())
    .filter(Boolean);
  const profesional = nombreCompletoDelDoctor(
    nombresPosibles.find((nombre) => usuarioDelDoctor(nombre)) || nombresPosibles[0] || ""
  );
  const usuarioQueFirma = usuarioDelDoctor(profesional);
  const cop = usuarioQueFirma?.cop || "";
  // el sello es de quien firma, no del consultorio: cada doctor tiene el suyo
  const sello = usuarioQueFirma?.sello || "";
  const doctores = (config.doctors || []).filter(Boolean);
  const elegirProfesional = sePuedeEscribir && nota.id && doctores.length
    ? `<p class="hcf-fila"><span>Nombres y apellidos del profesional</span>
        <select class="hcf-doctor" data-profesional="${nota.id}">
          ${doctores.map((nombre) => `<option value="${escapeHtml(nombre)}"${nombre === profesional ? " selected" : ""}>${escapeHtml(nombre)}</option>`).join("")}
        </select></p>`
    : fila(["Nombres y apellidos del profesional", profesional]);

  /* La firma NO se guarda en la configuracion para volver a estamparla: eso
     dejaria que cualquiera con acceso sacara historias firmadas. Se dibuja en
     el momento, se guarda dentro de esta historia y queda anotado quien firmo y
     cuando. El sello del consultorio si es fijo: identifica al consultorio, no
     autoriza nada por si solo. */
  /* La firma se dibuja en pantalla, como en el consentimiento, y se guarda
     dentro de esta historia con quien firmo y cuando. Se quito el 2026-10-09
     para firmar sobre el papel y volvio el 2026-10-20 a pedido de Arte Dental;
     el que prefiera el papel simplemente no pulsa Firmar. */
  const firmada = Boolean(nota.firma);
  const cierre = `<div class="hcf-cierre">
      ${elegirProfesional}
      ${cop ? `<p class="hcf-cop">CCDP N.° ${escapeHtml(cop)}</p>` : ""}
      ${sello ? `<img class="hcf-sello-imagen" src="${escapeHtml(sello)}" alt="Sello de ${escapeHtml(profesional)}" />` : ""}
      ${firmada ? `<img class="hcf-firma" src="${escapeHtml(nota.firma)}" alt="Firma del profesional" />` : ""}
      <div class="hcf-sello">
        <span>Sello y firma</span>
        ${sePuedeEscribir && nota.id
          ? `<button class="small-btn" type="button" data-firmar-profesional="${nota.id}">${firmada ? "Firmar de nuevo" : "Firmar aquí"}</button>`
          : ""}
        ${/* Imprimir vive al final de la hoja, no arriba: se imprime cuando ya
              se termino de leerla y de firmarla, no antes. */
          pantalla ? `<button class="ghost hcf-imprimir" type="button" data-imprimir-historia="${patient.id}">Imprimir historia</button>` : ""}
      </div>
      ${firmada
        ? `<p class="hcf-firmada">Firmada por ${escapeHtml(nota.firmadaPor || profesional)} el ${formatDate(String(nota.firmadaEl || "").slice(0, 10))}${String(nota.firmadaEl || "").slice(11, 16) ? ` a las ${String(nota.firmadaEl).slice(11, 16)}` : ""}</p>`
        : ""}
    </div>`;

  /* El odontograma ya no sale en la historia impresa: el consultorio lo
     imprime aparte, con el inicial y el de evolucion, y aqui salia repetido
     (Aurea, 2026-10-20). En pantalla vive en su propia pestana. */
  const odonto = "";

  return `<article class="hc-hoja hcf">
    ${cabecera}
    <h3 class="hcf-encabezado">Historia clínica odontológica</h3>
    ${aviso}
    ${fila(
      ["HC:", patient.historiaNumero ? String(patient.historiaNumero).padStart(4, "0") : (pantalla ? "Se asigna al guardarla" : ""), 2],
      ["Fecha:", fechaDeApertura, 2],
      ["Hora:", horaDeApertura, 1, dePaciente("historiaHora")]
    )}
    ${titulo("Anamnesis")}
    ${filiacion}
    ${motivo}
    ${enfermedad}
    ${antecedentes}
    ${examen}
    ${diagnostico}
    ${plan}
    ${pronostico}
    ${recomendaciones}
    ${evolucion}
    ${altaDelPaciente}
    ${cierre}
    ${odonto}
  </article>`;
}

function renderClinicalHistory() {
  if (!$('#historyForm input[name="date"]').value) $('#historyForm input[name="date"]').value = todayISO();
  const formularioDeNota = $("#historyForm");
  if (formularioDeNota) formularioDeNota.hidden = !canEditClinicalNote();
  const caja = $("#historyTimeline");
  if (!caja) return;
  const patientId = $("#historyPatientFilter").value || "";
  const hoja = historySheetTab || "historia";
  $("#historySheetTabs")?.querySelectorAll("[data-hoja]").forEach((boton) => {
    boton.classList.toggle("activa", boton.dataset.hoja === hoja);
  });
  /* La lista de copias acompana al odontograma y a nada mas: colgada debajo del
     historial de pagos no pinta nada. */
  const copias = document.querySelector(".odontogram-copies-panel");
  if (copias) copias.hidden = hoja !== "odontograma" || !patientId;
  /* Sin paciente elegido no hay hoja que mostrar. Las pestanas se quedan, que
     son la estructura; el cuerpo solo pide que se busque a alguien. */
  if (!patientId) {
    caja.innerHTML = `<div class="history-empty">
      <p class="history-empty-title">¿A quién buscamos?</p>
      <p class="muted">Escribe su nombre, DNI o N.° de historia.</p>
    </div>`;
    return;
  }
  caja.innerHTML = contenidoDeLaPestana(patientId);
  if (hoja === "ficha") window.HojasExtra.traerFotoDeLaFicha(patientId, renderClinicalHistory);
  if (hoja === "fotos") window.FotosDrive.despuesDePintarFotos(caja);
  if (hoja === "plan") alinearBotonDePrecios(caja);
  ajustarGraficos(caja);
  // otra pasada cuando el navegador ya repartio las columnas (la ficha estomatologica)
  requestAnimationFrame(() => ajustarGraficos(caja));
}


function contenidoDeLaPestana(patientId) {
  const hoja = historySheetTab || "historia";
  if (hoja === "plan") return hojaDelPlan(patientId);
  if (hoja === "historial") return historialDePagos(patientId);
  if (hoja === "odontograma") return hojaDelOdontograma(patientId);
  if (hoja === "consentimiento") return hojaDelConsentimiento(patientId);
  if (hoja === "ficha") return window.HojasExtra.fichaDeDatos(patientId);
  if (hoja === "evolucion") return window.HojasExtra.hojaDeEvolucion(patientId);
  if (hoja === "estomatologica") return window.HojasExtra.fichaEstomatologica(patientId);
  if (hoja === "receta") return window.Recetas.hojaDeRecetas(patientId);
  // fotos y radiografias en el Google Drive del consultorio (2026-11-15)
  if (hoja === "fotos") return window.FotosDrive.hojaDeFotos(patientId, renderClinicalHistory);
  return hojaDeLaHistoria(patientId, { pantalla: true });
}

/* El numero de historia se da la primera vez que se imprime: no todos los
   pacientes la piden, y asi el correlativo cuenta solo las historias que de
   verdad se entregaron. Lo asigna el servidor, para que dos equipos no den el
   mismo numero. */
async function imprimirHistoria(patientId) {
  const patient = patientById(patientId);
  if (!patient) {
    uiAlert("Elige primero un paciente.");
    return;
  }
  /* El numero lo da el boton Guardar de la hoja, no la impresion: se imprime
     tambien en blanco, o dos veces, y abrir un registro ahi es un mal momento. */
  if (!patient.historiaNumero
    && !(await uiConfirm(`La historia de ${patient.name} todavía no tiene número. Se imprimirá sin él. ¿Continuar?`))) return;
  // la ventana se abre antes de cualquier espera: despues el navegador la bloquea
  const ventana = window.open("", "_blank", "width=900,height=1100");
  if (!ventana) {
    uiAlert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes de esta página.");
    return;
  }
  const hojasDeEstilo = [...document.querySelectorAll('link[rel="stylesheet"][href]')]
    .map((link) => `<link rel="stylesheet" href="${escapeHtml(link.href)}">`)
    .join("");
  ventana.document.open();
  ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
    <base href="${escapeHtml(location.href)}">
    <title>Historia clínica ${escapeHtml(patient.name)}</title>
    ${hojasDeEstilo}
    <style>
      /* Sin tamaño fijo de papel: la hoja toma el ancho del papel que tenga la
         impresora. Con el A4 fijo, una impresora de otro tamaño cortaba la
         historia por la derecha (2026-10-20). */
      @page { margin: 12mm; }
      html, body { background: #fff !important; }
      body { display: block !important; min-height: 0 !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .hc-hoja { border: 0 !important; border-radius: 0 !important; padding: 0 !important; max-width: none !important; width: auto !important; margin: 0 !important; }
      .hc-seccion-odontograma, .hc-tratamiento, .hc-firma, tr { break-inside: avoid; }
      .table-wrap { overflow: visible !important; }
    </style></head><body>
    ${hojaDeLaHistoria(patient.id, { pantalla: false })}
    <script>
      (function () {
        var impreso = false;
        function ajustar() {
          document.querySelectorAll(".hc-grafico").forEach(function (caja) {
            var lienzo = caja.firstElementChild;
            if (!lienzo || !caja.clientWidth) return;
            lienzo.style.zoom = "1";
            var ancho = lienzo.scrollWidth;
            if (ancho) lienzo.style.zoom = String(Math.min(1, caja.clientWidth / ancho));
          });
        }
        function imprimir() {
          if (impreso) return;
          impreso = true;
          ajustar();
          window.focus();
          window.print();
        }
        window.addEventListener("load", function () { setTimeout(imprimir, 300); });
        setTimeout(imprimir, 2500);
      })();
    <\/script></body></html>`);
  ventana.document.close();
  renderClinicalHistory();
}

/* ============ Odontograma (Norma Tecnica del Odontograma - MINSA) ============
   El dibujo y las reglas de la norma viven en odontograma.js. Aqui solo se
   conecta con el estado del sistema: que paciente esta seleccionado y como se
   guarda cada hallazgo.

   Los hallazgos se guardan en la misma tabla odontogram de siempre, uno por
   pieza, con el detalle en la columna findings (JSON). La columna condition
   conserva un resumen legible para que los registros y respaldos anteriores
   sigan sirviendo. La hoja de evolucion usa el prefijo "E:" en la pieza, y la
   fila "__ficha" guarda lo que no pertenece a una pieza concreta: protesis,
   ortodoncia, trazos de maxilar y especificaciones. */
let odontogramView = null;
let odontogramPatientId = "";
let odontogramSheet = "inicial";
let odontogramLoadedKey = "";
let odontogramLoadedSign = "";
const odontogramPending = new Set();
let odontogramTimer = null;

function odontogramRowKey(sheet, tooth) {
  return sheet === "evolucion" ? `E:${tooth}` : tooth;
}

function parseFindings(raw) {
  if (!raw) return {};
  try {
    const value = typeof raw === "string" ? JSON.parse(raw) : raw;
    return value && typeof value === "object" ? value : {};
  } catch (error) {
    return {};
  }
}

function odontogramRowsFor(patientId, sheet) {
  return state.odontogram.filter((row) => {
    if (row.patientId !== patientId) return false;
    const isEvolution = String(row.tooth).startsWith("E:");
    return isEvolution === (sheet === "evolucion");
  });
}

function odontogramSignature(patientId, sheet) {
  return odontogramRowsFor(patientId, sheet)
    .map((row) => `${row.tooth}:${row.findings || row.condition}:${row.note || ""}`)
    .sort()
    .join("|");
}

function odontogramFichaFor(patientId, sheet) {
  const ficha = Odontograma.fichaVacia();
  if (!patientId) return ficha;
  odontogramRowsFor(patientId, sheet).forEach((row) => {
    const tooth = String(row.tooth).replace(/^E:/, "");
    const saved = parseFindings(row.findings);
    if (tooth === Odontograma.CLAVE_FICHA) {
      ficha.spans = Array.isArray(saved.spans) ? saved.spans : [];
      ficha.arcada = saved.arcada || { up: null, down: null };
      ficha.esp = row.note || "";
      /* La marca de piezas de leche va en la fila de la ficha. Sin leerla
         aqui, el plan de tratamiento y la proforma rearmaban la ficha desde
         las filas y dibujaban siempre la dentadura de adulto (2026-11-08). */
      ficha.nino = Boolean(saved.nino);
      return;
    }
    if (!ficha.dientes[tooth]) return;
    ficha.dientes[tooth] = saved.sup || saved.pieza
      ? {
        sup: saved.sup || {},
        pieza: saved.pieza || {},
        box: Array.isArray(saved.box) ? saved.box : [],
        /* El buen o mal estado se guardaba bien pero aqui se tiraba al volver
           a armar la ficha, asi que una protesis marcada en rojo reaparecia
           azul en cuanto se recargaba la pantalla. */
        mal: saved.mal || {},
        malCara: saved.malCara || {},
        // que sigla lleva cada cara: MB en una y CD en otra no son lo mismo
        sigCara: saved.sigCara || {},
        num: saved.num || null,
        nota: saved.nota || ""
      }
      // registro anterior a la norma: una sola condicion por pieza
      : Odontograma.migrarRegistro(row.condition, row.note);
  });
  return Odontograma.normalizarFicha(ficha);
}

function odontogramQueueSave(claves) {
  if (!claves || !claves.length || !odontogramPatientId) return;
  claves.forEach((clave) => odontogramPending.add(clave));
  clearTimeout(odontogramTimer);
  // se agrupa para no mandar una peticion por cada tecla de especificaciones
  odontogramTimer = setTimeout(odontogramFlush, 600);
}

async function odontogramFlush() {
  clearTimeout(odontogramTimer);
  if (!odontogramPending.size || !odontogramView || !odontogramPatientId) return;
  const claves = [...odontogramPending];
  odontogramPending.clear();
  const ficha = odontogramView.ficha();
  const patientId = odontogramPatientId;
  const sheet = odontogramSheet;

  for (const clave of claves) {
    const esFicha = clave === Odontograma.CLAVE_FICHA;
    const tooth = odontogramRowKey(sheet, clave);
    const previo = state.odontogram.find((item) => item.patientId === patientId && item.tooth === tooth);
    const record = {
      id: previo ? previo.id : uid("odo"),
      patientId,
      tooth,
      condition: esFicha ? "Ficha" : (odontogramView.resumenPieza(clave) || "Sano"),
      note: esFicha ? (ficha.esp || "") : (ficha.dientes[clave]?.nota || ""),
      findings: JSON.stringify(esFicha
        ? { spans: ficha.spans, arcada: ficha.arcada, nino: Boolean(ficha.nino) }
        : ficha.dientes[clave])
    };
    try {
      await saveOdontogramApi(record);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    if (previo) Object.assign(previo, record);
    else state.odontogram.push(record);
  }
  odontogramLoadedSign = odontogramSignature(patientId, sheet);
  if (!API_ENABLED) saveState();
}

function odontogramPatientList() {
  return state.patients.map((patient) => {
    const edad = ageFromBirthDate(patient.birthDate);
    return {
      id: patient.id,
      nombre: patient.name || "Paciente",
      doc: patient.dni || "",
      edad: edad === null ? "" : `${edad} años`
    };
  });
}

/* ---- Copias fechadas del odontograma ------------------------------------

   El odontograma vivo se sobrescribe pieza por pieza: al marcar un diente, lo
   que decia antes deja de existir. Eso hace imposible responder "como estaba
   esta boca en junio" y deja el trabajo sin respaldo. Una copia guarda la
   ficha entera con su fecha, quien la hizo y una nota.

   La pantalla NO se limpia al guardar: el odontograma es acumulativo -una
   pieza restaurada sigue restaurada el mes que viene-, asi que empezar de cero
   obligaria a remarcar toda la boca en cada cita. */

let odontogramSnapshotId = "";

/* Una copia por hoja y dia, la ultima guardada. Las repetidas de antes siguen
   en la base -no se borran-, pero no se muestran. */
function copiasDelOdontograma(patientId) {
  const ultima = new Map();
  (state.odontogramSnapshots || [])
    .filter((copia) => copia.patientId === patientId)
    .forEach((copia) => {
      const llave = `${copia.sheet}|${copia.date}`;
      const previa = ultima.get(llave);
      const orden = (item) => `${item.savedAt || ""}|${item.id || ""}`;
      if (!previa || orden(copia) > orden(previa)) ultima.set(llave, copia);
    });
  return [...ultima.values()]
    .sort((a, b) => String(b.savedAt || "").localeCompare(String(a.savedAt || "")));
}

function copiaDelOdontograma(id) {
  return (state.odontogramSnapshots || []).find((copia) => copia.id === id) || null;
}

function piezaVacia(diente) {
  return !Object.keys(diente?.sup || {}).length
    && !Object.keys(diente?.pieza || {}).length
    && !(diente?.box || []).length
    && !diente?.num
    && !String(diente?.nota || "").trim();
}

function fichaDeLaCopia(copia) {
  return Odontograma.normalizarFicha(parseFindings(copia.ficha));
}


/* El dinero del paciente visto desde su historia: lo que pago, cuando y con
   que. Es la primera pestaña porque es lo que mas se consulta al atender -"¿ya
   pago?"-, y hasta ahora habia que salir a Pagos y caja a buscarlo. */
function historialDePagos(patientId) {
  const patient = patientById(patientId);
  if (!patient) return `<p class="muted">Elige un paciente para ver su historial.</p>`;
  /* Todo lo que le paso al paciente en una sola linea de tiempo: la atencion y
     el dinero. Se atiende sin cobrar mas seguido de lo que parece -un control,
     una atencion que se paga despues- y una lista de solo pagos hacia parecer
     que ese dia no vino nadie. */
  const notas = (state.clinicalHistory || [])
    .filter((entry) => entry.patientId === patientId)
    /* La deuda anulada no se ve: es una "Cuenta por cobrar" sin monto y sin
       ningun cobro, asi que no dice nada y confundia con una deuda viva. */
    .filter((entry) => !(esSoloDeuda(entry) && Number(entry.agreedPrice || 0) <= 0 && historyPaid(entry.id) <= 0))
    .map((entry) => {
      const saldo = historyBalance(entry.id);
      const precio = Number(entry.agreedPrice || 0);
      const detalle = [entry.reason, entry.procedure].map((texto) => String(texto || "").trim()).filter(Boolean).join(" · ");
      return {
        fecha: entry.date || "",
        orden: 0,
        etiqueta: esSoloDeuda(entry) ? "Deuda" : "Atención",
        clase: esSoloDeuda(entry) ? "warn" : "",
        detalle: detalle || (esSoloDeuda(entry) ? "Cuenta por cobrar" : "Atención sin motivo escrito"),
        segunda: [entry.attendedBy ? `Atendió ${entry.attendedBy}` : "", saldo > 0 ? `Debe ${money(saldo)}` : ""].filter(Boolean).join(" · "),
        medio: "",
        comprobante: "",
        monto: precio,
        sinMonto: precio <= 0,
        // la atencion se abre desde aqui para escribirle la historia clinica
        notaId: entry.id,
      };
    });
  const pagos = (state.payments || [])
    .filter((pago) => pago.patientId === patientId)
    .map((pago) => {
      const descuento = esDescuentoDeTratamiento(pago);
      /* Lo que se le vendio en ese cobro -una cera, un cepillo- vive dentro del
         propio pago. Sin esto la fila decia solo "Pago" y el producto no se
         veia por ningun lado en la historia del paciente. */
      const productos = (Array.isArray(pago.productItems) ? pago.productItems : [])
        .map((item) => {
          const producto = inventoryProductById(item.productId);
          const cantidad = Number(item.quantity || 0);
          const nombre = producto?.name || "Producto";
          return cantidad > 1 ? `${nombre} x${cantidad}` : nombre;
        })
        .filter(Boolean)
        .join(", ");
      const escrito = String(pago.receipt || "").trim();
      return {
        fecha: pago.date || "",
        orden: 1,
        etiqueta: descuento ? "Del tratamiento" : "Pago",
        clase: "",
        detalle: [escrito || (descuento ? "Descuento del tratamiento" : "Pago"), productos].filter(Boolean).join(" · "),
        segunda: descuento ? "No entra a caja: se usa del tratamiento ya pagado" : "",
        medio: descuento ? "Tratamiento" : (pago.method || ""),
        comprobante: pago.comprobante || (pago.sunatComprobante?.serie ? `${pago.sunatComprobante.serie}-${pago.sunatComprobante.numero}` : ""),
        monto: descuento ? Number(pago.descontado || 0) : Number(pago.amount || 0),
        sinMonto: false,
        esPago: !descuento,
      };
    });
  const movimientos = [...notas, ...pagos]
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || a.orden - b.orden);
  if (!movimientos.length) return `<p class="muted">${escapeHtml(patient.name)} todavía no tiene atenciones ni pagos registrados.</p>`;
  const cobrado = pagos.filter((item) => item.esPago).reduce((suma, item) => suma + item.monto, 0);
  const filas = movimientos.map((item) => `<tr>
      <td class="hc-fecha">${formatDate(item.fecha)}</td>
      <td><span class="status ${item.clase}">${escapeHtml(item.etiqueta)}</span></td>
      <td>${escapeHtml(item.detalle)}${item.segunda ? `<br><span class="muted">${escapeHtml(item.segunda)}</span>` : ""}</td>
      <td>${escapeHtml(item.medio || "-")}</td>
      <td>${escapeHtml(item.comprobante || "-")}</td>
      <td class="num">${item.sinMonto
        ? `<span class="muted">-</span>`
        // el precio de la atencion va en gris: lo que entro a caja es el pago
        : item.orden === 0 ? `<span class="muted">${money(item.monto)}</span>` : `<strong>${money(item.monto)}</strong>`}</td>
      <td class="num">${item.notaId ? `<button class="small-btn" type="button" data-edit-history="${item.notaId}">Editar</button>` : ""}</td>
    </tr>`).join("");
  /* El boton lleva la atencion al formulario de arriba, con todo lo que ya
     tiene: es donde el doctor escribe la historia clinica de esa visita. Antes
     vivia en la hoja de Historia clinica, que ahora es el formato en papel. */
  return `<article class="hc-hoja">
    <section class="hc-seccion">
      <h4>Historial · ${escapeHtml(patient.name)}</h4>
      <div class="table-wrap"><table class="hc-tabla">
        <thead><tr><th>Fecha</th><th>Tipo</th><th>Detalle</th><th>Medio</th><th>Comprobante</th><th class="num">Monto</th><th></th></tr></thead>
        <tbody>${filas}</tbody>
        <tfoot><tr><td colspan="5">Total cobrado</td><td class="num"><strong>${money(cobrado)}</strong></td><td></td></tr></tfoot>
      </table></div>
    </section>
  </article>`;
}

/* La hoja del odontograma como la pide la norma: el inicial, que es la primera
   revision y no se vuelve a tocar, y el final, que se va actualizando con cada
   control. Cada uno con sus hallazgos, sus especificaciones y la observacion
   que se escribio al guardar esa copia. */


/* La hoja del odontograma como la pide la norma: el inicial, que es la primera
   revision y no se vuelve a tocar, y el final, que se va actualizando con cada
   control. Cada uno con sus hallazgos, sus especificaciones y la observacion
   que se escribio al guardar esa copia. */
function bloqueDelOdontograma(titulo, copia, { pie = "", aviso = "", completo = false } = {}) {
  const dibujo = copia ? dibujoDelOdontograma(fichaDeLaCopia(copia), { completo }) : null;
  const fecha = copia ? `${formatDate(copia.date)}${copia.doctor ? ` · ${escapeHtml(copia.doctor)}` : ""}` : "";
  /* Las dos se escriben en la pantalla del Odontograma -las especificaciones en
     su campo, la observacion al pulsar "Guardar en la historia"- y aqui solo se
     leen: esta hoja es la historia del paciente, no el lugar de trabajo. */
  // las copias viejas guardaban la observacion solo en la nota de la copia
  const observaciones = copia ? (fichaDeLaCopia(copia).obs || copia.note || "") : "";
  const textos = copia
    ? `<p class="hc-observacion"><span>Especificaciones:</span> ${escapeHtml(dibujo?.especificaciones || "-")}</p>
      <p class="hc-observacion"><span>Observaciones:</span> ${escapeHtml(observaciones || "-")}</p>`
    : "";
  return `<section class="hc-seccion hc-seccion-odontograma">
      <div class="odo-hoja-cabecera">
        <h4>${titulo}</h4>
        <p class="odo-hoja-fecha">Fecha: ${fecha ? fecha : "&nbsp;"}</p>
      </div>
      ${aviso ? `<p class="muted">${aviso}</p>` : ""}
      ${dibujo
        ? `<div class="hc-grafico"><div class="odo-raiz hc-grafico-lienzo"><div class="odo-arco">${dibujo.html}</div></div></div>
          ${dibujo.hallazgos.length ? `<ul class="hc-hallazgos">${dibujo.hallazgos.map((item) => `<li><strong>${escapeHtml(item.pieza)}</strong> ${escapeHtml(item.texto)}</li>`).join("")}</ul>` : ""}`
        : `<p class="muted">Todavía no hay una copia guardada. Se guarda desde la pantalla del Odontograma, con "Guardar en la historia".</p>`}
      ${textos}
      ${pie}
    </section>`;
}


function hojaDelOdontograma(patientId, { pantalla = true } = {}) {
  const patient = patientById(patientId);
  if (!patient) return `<p class="muted">Elige un paciente para ver su odontograma.</p>`;
  // de la mas nueva a la mas vieja: la primera revision es la ultima de la lista
  const copias = copiasDelOdontograma(patientId);
  const inicial = copias[copias.length - 1] || null;
  const ultima = copias[0] || null;
  /* Los dos botones del pie: imprimir la hoja, y seguir marcando donde se
     quedo -editar lleva a la pantalla del odontograma con la ultima copia
     cargada, para no volver a empezar-. */
  const imprimir = pantalla && (inicial || ultima)
    ? `<p class="hc-editar-odontograma">
        ${canManageClinical() ? `<button class="small-btn" type="button" data-editar-odontograma="${patientId}">Editar odontograma</button>` : ""}
        <button class="small-btn" type="button" data-imprimir-odontograma="${patientId}">Imprimir odontograma</button>
      </p>`
    : "";
  const unaSola = inicial && ultima && inicial.id === ultima.id;
  /* Esta hoja y su impresion solo muestran copias. Lo marcado despues de la
     ultima -o sin haber guardado nunca- no sale, y en el dental de EmpresaFacil
     dos consultorios creyeron que se habia perdido. El aviso lo dice aqui
     mismo y deja guardarlo sin ir a la otra pantalla (2026-11-18). */
  const sinGuardar = pantalla && hojasSinGuardarDelOdontograma(patientId).length
    ? `<div class="notice hc-odo-pendiente">
        <p>${copias.length
          ? "El odontograma tiene cambios que todavía no están en la historia: no salen en esta hoja ni al imprimirla."
          : "El odontograma de este paciente ya tiene piezas marcadas, pero todavía no se guardó en la historia: no sale en esta hoja ni se puede imprimir desde aquí."}</p>
        ${canEditOdontogram() ? `<button class="small-btn" type="button" data-guardar-odontograma-historia="${patientId}">Guardar en la historia</button>` : ""}
      </div>`
    : "";
  return `<article class="hc-hoja hc-hoja-odontograma">
    ${sinGuardar}
    ${bloqueDelOdontograma("ODONTOGRAMA INICIAL", inicial, { completo: !pantalla })}
    ${bloqueDelOdontograma("ODONTOGRAMA DE EVOLUCIÓN", ultima, {
      completo: !pantalla,
      pie: imprimir,
      aviso: unaSola ? "Todavía es la misma copia inicial: al guardar el odontograma otro día, este bloque pasa a mostrar el último control." : "",
    })}
  </article>`;
}


/* Las dos hojas del paciente -la inicial y la de evolucion- salen como en el
   formato del Colegio: una por pagina, con su titulo en el recuadro, la fecha
   al costado y, debajo del dibujo, las especificaciones y las observaciones. */
function imprimirOdontogramas(patientId) {
  const patient = patientById(patientId);
  if (!patient) {
    uiAlert("Elige primero un paciente.");
    return;
  }
  if (!copiasDelOdontograma(patientId).length) {
    uiAlert("Todavía no hay ninguna copia guardada del odontograma. Se guarda desde la pantalla del Odontograma, con \"Guardar en la historia\".");
    return;
  }
  // la ventana se abre antes de cualquier espera: despues el navegador la bloquea
  const ventana = window.open("", "_blank", "width=1100,height=900");
  if (!ventana) {
    uiAlert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes de esta página.");
    return;
  }
  const config = state.config || {};
  const hojasDeEstilo = [...document.querySelectorAll('link[rel="stylesheet"][href]')]
    .map((link) => `<link rel="stylesheet" href="${escapeHtml(link.href)}">`)
    .join("");
  const edad = ageFromBirthDate(patient.birthDate);
  const cabecera = `<header class="odo-impreso-cabecera">
      <div class="hc-clinica">
        <img class="hc-logo" src="assets/logo-cm.png" alt="" onerror="this.remove()" />
        <div>
          <h3>${escapeHtml(config.clinicName || "CM Odontología Estética")}</h3>
          <p>${escapeHtml(config.issuerAddress || "")}</p>
        </div>
      </div>
      <div class="odo-impreso-paciente">
        <strong>${escapeHtml(patient.name)}</strong>
        <p>DNI ${escapeHtml(patient.dni || "-")}${edad === null ? "" : ` · ${edad} años`}${patient.historiaNumero ? ` · HC N.° ${escapeHtml(numeroDeHistoria(patient.historiaNumero))}` : ""}</p>
      </div>
    </header>`;
  ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
    <base href="${escapeHtml(location.href)}">
    <title>Odontograma ${escapeHtml(patient.name)}</title>
    ${hojasDeEstilo}
    <style>
      @page { size: A4; margin: 0; }
      html, body { background: #fff !important; }
      body { display: block !important; min-height: 0 !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .hc-hoja-odontograma { border: 0 !important; border-radius: 0 !important; padding: 0 !important; max-width: 186mm; margin: 0 auto; }
      /* la cabecera vive fuera de la hoja, asi que necesita su mismo ancho y
         centrado: sin esto el logo y el nombre del paciente quedaban pegados
         a los bordes del papel */
      .odo-impreso-cabecera { max-width: 186mm; margin: 0 auto; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 12mm 0 4mm; border-bottom: 1.5px solid #000; }
      .odo-impreso-cabecera .hc-clínica { display: flex; align-items: center; gap: 12px; }
      .odo-impreso-cabecera .hc-logo { max-height: 18mm; max-width: 34mm; object-fit: contain; }
      .odo-impreso-cabecera h3 { margin: 0; font-size: 15px; }
      .odo-impreso-cabecera .hc-clínica p { margin: 3px 0 0; font-size: 11px; }
      .odo-impreso-paciente { text-align: right; font-size: 11px; }
      .odo-impreso-paciente p { margin: 2px 0 0; }
      /* cada odontograma en su hoja, como las dos paginas del formato */
      .hc-seccion-odontograma { break-inside: avoid; padding-top: 6mm; }
      .hc-seccion-odontograma + .hc-seccion-odontograma { break-before: page; padding-top: 10mm; }
      .hc-editar-odontograma { display: none !important; }
      .table-wrap { overflow: visible !important; }
    </style></head><body>
    ${cabecera}
    ${hojaDelOdontograma(patient.id, { pantalla: false })}
    <script>
      (function () {
        var impreso = false;
        /* Cuanto mide una hoja A4 de verdad, en los pixeles de esta ventana. Se
           mide en vez de calcularla: asi vale igual en cualquier pantalla. */
        function altoDeLaHoja() {
          var regla = document.createElement("div");
          regla.style.cssText = "position:absolute;visibility:hidden;height:297mm";
          document.body.appendChild(regla);
          var alto = regla.getBoundingClientRect().height;
          regla.parentNode.removeChild(regla);
          return alto;
        }
        /* El dibujo se achica hasta que su bloque entre entero en la hoja, a lo
           ancho y a lo alto. Antes solo se miraba el ancho: el bloque salia mas
           alto que el papel, el navegador lo empujaba a la página siguiente y
           dejaba la anterior en blanco. */
        function ajustar() {
          var hoja = altoDeLaHoja();
          var cabecera = document.querySelector(".odo-impreso-cabecera");
          var arriba = cabecera ? cabecera.getBoundingClientRect().height : 0;
          var secciones = document.querySelectorAll(".hc-seccion-odontograma");
          Array.prototype.forEach.call(secciones, function (seccion, i) {
            var caja = seccion.querySelector(".hc-grafico");
            var lienzo = caja && caja.firstElementChild;
            if (!lienzo || !caja.clientWidth) return;
            lienzo.style.zoom = "1";
            var ancho = lienzo.scrollWidth;
            var alto = lienzo.scrollHeight;
            if (!ancho || !alto) return;
            // lo que ocupa el resto del bloque: el titulo, los hallazgos y los textos
            var resto = seccion.getBoundingClientRect().height - caja.getBoundingClientRect().height;
            // la cabecera con el logo solo comparte hoja con el primer bloque
            var sitio = hoja - resto - (i === 0 ? arriba : 0) - 20;
            lienzo.style.zoom = String(Math.max(0.3, Math.min(1, caja.clientWidth / ancho, sitio / alto)));
          });
        }
        function imprimir() {
          if (impreso) return;
          impreso = true;
          ajustar();
          window.focus();
          window.print();
        }
        window.addEventListener("load", function () { setTimeout(imprimir, 300); });
        setTimeout(imprimir, 2500);
      })();
    <\/script></body></html>`);
  ventana.document.close();
}


/* La firma que se esta dibujando ahora mismo: de quien es, sobre que documento
   y si ya hay trazos. Vive fuera porque el lienzo y el boton de guardar la
   miran desde sitios distintos. */
let firmaEnCurso = null;
/* Cual de los consentimientos se esta mirando en la pestana. */
let consentimientoElegido = "";


/* ==================== CONSENTIMIENTOS ====================
   Los textos que el paciente firma antes de cada tratamiento, con su firma
   dibujada. Vienen del sistema dental de EmpresaFacil; aqui se guardan en el
   servidor, en la tabla consentimientos.
   ========================================================== */

/* Los consentimientos que firma el consultorio, tal como estan en sus hojas de
   Word, uno por tratamiento. Viven aparte de clinical.js porque son texto largo
   y fijo: quien los corrija no tiene que entrar al codigo de la historia.

   Cada uno devuelve sus parrafos. El marco -quien firma, el DECLARO con el
   nombre del dentista, la ciudad, la fecha y las firmas- lo pone clinical.js,
   que es igual en todos. Una entrada puede ser texto o { lista: [...] } para
   las enumeraciones de riesgos. */

const CONSENTIMIENTOS = [
  { clave: "ortodoncia", titulo: "Ortodoncia", encabezado: "Consentimiento informado para ortodoncia" },
  { clave: "exodoncia", titulo: "Exodoncia simple", encabezado: "Consentimiento informado para la exodoncia simple" },
  { clave: "tercer-molar", titulo: "Tercer molar", encabezado: "Consentimiento informado para exodoncia quirúrgica de terceros molares incluidos" },
  { clave: "endodoncia", titulo: "Endodoncia", encabezado: "Consentimiento informado para endodoncia" },
  { clave: "rehabilitacion", titulo: "Rehabilitación oral", encabezado: "Consentimiento informado en rehabilitación oral" },
  { clave: "implantes", titulo: "Implantes", encabezado: "Consentimiento informado para implantes dentales" },
];

const CIERRE_COMUN = [
  "He comprendido lo que se me ha explicado de forma clara, con un lenguaje sencillo, habiendo resuelto todas las dudas que se me han planteado, y la información complementaria que he solicitado.",
  "Me queda claro que en cualquier momento y sin necesidad de dar ninguna explicación, puedo revocar este consentimiento.",
];

const ANESTESIA = "El tratamiento que voy a recibir implica la administración de anestesia local, que consiste en proporcionar, mediante una inyección, sustancias que provocan un bloqueo reversible de los nervios, de tal manera que se inhibe transitoriamente la sensibilidad con el fin de realizar el tratamiento sin dolor. Tendré la sensación de adormecimiento del labio o de la cara, que normalmente desaparece en dos o tres horas. La administración de la anestesia puede provocar, en el punto de la inyección, ulceración de la mucosa y dolor, y menos frecuentemente, limitaciones en el movimiento de apertura de la boca, que pueden requerir tratamiento posterior; también puede provocar baja de la presión arterial que, en casos menos frecuentes, puede provocar un síncope o fibrilación ventricular, que deben tratarse posteriormente e, incluso, excepcionalmente, la muerte. Comprendo que, aunque de mis antecedentes personales no se deducen posibles alergias al agente anestésico, la anestesia puede provocar urticaria, dermatitis, asma o edema angioneurótico (asfixia), que en casos extremos puede requerir tratamiento urgente.";

const TEXTOS = {
  ortodoncia: () => [
    "me ha explicado que es conveniente en mi situación proceder a realizar un tratamiento ortodóntico, con objeto de conseguir una mejor alineación de los dientes, para de esta manera prevenir problemas posteriores, mejorando a la vez la masticación y la estética.",
    "Para ello se emplean aparatos de ortodoncia que pueden ser removibles o fijos.",
    "Sé que es posible que los aparatos removibles se pierdan fácilmente si no están en la boca, y que en este caso el costo de reposición correrá por mi cuenta.",
    "El Dentista me ha explicado que los aparatos pueden producir úlceras o llagas, dolor en los dientes que están con los aparatos y que es frecuente que con el tiempo se produzca reabsorción de las raíces, de manera que estas queden más pequeñas, así como la disminución de las encías, que pueden requerir tratamiento posterior. También me ha explicado que el tratamiento puede requerir la extracción de algún o algunos dientes sanos, incluso puede ser necesaria la extracción de las muelas del juicio.",
    "También sé que el tratamiento ortodóntico puede ser largo en el tiempo, meses e incluso años, lo que no depende de la técnica empleada ni de su correcta realización sino de factores generalmente biológicos y de la respuesta de mi organismo, totalmente impredecibles, y que durante todo este tiempo deberé extremar las medidas de higiene de la boca para evitar caries y enfermedad de las encías.",
    "El Dentista me ha explicado que suspenderá el tratamiento si la higiene no es la adecuada, porque corre gran riesgo mi dentición de sufrir lesiones cariosas múltiples u otros padecimientos derivados de la escasez de higiene oral.",
    "Asimismo, me ha informado que tras la conclusión del tratamiento se pueden producir algunos movimientos dentarios no deseados y que deberé acudir periódicamente para ser revisado, para evitar recaídas.",
    ...CIERRE_COMUN,
    "Estoy satisfecho con la información recibida y comprendido el alcance y riesgos de este tratamiento, y por ello, <strong>DOY MI CONSENTIMIENTO</strong> para que se me practique el tratamiento de ortodoncia.",
  ],

  exodoncia: () => [
    "me ha explicado que es conveniente en mi situación realizar la extracción de una o más piezas dentarias:",
    "1. En consecuencia, comprendo que no mantendré esa o esas piezas dentarias y que únicamente podrán ser sustituidas por una prótesis o implante. Que podría recurrir a técnicas conservadoras como la periodoncia o la endodoncia, y las descarto por el estado que presenta, que no hace razonable su conservación.",
    `2. ${ANESTESIA}`,
    "3. La intervención consiste en el empleo alternado de instrumental especializado quirúrgico, aplicando fuerza manual, de leve a moderada, cuya finalidad es movilizar y finalmente extraer del alveolo la pieza o piezas dentales problema.",
    "4. Aunque se me han realizado los medios diagnósticos que se han estimado precisos, comprendo que es posible que el estado inflamatorio del diente o molar que se me va a extraer pueda producir un proceso infeccioso, que puede requerir tratamiento con antibióticos y/o antiinflamatorios; del mismo modo, en el curso del procedimiento puede producirse una hemorragia, que exigiría para cohibirla la colocación en el alvéolo de una torunda de algodón seca u otro producto hemostático, incluso sutura. También sé que en el curso del procedimiento pueden producirse, aunque no es frecuente, la rotura de la corona, heridas en la mucosa de la mejilla o en la lengua, intrusión de la raíz en el seno maxilar o fractura del maxilar, que no dependen de la forma o modo de practicarse la intervención ni de su correcta realización, sino que son imprevisibles, en cuyo caso el cirujano dentista tomará las medidas pertinentes para continuar con el tratamiento.",
    "5. Mi dentista me ha explicado que todo acto quirúrgico lleva implícitas una serie de complicaciones comunes y potencialmente serias que podrían requerir tratamientos complementarios, tanto médicos como quirúrgicos.",
    ...CIERRE_COMUN,
    "Estoy satisfecho con la información recibida y comprendido el alcance y riesgos de este tratamiento, y por ello, <strong>DOY MI CONSENTIMIENTO</strong> para que se me practique el tratamiento de extracción simple.",
  ],

  "tercer-molar": () => [
    "me ha explicado que es conveniente en mi situación proceder a la extracción quirúrgica de terceros molares incluidos, y en consecuencia lo autorizo, junto con sus colaboradores, para que me sea realizado ese procedimiento.",
    "La extracción de las muelas del juicio incluidas está indicada en ocasiones para evitar problemas como dolor, inflamación, infección, formación de quistes, enfermedad periodontal, caries, maloclusión, pérdida prematura de otros dientes y pérdida prematura de hueso.",
    "Este procedimiento se realiza con el fin de conseguir un indudable beneficio; sin embargo, no está exento de posibles complicaciones, algunas de ellas inevitables en casos excepcionales, siendo las estadísticamente más frecuentes:",
    { lista: [
      "Alergia al anestésico u otro medicamento utilizado, antes, durante o después de la cirugía.",
      "Hematoma e hinchazón de la región, hemorragia e infección postoperatoria.",
      "Apertura de los puntos de sutura.",
      "Apertura limitada de la boca durante días o semanas.",
      "Daño a los dientes o tejidos vecinos.",
      "Abandono accidental de un pequeño fragmento de raíz, cuya extracción supondría una ampliación injustificada de la cirugía.",
      "Falta de sensibilidad parcial o total, temporal o permanente, del nervio dentario inferior (labio inferior).",
      "Falta de sensibilidad parcial o total, temporal o permanente, del nervio lingual (lengua y gusto).",
      "Sinusitis o comunicación entre la boca y la nariz o los senos maxilares.",
      "Fracturas óseas y desplazamiento de dientes a estructuras vecinas.",
      "Tragado o aspiración de dientes o de alguna de sus partes.",
      "Rotura de instrumentos o de la aguja de anestesia.",
    ] },
    "En fumadores, los riesgos de infección o de apertura de la herida son mayores. La intervención puede realizarse con anestesia general o local, con el riesgo inherente asociado a las mismas, y los fármacos utilizados pueden producir alteraciones del nivel de conciencia, por lo que no podré realizar determinadas actividades inmediatamente, como conducir un vehículo.",
    "En ocasiones excepcionales, durante la cirugía pueden surgir situaciones imprevistas que obliguen al cirujano a realizar algún procedimiento adicional o distinto al planificado. En ese caso, autorizo al cirujano a tomar las decisiones que crea más justificadas y convenientes para mi salud.",
    ...CIERRE_COMUN,
    "Estoy satisfecho con la información recibida y comprendido el alcance y riesgos de este tratamiento, y por ello, <strong>DOY MI CONSENTIMIENTO</strong> para que se me practique la exodoncia quirúrgica de terceros molares.",
  ],

  endodoncia: () => [
    "me ha explicado que es conveniente en mi situación proceder a realizar el tratamiento endodóntico de mi pieza dentaria, para lo que me ha informado debidamente de lo siguiente:",
    "El propósito principal de la intervención es la eliminación del tejido pulpar inflamado o infectado del interior del diente, para evitar secuelas dolorosas o infecciosas.",
    ANESTESIA,
    "La intervención consiste en la eliminación y el relleno de la cámara pulpar y los tejidos radiculares con un material que selle la cavidad e impida el paso a las bacterias y toxinas infecciosas, conservando el diente o molar.",
    "Se me ha informado que, a pesar de realizarse correctamente la técnica, cabe la posibilidad de que la infección o el proceso quístico o granulomatoso no se eliminen totalmente, por lo que puede ser necesario acudir a la cirugía periapical al cabo de algunas semanas, meses o incluso años. Igualmente, es posible que no se obtenga el relleno total de los conductos, por lo que también puede ser necesario repetir el tratamiento, como en el caso de que el relleno quede corto o largo.",
    "También me ha advertido que es muy posible que después de la endodoncia el diente cambie de color y se oscurezca ligeramente, y que es frecuente que el diente o molar tratado se debilite y tienda a fracturarse, por lo que puede ser necesario realizar coronas protésicas e insertar refuerzos interradiculares.",
    "Me ha informado de que todo acto quirúrgico lleva implícitas una serie de complicaciones comunes y potencialmente serias que podrían requerir tratamientos complementarios, tanto médicos como quirúrgicos.",
    ...CIERRE_COMUN,
    "Estoy satisfecho con la información recibida y comprendido el alcance y riesgos de este tratamiento, y por ello, <strong>DOY MI CONSENTIMIENTO</strong> para que se me practique el tratamiento de endodoncia.",
  ],

  rehabilitacion: () => [
    "me ha explicado que es conveniente en mi situación proceder a realizar un tratamiento de rehabilitación oral, que puede precisar distintos tipos de técnicas y tratamientos, entre ellos:",
    `1. Anestesia local. ${ANESTESIA}`,
    "2. Extracciones simples. La intervención consiste en la aplicación de un fórceps a la corona, practicando la luxación con movimientos de lateralidad, de manera que pueda desprenderse fácilmente del alvéolo donde está insertada. Comprendo que el estado inflamatorio del diente puede producir un proceso infeccioso que requiera antibióticos y/o antiinflamatorios, y que en el curso del procedimiento puede producirse una hemorragia, la rotura de la corona, heridas en la mucosa de la mejilla o en la lengua, inserción de la raíz en el seno maxilar o fractura del maxilar o de la tuberosidad, que son imprevisibles.",
    "3. Obturaciones o empastes. El propósito principal es restaurar los tejidos dentarios duros y proteger la pulpa, para conservar el diente o molar y su función, restableciendo al tiempo, siempre que sea posible, la estética adecuada. Es frecuente que se produzca una mayor sensibilidad, sobre todo al frío, que normalmente desaparecerá de modo espontáneo. Comprendo que el sellado hermético puede reactivar procesos infecciosos que hagan necesaria la endodoncia y que, especialmente si la caries es profunda, el diente puede quedar frágil y ser necesario otro tipo de reconstrucción o una funda protésica. También comprendo que es posible que no me encuentre satisfecho con la forma o el color del diente tras el tratamiento, porque las cualidades de los empastes nunca serán idénticas a su aspecto sano.",
    "4. Endodoncia. El propósito principal es la eliminación del tejido pulpar inflamado o infectado, o de un proceso granulomatoso o quístico, rellenando la cámara pulpar y los tejidos radiculares con un material que selle la cavidad. A pesar de realizarse correctamente la técnica, cabe la posibilidad de que la infección no se elimine totalmente y sea necesaria una apicectomía al cabo de semanas, meses o años; que no se obtenga el relleno total de los conductos y haya que repetir el tratamiento; que el diente cambie de color y se oscurezca; y que se debilite y tienda a fracturarse, por lo que puede ser necesario realizar coronas protésicas e insertar espigos.",
    "5. Prótesis. Me ha explicado la necesidad de tallar los pilares de la prótesis, lo que conlleva la posibilidad de aproximación excesiva a la cámara pulpar, que obligaría a realizar una endodoncia y, en algunos casos, si el muñón quedase frágil, a realizar un espigo colado o de fibra. También se me ha explicado la necesidad de mantener una higiene escrupulosa para evitar caries, gingivitis y enfermedad periodontal, y la importancia de las visitas periódicas —entre seis meses y un año— para controlar la situación de la prótesis y su entorno. Existe la posibilidad de fractura de cualquiera de los componentes de la prótesis, muy relacionada con el uso que yo haga de la misma.",
    "El Dentista me ha explicado que todo acto odontológico lleva implícitas una serie de complicaciones comunes y potencialmente serias que podrían requerir tratamientos complementarios, tanto médicos como quirúrgicos.",
    ...CIERRE_COMUN,
    "Estoy satisfecho con la información recibida y comprendido el alcance y riesgos de este tratamiento, y por ello, <strong>DOY MI CONSENTIMIENTO</strong> para que se me practique el tratamiento de rehabilitación oral.",
  ],

  implantes: () => [
    "me ha explicado que el propósito de la intervención es la reposición de los dientes perdidos mediante la fijación de tornillos o láminas al hueso, y posteriormente la colocación de uno o más pilares metálicos que soportarán las futuras piezas dentales artificiales.",
    "He sido informado de otras alternativas de tratamiento mediante la utilización de prótesis convencionales. Para llevar a cabo el procedimiento se aplicará anestesia, de cuyos posibles riesgos también he sido informado. Igualmente se me ha informado de que existen ciertos riesgos potenciales en toda intervención quirúrgica realizada en la boca, concretamente:",
    { lista: [
      "Alergia al anestésico, antes, durante o después de la cirugía.",
      "Molestias, hematomas e inflamación postoperatoria durante los primeros días.",
      "Sangrado e infección postoperatoria que requiera tratamiento posterior.",
      "Lesión de raíces de dientes adyacentes.",
      "Lesión nerviosa que provoque hipoestesia o anestesia del labio inferior, superior, mentón, dientes, encía y/o lengua, que suele ser transitoria y excepcionalmente permanente.",
      "Comunicación con los senos nasales o con las fosas nasales.",
      "Aspiración o deglución de algún instrumento quirúrgico de pequeño tamaño.",
      "Desplazamiento del implante a estructuras vecinas y rotura de instrumentos.",
    ] },
    "Los implantes se utilizan ampliamente en todo el mundo desde hace más de 25 años y son un procedimiento considerado seguro por la comunidad internacional; sin embargo, se me ha explicado que, aunque la técnica se realice correctamente, existe un porcentaje de fracasos de entre el 8 y el 10 por ciento. He sido informado de las complicaciones potenciales de este procedimiento quirúrgico, que incluyen además de las anteriores:",
    { lista: [
      "Apertura de la sutura y exposición del implante.",
      "Falta de integración del implante con el hueso que lo rodea, con la consiguiente pérdida precoz o tardía del implante y la posible replanificación de la prótesis.",
      "Imposibilidad de colocar un implante en la localización prevista, por las características del hueso remanente.",
      "En casos excepcionales, con atrofia ósea importante, fractura mandibular que requiera tratamiento posterior.",
      "Fractura del implante o de algún componente de la prótesis.",
      "Complicaciones inherentes a la prótesis dental: no cumplir las expectativas estéticas, dificultad para la fonación, etc.",
    ] },
    "Entiendo que el tratamiento no concluye con la colocación del implante, sino que será preciso visitar periódicamente al profesional y seguir escrupulosamente las normas de higiene que me ha explicado.",
    ...CIERRE_COMUN,
    "Estoy satisfecho con la información recibida y comprendido el alcance y riesgos de este tratamiento, y por ello, <strong>DOY MI CONSENTIMIENTO</strong> para que se me practique el tratamiento de implantes.",
  ],
};


// lo que el sistema todavia no sabe se imprime como linea para llenar a mano
const RAYA = `<span class="ci-raya"></span>`;

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];

/* Mayor o menor de edad sale de la fecha de nacimiento que ya esta en la ficha;
   sin fecha no se afirma nada y queda la linea para escribirlo.

   El parrafo del representante legal va siempre, tambien en la hoja de un
   adulto, porque asi esta el papel que se firma. */
function bloqueDeQuienFirma(patient) {
  const edad = ageFromBirthDate(patient.birthDate);
  /* El nombre del representado solo se escribe en la hoja de un menor: en la de
     un adulto ese parrafo entero queda en blanco, porque nadie firma por el. */
  const menor = edad !== null && edad < 18;
  const condicion = edad === null ? RAYA : (menor ? "menor de edad" : "mayor de edad");
  // lo que la ficha ya sabe se escribe; lo que falta queda como linea
  const dato = (valor) => (String(valor || "").trim() ? `<strong>${escapeHtml(String(valor).trim())}</strong>` : RAYA);
  /* Sin representante registrado la linea queda vacia entera: poner ahi el
     domicilio del paciente seria atribuirselo a alguien que no existe. Si hay
     representante y no se anoto su domicilio, se asume el del paciente, que es
     lo normal en un menor que vive con quien lo acompaña. */
  const domicilioDelRepresentante = String(patient.guardianName || "").trim()
    ? (patient.guardianAddress || patient.address)
    : "";
  return `<p class="ci-parrafo">Yo <strong>${escapeHtml(patient.name)}</strong> (como paciente), con DNI No. <strong>${escapeHtml(patient.dni || "")}</strong>, ${condicion}, y con domicilio en ${dato(patient.address)}</p>
    <p class="ci-parrafo">o Yo ${dato(patient.guardianName)} con DNI No. ${dato(patient.guardianDni)} mayor de edad, y con domicilio en ${dato(domicilioDelRepresentante)} en calidad de representante legal de ${menor ? `<strong>${escapeHtml(patient.name)}</strong>${patient.guardianRelation ? ` (${escapeHtml(patient.guardianRelation)})` : ""}` : RAYA}.</p>`;
}

/* En la agenda la doctora se llama por su nombre corto -"Maghy"-, pero un
   consentimiento es un documento y ahi va el nombre completo. Se busca entre
   los usuarios registrados por su primer nombre; si hubiera dos que empiezan
   igual no se adivina: se deja lo que diga la ficha. */
function usuarioDelDoctor(etiqueta) {
  const corto = String(etiqueta || "").trim();
  if (!corto) return null;
  const enMinusculas = (texto) => String(texto || "").trim().toLocaleLowerCase("es");
  /* El administrador tiene la lista entera de usuarios; los demas solo la de
     firmantes. Se miran las dos, sin repetir a nadie. */
  const todos = [...(state.users || []), ...(state.profesionales || [])]
    .filter((usuario, i, lista) => lista.findIndex((otro) => otro.id === usuario.id) === i);
  const usuarios = todos.filter((usuario) => usuario.active !== false && String(usuario.name || "").trim());
  const exacto = usuarios.find((usuario) => enMinusculas(usuario.name) === enMinusculas(corto));
  if (exacto) return exacto;
  const clinicos = ["DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "ADMIN"];
  /* El nombre de pila escrito de oido: "Carla" es Karla, "Yesica" es Jessica.
     Se compara sin tildes y con las letras que suenan igual juntas. */
  const deOido = (texto) => enMinusculas(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/qu/g, "k").replace(/j/g, "y").replace(/y/g, "i").replace(/z/g, "s")
    .replace(/c(?=[ei])/g, "s").replace(/c/g, "k").replace(/v/g, "b").replace(/h/g, "").replace(/(.)\1+/g, "$1");
  const candidatos = usuarios.filter((usuario) =>
    clinicos.includes(usuario.role) && deOido(enMinusculas(usuario.name).split(/\s+/)[0]) === deOido(corto));
  return candidatos.length === 1 ? candidatos[0] : null;
}

function nombreCompletoDelDoctor(etiqueta) {
  const corto = String(etiqueta || "").trim();
  return usuarioDelDoctor(corto)?.name.trim() || corto;
}


/* Una sola hoja para todos: cambia el titulo y los parrafos, que viven en
   consentimientos.js. El resto -quien firma, el DECLARO con el nombre del
   dentista, la ciudad, la fecha y las firmas- es igual en todos los
   tratamientos y se arma aqui. */
function armarConsentimiento(clave, patient, opciones = {}) {
  const definicion = CONSENTIMIENTOS.find((item) => item.clave === clave);
  const parrafos = TEXTOS[clave];
  if (!definicion || !parrafos) return "";
  const config = state.config || {};
  const hoy = new Date();
  const ciudad = config.issuerDistrict || config.issuerProvince || "";
  const dentista = nombreCompletoDelDoctor(patient.doctor || (config.doctors || [])[0] || "");
  const bloques = parrafos().map((parrafo, indice) => {
    if (parrafo && parrafo.lista) {
      return `<ul class="ci-lista">${parrafo.lista.map((item) => `<li>${item}</li>`).join("")}</ul>`;
    }
    // el primero cuelga del DECLARO y lleva el nombre del cirujano dentista
    return indice === 0
      ? `<p class="ci-parrafo">Que el Cirujano Dentista ${dentista ? `<strong>${escapeHtml(dentista)}</strong>` : RAYA} ${parrafo}</p>`
      : `<p class="ci-parrafo">${parrafo}</p>`;
  }).join("");
  return `<h5 class="ci-titulo">${escapeHtml(definicion.encabezado)}</h5>
    ${bloqueDeQuienFirma(patient)}
    <p class="ci-declaro">DECLARO</p>
    ${bloques}
    <p class="ci-parrafo">En ${ciudad ? `<strong>${escapeHtml(ciudad)}</strong>` : RAYA}, ${hoy.getDate()} de ${MESES[hoy.getMonth()]} del ${hoy.getFullYear()}.</p>
    ${bloqueDeFirmas(patient, clave, opciones)}`;
}

/* Un consentimiento firmado no se cambia: es el documento que respalda la
   atencion. Si hubo un error se firma uno nuevo, no se corrige el anterior. */
function guardarFirmaDelConsentimiento(patientId, tipo, firma) {
  const patient = patientById(patientId);
  if (!patient || !tipo || !firma) return false;
  if (!canManageClinical()) {
    uiAlert("Tu usuario no puede registrar consentimientos.");
    return false;
  }
  if (consentimientoFirmado(patientId, tipo)) {
    uiAlert("Este consentimiento ya está firmado.");
    return false;
  }
  const consentimiento = {
    id: uid("consent"),
    patientId,
    tipo,
    fecha: todayISO(),
    firma,
    firmante: patient.name || "",
    doctor: patient.doctor || "",
    registradoPor: currentUser()?.name || "",
    createdAt: new Date().toISOString(),
  };
  state.consentimientos.push(consentimiento);
  /* Se guarda en el servidor sin hacer esperar al paciente: la hoja ya se ve
     firmada en pantalla. Si el envio falla se avisa y se quita de la lista,
     para que nadie se quede creyendo que firmo algo que no se guardo. */
  saveConsentimientoApi(consentimiento).catch((error) => {
    state.consentimientos = state.consentimientos.filter((item) => item.id !== consentimiento.id);
    renderClinicalHistory();
    uiAlert("No se pudo guardar el consentimiento: " + (error?.message || "error de conexión"));
  });
  addLocalAuditEvent(
    "CONSENTIMIENTO_FIRMADO",
    `Firmó el consentimiento de ${tipo}: ${patient.name || "Paciente"}`,
    patientId
  );
  return true;
}

function consentimientoFirmado(patientId, tipo) {
  return (state.consentimientos || []).find((item) => item.patientId === patientId && item.tipo === tipo) || null;
}

/* La firma del paciente se dibuja en la pantalla y se queda con el documento.
   La del dentista va a mano sobre el papel: es quien lo entrega, y su sello y
   su colegiatura van ahi mismo. */
function bloqueDeFirmas(patient, tipo, { pantalla = true } = {}) {
  const firmado = consentimientoFirmado(patient.id, tipo);
  const firma = firmado?.firma
    ? `<img class="ci-firma" src="${escapeHtml(firmado.firma)}" alt="Firma del paciente" />
      <small>Firmado el ${formatDate(firmado.fecha)} por</small>`
    : pantalla
      ? `<button class="small-btn" type="button" data-firmar-consentimiento="${tipo}">Firmar aquí</button>`
      : "";
  // el COP y el sello se guardan en el usuario de la doctora; si no los puso, queda la linea
  const dentista = usuarioDelDoctor(patient.doctor || (state.config?.doctors || [])[0] || "");
  const cop = dentista?.cop || "";
  /* El sello del doctor sobre su raya, como en el papel sellado (Aurea,
     2026-10-20). Sale siempre que el doctor lo tenga cargado en su usuario;
     la firma dibujada, si la hay, cae encima como sobre un sello real. */
  const sello = dentista?.sello ? `<img class="ci-sello" src="${escapeHtml(dentista.sello)}" alt="Sello del cirujano dentista" />` : "";
  /* El dentista firma aparte, con su propia fecha: no se copia la del
     paciente. Firma despues de el, sobre el documento que el paciente ya
     acepto; mientras no firme, su lado queda con la linea en blanco. */
  const firmaDelDentista = firmado?.firmaDoctor
    ? `<img class="ci-firma" src="${escapeHtml(firmado.firmaDoctor)}" alt="Firma del cirujano dentista" />
      <small>Firmado el ${formatDate(firmado.fechaDoctor)}</small>`
    : pantalla && firmado?.firma
      ? `<button class="small-btn" type="button" data-firmar-dentista="${firmado.id}">Firmar aquí</button>`
      : "";
  return `<div class="ci-firmas${sello ? " ci-firmas-con-sello" : ""}">
      <div>${firma}Paciente o Representante legal</div>
      <div>${sello}${firmaDelDentista}Cirujano Dentista<br>CCDP N.º ${cop ? escapeHtml(cop) : RAYA}</div>
    </div>`;
}

function hojaDelConsentimiento(patientId) {
  const patient = patientById(patientId);
  if (!patient) return `<p class="muted">Elige un paciente para ver su consentimiento.</p>`;
  const config = state.config || {};
  const elegido = consentimientoElegido || "";
  const opciones = CONSENTIMIENTOS.map((item) =>
    `<button class="hc-pestana${item.clave === elegido ? " activa" : ""}" type="button" data-consentimiento="${item.clave}">${escapeHtml(item.titulo)}</button>`
  ).join("");
  const titulo = CONSENTIMIENTOS.find((item) => item.clave === elegido)?.titulo || "";
  const hayTexto = Boolean(TEXTOS[elegido]);
  const cuerpo = hayTexto
    ? `<div class="ci-hoja">
        <header class="hc-cabecera">
          <div class="hc-clinica">
            <img class="hc-logo" src="assets/logo-cm.png" alt="" onerror="this.remove()" />
            <div>
              <h3>${escapeHtml(config.clinicName || "CM Odontología Estética")}</h3>
              <p>${escapeHtml(config.issuerAddress || "")}</p>
            </div>
          </div>
        </header>
        ${armarConsentimiento(elegido, patient)}
        <p class="hc-editar-odontograma"><button class="small-btn" type="button" data-imagen-consentimiento="${elegido}" title="La copia como imagen, para mandársela al paciente por WhatsApp">Imagen</button> <button class="small-btn" type="button" data-imprimir-consentimiento="${elegido}">Imprimir consentimiento</button></p>
      </div>`
    : `<p class="muted">${elegido
      ? `Consentimiento de ${escapeHtml(titulo.toLowerCase())} para ${escapeHtml(patient.name)}: en preparación.`
      : "Elige el tratamiento del que se firma el consentimiento."}</p>`;
  return `<article class="hc-hoja">
    <section class="hc-seccion">
      <h4>Consentimiento informado</h4>
      <div class="hc-pestanas hc-pestanas-hijas">${opciones}</div>
      ${cuerpo}
    </section>
  </article>`;
}

/* La hoja firmada se entrega en papel, asi que se imprime sola, sin la pantalla
   alrededor: misma ventana aparte que usa la historia clinica. */
function imprimirConsentimiento(patientId, clave, paraImagen = false) {
  const patient = patientById(patientId);
  if (!patient || !TEXTOS[clave]) return;
  const config = state.config || {};
  const ventana = window.open("", "_blank");
  if (!ventana) {
    uiAlert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes e inténtalo de nuevo.");
    return;
  }
  const nombreDelArchivo = `Consentimiento - ${String(patient.name || "paciente").replace(/[\\/:*?"<>|]/g, " ").trim()}`;
  ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8" />
    <title>Consentimiento · ${escapeHtml(patient.name)}</title>
    <base href="${location.origin}${location.pathname}" />
    <link rel="stylesheet" href="../../assets/css/design-system.css" />
    <link rel="stylesheet" href="styles.css" />
    <style>
      /* Sin margen de pagina el navegador no imprime su encabezado con el
         titulo y la direccion -"about:blank"- encima de la hoja del paciente.
         El margen real lo pone el documento. */
      @page { size: A4; margin: 0; }
      html, body { background: #fff !important; }
      body { display: block !important; min-height: 0 !important; margin: 0; padding: 0; }
      .ci-hoja { max-width: 178mm; margin: 0 auto; padding: 16mm 0; }
      .ci-parrafo { break-inside: avoid; }
      /* para la imagen: la hoja al ancho de una A4 con sus margenes, aunque la ventana sea angosta */
      /* una A4 exacta (794 x 1123): si el texto no cabe, la hoja se encoge con transform, que html2canvas si dibuja bien */
      #hojaParaImagen { width: 794px; height: 1123px; overflow: hidden; margin: 0 auto; background: #fff; position: relative; }
      #hojaParaImagen .ci-hoja { max-width: none; width: 794px; padding: 14mm 16mm; box-sizing: border-box; transform-origin: top left; }
      .ci-acciones { max-width: 794px; margin: 0 auto 24px; padding: 0 60px; text-align: right; box-sizing: border-box; }
      .ci-whatsapp { display: inline-block; padding: 8px 16px; border: 0; border-radius: 6px; background: #1fa855; color: #fff; font-family: Arial, sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; }
      .ci-whatsapp:disabled { opacity: 0.7; cursor: wait; }
      .ci-aviso { margin: 6px 0 0; font-family: Arial, sans-serif; font-size: 12px; color: #4b5563; }
    </style></head><body>
    ${paraImagen ? '<div id="hojaParaImagen">' : ""}
    <div class="ci-hoja">
      <header class="hc-cabecera">
        <div class="hc-clinica">
          <img class="hc-logo" src="assets/logo-cm.png" alt="" onerror="this.remove()" />
          <div>
            <h3>${escapeHtml(config.clinicName || "CM Odontología Estética")}</h3>
            <p>${escapeHtml(config.issuerAddress || "")}</p>
          </div>
        </div>
      </header>
      ${armarConsentimiento(clave, patient, { pantalla: false })}
    </div>
    ${paraImagen ? `</div>
    <div class="ci-acciones">
      <button class="ci-whatsapp" id="enviarWhatsapp" type="button" data-archivo="${escapeHtml(nombreDelArchivo)}">Enviar imagen por WhatsApp</button>
      <p class="ci-aviso" id="avisoWhatsapp"></p>
    </div>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script>
    <script>
      (function () {
        /* La hoja cabe en la A4: si el texto se pasa, se encoge lo justo. */
        window.addEventListener("load", function () {
          var hoja = document.querySelector("#hojaParaImagen .ci-hoja");
          if (!hoja) return;
          /* Al encoger se ensancha en la misma medida, para que siga ocupando
             el ancho de la hoja; como el texto se reacomoda, se mide de nuevo. */
          function aplicar(escala) {
            hoja.style.width = (794 / escala) + "px";
            hoja.style.transform = "scale(" + escala + ")";
            return hoja.scrollHeight * escala <= 1118;
          }
          if (hoja.scrollHeight <= 1118) return;
          /* se busca la escala mas grande que cabe, entre 0.6 y 1 */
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
          if (!window.html2canvas) { listo("Para armar la imagen hace falta internet. Mientras tanto, imprime el consentimiento."); return; }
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


function abrirFirmaDelConsentimiento(patientId, tipo) {
  if (!patientId || !tipo) return;
  if (!canManageClinical()) {
    uiAlert("Tu usuario no puede registrar consentimientos.");
    return;
  }
  prepararLienzoDeFirma(
    { patientId, tipo },
    `${patientById(patientId)?.name || "El paciente"} firma con el dedo o con el mouse dentro del recuadro.`
  );
}


/* La firma del profesional se dibuja en el momento, en el mismo recuadro que la
   del paciente, y se guarda DENTRO de esa historia junto con quien firmo y
   cuando. No se guarda una firma reutilizable: una imagen guardada dejaria que
   cualquiera con acceso al sistema sacara historias firmadas sin que el doctor
   se entere. */
async function abrirFirmaDelProfesional(historiaId) {
  if (!canManageClinical()) {
    uiAlert("Tu usuario no puede firmar historias clínicas.");
    return;
  }
  const entrada = state.clinicalHistory.find((item) => item.id === historiaId);
  if (!entrada) return;
  if (entrada.firma && !(await uiConfirm(`Esta historia ya está firmada por ${entrada.firmadaPor || "el profesional"}. ¿Reemplazar la firma por la tuya?`))) return;
  const quien = currentUser();
  prepararLienzoDeFirma(
    { destino: "historia", historiaId, titulo: "Firma del profesional" },
    `${quien?.name || "El profesional"} firma con el dedo o con el mouse dentro del recuadro.`
  );
}


/* El recuadro de firmar es grande y en una tablet se dibuja al doble de puntos
   por pulgada, asi que la imagen tal cual pesa cinco veces mas de lo que hace
   falta y se guarda dentro del estado que viaja a la nube en cada cambio. Se
   recorta al trazo -casi todo el recuadro es aire- y se baja a un ancho fijo,
   que para una firma sobra: queda en una fraccion de lo que pesaba. */
/* La firma de los demas documentos -la proforma, la ficha de datos, la ficha
   estomatologica-: el mismo recuadro, y se guarda dentro del documento con la
   fecha y quien la puso. Firma el paciente o el doctor segun el campo. */
function abrirFirmaDeDocumento({ firmarDocumento: destino, firmaId: id, firmaCampo: campo }) {
  if (!canManageClinical()) {
    uiAlert("Tu usuario no puede firmar documentos.");
    return;
  }
  const documento = destino === "proforma"
    ? (state.proformas || []).find((item) => item.id === id)
    : patientById(id);
  if (!documento) return;
  const patient = destino === "proforma" ? patientById(documento.patientId) : documento;
  const firmaElDoctor = campo === "firmaDoctor" || campo === "firmaEstomatologica";
  const quien = firmaElDoctor ? (currentUser()?.name || "El cirujano dentista") : (patient?.name || "El paciente");
  prepararLienzoDeFirma(
    { destino: "documento", coleccion: destino, id, campo, quien, patientId: patient?.id || "", titulo: firmaElDoctor ? "Firma del cirujano dentista" : "Firma del paciente" },
    `${quien} firma con el dedo o con el mouse dentro del recuadro.`
  );
}


/* La firma dibujada en pantalla de cualquier documento -la proforma, las
   fichas, la historia-: la imagen encima de la raya si ya se firmo, con quien
   y cuando, y en pantalla el boton para firmar. El boton dice que documento y
   que campo es; el guardado generico de la firma lo lee (Arte Dental,
   2026-10-20: "todo documento que lleva firma deberia poder firmarse en la
   computadora"). */
function firmaVirtual({ imagen = "", fecha = "", por = "", etiqueta = "Firma", pantalla = false, destino = "", id = "", campo = "firma" }) {
  const dibujo = imagen ? `<img class="firma-virtual-img" src="${escapeHtml(imagen)}" alt="${escapeHtml(etiqueta)}" />` : "";
  const dato = imagen && fecha
    ? `<small class="firma-virtual-dato">Firmado el ${formatDate(String(fecha).slice(0, 10))}${por ? ` · ${escapeHtml(por)}` : ""}</small>`
    : "";
  const boton = pantalla
    ? `<button class="small-btn firma-virtual-boton" type="button" data-firmar-documento="${escapeHtml(destino)}" data-firma-id="${escapeHtml(id)}" data-firma-campo="${escapeHtml(campo)}">${imagen ? "Firmar de nuevo" : "Firmar aquí"}</button>`
    : "";
  return { dibujo, dato, boton };
}

function firmaComprimida(lienzo, anchoMaximo = 420) {
  const pincel = lienzo.getContext("2d");
  let datos;
  try {
    datos = pincel.getImageData(0, 0, lienzo.width, lienzo.height).data;
  } catch (error) {
    return lienzo.toDataURL("image/png");
  }
  let izq = lienzo.width;
  let der = -1;
  let arr = lienzo.height;
  let aba = -1;
  for (let y = 0; y < lienzo.height; y += 1) {
    for (let x = 0; x < lienzo.width; x += 1) {
      if (datos[(y * lienzo.width + x) * 4 + 3] > 12) {
        if (x < izq) izq = x;
        if (x > der) der = x;
        if (y < arr) arr = y;
        if (y > aba) aba = y;
      }
    }
  }
  if (der < 0) return "";
  const margen = 8;
  izq = Math.max(0, izq - margen);
  arr = Math.max(0, arr - margen);
  der = Math.min(lienzo.width - 1, der + margen);
  aba = Math.min(lienzo.height - 1, aba + margen);
  const ancho = der - izq + 1;
  const alto = aba - arr + 1;
  const escala = Math.min(1, anchoMaximo / ancho);
  const destino = document.createElement("canvas");
  destino.width = Math.max(1, Math.round(ancho * escala));
  destino.height = Math.max(1, Math.round(alto * escala));
  const copia = destino.getContext("2d");
  copia.imageSmoothingQuality = "high";
  copia.drawImage(lienzo, izq, arr, ancho, alto, 0, 0, destino.width, destino.height);
  /* Se queda con la mas liviana de las dos: webp suele pesar la cuarta parte en
     un trazo como este, pero si el navegador no lo sabe hacer devuelve un png
     disfrazado y entonces gana el png de verdad. */
  const png = destino.toDataURL("image/png");
  const webp = destino.toDataURL("image/webp", 0.9);
  return webp.startsWith("data:image/webp") && webp.length < png.length ? webp : png;
}


function prepararLienzoDeFirma(datos, pistaTexto) {
  const dialogo = $("#signatureDialog");
  const lienzo = $("#signatureCanvas");
  if (!dialogo || !lienzo) return;
  firmaEnCurso = { ...datos, trazos: false };
  const pista = $("#signatureHint");
  if (pista) pista.textContent = pistaTexto;
  // el recuadro es el mismo para todos: el titulo dice quien firma
  const titulo = dialogo.querySelector("h2");
  if (titulo) titulo.textContent = datos.titulo || "Firma del paciente";
  dialogo.showModal();
  const escala = window.devicePixelRatio || 1;
  const ancho = lienzo.clientWidth || 640;
  const alto = lienzo.clientHeight || 220;
  lienzo.width = Math.round(ancho * escala);
  lienzo.height = Math.round(alto * escala);
  const pincel = lienzo.getContext("2d");
  pincel.scale(escala, escala);
  pincel.clearRect(0, 0, ancho, alto);
  pincel.lineWidth = 2.2;
  pincel.lineCap = "round";
  pincel.lineJoin = "round";
  pincel.strokeStyle = "#17323d";
  firmaEnCurso.pincel = pincel;
}

function bindFirmaDelConsentimiento() {
  const lienzo = $("#signatureCanvas");
  if (!lienzo) return;
  let dibujando = false;
  const punto = (evento) => {
    const caja = lienzo.getBoundingClientRect();
    return { x: evento.clientX - caja.left, y: evento.clientY - caja.top };
  };
  lienzo.addEventListener("pointerdown", (evento) => {
    if (!firmaEnCurso?.pincel) return;
    evento.preventDefault();
    dibujando = true;
    lienzo.setPointerCapture(evento.pointerId);
    const p = punto(evento);
    firmaEnCurso.pincel.beginPath();
    firmaEnCurso.pincel.moveTo(p.x, p.y);
  });
  lienzo.addEventListener("pointermove", (evento) => {
    if (!dibujando || !firmaEnCurso?.pincel) return;
    evento.preventDefault();
    const p = punto(evento);
    firmaEnCurso.pincel.lineTo(p.x, p.y);
    firmaEnCurso.pincel.stroke();
    firmaEnCurso.trazos = true;
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((nombre) => {
    lienzo.addEventListener(nombre, () => { dibujando = false; });
  });

  // addEventListener directo: "on" vive dentro de bindEvents y aqui no existe
  $("#clearSignatureBtn")?.addEventListener("click", () => {
    if (!firmaEnCurso?.pincel) return;
    firmaEnCurso.pincel.clearRect(0, 0, lienzo.width, lienzo.height);
    firmaEnCurso.trazos = false;
  });

  $("#saveSignatureBtn")?.addEventListener("click", () => {
    if (!firmaEnCurso) return;
    if (!firmaEnCurso.trazos) {
      uiAlert("Todavía no hay ninguna firma dibujada.");
      return;
    }
    const imagen = firmaComprimida(lienzo);
    if (!imagen) return;
    if (firmaEnCurso.destino === "consentimiento-dentista") {
      const consentimiento = (state.consentimientos || []).find((item) => item.id === firmaEnCurso.consentimientoId);
      if (!consentimiento) return;
      consentimiento.firmaDoctor = imagen;
      consentimiento.fechaDoctor = todayISO();
      consentimiento.doctorFirmante = currentUser()?.name || "";
      saveConsentimientoApi(consentimiento).catch((error) => uiAlert("No se pudo guardar la firma del dentista: " + (error?.message || "error de conexión")));
      addLocalAuditEvent(
        "CONSENTIMIENTO_FIRMADO_DENTISTA",
        `El cirujano dentista firmó el consentimiento de ${consentimiento.tipo}: ${patientById(consentimiento.patientId)?.name || "Paciente"}`,
        consentimiento.patientId
      );
      firmaEnCurso = null;
      $("#signatureDialog")?.close("ok");
      renderClinicalHistory();
      return;
    }
    if (firmaEnCurso.destino === "documento") {
      const documento = firmaEnCurso.coleccion === "proforma"
        ? (state.proformas || []).find((item) => item.id === firmaEnCurso.id)
        : patientById(firmaEnCurso.id);
      if (!documento) return;
      documento[firmaEnCurso.campo] = imagen;
      documento[`${firmaEnCurso.campo}Fecha`] = todayISO();
      documento[`${firmaEnCurso.campo}Por`] = firmaEnCurso.quien || "";
      if (firmaEnCurso.coleccion === "paciente") savePatientApi(documento).catch((error) => uiAlert(error.message));
      if (firmaEnCurso.coleccion === "proforma") saveProformaApi(documento).catch((error) => uiAlert(error.message));
      if (!API_ENABLED) saveState();
      const cual = firmaEnCurso.coleccion === "proforma" ? "la proforma" : firmaEnCurso.campo === "firmaFicha" ? "la ficha de datos" : "la ficha estomatológica";
      addLocalAuditEvent("DOCUMENTO_FIRMADO", `${firmaEnCurso.quien || "Alguien"} firmó ${cual} de ${patientById(firmaEnCurso.patientId)?.name || "un paciente"}`, firmaEnCurso.patientId);
      firmaEnCurso = null;
      $("#signatureDialog")?.close("ok");
      renderClinicalHistory();
      return;
    }
    if (firmaEnCurso.destino === "historia") {
      const entrada = state.clinicalHistory.find((item) => item.id === firmaEnCurso.historiaId);
      if (!entrada) return;
      const quien = currentUser();
      entrada.firma = imagen;
      entrada.firmadaPor = quien?.name || "";
      // la hora del consultorio, no la de Greenwich: toISOString restaba 5 horas
      const ahora = new Date();
      entrada.firmadaEl = `${todayISO()}T${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`;
      saveClinicalHistoryApi({ ...entrada, appointmentId: "" }).catch((error) => uiAlert(error.message));
          addLocalAuditEvent("HISTORIA_CLINICA_FIRMADA", `Firmó la historia clínica de ${patientById(entrada.patientId)?.name || "un paciente"}`, entrada.patientId);
      firmaEnCurso = null;
      $("#signatureDialog")?.close("ok");
      renderClinicalHistory();
      return;
    }
    const guardado = guardarFirmaDelConsentimiento(firmaEnCurso.patientId, firmaEnCurso.tipo, imagen);
    if (!guardado) return;
    firmaEnCurso = null;
    $("#signatureDialog")?.close("ok");
    // render vive dentro de bindEvents; aqui se redibuja la hoja del paciente
    renderClinicalHistory();
  });
}


/* ==================== PLAN DE TRATAMIENTO ====================
   El presupuesto que sale del odontograma, la ventana de precios donde el
   consultorio escribe lo que cobra, y las proformas que se le entregan al
   paciente. Viene del sistema dental de EmpresaFacil, adaptado a esta base:
   aqui el presupuesto del paciente y la lista de precios viven en el servidor.
   ============================================================ */

// al abrir la historia se entra por la Ficha de datos (pedido 2026-11-08)
let historySheetTab = "ficha";
let planSubTab = "plan";
let serviciosBorrador = null;

/* Arma la proforma de hoy con lo que el presupuesto tiene en pantalla: sus
   lineas, sus precios y su descuento, mas quien la da. Se congela aqui para que
   no la mueva nada de lo que cambie despues. */
function proformaDelPresupuesto(patientId) {
  const patient = patientById(patientId);
  if (!patient) return null;
  const { guardado, lineas: todas } = lineasDelPresupuesto(patientId);
  const lineas = todas
    .filter((linea) => !linea.quitada)
    .map((linea) => ({
      pieza: linea.pieza,
      detalle: linea.detalle,
      servicio: linea.servicio,
      cantidad: Math.max(1, Number(linea.cantidad || 1)),
      precio: Number(linea.precio || 0),
      descuento: Math.max(0, Number(linea.descuento || 0))
    }));
  if (!lineas.length) return null;
  const doctor = patient.doctor || "";
  return {
    id: uid("prof"),
    patientId,
    patientName: patient.name,
    date: todayISO(),
    /* El odontograma tal como esta hoy. El presupuesto impreso lo dibujaba
       leyendo la ficha del momento, asi que tocar un diente hoy le cambiaba el
       dibujo a una proforma de hace una semana: la hoja que el paciente ya se
       llevo dejaba de coincidir con la que sale al reimprimirla. */
    ficha: JSON.stringify(fichaCompacta(odontogramFichaFor(patientId, "inicial"))),
    numero: Math.max(0, ...(state.proformas || []).map((item) => Number(item.numero || 0))) + 1,
    lineas,
    descuento: Math.min(100, Math.max(0, guardado.descuento)),
    doctor,
    cop: ""
  };
}


/* Una proforma es el presupuesto congelado del dia en que se dio: el paciente
   se la lleva y el consultorio sabe que precio le dijo. Por eso guarda sus
   lineas y sus precios, y no se recalcula nunca mas aunque cambien la lista de
   servicios o el odontograma. Si otro dia vuelve, la siguiente proforma sale
   sola con lo que quede pendiente: al hacer el trabajo, el odontograma pasa de
   rojo a azul y esa linea ya no aparece. */
function proformasDelPaciente(patientId) {
  return (state.proformas || [])
    .filter((item) => item.patientId === patientId)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.id).localeCompare(String(a.id)));
}


const numeroDeProforma = (numero) => `P-${String(numero || 0).padStart(4, "0")}`;


/* Lo que suman las lineas de una proforma. Las dadas antes de que existiera la
   cantidad no la traen: valen por una, que es lo que decian cuando se
   imprimieron. */
const sumaDeLaProforma = (proforma) => (proforma?.lineas || [])
  .reduce((total, linea) => total + totalDeLaLinea(linea), 0);



/* La hoja que se imprime y se lleva el paciente: el logo del consultorio, sus
   datos, lo que se le va a hacer con su precio, el total y hasta cuando vale.
   La misma en pantalla y en papel. */
function hojaDeLaProforma(proforma, { pantalla = false } = {}) {
  const patient = patientById(proforma.patientId);
  const config = state.config || {};
  const subtotal = sumaDeLaProforma(proforma);
  const rebaja = Math.round(subtotal * Number(proforma.descuento || 0)) / 100;
  /* Las dos firmas de la proforma, dibujadas en pantalla y guardadas con ella. */
  const puedeFirmar = pantalla && canManageClinical();
  const firmaDelDoctor = firmaVirtual({ imagen: proforma.firmaDoctor, fecha: proforma.firmaDoctorFecha, por: proforma.firmaDoctorPor, etiqueta: "Firma del cirujano dentista", pantalla: puedeFirmar, destino: "proforma", id: proforma.id, campo: "firmaDoctor" });
  const firmaDelPaciente = firmaVirtual({ imagen: proforma.firma, fecha: proforma.firmaFecha, por: proforma.firmaPor, etiqueta: "Firma del paciente", pantalla: puedeFirmar, destino: "proforma", id: proforma.id, campo: "firma" });
  return `<article class="hc-hoja proforma-hoja">
    <header class="hc-cabecera">
      <div class="hc-clinica">
        <img class="hc-logo" src="assets/logo-cm.png" alt="" onerror="this.remove()" />
        <div>
          <h3>${escapeHtml(config.clinicName || "CM Odontología Estética")}</h3>
          <p>${escapeHtml(config.issuerAddress || "")}${config.phone ? ` · ${escapeHtml(config.phone)}` : ""}</p>
        </div>
      </div>
      <div class="hc-numero">
        <strong>Proforma ${escapeHtml(numeroDeProforma(proforma.numero))}</strong>
        <p>${formatDate(proforma.date)}</p>
      </div>
    </header>
    <h3 class="proforma-titulo">Presupuesto de tratamiento</h3>
    <p class="proforma-paciente"><span>Paciente</span> <strong>${escapeHtml(patient?.name || proforma.patientName || "")}</strong>${patient?.dni ? ` · DNI ${escapeHtml(patient.dni)}` : ""}</p>
    <div class="table-wrap"><table class="hc-tabla">
      <thead><tr><th>Pieza</th><th>Tratamiento</th><th class="num">Cantidad</th><th class="num">Precio unitario</th><th class="num">Descuento</th><th class="num">Total</th></tr></thead>
      <tbody>${(proforma.lineas || []).map((linea) => {
        const cantidad = Math.max(1, Number(linea.cantidad || 1));
        return `<tr>
        <td><strong>${escapeHtml(linea.pieza || "")}</strong></td>
        <td>${escapeHtml(linea.detalle || "")}</td>
        <td class="num">${cantidad}</td>
        <td class="num">${money(linea.precio || 0)}</td>
        <td class="num">${Number(linea.descuento || 0) > 0 ? `− ${money(linea.descuento)}` : "—"}</td>
        <td class="num">${money(totalDeLaLinea(linea))}</td>
      </tr>`;
      }).join("")}</tbody>
      <tfoot>
        <tr><td colspan="5">Suma de los tratamientos</td><td class="num">${money(subtotal)}</td></tr>
        ${Number(proforma.descuento || 0) > 0
          ? `<tr><td colspan="5">Descuento ${escapeHtml(String(proforma.descuento))} %</td><td class="num">− ${money(rebaja)}</td></tr>`
          : ""}
        <tr class="proforma-total"><td colspan="5"><strong>Total</strong></td><td class="num"><strong>${money(subtotal - rebaja)}</strong></td></tr>
      </tfoot>
    </table></div>
    <p class="proforma-nota">Este presupuesto cubre los tratamientos detallados arriba. Los precios se mantienen 30 días desde la fecha de esta proforma. Si durante el tratamiento aparece algo que hoy no se ve, se conversa antes de hacerlo.</p>
    <footer class="hc-firma">
      <div>${firmaDelDoctor.dibujo}<div class="hc-firma-linea">${escapeHtml(proforma.doctor || "")}<br>Cirujano dentista${proforma.cop ? ` · CCDP N.° ${escapeHtml(proforma.cop)}` : ""}</div>${firmaDelDoctor.dato}${firmaDelDoctor.boton}</div>
      <div>${firmaDelPaciente.dibujo}<div class="hc-firma-linea">Firma del paciente</div>${firmaDelPaciente.dato}${firmaDelPaciente.boton}</div>
    </footer>
  </article>`;
}


/* Aceptar la proforma es abrir el tratamiento: desde ese momento el paciente
   debe ese total y lo va abonando, y cada trabajo que se le hace se descuenta
   de lo abonado. Es la misma mecanica que ya lleva la ortodoncia, asi que Pagos
   y caja lo cobra sin aprender nada nuevo. */
async function aceptarProforma(proformaId) {
  const proforma = (state.proformas || []).find((item) => item.id === proformaId);
  if (!proforma || proforma.aceptadaEl || !canManageClinical()) return;
  const patient = patientById(proforma.patientId);
  if (!patient) return;
  const suma = sumaDeLaProforma(proforma);
  const total = suma - Math.round(suma * Number(proforma.descuento || 0)) / 100;
  if (!(await uiConfirm(`${patient.name} acepta la proforma ${numeroDeProforma(proforma.numero)} por ${money(total)}.\n\nSe abre su tratamiento con ese monto: desde ahora se le cobra a cuenta en Pagos y caja y cada trabajo se descuenta de lo abonado. ¿Continuar?`))) return;
  const tratamiento = {
    id: uid("h"),
    patientId: proforma.patientId,
    date: todayISO(),
    attendedBy: proforma.doctor || patient.doctor || "",
    attended: true,
    reason: `Plan de tratamiento ${numeroDeProforma(proforma.numero)}`,
    procedure: (proforma.lineas || []).map((linea) => {
      const cantidad = Math.max(1, Number(linea.cantidad || 1));
      return `${linea.pieza ? `${linea.pieza} ` : ""}${linea.detalle}${cantidad > 1 ? ` x${cantidad}` : ""}`.trim();
    }).join(" · "),
    plan: `Plan ${numeroDeProforma(proforma.numero)}`,
    planBudget: total,
    agreedPrice: 0,
    creditPending: false,
    creditAmount: 0,
    creditDueDate: "",
    creditNote: "",
    soloDeuda: false
  };
  upsert(state.clinicalHistory, tratamiento);
  proforma.aceptadaEl = todayISO();
  proforma.tratamientoId = tratamiento.id;
  try {
    await saveClinicalHistoryApi(tratamiento);
    await saveProformaApi(proforma);
  } catch (error) {
    uiAlert(error.message);
    return;
  }
  render();
}


function imprimirProforma(proformaId) {
  const proforma = (state.proformas || []).find((item) => item.id === proformaId);
  if (!proforma) return;
  const patient = patientById(proforma.patientId);
  const ventana = window.open("", "_blank", "width=900,height=1100");
  if (!ventana) {
    uiAlert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes de esta página.");
    return;
  }
  const hojasDeEstilo = [...document.querySelectorAll('link[rel="stylesheet"][href]')]
    .map((link) => `<link rel="stylesheet" href="${escapeHtml(link.href)}">`)
    .join("");
  ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
    <base href="${escapeHtml(location.href)}">
    <title>Proforma ${escapeHtml(numeroDeProforma(proforma.numero))} ${escapeHtml(patient?.name || "")}</title>
    ${hojasDeEstilo}
    <style>
      @page { size: A4; margin: 0; }
      html, body { background: #fff !important; }
      body { display: block !important; min-height: 0 !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .hc-hoja { border: 0 !important; border-radius: 0 !important; padding: 16mm 0 !important; max-width: 178mm; margin: 0 auto; }
      tr, .hc-firma { break-inside: avoid; }
      .table-wrap { overflow: visible !important; }
    </style></head><body>
    ${hojaDeLaProforma(proforma)}
    <script>window.addEventListener("load", function () { setTimeout(function () { window.print(); }, 350); });<\/script>
    </body></html>`);
  ventana.document.close();
}


/* Lo que el odontograma dice que falta por hacer. La norma ya lo deja marcado:
   lo rojo esta pendiente y lo azul ya se hizo, asi que no hay que inventar
   nada, solo leer la ficha. Una caries en una cara es una curacion simple; en
   dos, compuesta; en tres o mas, compleja, que es como se cobra (2026-10-10).
   Si el consultorio no tiene una curacion compleja en su lista, la compleja
   toma el precio de la compuesta.

   El precio sale de la lista de servicios del consultorio, pero cada uno le
   pone su nombre a las cosas: Arte Dental dice "Restauraciones Simples" donde
   el sistema traia "Curaciones Simples", otro dira "Resina simple" u
   "Obturacion simple", y la endodoncia la cobran por la pieza -anterior,
   premolar, molar- con nombres distintos en cada sitio. Antes se buscaba el
   nombre exacto y a quien lo escribia distinto le bajaba todo sin precio
   (Arte Dental, 2026-10-19). Ahora se busca por lo que significa: la familia
   de la palabra y el calificativo. Todo eso vive en precios-odontograma.js
   (generado desde EmpresaFacil), que ademas devuelve las opciones cuando hay
   varias y no se puede adivinar cual -la corona de zirconio o la de
   porcelana-: entonces la linea trae un selector con los servicios de la
   lista del consultorio (2026-11-15). */
const { TRABAJO_DEL_ODONTOGRAMA, opcionesDelTrabajo, trabajosSinPrecio, ubicacionDePieza } = window.PreciosOdontograma;
const TERCEROS_MOLARES = ["18", "28", "38", "48"];

/* Hasta donde llego la caries de esta pieza. La sigla se guarda en el recuadro
   y el presupuesto nunca la miraba: contaba caras y nada mas, asi que una
   mancha blanca y una caries que toca el nervio salian las dos como la misma
   curacion de siempre. De mas superficial a mas honda. */
const NIVELES_DE_CARIES = ["MB", "CE", "CD", "CDP"];
function nivelDeCaries(diente) {
  let nivel = "";
  (diente.box || []).forEach((marca) => {
    if (NIVELES_DE_CARIES.indexOf(marca.k) > NIVELES_DE_CARIES.indexOf(nivel)) nivel = marca.k;
  });
  return nivel;
}

/* La sigla del tratamiento pulpar que la pieza tiene en su recuadro. */
function siglaPulpar(diente) {
  const marca = (diente.box || []).find((m) => ["TC", "PC", "PP"].includes(m.k));
  return marca ? marca.k : "";
}

function sinTildes(texto) {
  return String(texto || "").trim().toLocaleLowerCase("es").normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function precioDelServicio(nombre) {
  if (!nombre) return null;
  const servicio = (state.services || [])
    .find((item) => item.active !== false && sinTildes(item.name) === sinTildes(nombre));
  return servicio ? Number(servicio.price || 0) : null;
}

/* Lee la ficha viva del paciente y devuelve una linea por cada trabajo
   pendiente, con su precio de la lista de servicios. Es una propuesta: el
   doctor cambia el precio o quita la linea, porque la boca manda sobre el
   cuadro. */
function presupuestoDelOdontograma(patientId) {
  if (!Odontograma || !patientId) return [];
  const ficha = odontogramFichaFor(patientId, "inicial");
  const lineas = [];
  /* Lo que ya se eligio: para esta linea de este paciente, y para ese trabajo
     en el consultorio -la corona que cobran casi siempre-. */
  const elegidosDelPaciente = presupuestoGuardado(patientById(patientId)).elegidos;
  const recordados = state.config?.preciosElegidos || {};
  const agregar = (pieza, clave, nota = "", nivel = "", caras = 0) => {
    const trabajo = TRABAJO_DEL_ODONTOGRAMA[clave];
    if (!trabajo) return;
    const claveDeLinea = `${pieza}:${clave}`;
    const { elegido, opciones, recuerdo } = opcionesDelTrabajo(state.services || [], clave, pieza, { caras, recordados });
    const delPaciente = elegidosDelPaciente[claveDeLinea]
      ? opciones.find((item) => sinTildes(item.name) === sinTildes(elegidosDelPaciente[claveDeLinea]))
      : null;
    const servicio = delPaciente || elegido;
    /* Un servicio que el consultorio dejo en cero todavia no tiene precio: la
       linea baja con su nombre y el precio en blanco, para que se note. */
    const precio = servicio ? Number(servicio.price || 0) : 0;
    /* La mancha blanca no tiene cavidad que rellenar: se controla y se
       remineraliza. Baja igual al presupuesto, pero sin precio, para que el
       doctor decida si cobra algo o quita la linea. */
    lineas.push({
      clave: claveDeLinea,
      pieza,
      /* Que la caries toque el nervio no decide el tratamiento -eso lo evalua
         el doctor-, pero tiene que verlo en la linea para elegir. */
      detalle: trabajo.detalle + (nota ? ` · ${nota}` : "") + (nivel === "CDP" ? " · compromiso pulpar" : ""),
      // con el nombre que el consultorio le da en su lista
      servicio: servicio ? servicio.name : "",
      precioLista: nivel === "MB" ? "" : (precio > 0 ? precio : null),
      /* Los servicios de su lista que pueden ser este trabajo, para elegir en
         la misma linea, y con que nombre se recuerda lo que elija. */
      opciones: nivel === "MB" ? [] : opciones.map((item) => ({ name: item.name, price: Number(item.price || 0) })),
      recuerdo
    });
  };
  (Odontograma.PIEZAS || []).forEach((pieza) => {
    const diente = ficha.dientes[pieza];
    if (!diente) return;
    const caras = Object.keys(diente.sup || {});
    const conCaries = caras.filter((cara) => diente.sup[cara] === "caries");
    const nivel = conCaries.length ? nivelDeCaries(diente) : "";
    if (conCaries.length === 1) agregar(pieza, "curacion_simple", "1 cara", nivel);
    if (conCaries.length === 2) agregar(pieza, "curacion_compuesta", "2 caras", nivel);
    if (conCaries.length > 2) agregar(pieza, "curacion_compleja", `${conCaries.length} caras`, nivel);
    const temporales = caras.filter((cara) => diente.sup[cara] === "rest_temp");
    if (temporales.length) agregar(pieza, "restauracion_definitiva", `${temporales.length} ${temporales.length === 1 ? "cara" : "caras"}`, "", temporales.length);
    // el sellante en rojo esta en mal estado: se vuelve a poner
    const malCara = diente.malCara || {};
    if (caras.some((cara) => diente.sup[cara] === "sellante" && malCara[cara])) agregar(pieza, "sellante_rehacer");
    /* 5.3.8. La restauracion pintada en rojo esta en mal estado: hay que
       rehacerla. La incrustacion y la carilla tienen su precio; la resina, la
       amalgama o el ionomero se cobran como la curacion de esas caras. */
    const sigCara = diente.sigCara || {};
    const rehacer = caras.filter((cara) => diente.sup[cara] === "restauracion" && malCara[cara]);
    if (rehacer.length) {
      const siglas = rehacer.map((cara) => sigCara[cara] || "AM");
      if (siglas.some((sigla) => sigla === "IM" || sigla === "IE")) agregar(pieza, "incrustacion_rehacer", "en mal estado");
      else if (siglas.includes("C")) agregar(pieza, "carilla_rehacer", "en mal estado");
      else agregar(pieza, "restauracion_rehacer", `${rehacer.length} ${rehacer.length === 1 ? "cara" : "caras"}`, "", rehacer.length);
    }
    const gastadas = caras.filter((cara) => diente.sup[cara] === "desgaste");
    if (gastadas.length) agregar(pieza, "desgaste", `${gastadas.length} ${gastadas.length === 1 ? "cara" : "caras"}`);
    const de = diente.pieza || {};
    if ("por_extraer" in de) {
      agregar(pieza, TERCEROS_MOLARES.includes(pieza) ? "extraccion_molar" : "extraccion");
    }
    if ("rr" in de) agregar(pieza, "resto_radicular");
    if ("corona_tmp" in de) agregar(pieza, "corona_definitiva");
    if ("fractura" in de) agregar(pieza, "fractura");
    const mal = diente.mal || {};
    if ("pulpar" in de && mal.pulpar) {
      const sigla = siglaPulpar(diente);
      if (sigla === "PP") agregar(pieza, "pulpotomia");
      else if (sigla === "PC") agregar(pieza, "pulpectomia");
      else agregar(pieza, "endodoncia", ubicacionDePieza(pieza));
    }
    if ("corona_def" in de && mal.corona_def) agregar(pieza, "corona_rehacer");
    if ("espigo" in de && mal.espigo) agregar(pieza, "espigo_rehacer");
    if ("implante" in de && mal.implante) agregar(pieza, "implante_rehacer");
  });
  /* Los trazos entre piezas -protesis, ortodoncia- y los del maxilar, solo en
     rojo: en azul estan bien y no hay nada que hacer. La "pieza" de la linea
     es el tramo que abarcan. */
  (ficha.spans || []).forEach((trazo) => {
    if (!trazo.mal || !TRABAJO_DEL_ODONTOGRAMA[trazo.k]) return;
    agregar(`${trazo.a}-${trazo.b}`, trazo.k);
  });
  const arcada = ficha.arcada || {};
  ["up", "down"].forEach((arco) => {
    if (arcada[arco] === "protesis_total" && arcada[arco + "Mal"]) agregar(arco === "up" ? "Sup." : "Inf.", "protesis_total");
  });
  return lineas;
}


/* El presupuesto guardado del paciente: el precio que el doctor dejo en cada
   linea y el descuento del total. Lo demas se vuelve a leer del odontograma
   cada vez, para que cambiar la boca cambie el presupuesto. */
function presupuestoGuardado(patient) {
  const guardado = patient?.presupuesto || {};
  return {
    descuento: Number(guardado.descuento || 0),
    precios: guardado.precios && typeof guardado.precios === "object" ? guardado.precios : {},
    // el descuento en soles de cada linea, por su clave (pedido 2026-10-31)
    descuentos: guardado.descuentos && typeof guardado.descuentos === "object" ? guardado.descuentos : {},
    quitadas: Array.isArray(guardado.quitadas) ? guardado.quitadas : [],
    // cual servicio de la lista eligio el doctor en una linea con varias opciones
    elegidos: guardado.elegidos && typeof guardado.elegidos === "object" ? guardado.elegidos : {},
    /* Lo que no sale del odontograma: brackets, limpieza, endodoncia, una PPR.
       La boca no los marca en rojo pero se cobran igual, asi que se eligen de
       la lista de tratamientos y se guardan aqui, con su cantidad. */
    sueltos: Array.isArray(guardado.sueltos) ? guardado.sueltos : []
  };
}


/* Las lineas del presupuesto: las que el odontograma propone y las que se
   eligieron a mano, todas con su cantidad y su precio ya resuelto. Un solo
   sitio arma la lista, para que la pantalla, la proforma y el papel digan lo
   mismo. */
function lineasDelPresupuesto(patientId) {
  const patient = patientById(patientId);
  if (!patient) return { guardado: presupuestoGuardado(null), lineas: [] };
  const guardado = presupuestoGuardado(patient);
  const delOdontograma = presupuestoDelOdontograma(patientId).map((linea) => {
    const propio = guardado.precios[linea.clave];
    return {
      ...linea,
      cantidad: 1,
      aMano: false,
      /* Vacio cuando no hay de donde sacarlo: ni el doctor lo escribio ni el
         consultorio lo tiene en su catalogo. Antes caia en cero, y una linea
         sin tarifar se veia igual que una de cortesia. */
      precio: propio === undefined || propio === "" ? (linea.precioLista ?? "") : Number(propio),
      descuento: Math.max(0, Number(guardado.descuentos[linea.clave] || 0)),
      quitada: guardado.quitadas.includes(linea.clave)
    };
  });
  const aMano = guardado.sueltos.map((suelto) => {
    const propio = guardado.precios[suelto.clave];
    const deLista = precioDelServicio(suelto.servicio);
    return {
      clave: suelto.clave,
      pieza: String(suelto.pieza || "").trim(),
      detalle: suelto.servicio || suelto.detalle || "Tratamiento",
      servicio: suelto.servicio || "",
      cantidad: Math.max(1, Number(suelto.cantidad || 1)),
      aMano: true,
      // el precio de la lista puede haber cambiado: manda el que se escribio
      precio: propio === undefined || propio === "" ? (suelto.precio ?? deLista ?? "") : Number(propio),
      descuento: Math.max(0, Number(guardado.descuentos[suelto.clave] || 0)),
      quitada: guardado.quitadas.includes(suelto.clave)
    };
  });
  return { guardado, lineas: [...delOdontograma, ...aMano] };
}


/* Lo que suma una linea: en el papel del consultorio la cantidad va en su
   columna y el total es la multiplicacion, igual que en su talonario. */
const brutoDeLaLinea = (linea) => Number(linea.precio || 0) * Math.max(1, Number(linea.cantidad || 1));
// menos el descuento de esa linea, en soles; nunca por debajo de cero
const totalDeLaLinea = (linea) => Math.max(0, brutoDeLaLinea(linea) - Math.min(brutoDeLaLinea(linea), Math.max(0, Number(linea.descuento || 0))));

/* Una linea a la que todavia no le pusieron precio. No suma nada y en su
   total se ve una raya, para que se note cual falta antes de imprimir. */
const sinPrecio = (linea) => linea.precio === "" || linea.precio === null || linea.precio === undefined;

/* Las piezas que entrarian en la proforma sin precio puesto. El papel que se
   le entrega al paciente no puede decir S/0.00 en un tratamiento que si se
   cobra, asi que se avisa antes de darla. */
function piezasSinPrecio(patientId) {
  const { lineas } = lineasDelPresupuesto(patientId);
  return lineas
    .filter((linea) => !linea.quitada && sinPrecio(linea))
    .map((linea) => linea.pieza || linea.detalle);
}


/* El plan de tratamiento del paciente: lo que la doctora escribio en su
   historia y, debajo, el dinero de cada tratamiento abierto -presupuesto, lo
   pagado, lo ya usado en atenciones y lo que queda-. Vivia en la hoja y se
   quedo sin sitio cuando la hoja paso a ser el formato del Colegio. */
/* Las filas de la ventana de precios son de tres clases:
   - "plantilla": un tratamiento ya guardado, con su precio. Se le escribe la
     pieza y se marca como cualquier otra; el nombre es ademas un boton, y cada
     clic baja otra linea igual, para el mismo tratamiento en otra pieza.
   - "trabajo": esas lineas de mas. Viven solo mientras la ventana esta abierta.
   - "nueva": la fila en blanco donde se escribe un tratamiento que no estaba;
     al salir del campo se vuelve plantilla y se guarda.
   Al cerrar la ventana el borrador se tira, asi que al volver a abrirla estan
   las plantillas y nada mas: las lineas de trabajo no se acumulan. */
function borradorDeServicios() {
  if (!Array.isArray(serviciosBorrador)) {
    serviciosBorrador = [
      ...(state.listaDePrecios || []).map((linea) => ({ tipo: "plantilla", name: linea.name, price: linea.price, pz: "" })),
      { tipo: "nueva", name: "", price: "", pz: "" }
    ];
  }
  return serviciosBorrador;
}


function olvidarBorradorDePrecios() {
  serviciosBorrador = null;
}


/* El precio se escribe y se lee como en el papel: S/200.00. Se guarda el
   numero, y al teclear se admite con o sin el S/ y los decimales. */
const precioEscrito = (valor) => (valor === "" || valor === undefined || valor === null ? "" : `S/${Number(valor || 0).toFixed(2)}`);
const precioLeido = (texto) => {
  const limpio = String(texto ?? "").replace(/[^\d.]/g, "");
  return limpio === "" ? "" : Math.max(0, Number(limpio) || 0);
};


function leerTablaDeServicios() {
  const cuerpo = $("#servicesTable");
  const lista = borradorDeServicios();
  if (!cuerpo) return lista;
  serviciosBorrador = [...cuerpo.querySelectorAll("tr[data-servicio]")].map((fila) => {
    const base = lista[Number(fila.dataset.servicio)] || {};
    return {
      tipo: fila.dataset.tipo || base.tipo || "nueva",
      name: String(fila.querySelector('[data-campo="name"]')?.value ?? base.name ?? "").trim(),
      price: fila.querySelector('[data-campo="price"]') ? precioLeido(fila.querySelector('[data-campo="price"]').value) : (base.price ?? ""),
      pz: String(fila.querySelector('[data-campo="pz"]')?.value ?? base.pz ?? "").trim()
    };
  });
  return serviciosBorrador;
}


/* Solo las plantillas se guardan: son la lista del consultorio. Las lineas de
   trabajo son de este paciente y de hoy. */
function guardarListaDePrecios() {
  state.listaDePrecios = borradorDeServicios()
    .filter((linea) => linea.tipo === "plantilla" && linea.name)
    .map((linea) => ({ name: linea.name, price: linea.price === "" ? 0 : Number(linea.price || 0) }));
  /* La lista es del consultorio, no de este navegador: se guarda en el
     servidor para que la vean todos los equipos. Solo el administrador puede
     tocarla, asi que a los demas se les queda en pantalla sin subirla. */
  if (!API_ENABLED || !isAdmin()) return;
  saveConfigApi({ listaDePrecios: state.listaDePrecios }).catch((error) => uiAlert(error.message));
}


function hojaDePrecios(patientId) {
  const lineas = borradorDeServicios();
  /* Un mismo tratamiento puede estar en varias piezas, asi que la marca se
     busca por tratamiento y pieza juntos: si no, marcar el sellante de la 1.5
     dejaba marcado tambien el de la 2.6. */
  const puestos = new Set(presupuestoGuardado(patientById(patientId)).sueltos
    .map((suelto) => `${suelto.servicio}|${String(suelto.pieza || "").trim()}`));
  const fila = (linea, i) => {
    const trabajo = linea.tipo === "trabajo";
    const plantilla = linea.tipo === "plantilla";
    return `<tr data-servicio="${i}" data-tipo="${linea.tipo}">
      <td>${plantilla
        ? `<button class="precio-opcion" type="button" data-usar-precio="${i}" title="Pulsa para agregar una línea y escribir la pieza"><span>${escapeHtml(linea.name)}</span><span class="precio-opcion-mas" aria-hidden="true">+</span></button>`
        : trabajo
          ? `<span class="precio-trabajo">${escapeHtml(linea.name)}</span>`
          : `<input class="servicio-campo" data-campo="name" value="${escapeHtml(linea.name || "")}" />`}</td>
      <td class="num">${linea.tipo === "nueva"
        ? ""
        : `<input class="servicio-campo servicio-num servicio-pieza" data-campo="pz" inputmode="decimal" value="${escapeHtml(String(linea.pz || ""))}" aria-label="Pieza" />`}</td>
      <td class="num"><input class="servicio-campo servicio-num" data-campo="price" value="${precioEscrito(linea.price)}" aria-label="Precio" /></td>
      <td class="num">${linea.tipo === "nueva"
        ? ""
        : `<label class="check"><input type="checkbox" data-elegir-servicio="${i}" data-paciente="${patientId}"${linea.name && puestos.has(`${linea.name}|${String(linea.pz || "").trim()}`) ? " checked" : ""} aria-label="Poner en el presupuesto" /></label>`}</td>
      <td class="num">${linea.tipo === "nueva" ? "" : `<button class="plan-quitar" type="button" title="Quitar la línea" data-quitar-precio="${i}">×</button>`}</td>
    </tr>`;
  };
  return `<aside class="plan-precios-ventana">
      <table class="hc-tabla servicios-tabla">
        <thead><tr><th>Tratamientos</th><th class="num">Pz</th><th class="num">Precio</th><th></th><th></th></tr></thead>
        <tbody id="servicesTable">${lineas.map(fila).join("")}</tbody>
      </table>
      <p class="plan-precios-pie">
        <button class="small-btn" type="button" id="addServiceBtn">Añadir</button>
        <button class="small-btn" type="button" id="exitPricesBtn">Salir</button>
      </p>
    </aside>`;
}


/* El boton de los precios se coloca debajo de la pestaña "Plan de tratamiento",
   empezando justo donde esa pestaña termina. No se puede dejar en el CSS: el
   boton vive en otro contenedor que las pestañas, y el ancho de estas cambia
   con el texto. Si no cabe, se queda pegado al borde derecho. */
function alinearBotonDePrecios(caja) {
  const fila = caja.querySelector(".plan-precios-boton");
  if (!fila) return;
  const pestanas = $("#historySheetTabs");
  const ultima = pestanas?.querySelector("[data-hoja]:last-of-type");
  const boton = fila.querySelector("button");
  if (!ultima || !boton) return;
  const desde = ultima.getBoundingClientRect().right - caja.getBoundingClientRect().left;
  const tope = fila.clientWidth - boton.getBoundingClientRect().width;
  fila.style.paddingLeft = `${Math.max(0, Math.min(desde, tope))}px`;
}


/* De que servicio de la lista del consultorio sale el precio de la linea. Si
   la lista tiene varios que pueden ser -dos coronas, cinco marcas de
   brackets- hay que elegir: entonces el nombre no va debajo del trabajo sino
   en un selector con los suyos, en una fila propia debajo de la linea, porque
   en la columna del tratamiento no cabe. Se elige ahi mismo, el precio queda
   puesto y el consultorio lo recuerda para la proxima. */
function hayQueElegirServicio(linea, puedeEditar) {
  const opciones = linea.aMano ? [] : (linea.opciones || []);
  return puedeEditar && (opciones.length > 1 || (opciones.length === 1 && !linea.servicio));
}
function servicioDeLaLinea(linea, puedeEditar) {
  if (hayQueElegirServicio(linea, puedeEditar)) return "";
  return linea.servicio && linea.servicio !== linea.detalle ? `<br><span class="muted">${escapeHtml(linea.servicio)}</span>` : "";
}
function filaParaElegirServicio(linea, patientId, puedeEditar) {
  if (!hayQueElegirServicio(linea, puedeEditar)) return "";
  const opciones = linea.opciones || [];
  const etiqueta = (opcion) => `${opcion.name} — ${opcion.price > 0 ? money(opcion.price) : "sin precio"}`;
  return `<tr class="plan-fila-elegir">
      <td></td>
      <td colspan="6"><select class="plan-elegir${linea.servicio ? "" : " falta"}" data-elegir-opcion="${escapeHtml(linea.clave)}" data-paciente="${patientId}" data-recuerdo="${escapeHtml(linea.recuerdo || "")}" aria-label="Cuál de tu lista de precios para ${escapeHtml(linea.detalle)}">
        ${linea.servicio ? "" : `<option value="">Elegir cuál de tu lista · ${opciones.length} ${opciones.length === 1 ? "opción" : "opciones"}</option>`}
        ${opciones.map((opcion) => `<option value="${escapeHtml(opcion.name)}"${sinTildes(opcion.name) === sinTildes(linea.servicio) ? " selected" : ""}>${escapeHtml(etiqueta(opcion))}</option>`).join("")}
      </select></td>
    </tr>`;
}


function hojaDelPlan(patientId) {
  const patient = patientById(patientId);
  if (!patient) return `<p class="muted">Elige un paciente para ver su plan.</p>`;
  /* Un solo boton, debajo de la pestaña del plan y pegado a la derecha, como
     lo pidio el usuario: al pulsarlo se ve la lista de precios del consultorio
     y al volver a pulsarlo, el presupuesto del paciente. Lleva la misma forma
     que las pestañas de arriba, y se pinta del color del consultorio cuando
     los precios estan a la vista. */
  const subHoja = planSubTab === "precios" ? "precios" : "plan";
  const botonDePrecios = `<div class="plan-precios-boton">
      <button class="hc-pestana${subHoja === "precios" ? " activa" : ""}" type="button" data-plan-hoja="${subHoja === "precios" ? "plan" : "precios"}">Precios</button>
      ${subHoja === "precios" ? hojaDePrecios(patientId) : ""}
    </div>`;
  const config = state.config || {};
  const notas = state.clinicalHistory
    .filter((entry) => entry.patientId === patientId)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const escrito = notas.find((entry) => String(entry.workPlan || "").trim());
  const tratamientos = tratamientosDelPaciente(patientId);

  const plan = escrito
    ? `<section class="hc-seccion">
        <h4>Plan escrito en la historia</h4>
        <p class="hc-observacion">${escapeHtml(escrito.workPlan)}</p>
        <p class="muted">Escrito el ${formatDate(escrito.date)}${escrito.attendedBy ? ` por ${escapeHtml(escrito.attendedBy)}` : ""}. Se cambia en la pestaña Historia clínica.</p>
      </section>`
    : `<section class="hc-seccion">
        <h4>Plan escrito en la historia</h4>
        <p class="muted">Todavía no hay un plan escrito. Se escribe en la pestaña Historia clínica, en «Plan de tratamiento».</p>
      </section>`;

  const dinero = `<section class="hc-seccion">
      <h4>Tratamientos y su dinero</h4>
      ${tratamientos.length ? tratamientos.map((t) => {
        const pagadoPct = t.presupuesto ? Math.min(100, Math.round((t.pagado / t.presupuesto) * 100)) : 0;
        const usadoPct = t.presupuesto ? Math.min(100, Math.round((t.usado / t.presupuesto) * 100)) : 0;
        return `<div class="hc-tratamiento">
          <div class="hc-tratamiento-cabeza">
            <strong>${escapeHtml(t.entry.plan)} <small>desde el ${formatDate(t.entry.date)}</small></strong>
            <span class="status ${t.terminado ? "" : "warn"}">${t.terminado ? "TERMINADO" : "EN CURSO"}</span>
          </div>
          <div class="hc-tratamiento-montos">
            <span>Presupuesto <strong>${money(t.presupuesto)}</strong></span>
            <span>Pagado <strong>${money(t.pagado)}</strong></span>
            <span>Usado <strong>${money(t.usado)}</strong></span>
            <span>Disponible <strong>${money(t.disponible)}</strong></span>
            ${t.porPagar > 0 ? `<span>Por pagar <strong class="hc-falta">${money(t.porPagar)}</strong></span>` : ""}
          </div>
          <div class="hc-barra" role="img" aria-label="Pagado ${pagadoPct}%, usado ${usadoPct}%"><i class="hc-barra-pagado" style="width:${pagadoPct}%"></i><i class="hc-barra-usado" style="width:${usadoPct}%"></i></div>
        </div>`;
      }).join("") : `<p class="muted">Sin tratamiento abierto. Se abre escribiendo el tratamiento y su costo en «Plan y presupuesto», dentro de la nota clínica.</p>`}
    </section>`;

  /* El presupuesto sale del odontograma: lo que esta marcado en rojo es lo que
     falta por hacer, y cada cosa tiene su precio en la lista de servicios. Es
     una propuesta, no una factura: el doctor cambia el precio de la linea o la
     quita, y el descuento se aplica al total. */
  const { guardado, lineas } = lineasDelPresupuesto(patientId);
  const vivas = lineas.filter((linea) => !linea.quitada);
  const fuera = lineas.filter((linea) => linea.quitada);
  const subtotal = vivas.reduce((suma, linea) => suma + totalDeLaLinea(linea), 0);
  const descuento = Math.min(100, Math.max(0, guardado.descuento));
  const rebaja = Math.round(subtotal * descuento) / 100;
  const puedeEditar = canManageClinical();

  /* El odontograma al lado del presupuesto: se marca una caries a la derecha y
     se ve aparecer su linea a la izquierda, sin cambiar de pantalla. */
  const dibujo = Odontograma ? dibujoDelOdontograma(odontogramFichaFor(patientId, "inicial")) : null;

  /* El cuadro de la izquierda es ya la proforma: el logo y el nombre del
     consultorio arriba, para quien esta al otro lado de la mesa, el descuento,
     la lista de piezas con su monto, el total y el boton de guardarla. Se ve lo
     mismo en pantalla que en el papel que se lleva el paciente. */
  const cuadroDelTotal = `<div class="plan-caja">
      <div class="plan-membrete">
        <img class="plan-logo" src="assets/logo-cm.png" alt="" onerror="this.remove()" />
        <div>
          <strong>${escapeHtml(config.clinicName || "CM Odontología Estética")}</strong>
          <span>Presupuesto para ${escapeHtml(patient.name)}</span>
        </div>
      </div>
      <label class="plan-descuento">Descuento comercial
        ${puedeEditar
          ? `<span><input class="presupuesto-descuento" type="number" min="0" max="100" step="1" value="${descuento}" data-descuento="1" data-paciente="${patientId}" /> %</span>`
          : `<strong>${descuento} %</strong>`}
      </label>
      <div class="table-wrap"><table class="hc-tabla presupuesto-tabla">
        <thead><tr><th>Pieza</th><th>Tratamiento</th><th class="num">Cant.</th><th class="num">P. unitario S/</th><th class="num">Descuento S/</th><th class="num">Total S/</th>${puedeEditar ? "<th></th>" : ""}</tr></thead>
        <tbody>${vivas.map((linea) => `<tr${hayQueElegirServicio(linea, puedeEditar) ? ` class="plan-con-selector"` : ""}>
          <td><strong>${escapeHtml(linea.pieza || "—")}</strong></td>
          <td>${escapeHtml(linea.detalle)}${servicioDeLaLinea(linea, puedeEditar)}</td>
          <td class="num">${linea.quitada
            ? `<span class="muted">—</span>`
            : Math.max(1, Number(linea.cantidad || 1))}</td>
          <td class="num">${linea.quitada
            ? `<span class="muted">—</span>`
            : puedeEditar
              ? `<input class="presupuesto-precio" type="number" min="0" step="1" placeholder="Precio" value="${linea.precio === "" || linea.precio === null ? "" : Number(linea.precio)}" data-precio="${escapeHtml(linea.clave)}" data-paciente="${patientId}" />`
              : sinPrecio(linea) ? `<span class="muted">—</span>` : money(linea.precio || 0)}</td>
          <td class="num">${linea.quitada || sinPrecio(linea)
            ? `<span class="muted">—</span>`
            : puedeEditar
              ? `<input class="presupuesto-descuento-linea" type="number" min="0" step="1" placeholder="0" value="${Number(linea.descuento || 0) > 0 ? Number(linea.descuento) : ""}" data-descuento-linea="${escapeHtml(linea.clave)}" data-paciente="${patientId}" title="Descuento en soles para esta línea" />`
              : Number(linea.descuento || 0) > 0 ? `− ${money(linea.descuento)}` : `<span class="muted">—</span>`}</td>
          <td class="num">${linea.quitada || sinPrecio(linea)
            ? `<span class="muted">—</span>`
            : `<strong>${money(totalDeLaLinea(linea))}</strong>`}</td>
          ${puedeEditar
            ? `<td class="num"><button class="plan-quitar${linea.quitada ? " plan-volver" : ""}" type="button" title="${linea.quitada ? "Volver a ponerlo" : "Quitar del presupuesto"}" data-quitar-linea="${escapeHtml(linea.clave)}" data-paciente="${patientId}"${linea.aMano ? ` data-suelto="1"` : ""}>${linea.quitada ? "+" : "×"}</button></td>`
            : ""}
        </tr>${filaParaElegirServicio(linea, patientId, puedeEditar)}`).join("")}</tbody>
      </table></div>
      ${/* Lo quitado desaparece de la tabla -no se imprime ni suma, y verlo
            tachado estorba cuando ya se reemplazo-, pero se nombra aqui abajo
            por si el clic fue sin querer: el odontograma sigue marcado. */
        fuera.length
        ? `<p class="plan-fuera">Quitados: ${fuera.map((linea) =>
            `<button type="button" class="plan-volver-linea" data-quitar-linea="${escapeHtml(linea.clave)}" data-paciente="${patientId}"${linea.aMano ? ` data-suelto="1"` : ""} title="Volver a ponerlo en el presupuesto">${escapeHtml(linea.detalle)}${linea.pieza ? ` · ${escapeHtml(linea.pieza)}` : ""} +</button>`
          ).join(" ")}</p>`
        : ""}
      ${rebaja > 0
        ? `<p class="plan-caja-linea"><span>Suma de los trabajos</span><strong>${money(subtotal)}</strong></p>
           <p class="plan-caja-linea"><span>Se le baja</span><strong>− ${money(rebaja)}</strong></p>`
        : ""}
      <p class="plan-caja-total"><span>Total</span><strong>${money(subtotal - rebaja)}</strong></p>
      ${puedeEditar && vivas.length
        ? `<button class="primary plan-guardar" type="button" data-guardar-proforma="${patientId}">Guardar como proforma</button>`
        : ""}
    </div>`;

  /* La lista "Agregar tratamientos de la lista" se quito a pedido del usuario,
     igual que en el dental de EmpresaFacil: lo que no sale del odontograma
     -brackets, limpieza, una protesis- se agrega desde la ventana de Precios. */
  const presupuesto = `<section class="hc-seccion">
      <h4>Presupuesto del paciente</h4>
      ${lineas.length
        ? `<div class="plan-columnas">
          <div class="plan-izquierda">
            ${cuadroDelTotal}
            <p class="muted">Las líneas con número de pieza salen de lo que está marcado en rojo en el odontograma; las demás se agregaron desde Precios. Si cambias un precio aquí, se guarda para este paciente.</p>
          </div>
          <div class="plan-derecha">
            ${dibujo
              ? `<div class="hc-grafico"><div class="odo-raiz hc-grafico-lienzo"><div class="odo-arco">${dibujo.html}</div></div></div>`
              : ""}
            ${patientId && canManageClinical() ? `<p class="hc-editar-odontograma"><button class="small-btn" type="button" data-editar-odontograma="${patientId}">Editar odontograma</button></p>` : ""}
          </div>
        </div>`
        : `<p class="muted">El odontograma de ${escapeHtml(patient.name)} no tiene nada marcado como pendiente. Marca en rojo lo que hay que hacer -caries, piezas por extraer- y el presupuesto se arma solo; lo que no sale de la boca -brackets, limpieza, una prótesis- se agrega desde el botón Precios.</p>`}
    </section>`;

  /* Las proformas ya dadas: cada una con su numero, su fecha y su total, y la
     hoja entera plegada detras para verla tal como se la llevo el paciente. */
  const dadas = proformasDelPaciente(patientId);
  const proformas = `<section class="hc-seccion">
      <h4>Proformas entregadas</h4>
      ${dadas.length
        ? dadas.map((item) => {
          const suma = sumaDeLaProforma(item);
          const baja = Math.round(suma * Number(item.descuento || 0)) / 100;
          return `<div class="proforma-fila">
            <div class="proforma-cabeza">
              <strong>${escapeHtml(numeroDeProforma(item.numero))}</strong>
              <span class="muted">${formatDate(item.date)} · ${(item.lineas || []).length} tratamiento${(item.lineas || []).length === 1 ? "" : "s"}</span>
              <strong class="proforma-monto">${money(suma - baja)}</strong>
              ${item.aceptadaEl
                ? `<span class="status">Aceptada el ${formatDate(item.aceptadaEl)}</span>`
                : puedeEditar ? `<button class="small-btn proforma-aceptar" type="button" data-aceptar-proforma="${item.id}">Aceptar</button>` : ""}
              <button class="small-btn" type="button" data-imprimir-proforma="${item.id}">Imprimir</button>
              <button class="small-btn" type="button" data-imprimir-presupuesto="${item.id}">Imprimir presupuesto</button>
              <button class="small-btn" type="button" data-imagen-presupuesto="${item.id}">Imagen</button>
              ${puedeEditar && !item.aceptadaEl ? `<button class="small-btn" type="button" data-borrar-proforma="${item.id}">Borrar</button>` : ""}
            </div>
            <details class="proforma-ver"><summary>Ver la hoja</summary>${hojaDeLaProforma(item, { pantalla: true })}</details>
          </div>`;
        }).join("")
        : `<p class="muted">Todavía no se le ha entregado ninguna proforma.</p>`}
    </section>`;

  return `${botonDePrecios}
  <article class="hc-hoja">
    <section class="hc-seccion">
      <h4>Plan de tratamiento · ${escapeHtml(patient.name)}</h4>
    </section>
    ${plan}
    ${presupuesto}
    ${proformas}
    ${dinero}
  </article>`;
}


/* El plan es una pestana mas de la historia: redibujarlo es redibujar la hoja
   que se este viendo. */
function renderPlanDeTratamiento() {
  renderClinicalHistory();
}


/* Se guardan solo las piezas con algo escrito: una ficha entera son 32 dientes
   vacios que ocupan sitio y no dicen nada. normalizarFicha reconstruye el
   resto al abrirla. */
function fichaCompacta(ficha) {
  const dientes = {};
  Object.entries(ficha?.dientes || {}).forEach(([pieza, diente]) => {
    if (diente && !piezaVacia(diente)) dientes[pieza] = diente;
  });
  return {
    dientes,
    spans: Array.isArray(ficha?.spans) ? ficha.spans : [],
    arcada: ficha?.arcada || { up: null, down: null },
    // si el paciente lleva piezas de leche, la copia guardada lo dice: asi la
    // historia y el impreso salen con las cuatro filas, como se marco
    nino: Boolean(ficha?.nino),
    esp: ficha?.esp || "",
    obs: ficha?.obs || ""
  };
}

function hojaLegible(sheet) {
  return sheet === "evolucion" ? "Evolución" : "Inicial";
}

async function guardarCopiaDelOdontograma(nota) {
  if (!canEditOdontogram()) {
    uiAlert("Tu usuario no puede guardar copias del odontograma.");
    return false;
  }
  if (!odontogramPatientId || !odontogramView) {
    uiAlert("Elige primero un paciente.");
    return false;
  }
  if (odontogramSnapshotId) {
    uiAlert("Estás viendo una copia anterior. Vuelve al odontograma actual para guardar.");
    return false;
  }
  await odontogramFlush();
  const ficha = fichaCompacta(odontogramView.ficha());
  if (!Object.keys(ficha.dientes).length && !ficha.spans.length && !ficha.esp) {
    uiAlert("El odontograma está vacío: no hay nada que guardar.");
    return false;
  }
  if (!(await anotarCopiaDelOdontograma(odontogramPatientId, odontogramSheet, ficha, nota))) return false;
  if (!API_ENABLED) saveState();
  return true;
}

/* Una copia por paciente, hoja y dia: guardar otra vez hoy reemplaza la copia
   de hoy. La nota nueva manda, y si viene vacia se conserva la que ya tenia. */
async function anotarCopiaDelOdontograma(patientId, sheet, ficha, nota = "", savedAt = new Date().toISOString()) {
  const hoy = todayISO();
  const delDia = copiasDelOdontograma(patientId).find((item) => item.sheet === sheet && item.date === hoy);
  const copia = {
    id: delDia?.id || uid("odocopia"),
    patientId,
    sheet,
    date: hoy,
    savedAt,
    doctor: currentUser()?.name || "",
    note: String(nota || "").trim() || delDia?.note || "",
    ficha: JSON.stringify(ficha)
  };
  try {
    await saveOdontogramSnapshotApi(copia);
  } catch (error) {
    uiAlert(error.message);
    return false;
  }
  // el servidor devuelve el id de la copia del dia que actualizo
  const previa = (state.odontogramSnapshots || []).find((item) => item.id === copia.id) || delDia;
  if (previa) Object.assign(previa, copia);
  else state.odontogramSnapshots.push(copia);
  return true;
}

/* Que hojas del odontograma -inicial, evolucion- tienen algo marcado que su
   ultima copia no trae. Se comparan las dos fichas ya normalizadas y con las
   claves en orden, para que el mismo dibujo guardado por dos caminos no
   parezca distinto. La observacion queda fuera de la comparacion: aqui solo
   vive en la copia -no en las filas del odontograma-, asi que siempre
   saldria distinta. Una hoja vacia no cuenta: no hay nada que guardar. */
function fichaEnOrden(valor) {
  if (Array.isArray(valor)) return valor.map(fichaEnOrden);
  if (!valor || typeof valor !== "object") return valor;
  return Object.keys(valor).sort().reduce((salida, clave) => {
    salida[clave] = fichaEnOrden(valor[clave]);
    return salida;
  }, {});
}

function huellaDeLaFicha(ficha) {
  const { obs, ...loDibujado } = fichaCompacta(ficha);
  return JSON.stringify(fichaEnOrden(loDibujado));
}

function hojasSinGuardarDelOdontograma(patientId) {
  if (!patientId || typeof Odontograma === "undefined") return [];
  const copias = copiasDelOdontograma(patientId);
  return ["inicial", "evolucion"].filter((sheet) => {
    const viva = fichaCompacta(odontogramFichaFor(patientId, sheet));
    if (!Object.keys(viva.dientes).length && !viva.spans.length && !viva.esp) return false;
    const copia = copias.find((item) => (item.sheet === "evolucion" ? "evolucion" : "inicial") === sheet);
    return !copia || huellaDeLaFicha(fichaDeLaCopia(copia)) !== huellaDeLaFicha(viva);
  });
}

/* El boton del aviso en Historial clinico: guarda como copia de hoy lo que el
   odontograma tiene y la historia todavia no. Es lo mismo que "Guardar en la
   historia" de la pantalla del Odontograma, sin tener que ir hasta alla. Si
   hoy ya habia una copia, se conserva la observacion que tenia. */
async function guardarEnLaHistoriaLoPendiente(patientId) {
  if (!canEditOdontogram()) {
    uiAlert("Tu usuario no puede guardar copias del odontograma.");
    return false;
  }
  // lo que quedo a medio escribir en la otra pantalla se baja antes de comparar
  await odontogramFlush();
  const hojas = hojasSinGuardarDelOdontograma(patientId);
  const hoy = todayISO();
  const ahora = Date.now();
  let guardadas = 0;
  // la inicial primero: si hay dos, la de evolucion queda como la mas nueva
  for (const [indice, sheet] of hojas.entries()) {
    const ficha = fichaCompacta(odontogramFichaFor(patientId, sheet));
    const delDia = copiasDelOdontograma(patientId).find((item) => item.sheet === sheet && item.date === hoy);
    if (delDia) ficha.obs = fichaDeLaCopia(delDia).obs || "";
    if (await anotarCopiaDelOdontograma(patientId, sheet, ficha, "", new Date(ahora + indice).toISOString())) guardadas += 1;
  }
  if (guardadas && !API_ENABLED) saveState();
  return guardadas > 0;
}

/* Volver atras no borra la copia: escribe la ficha guardada encima del
   odontograma vivo de esa hoja. Las piezas que hoy tienen algo y en la copia
   no lo tenian se quedan sin marcas, que es lo que significa volver a como
   estaba ese dia. Se escriben vacias en vez de borrarlas para que el servidor
   se entere igual que con cualquier otra correccion. */
async function restaurarCopiaDelOdontograma(id) {
  const copia = copiaDelOdontograma(id);
  if (!copia) return false;
  if (!canEditOdontogram()) {
    uiAlert("Tu usuario no puede restaurar el odontograma.");
    return false;
  }
  const ficha = Odontograma.normalizarFicha(parseFindings(copia.ficha));
  const sheet = copia.sheet === "evolucion" ? "evolucion" : "inicial";
  const previas = new Map(odontogramRowsFor(copia.patientId, sheet).map((row) => [row.tooth, row]));

  const escribir = async (record) => {
    await saveOdontogramApi(record);
    const previo = previas.get(record.tooth);
    if (previo) Object.assign(previo, record);
    else state.odontogram.push(record);
    previas.delete(record.tooth);
  };

  try {
    for (const [clave, diente] of Object.entries(ficha.dientes)) {
      if (piezaVacia(diente)) continue;
      const tooth = odontogramRowKey(sheet, clave);
      await escribir({
        id: previas.get(tooth)?.id || uid("odo"),
        patientId: copia.patientId,
        tooth,
        condition: "Restaurado de copia",
        note: diente.nota || "",
        findings: JSON.stringify(diente)
      });
    }
    const toothFicha = odontogramRowKey(sheet, Odontograma.CLAVE_FICHA);
    await escribir({
      id: previas.get(toothFicha)?.id || uid("odo"),
      patientId: copia.patientId,
      tooth: toothFicha,
      condition: "Ficha",
      note: ficha.esp || "",
      findings: JSON.stringify({ spans: ficha.spans, arcada: ficha.arcada, nino: Boolean(ficha.nino) })
    });
    // lo que la copia no tenia deja de estar marcado
    for (const [tooth, row] of previas) {
      await escribir({
        id: row.id,
        patientId: copia.patientId,
        tooth,
        condition: "Sano",
        note: "",
        findings: JSON.stringify({ sup: {}, pieza: {}, box: [], num: null, nota: "" })
      });
    }
  } catch (error) {
    uiAlert(error.message);
    return false;
  }

  odontogramSnapshotId = "";
  odontogramPatientId = copia.patientId;
  odontogramSheet = sheet;
  odontogramLoadedKey = "";
  odontogramLoadedSign = "";
  if (!API_ENABLED) saveState();
  return true;
}

function verCopiaDelOdontograma(id) {
  const copia = copiaDelOdontograma(id);
  if (!copia) return;
  odontogramSnapshotId = id;
  odontogramPatientId = copia.patientId;
  odontogramSheet = copia.sheet === "evolucion" ? "evolucion" : "inicial";
  odontogramLoadedKey = "";
  odontogramLoadedSign = "";
}

function volverAlOdontogramaActual() {
  odontogramSnapshotId = "";
  odontogramLoadedKey = "";
  odontogramLoadedSign = "";
}

/* La lista se mira en Historial clinico, que es donde se consulta lo clinico
   de un paciente; la pantalla del odontograma es para trabajar. */
function renderOdontogramSnapshots() {
  const caja = $("#odontogramSnapshots");
  if (!caja) return;
  const patientId = $("#historyPatientFilter")?.value || "";
  const copias = copiasDelOdontograma(patientId);
  if (!copias.length) {
    caja.innerHTML = `<p class="muted">Todavía no hay copias guardadas de este paciente. Se guardan desde la pantalla del Odontograma.</p>`;
    return;
  }
  caja.innerHTML = `<table class="table"><thead><tr>
      <th>Fecha</th><th>Hoja</th><th>Guardó</th><th>Nota</th><th>Acción</th>
    </tr></thead><tbody>${copias.map((copia) => `<tr>
      <td>${escapeHtml(formatDate(copia.date))}</td>
      <td>${escapeHtml(hojaLegible(copia.sheet))}</td>
      <td>${escapeHtml(copia.doctor || "")}</td>
      <td>${escapeHtml(copia.note || "")}</td>
      <td class="row-actions">
        <button class="small-btn" data-ver-copia-odontograma="${copia.id}">Ver</button>
        ${canEditOdontogram() ? `<button class="small-btn" data-restaurar-copia-odontograma="${copia.id}">Restaurar</button>` : ""}
      </td>
    </tr>`).join("")}</tbody></table>`;
}

function canEditOdontogram() {
  // el backend solo acepta escrituras del odontograma de ADMIN y DOCTOR
  return ["ADMIN", "DOCTOR"].includes(currentUser()?.role);
}

function renderOdontogram() {
  const lienzo = $("#odontogramGrid");
  if (!lienzo || typeof Odontograma === "undefined") return;

  if (!odontogramView) {
    odontogramView = Odontograma.crear({
      barra: $("#odontogramToolbar"),
      cabecera: $("#odontogramHeader"),
      lienzo,
      rutaImagenes: "assets/dientes/",
      tituloClinica: "CM Odontologia Estetica",
      onChange: (ficha, claves) => odontogramQueueSave(claves),
      onPaciente: (id, hoja) => {
        odontogramFlush();
        odontogramPatientId = id;
        odontogramSheet = hoja;
        renderOdontogram();
      }
    });
  }

  if (!odontogramPatientId || !state.patients.some((p) => p.id === odontogramPatientId)) {
    odontogramPatientId = state.patients[0]?.id || "";
  }
  odontogramView.setPacientes(odontogramPatientList(), odontogramPatientId);

  /* Mirando una copia anterior no se puede escribir: nadie deberia corregir
     hoy un registro de hace un mes creyendo que edita el actual. */
  const copia = odontogramSnapshotId ? copiaDelOdontograma(odontogramSnapshotId) : null;
  if (odontogramSnapshotId && !copia) odontogramSnapshotId = "";
  odontogramView.setSoloLectura(Boolean(copia) || !canEditOdontogram());
  const aviso = $("#odontogramViewingCopy");
  if (aviso) {
    aviso.hidden = !copia;
    if (copia) {
      aviso.innerHTML = `<span>Estás viendo la copia del <strong>${escapeHtml(formatDate(copia.date))}</strong>` +
        `${copia.doctor ? ` guardada por ${escapeHtml(copia.doctor)}` : ""}` +
        `${copia.note ? ` &mdash; ${escapeHtml(copia.note)}` : ""}. No se puede editar.</span>` +
        `<button class="small-btn" type="button" id="backToLiveOdontogram">Volver al odontograma actual</button>`;
    }
  }
  const guardarCaja = $("#odontogramSaveCopy");
  if (guardarCaja) guardarCaja.hidden = Boolean(copia) || !canEditOdontogram();

  // no se recarga mientras hay cambios sin guardar, para no perder lo escrito
  if (odontogramPending.size) return;
  const clave = copia ? `copia:${copia.id}` : `${odontogramPatientId}|${odontogramSheet}`;
  const firma = copia ? copia.id : odontogramSignature(odontogramPatientId, odontogramSheet);
  if (clave === odontogramLoadedKey && firma === odontogramLoadedSign) return;
  odontogramLoadedKey = clave;
  odontogramLoadedSign = firma;
  odontogramView.cargar(copia
    ? Odontograma.normalizarFicha(parseFindings(copia.ficha))
    : odontogramFichaFor(odontogramPatientId, odontogramSheet));
}

function renderPayments() {
  const cashDate = cashViewDate();
  const cashDateInput = $("#cashViewDate");
  if (cashDateInput && document.activeElement !== cashDateInput) cashDateInput.value = cashDate;
  $("#totalDebt").textContent = money(pendingCashDebtTotal());
  renderCashBox(cashDate);
  renderExpenses(cashDate);
  const paymentsTable = $("#paymentsTable");
  const paymentsHeader = paymentsTable?.closest("table")?.querySelector("thead tr");
  if (paymentsHeader) {
    paymentsHeader.innerHTML = `
      <th>Fecha</th>
      <th>Paciente</th>
      <th>Método</th>
      <th>Monto</th>
      <th>Notas</th>
      ${puedeEliminarPagos() ? "<th>Accion</th>" : ""}
    `;
  }
  $("#paymentsTable").innerHTML = visiblePaymentsForCashView(cashDate)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((payment) => {
      const patient = patientById(payment.patientId);
      const history = historyById(payment.historyId);
      const showChange = paymentCashPortion(payment) > 0;
      return `<tr>
        <td>${formatDate(payment.date || cashDate)}</td>
        <td>${escapeHtml(nombreDelPagador(payment))}<br><span class="muted">${escapeHtml(history?.attendedBy ? `Dr(a). ${history.attendedBy}` : "")}</span></td>
        <td>${esDescuentoDeTratamiento(payment) ? `<span class="payment-discount-tag">Tratamiento</span>` : escapeHtml(paymentMethodLabel(payment))}</td>
        <td><strong>${money(payment.amount)}</strong>${esDescuentoDeTratamiento(payment) ? `<br><span class="muted">Descontado ${money(payment.descontado)} · no entra a caja</span>` : ""}${showChange ? `<br><span class="muted">Vuelto: ${money(payment.change || 0)}</span>` : ""}</td>
        <td>${escapeHtml(payment.receipt || (history ? history.reason : ""))}${payment.comprobante ? `<br><span class="muted">${escapeHtml(payment.comprobante)}</span>` : ""}</td>
        ${puedeEliminarPagos() ? `<td class="row-actions"><button class="small-btn danger-btn" data-delete-payment="${payment.id}">Eliminar</button></td>` : ""}
      </tr>`;
    }).join("") || `<tr><td colspan="${puedeEliminarPagos() ? 6 : 5}">No hay pagos registrados.</td></tr>`;
}

/* Lo que va en la descripcion del comprobante cuando no se escribe nada.
   Vive en una sola funcion porque la usan el campo -que la muestra en gris como
   sugerencia- y la emision. Estaban separadas y ya decian cosas distintas: la
   del campo tomaba en cuenta el servicio de la cita y la de la emision no, asi
   que dejar el campo vacio habria emitido "Servicio odontologico" en una cita
   que tenia su servicio escrito. */
function descripcionPorDefecto(payment) {
  // venta de mostrador: lo vendido, no un servicio odontologico
  if (payment && esPagoDeMostrador(payment)) return descripcionDeVentaDeMostrador(payment) || "Venta de productos";
  const patient = patientById(payment?.patientId);
  const history = historyById(payment?.historyId);
  const appointment = state.appointments.find((item) => item.id === payment?.appointmentId);
  return descripcionDelTratamiento(payment) || history?.reason || appointment?.service || patient?.mainTreatment || "Servicio odontologico";
}

function buildElectronicReceiptFromPayment(payment, formDataValues) {
  const type = String(formDataValues.electronicReceiptType || formDataValues.type || "").toUpperCase();
  if (!type) return null;
  const patient = patientById(payment.patientId);
  const history = historyById(payment.historyId);
  const customerDoc = String(formDataValues.receiptCustomerDoc || formDataValues.customerDoc || patient?.dni || "").trim();
  const customerName = String(formDataValues.receiptCustomerName || formDataValues.customerName || patient?.name || "").trim().toUpperCase();
  const description = String(formDataValues.description || descripcionPorDefecto(payment)).trim();
  const series = receiptSeriesForType(type);
  const number = nextReceiptNumber(type);
  return {
    id: uid("cpe"),
    paymentId: payment.id,
    patientId: payment.patientId,
    type,
    series,
    number,
    issueDate: payment.date,
    customerDocType: type === "FACTURA" ? "RUC" : "DNI",
    customerDoc,
    customerName,
    customerAddress: String(formDataValues.customerAddress || "").trim().toUpperCase(),
    description,
    quantity: 1,
    unitValue: payment.amount,
    total: payment.amount,
    taxCondition: "EXONERADO",
    igv: 0,
    status: "BORRADOR",
    notes: "Operación exonerada de IGV"
  };
}

/* Como se lee cada estado del motor de facturacion. La boleta no se acepta al
   momento: se firma, y recien el resumen diario le trae la respuesta. */
const SUNAT_ESTADOS = {
  ACEPTADO: { texto: "Aceptado por SUNAT", clase: "" },
  PENDIENTE: { texto: "Firmada, falta el resumen", clase: "warn" },
  ENVIADO: { texto: "En resumen, esperando respuesta", clase: "warn" },
  RECHAZADO: { texto: "Rechazado por SUNAT", clase: "danger" },
  ERROR: { texto: "No llego a SUNAT", clase: "danger" }
};

function receiptSunatState(receipt) {
  return String(receipt.sunatEstado || "").toUpperCase();
}

function receiptSunatBadge(receipt) {
  const estado = receiptSunatState(receipt);
  if (!estado) {
    return sunatStatus.configurado
      ? `<span class="status warn">Sin enviar</span>`
      : `<span class="status warn">${escapeHtml(receipt.status || "BORRADOR")}</span>`;
  }
  const info = SUNAT_ESTADOS[estado] || { texto: estado, clase: "warn" };
  const detalle = [
    receipt.sunatCodigo ? `Código ${receipt.sunatCodigo}` : "",
    receipt.sunatDescripcion || ""
  ].filter(Boolean).join(" - ");
  return `<span class="status${info.clase ? ` ${info.clase}` : ""}">${escapeHtml(info.texto)}</span>${detalle ? `<br><span class="muted">${escapeHtml(detalle)}</span>` : ""}`;
}

function renderSunatPanel() {
  const notice = $("#sunatStatusNotice");
  const bar = $("#sunatSummaryBar");
  if (!notice) return;
  if (!API_ENABLED || !apiToken) {
    notice.className = "notice";
    notice.textContent = "Sin conexion con el servidor: los comprobantes solo quedan en este navegador.";
    if (bar) bar.hidden = true;
    return;
  }
  if (!sunatStatus.configurado) {
    notice.className = "notice";
    notice.textContent = "Registro interno exonerado de IGV. Todavía no envía a SUNAT: falta cargar el certificado y la Clave SOL en el servidor.";
    if (bar) bar.hidden = true;
    return;
  }
  const enProduccion = sunatStatus.modo === "produccion";
  notice.className = enProduccion ? "notice subtle" : "notice";
  const cabecera = enProduccion
    ? `Emitiendo a SUNAT con el RUC ${sunatStatus.ruc}.`
    : `MODO PRUEBAS: lo que se emita aquí no tiene valor legal. RUC ${sunatStatus.ruc}.`;
  notice.textContent = `${cabecera} Boletas ${sunatStatus.serieBoleta}, facturas ${sunatStatus.serieFactura}. Todo exonerado de IGV por la Ley de la Amazonia.`;
  if (!bar) return;
  bar.hidden = false;
  const fecha = $("#sunatSummaryDate");
  // por defecto el dia anterior, que es el que toca informar
  if (fecha && !fecha.value) fecha.value = addDaysISO(todayISO(), -1);
  const hint = $("#sunatSummaryHint");
  if (hint) {
    const partes = [];
    if (sunatStatus.boletasPendientes) partes.push(`${sunatStatus.boletasPendientes} boleta(s) sin informar`);
    if (sunatStatus.resumenesSinRespuesta) partes.push(`${sunatStatus.resumenesSinRespuesta} resumen(es) esperando respuesta`);
    hint.textContent = partes.join(" | ") || "Todas las boletas estan informadas.";
  }
}

function renderElectronicReceipts() {
  renderSunatPanel();
  const table = $("#electronicReceiptsTable");
  if (!table) return;
  const rows = state.electronicReceipts
    .slice()
    .sort((a, b) => `${b.issueDate || ""}${b.createdAt || ""}`.localeCompare(`${a.issueDate || ""}${a.createdAt || ""}`));
  table.innerHTML = rows.map((receipt) => {
    const estado = receiptSunatState(receipt);
    /* Un rechazo no se reintenta: ese numero ya se quemo y hay que emitir otro
       comprobante corregido. Solo se reenvia lo que nunca llego. */
    const puedeEnviar = sunatStatus.configurado && (!estado || estado === "ERROR");
    return `<tr>
    <td>${formatDate(receipt.issueDate)}</td>
    <td><strong>${escapeHtml(receiptFullNumber(receipt))}</strong><br><span class="muted">${escapeHtml(receipt.type)}</span></td>
    <td>${escapeHtml(receipt.customerName)}<br><span class="muted">${escapeHtml(receipt.customerDocType)} ${escapeHtml(receipt.customerDoc)}</span></td>
    <td>${escapeHtml(receipt.description)}<br><span class="muted">${escapeHtml(receipt.taxCondition)} | IGV ${money(receipt.igv)}</span></td>
    <td><strong>${money(receipt.total)}</strong></td>
    <td>${receiptSunatBadge(receipt)}</td>
    <td><button class="small-btn" data-print-receipt="${receipt.id}">PDF</button>${puedeEnviar ? ` <button class="small-btn" data-send-sunat="${receipt.id}">${estado === "ERROR" ? "Reintentar" : "Enviar a SUNAT"}</button>` : ""}</td>
  </tr>`;
  }).join("") || `<tr><td colspan="7">Aun no hay comprobantes emitidos.</td></tr>`;
}

/* Manda el comprobante a SUNAT. La factura se acepta o se rechaza al momento;
   la boleta queda firmada y sale despues en el resumen diario. */
async function enviarComprobanteASunat(receipt, { avisar = false } = {}) {
  if (!API_ENABLED || !apiToken) return null;
  if (!sunatStatus.configurado) await refreshSunatStatus();
  if (!sunatStatus.configurado) return null;
  try {
    const result = await emitReceiptToSunatApi(receipt.id);
    receipt.series = result.serie || receipt.series;
    receipt.number = Number(result.numero || receipt.number || 0);
    receipt.sunatEstado = result.estado || "";
    receipt.sunatCodigo = result.codigo || "";
    receipt.sunatDescripcion = result.descripcion || "";
    upsert(state.electronicReceipts, receipt);
    if (avisar && receipt.sunatEstado === "RECHAZADO") {
      uiAlert(`SUNAT rechazo ${receiptFullNumber(receipt)}:\n${receipt.sunatDescripcion || "sin detalle"}`);
    }
    return result;
  } catch (error) {
    /* El pago y el comprobante ya quedaron guardados: solo falto el envio, y
       desde esta misma pantalla se puede reintentar. */
    receipt.sunatEstado = "ERROR";
    receipt.sunatDescripcion = error.message || "No se pudo enviar a SUNAT.";
    upsert(state.electronicReceipts, receipt);
    if (avisar) uiAlert(`El pago quedo guardado, pero SUNAT no recibio el comprobante:\n${error.message}`);
    return null;
  }
}

async function reintentarComprobanteSunat(id) {
  if (sunatOcupado) return;
  const receipt = state.electronicReceipts.find((item) => item.id === id);
  if (!receipt) return;
  sunatOcupado = true;
  try {
    const result = await enviarComprobanteASunat(receipt, { avisar: true });
    if (result) {
      await refreshSunatStatus();
      if (result.estado === "ACEPTADO") uiAlert(`SUNAT aceptó ${receiptFullNumber(receipt)}.`);
      if (result.estado === "PENDIENTE") uiAlert(`${receiptFullNumber(receipt)} quedo firmada. Se informa en el resumen diario.`);
    }
  } finally {
    sunatOcupado = false;
    renderElectronicReceipts();
  }
}

async function enviarResumenDiarioDeBoletas() {
  if (sunatOcupado) return;
  const fecha = $("#sunatSummaryDate")?.value || "";
  if (!fecha) {
    uiAlert("Elige la fecha de las boletas que vas a informar.");
    return;
  }
  if (!(await uiConfirm(`Se informarán a SUNAT las boletas del ${formatDate(fecha)}. ¿Continuar?`))) return;
  sunatOcupado = true;
  try {
    const result = await sendSunatSummaryApi(fecha);
    if (!result.enviado) uiAlert(result.motivo || "No habia boletas pendientes de esa fecha.");
    else uiAlert(`Resumen ${result.resumen} enviado con ${result.boletas} boleta(s). SUNAT responde en unos minutos: usa "Revisar respuesta".`);
    await refreshElectronicReceiptsApi();
    await refreshSunatStatus();
  } catch (error) {
    uiAlert(error.message);
  } finally {
    sunatOcupado = false;
    renderElectronicReceipts();
  }
}

async function revisarResumenesSunat() {
  if (sunatOcupado) return;
  sunatOcupado = true;
  try {
    const result = await checkSunatSummariesApi();
    const revisados = result.revisados || [];
    if (!revisados.length) uiAlert("No hay resumenes esperando respuesta.");
    else {
      const detalle = revisados.map((item) => {
        if (item.error) return `${item.ticket}: ${item.error}`;
        if (!item.listo) return `${item.ticket}: SUNAT todavía lo está procesando.`;
        return `${item.ticket}: ${item.estado}${item.descripcion ? ` - ${item.descripcion}` : ""}`;
      }).join("\n");
      uiAlert(detalle);
    }
    await refreshElectronicReceiptsApi();
    await refreshSunatStatus();
  } catch (error) {
    uiAlert(error.message);
  } finally {
    sunatOcupado = false;
    renderElectronicReceipts();
  }
}

function numberToSpanish(value) {
  const n = Math.trunc(Number(value) || 0);
  const units = ["CERO", "UNO", "DOS", "TRES", "CUATRO", "CINCO", "SEIS", "SIETE", "OCHO", "NUEVE"];
  const teens = ["DIEZ", "ONCE", "DOCE", "TRECE", "CATORCE", "QUINCE", "DIECISEIS", "DIECISIETE", "DIECIOCHO", "DIECINUEVE"];
  const twenties = ["VEINTE", "VEINTIUNO", "VEINTIDOS", "VEINTITRES", "VEINTICUATRO", "VEINTICINCO", "VEINTISEIS", "VEINTISIETE", "VEINTIOCHO", "VEINTINUEVE"];
  const tens = ["", "", "VEINTE", "TREINTA", "CUARENTA", "CINCUENTA", "SESENTA", "SETENTA", "OCHENTA", "NOVENTA"];
  const hundreds = ["", "CIENTO", "DOSCIENTOS", "TRESCIENTOS", "CUATROCIENTOS", "QUINIENTOS", "SEISCIENTOS", "SETECIENTOS", "OCHOCIENTOS", "NOVECIENTOS"];
  if (n < 10) return units[n];
  if (n < 20) return teens[n - 10];
  if (n < 30) return twenties[n - 20];
  if (n < 100) {
    const rest = n % 10;
    return `${tens[Math.trunc(n / 10)]}${rest ? ` Y ${units[rest]}` : ""}`;
  }
  if (n === 100) return "CIEN";
  if (n < 1000) {
    const rest = n % 100;
    return `${hundreds[Math.trunc(n / 100)]}${rest ? ` ${numberToSpanish(rest)}` : ""}`;
  }
  if (n < 1000000) {
    const thousand = Math.trunc(n / 1000);
    const rest = n % 1000;
    const prefix = thousand === 1 ? "MIL" : `${numberToSpanish(thousand)} MIL`;
    return `${prefix}${rest ? ` ${numberToSpanish(rest)}` : ""}`;
  }
  return String(n);
}

function amountInWords(value) {
  const amount = Number(value) || 0;
  const integer = Math.trunc(amount);
  const cents = Math.round((amount - integer) * 100);
  return `${numberToSpanish(integer)} Y ${String(cents).padStart(2, "0")}/100 SOLES`;
}

function receiptDateSlash(date) {
  const value = String(date || "");
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return formatDate(date);
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function printElectronicReceipt(id) {
  const receipt = state.electronicReceipts.find((item) => item.id === id);
  if (!receipt) return;
  const issuer = state.config;
  const w = window.open("", "_blank");
  if (!w) return;
  const logoUrl = `${location.origin}/assets/logo-cm.png`;
  const isInvoice = receipt.type === "FACTURA";
  const total = Number(receipt.total || 0);
  const unitValue = Number(receipt.unitValue || receipt.total || 0);
  const quantity = Number(receipt.quantity || 1);
  const amountWords = amountInWords(total);
  const receiptMoney = (value) => `S/ ${Number(value || 0).toFixed(2)}`;
  const issuerPlace = `${issuer.issuerDistrict} - ${issuer.issuerProvince} - ${issuer.issuerDepartment}`;
  const title = isInvoice ? "FACTURA ELECTRONICA" : "BOLETA DE VENTA ELECTRONICA";
  const customerDocLabel = isInvoice ? "RUC" : "DNI";
  const detailRows = isInvoice
    ? `<tr>
        <td class="right">${quantity.toFixed(2)}</td>
        <td class="center">UNIDAD</td>
        <td>${escapeHtml(String(receipt.description || "").toUpperCase())}</td>
        <td class="right">${unitValue.toFixed(2)}</td>
      </tr>`
    : `<tr>
        <td class="right">${quantity.toFixed(2)}</td>
        <td class="center">UNIDAD</td>
        <td>${escapeHtml(String(receipt.description || "").toUpperCase())}</td>
        <td class="right">${unitValue.toFixed(2)}</td>
        <td class="right">0.00</td>
        <td class="right">${total.toFixed(2)}</td>
      </tr>`;
  const detailHead = isInvoice
    ? `<tr><th>Cantidad</th><th>Unidad Medida</th><th>Descripcion</th><th>Valor Unitario</th></tr>`
    : `<tr><th>Cantidad</th><th>Unidad<br>Medida</th><th>Descripcion</th><th>Valor Unitario(*)</th><th>Descuento(*)</th><th>Importe de Venta(**)</th></tr>`;
  const totalsBox = isInvoice
    ? `<div class="split">
        <div>
          <p class="free-line">Valor de Venta de Operaciones Gratuitas : <span>S/ 0.00</span></p>
          <p class="amount-text">SON: ${escapeHtml(amountWords)}</p>
        </div>
        <table class="totals"><tbody>
          <tr><td>Sub Total Ventas</td><td>${receiptMoney(total)}</td></tr>
          <tr><td>Anticipos</td><td>S/ 0.00</td></tr>
          <tr><td>Descuentos</td><td>S/ 0.00</td></tr>
          <tr><td>Valor Venta</td><td>${receiptMoney(total)}</td></tr>
          <tr><td>ISC</td><td>S/ 0.00</td></tr>
          <tr><td>IGV</td><td>S/ 0.00</td></tr>
          <tr><td>Otros Cargos</td><td>S/ 0.00</td></tr>
          <tr><td>Otros Tributos</td><td>S/ 0.00</td></tr>
          <tr><td>Monto de redondeo</td><td>S/ 0.00</td></tr>
          <tr><td>Importe Total</td><td>${receiptMoney(total)}</td></tr>
        </tbody></table>
      </div>`
    : `<div class="boleta-lower">
        <div>
          <p>(*) Sin impuestos.<br>(**) Incluye impuestos, de ser Op. Gravada.</p>
          <p class="amount-text">SON: ${escapeHtml(amountWords)}</p>
        </div>
        <div>
          <p class="amount-text right">SON: ${escapeHtml(amountWords)}</p>
          <table class="totals"><tbody>
            <tr><td>Op. Gravada</td><td>S/ 0.00</td></tr>
            <tr><td>Op. Exonerada</td><td>${receiptMoney(total)}</td></tr>
            <tr><td>Op. Inafecta</td><td>S/ 0.00</td></tr>
            <tr><td>ISC</td><td>S/ 0.00</td></tr>
            <tr><td>IGV</td><td>S/ 0.00</td></tr>
            <tr><td>Otros Cargos</td><td>S/ 0.00</td></tr>
            <tr><td>Otros Tributos</td><td>S/ 0.00</td></tr>
            <tr><td>Monto de Redondeo</td><td>S/ 0.00</td></tr>
            <tr class="grand"><td>Importe Total</td><td>${receiptMoney(total)}</td></tr>
          </tbody></table>
        </div>
      </div>`;
  /* La leyenda cambia segun lo que SUNAT ya respondio: mientras no se emita de
     verdad, el papel tiene que decir que es solo un registro interno. */
  const nombreDocumento = isInvoice ? "Factura Electrónica" : "Boleta de Venta Electrónica";
  const estadoSunat = receiptSunatState(receipt);
  let note = `Esta es una representacion interna con formato referencial de ${nombreDocumento}. Pendiente de envio y validacion real en SUNAT.`;
  if (estadoSunat === "ACEPTADO") {
    note = `Representacion impresa de la ${nombreDocumento}. Aceptada por SUNAT; puedes consultarla en su portal.`;
  } else if (estadoSunat === "PENDIENTE" || estadoSunat === "ENVIADO") {
    note = `Representacion impresa de la ${nombreDocumento}. Firmada y declarada a SUNAT en el resumen diario.`;
  }

  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(receiptFullNumber(receipt))}</title>
  <style>
    @page{size:A4;margin:12mm}
    *{box-sizing:border-box}
    body{font-family:Arial,Helvetica,sans-serif;color:#000;margin:0;background:#fff;font-size:11px}
    .actions{position:sticky;top:0;background:#fff;padding:8px 0;text-align:right}
    button{border:1px solid #111;background:#fff;padding:6px 10px;font-weight:700;cursor:pointer}
    .doc{width:100%;max-width:980px;margin:0 auto;border:1px solid #000;padding:4px 6px 0}
    .header{display:grid;grid-template-columns:1fr 340px;gap:14px;align-items:start;border-bottom:1px solid #000;padding:4px 2px 6px}
    .issuer{display:grid;grid-template-columns:62px 1fr;gap:8px;align-items:start;font-size:13px;line-height:1.15}
    .issuer img{width:56px;height:auto;margin-top:3px}
    .issuer strong{font-size:14px}
    .doc-box{border:3px solid #000;text-align:center;font-weight:700;font-size:16px;line-height:1.15;padding:5px 8px}
    .meta{display:grid;grid-template-columns:minmax(420px,1fr) 1fr 150px;gap:8px;padding:7px 2px 6px;font-size:12px;line-height:1.45}
    .meta.boleta-meta{grid-template-columns:1fr}
    .meta .label{display:grid;grid-template-columns:175px 10px minmax(0,1fr)}
    .meta strong{font-weight:700}
    table{width:100%;border-collapse:collapse}
    .items{border:1px solid #000;margin-top:2px;font-size:11.5px}
    th{font-weight:700;text-align:center;border-bottom:1px solid #000;padding:2px 4px}
    td{padding:3px 5px;vertical-align:top}
    .items tbody td{border-top:1px solid #000}
    .center{text-align:center}.right{text-align:right}
    .split{display:grid;grid-template-columns:1fr 500px;gap:8px;min-height:185px;padding:18px 6px 8px}
    .free-line{font-size:12px;margin:0 0 74px 40px}.free-line span{display:inline-block;min-width:180px;border:1px solid #000;padding:2px 4px}
    .amount-text{font-weight:700;font-size:14px;margin:0 0 0 4px}
    .totals{font-size:11.5px}
    .totals td{padding:2px 5px}
    .totals td:first-child{text-align:right;width:64%}
    .totals td:last-child{text-align:right;border:1px solid #000}
    .totals .grand td{font-size:16px;font-weight:700}
    .boleta-lower{display:grid;grid-template-columns:1fr 520px;gap:10px;border-left:1px solid #000;border-right:1px solid #000;border-bottom:1px solid #000;min-height:230px;padding:18px 8px 8px;font-size:11.5px}
    .boleta-lower .amount-text{margin-top:80px}
    .note{border:1px solid #000;border-top:0;text-align:center;font-style:italic;font-size:14px;line-height:1.25;padding:8px 18px}
    @media print{.actions{display:none}.doc{max-width:none}.note{font-size:13px}}
  </style></head><body>
    <div class="actions"><button onclick="window.print()">Imprimir / guardar PDF</button></div>
    <div class="doc">
      <div class="header">
        <div class="issuer">
          <img src="${escapeHtml(logoUrl)}" alt="Logo CM">
          <div>
            <strong>${escapeHtml(issuer.issuerTradeName || "C.O CM ODONTOLOGIA ESTETICA")}</strong><br>
            <strong>${escapeHtml(issuer.issuerLegalName || "")}</strong><br>
            ${escapeHtml(issuer.issuerAddress || "")}<br>
            ${escapeHtml(issuerPlace)}
          </div>
        </div>
        <div class="doc-box">${title}<br>RUC: ${escapeHtml(issuer.issuerRuc || "")}<br>${escapeHtml(receiptFullNumber(receipt))}</div>
      </div>
      <div class="meta ${isInvoice ? "invoice-meta" : "boleta-meta"}">
        <div>
          ${isInvoice ? "" : `<div class="label"><span>Fecha de Vencimiento</span><span>:</span><strong></strong></div>`}
          <div class="label"><span>Fecha de Emisión</span><span>:</span><strong>${receiptDateSlash(receipt.issueDate)}</strong></div>
          <div class="label"><span>Señor(es)</span><span>:</span><strong>${escapeHtml(String(receipt.customerName || "").toUpperCase())}</strong></div>
          <div class="label"><span>${customerDocLabel}</span><span>:</span><strong>${escapeHtml(receipt.customerDoc || "")}</strong></div>
          ${isInvoice ? `<div class="label"><span>Establecimiento del Emisor</span><span>:</span><strong>${escapeHtml(issuer.issuerAddress || "")}<br>${escapeHtml(issuerPlace)}</strong></div>` : ""}
          <div class="label"><span>Tipo de Moneda</span><span>:</span><strong>SOLES</strong></div>
          <div class="label"><span>Observacion</span><span>:</span><strong></strong></div>
        </div>
        ${isInvoice ? `<div>${receipt.customerAddress ? `<strong>${escapeHtml(String(receipt.customerAddress).toUpperCase())}</strong>` : ""}</div><div>Forma de pago: Contado</div>` : ""}
      </div>
      <table class="items">
        <thead>${detailHead}</thead>
        <tbody>${detailRows}</tbody>
      </table>
      ${!isInvoice ? `<table class="totals" style="width:360px;margin:8px 12px 0 auto"><tbody><tr><td>Otros Cargos</td><td>S/ 0.00</td></tr><tr><td>Otros Tributos</td><td>S/ 0.00</td></tr><tr><td>Importe Total</td><td>${receiptMoney(total)}</td></tr></tbody></table>` : ""}
      ${totalsBox}
    </div>
    <div class="doc" style="border-top:0;padding:0"><div class="note">${note}</div></div>
  </body></html>`);
  w.document.close();
}

function openPaymentReceiptPrompt(context) {
  pendingPaymentContext = context;
  // de quien es y cuanto: se confirma lo que se va a guardar antes de elegir
  const resumen = $("#receiptPromptResumen");
  const pago = context?.payment;
  if (resumen) resumen.textContent = pago
    ? [nombreDelPagador(pago), money(pago.amount), String(paymentMethodLabel(pago) || "").toLowerCase().replace(/^./, (letra) => letra.toUpperCase())].filter(Boolean).join(" · ")
    : "";
  $("#receiptPromptDialog")?.showModal();
}

function setupReceiptIssueForm() {
  const context = pendingPaymentContext;
  const form = $("#receiptIssueForm");
  if (!context || !form) return;
  const patient = patientById(context.payment.patientId);
  form.reset();
  form.elements.namedItem("type").value = "BOLETA";
  form.elements.namedItem("customerDoc").placeholder = "DNI";
  form.elements.namedItem("customerDoc").value = patient?.dni || "";
  // sin paciente, la boleta sale a clientes varios
  form.elements.namedItem("customerName").value = patient?.name || (esPagoDeMostrador(context.payment) ? "CLIENTES VARIOS" : "");
  form.elements.namedItem("customerAddress").value = "";
  /* Vacio a proposito, con lo que saldria en gris: asi no hay que borrar lo
     puesto para escribir otra cosa, y quien no lo toca obtiene lo de siempre. */
  form.elements.namedItem("description").placeholder = descripcionPorDefecto(context.payment);
  $("#receiptAddressLabel").hidden = true;
  $("#receiptLookupHint").textContent = "Boleta: busca primero en pacientes registrados.";
}

function applyReceiptTypeUI() {
  const form = $("#receiptIssueForm");
  if (!form) return;
  const typeField = form.elements.namedItem("type");
  const docField = form.elements.namedItem("customerDoc");
  const nameField = form.elements.namedItem("customerName");
  const addressField = form.elements.namedItem("customerAddress");
  const isInvoice = typeField.value === "FACTURA";
  docField.placeholder = isInvoice ? "RUC" : "DNI";
  $("#receiptAddressLabel").hidden = !isInvoice;
  $("#receiptLookupHint").textContent = isInvoice ? "Factura: consulta RUC o completa manualmente." : "Boleta: busca primero en pacientes registrados.";
  if (isInvoice) {
    docField.value = "";
    nameField.value = "";
    addressField.value = "";
    ponerRucDelPaciente();
  } else {
    const patient = patientById(pendingPaymentContext?.payment?.patientId);
    docField.value = patient?.dni || "";
    nameField.value = patient?.name || (esPagoDeMostrador(pendingPaymentContext?.payment) ? "CLIENTES VARIOS" : "");
    addressField.value = "";
  }
}

/* Al pasar a factura el campo quedaba vacio: habia que escribir los once
   digitos del RUC de memoria, con el paciente esperando. El proveedor ya nos
   dice el RUC de persona natural del titular del DNI, asi que se pide y se
   pone solo; de ahi la razon social la completa la consulta de siempre. Si no
   lo trae, el campo se queda vacio y se escribe a mano, como antes. */
let ultimoDniParaRuc = "";
async function ponerRucDelPaciente() {
  const form = $("#receiptIssueForm");
  const paciente = patientById(pendingPaymentContext?.payment?.patientId);
  const dni = onlyDigits(paciente?.dni || "");
  if (!form || !/^\d{8}$/.test(dni) || !API_ENABLED || !apiToken) return;
  if (ultimoDniParaRuc === dni) return;   // la consulta se paga por uso
  ultimoDniParaRuc = dni;
  const hint = $("#receiptLookupHint");
  if (hint) hint.textContent = "Buscando el RUC del paciente…";
  let payload;
  try {
    payload = await lookupExternalDni(dni);
  } catch (error) {
    if (hint) hint.textContent = "Factura: consulta RUC o completa manualmente.";
    return;
  }
  // pudo volver a boleta mientras se esperaba la respuesta
  if (form.elements.namedItem("type").value !== "FACTURA") return;
  if (!/^\d{11}$/.test(String(payload?.ruc || ""))) {
    if (hint) hint.textContent = "Ese DNI no tiene RUC. Escribe el de la empresa.";
    return;
  }
  form.elements.namedItem("customerDoc").value = payload.ruc;
  await lookupReceiptDocument();
}

async function lookupReceiptDocument() {
  const form = $("#receiptIssueForm");
  const hint = $("#receiptLookupHint");
  if (!form) return;
  const type = form.elements.namedItem("type").value;
  const docField = form.elements.namedItem("customerDoc");
  const nameField = form.elements.namedItem("customerName");
  const addressField = form.elements.namedItem("customerAddress");
  const doc = onlyDigits(docField.value);
  docField.value = doc;
  if (type === "BOLETA") {
    if (!/^\d{8}$/.test(doc)) {
      if (hint) hint.textContent = "El DNI debe tener 8 dígitos.";
      return;
    }
    const patient = state.patients.find((item) => String(item.dni || "").trim() === doc);
    if (patient) {
      nameField.value = patient.name || "";
      if (hint) hint.textContent = "Paciente encontrado en la base interna.";
      return;
    }
    if (!API_ENABLED || !apiToken) {
      if (hint) hint.textContent = "DNI no encontrado internamente. Completa el nombre manualmente.";
      return;
    }
    if (hint) hint.textContent = "Buscando DNI...";
    try {
      const payload = await lookupExternalDni(doc);
      if (payload?.name) {
        nameField.value = payload.name;
        if (hint) hint.textContent = "Nombre encontrado por DNI.";
      } else if (hint) {
        hint.textContent = "No se encontró el DNI. Completa el nombre manualmente.";
      }
    } catch (error) {
      if (hint) hint.textContent = error.message || "No se pudo consultar DNI. Completa manualmente.";
    }
    return;
  }
  if (!/^\d{11}$/.test(doc)) {
    if (hint) hint.textContent = "El RUC debe tener 11 dígitos.";
    return;
  }
  if (doc === state.config.issuerRuc) {
    nameField.value = state.config.issuerLegalName;
    addressField.value = `${state.config.issuerAddress}, ${state.config.issuerDistrict} - ${state.config.issuerProvince} - ${state.config.issuerDepartment}`;
    if (hint) hint.textContent = "Datos encontrados en la ficha RUC cargada.";
    return;
  }
  if (!API_ENABLED || !apiToken) {
    if (hint) hint.textContent = "Completa razón social y dirección fiscal manualmente.";
    return;
  }
  if (hint) hint.textContent = "Consultando RUC...";
  try {
    const payload = await lookupExternalRuc(doc);
    if (payload?.razonSocial) nameField.value = payload.razonSocial;
    if (payload?.direccionFiscal) addressField.value = payload.direccionFiscal;
    if (hint) {
      hint.textContent = payload?.razonSocial
        ? "Datos encontrados por RUC."
        : "No se encontró el RUC. Completa los datos manualmente.";
    }
  } catch (error) {
    if (hint) hint.textContent = error.message || "No se pudo consultar RUC. Completa manualmente.";
  }
}

// la foto que trajo la ultima consulta del DNI, hasta que se guarde el paciente
let fotoDelDniConsultado = null;

async function lookupPatientDni() {
  const form = $("#patientForm");
  const hint = $("#patientDniLookupHint");
  const button = $("#lookupPatientDniBtn");
  if (!form) return;
  const dniField = form.elements.namedItem("dni");
  const nameField = form.elements.namedItem("name");
  const phoneField = form.elements.namedItem("phone");
  const birthDateField = form.elements.namedItem("birthDate");
  const doctorField = form.elements.namedItem("doctor");
  const treatmentField = form.elements.namedItem("mainTreatment");
  const currentId = form.elements.namedItem("id")?.value || "";
  const dni = onlyDigits(dniField.value);
  dniField.value = dni;
  if (!/^\d{8}$/.test(dni)) {
    if (hint) hint.textContent = "El DNI debe tener 8 dígitos.";
    return;
  }
  const existingPatient = state.patients.find((patient) => String(patient.dni || "").trim() === dni && patient.id !== currentId);
  if (existingPatient) {
    nameField.value = existingPatient.name || "";
    if (phoneField && existingPatient.phone) phoneField.value = existingPatient.phone;
    if (birthDateField && existingPatient.birthDate) birthDateField.value = existingPatient.birthDate;
    if (doctorField && existingPatient.doctor) doctorField.value = existingPatient.doctor;
    if (treatmentField && existingPatient.mainTreatment) treatmentField.value = existingPatient.mainTreatment;
    if (hint) hint.textContent = "Paciente encontrado en la base interna.";
    return;
  }
  if (!API_ENABLED || !apiToken) {
    if (hint) hint.textContent = "Completa los datos manualmente.";
    return;
  }
  if (button) {
    button.disabled = true;
    button.textContent = "Buscando...";
  }
  if (hint) hint.textContent = "Buscando DNI...";
  try {
    const payload = await lookupExternalDni(dni);
    if (payload?.name) {
      nameField.value = payload.name;
      /* Solo se llena lo vacio: lo que ya escribio recepcion manda. DevEx trae
         domicilio y procedencia; CODART ademas nacimiento, sexo, estado civil,
         instruccion y la foto del DNI. */
      for (const campo of ["address", "origin", "birthPlace", "birthDate", "maritalStatus", "education"]) {
        const field = form.elements.namedItem(campo);
        if (field && payload[campo] && !String(field.value || "").trim()) field.value = payload[campo];
      }
      const radios = [...form.querySelectorAll('input[name="sexo"]')];
      if (payload.sexo && !radios.some((radio) => radio.checked)) {
        radios.forEach((radio) => { radio.checked = radio.value === payload.sexo; });
      }
      // la fecha puesta a mano no avisa: sin esto un menor no abria su representante
      if (payload.birthDate) birthDateField?.dispatchEvent(new Event("change", { bubbles: true }));
      // la foto espera al guardado, junto a su DNI para no pegarsela a otro
      fotoDelDniConsultado = payload.foto ? { dni, foto: payload.foto } : null;
      if (hint) hint.textContent = "Datos encontrados por DNI. Revísalos y completa el celular.";
    } else if (hint) {
      hint.textContent = "No se encontró el DNI. Completa los datos manualmente.";
    }
  } catch (error) {
    if (hint) hint.textContent = error.message || "No se pudo consultar DNI. Completa manualmente.";
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Buscar DNI";
    }
  }
}

// el ultimo DNI que se consulto, para no preguntar dos veces por lo mismo
let ultimoDniDelRepresentante = "";

/* Poner el valor a mano no avisa a nadie: sin este aviso, el nombre traido por
   la consulta no se copiaba al contacto de emergencia. */
function avisarDelRepresentante(campo) {
  campo.dispatchEvent(new Event("input", { bubbles: true }));
}

/* El representante legal tambien se busca por su DNI, igual que el paciente:
   quien lo atiende ya escribio ocho numeros, no tiene por que escribir ademas
   el nombre. Primero se mira en la base del consultorio -la madre suele ser
   paciente tambien, y ahi esta su celular- y solo si no esta se consulta
   afuera. Un nombre ya escrito no se pisa: en recepcion se corrigen tildes y
   el orden de los apellidos, y perder esa correccion molesta mas que ayuda. */
async function buscarNombreDelRepresentante() {
  const form = $("#patientForm");
  const hint = $("#guardianDniHint");
  const dniField = form?.elements?.guardianDni;
  const nameField = form?.elements?.guardianName;
  const phoneField = form?.elements?.guardianPhone;
  if (!dniField || !nameField) return;
  const dni = onlyDigits(dniField.value);
  if (dniField.value !== dni) dniField.value = dni;
  if (dni.length !== 8 || dni === ultimoDniDelRepresentante) return;
  if (String(nameField.value || "").trim()) return;
  ultimoDniDelRepresentante = dni;

  const yaEsPaciente = state.patients.find((patient) => String(patient.dni || "").trim() === dni);
  if (yaEsPaciente) {
    nameField.value = yaEsPaciente.name || "";
    if (phoneField && !String(phoneField.value || "").trim() && yaEsPaciente.phone) {
      phoneField.value = yaEsPaciente.phone;
    }
    if (hint) hint.textContent = "Encontrado en la base del consultorio.";
    avisarDelRepresentante(nameField);
    return;
  }
  if (!API_ENABLED || !apiToken) {
    if (hint) hint.textContent = "";
    ultimoDniDelRepresentante = "";
    return;
  }
  if (hint) hint.textContent = "Buscando el nombre...";
  try {
    const encontrado = await lookupExternalDni(dni);
    if (encontrado?.name && !String(nameField.value || "").trim()) {
      nameField.value = encontrado.name;
      // el domicilio del representante tambien sale de la consulta, solo si esta vacio (2026-10-23)
      const domicilio = form.elements.guardianAddress;
      if (domicilio && encontrado.address && !String(domicilio.value || "").trim()) domicilio.value = encontrado.address;
      if (hint) hint.textContent = "Nombre encontrado por DNI. Revísalo antes de guardar.";
      avisarDelRepresentante(nameField);
    } else if (hint) {
      hint.textContent = "No se encontró el DNI. Escribe el nombre a mano.";
    }
  } catch (error) {
    // el registro no se detiene por esto: se avisa y se sigue a mano
    if (hint) hint.textContent = error.message || "No se pudo consultar. Escribe el nombre a mano.";
    ultimoDniDelRepresentante = "";
  }
}


async function completePendingPayment(receiptValues = null) {
  const context = pendingPaymentContext;
  if (!context) return;
  const { payment, form, restorePaymentButton } = context;
  const optimisticSave = !receiptValues;
  const appointment = payment.appointmentId && state.config.enableAgendaPayments !== false
    ? state.appointments.find((item) => item.id === payment.appointmentId)
    : null;
  const previousAppointmentStatus = appointment?.status || "";
  const finishPaymentUi = () => {
    if (forcedPaymentHistoryId === payment.historyId) forcedPaymentHistoryId = "";
    // se lee antes de limpiar el formulario, que lo borra
    const volverA = volverAlCobro;
    form.reset();
    selectedProductSaleItems = [];
    serviciosExtra = [];
    renderPaymentProductSummary();
    renderServiciosExtra();
    form.date.value = operatingDate();
    pendingPaymentContext = null;
    $("#receiptPromptDialog")?.close("ok");
    $("#receiptIssueDialog")?.close("ok");
    if (currentView === "pagos") renderPayments();
    else render();
    /* Se cobro una deuda desde el aviso mientras se iba a cobrar la cita del
       paciente: el formulario vuelve a esa cita, que sigue sin cobrar, en vez
       de quedarse en el primero de la agenda. No se avisa otra vez de lo que
       aun deba: lo acaban de ver. */
    if (volverA && payment.historyId && appointmentFromPaymentSelection(volverA)?.patientId === payment.patientId) {
      const lista = form.patientId;
      if (lista && [...lista.options].some((option) => option.value === volverA)) {
        lista.value = volverA;
        deudaAvisadaPara = volverA;
        renderTreatmentPaymentOptions();
      }
    }
    restorePaymentButton();
  };
  const applyPaymentLocally = () => {
    upsert(state.payments, payment);
    if (!API_ENABLED && Array.isArray(payment.productItems)) {
      state.inventoryMovements = state.inventoryMovements.filter((movement) => movement.paymentId !== payment.id);
      payment.productItems.forEach((item) => {
        const product = inventoryProductById(item.productId);
        if (!product) return;
        const quantity = Number(item.quantity || 0);
        product.stock = Math.max(0, Number(product.stock || 0) - quantity);
        state.inventoryMovements.unshift({
          id: uid("mov"),
          productId: product.id,
          date: payment.date,
          type: "VENTA",
          quantity,
          unitPrice: Number(item.price || product.price || 0),
          total: quantity * Number(item.price || product.price || 0),
          detail: `Venta en pago ${payment.id}`,
          paymentId: payment.id,
          createdAt: new Date().toISOString()
        });
      });
    }
    if (appointment) {
      appointment.status = "ATENDIDA";
      addLocalAuditEvent(
        "APPOINTMENT_ATTENDED",
        `Marco atendida desde pago: ${patientById(appointment.patientId)?.name || "Paciente"} ${appointment.date} ${appointment.time}`,
        appointment.patientId
      );
    }
    if (!API_ENABLED) saveState();
  };
  if (optimisticSave) {
    applyPaymentLocally();
    finishPaymentUi();
  }
  try {
    await savePaymentApi(payment);
    if (receiptValues) {
      const receipt = buildElectronicReceiptFromPayment(payment, receiptValues);
      if (receipt) {
        await saveElectronicReceiptApi(receipt);
        upsert(state.electronicReceipts, receipt);
        /* El numero va en su propio campo. Antes se escribia sobre receipt,
           que es donde la persona anota que se le hizo al paciente: emitir el
           comprobante le borraba la nota y nadie se enteraba hasta buscarla. */
        payment.comprobante = receiptFullNumber(receipt);
        await savePaymentApi(payment);
        await enviarComprobanteASunat(receipt, { avisar: true });
      }
    }
    if (!optimisticSave) applyPaymentLocally();
  } catch (error) {
    if (optimisticSave) {
      state.payments = state.payments.filter((item) => item.id !== payment.id);
      if (appointment) appointment.status = previousAppointmentStatus;
      if (!API_ENABLED) saveState();
      render();
    }
    uiAlert(error.message);
    restorePaymentButton();
    return;
  }
  if (!optimisticSave) finishPaymentUi();
}

/* Lo que el paciente ya fue abonando, debajo de su nombre. Sin esto, la fila
   solo decia cuanto falta: quien no registro el cobro no tenia como saber si
   ese dinero entro, ni quien lo recibio. Cada abono es un pago de la caja de
   su dia, asi que la caja de ese dia tiene que cuadrar con esto. */
function abonosDeLaCuenta(historyId) {
  const abonos = state.payments
    .filter((pago) => pago.historyId === historyId)
    .slice()
    .sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
  if (!abonos.length) return "";
  return abonos.map((pago) => `<br><span class="muted">${esDescuentoDeTratamiento(pago) ? `Se descontó ${money(pago.descontado)} del tratamiento` : `Abonó ${money(pago.amount)}`} el ${escapeHtml(formatDate(pago.date))}${pago.registeredBy ? ` — ${escapeHtml(pago.registeredBy)}` : ""}</span>`).join("");
}

function renderReceivables() {
  const table = $("#receivablesTable");
  if (!table) return;
  const form = $("#manualReceivableForm");
  if (form) {
    if (form.creditDueDate && !form.creditDueDate.value) form.creditDueDate.value = todayISO();
    if (form.attentionDate && !form.attentionDate.value) form.attentionDate.value = todayISO();
  }
  const rows = receivableEntries();
  const today = todayISO();
  $("#receivablesTotal").textContent = money(rows.reduce((sum, item) => sum + item.balance, 0));
  $("#receivablesOverdue").textContent = rows.filter((item) => item.dueDate && item.dueDate < today).length;
  $("#receivablesToday").textContent = rows.filter((item) => item.dueDate === today).length;
  table.innerHTML = rows.map(({ entry, patient, balance, dueDate }) => {
    const status = dueDate < today ? "VENCIDO" : dueDate === today ? "COBRAR HOY" : "PROGRAMADO";
    const text = `Hola ${patient?.name || ""}, le saludamos de ${state.config.clinicName}. Le recordamos su pago pendiente de ${money(balance)} para el ${formatDate(dueDate)}.`;
    const wa = `https://wa.me/51${patient?.phone || ""}?text=${encodeURIComponent(text)}`;
    return `<tr>
      <td>${formatDate(dueDate)}</td>
      <td><strong>${escapeHtml(patient?.name || "")}</strong><br><span class="muted">${escapeHtml(entry.creditNote || entry.reason || "")}</span>${abonosDeLaCuenta(entry.id)}</td>
      <td>${escapeHtml(patient?.phone || "")}</td>
      <td>${escapeHtml(entry.attendedBy || patient?.doctor || "")}</td>
      <td><strong>${money(balance)}</strong></td>
      <td><span class="status ${status === "VENCIDO" ? "danger" : status === "COBRAR HOY" ? "warn" : ""}">${status}</span>${canEditReceivableAmount() ? `<button class="inline-edit-btn" data-edit-receivable="${entry.id}" title="Editar monto">Editar</button>` : ""}</td>
      <td class="row-actions">
        <a class="small-btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>
        ${canManagePayments() ? `<button class="small-btn" data-pay-history="${entry.id}">Registrar pago</button>` : ""}
        ${canEditReceivableAmount() ? `<button class="small-btn danger-btn" data-void-receivable="${entry.id}" title="Anular esta deuda">Anular</button>` : ""}
      </td>
    </tr>`;
  }).join("") || `<tr><td colspan="7">No hay cuentas por cobrar pendientes.</td></tr>`;
}

const CLASE_MOTIVO = {
  "CONTROL VENCIDO": "danger",
  "NO VINO Y NO REPROGRAMO": "danger",
  "SIN PROXIMA CITA": "warn",
  "NUNCA VINO": "",
};

/* La lista la calcula el servidor: el navegador solo recibe las citas de los
   proximos dias, y sin el historial completo un paciente atendido hace meses
   parecia no haber venido nunca. */
let patientsToCall = [];

async function refreshPatientsToCall() {
  if (!API_ENABLED || !apiToken) return;
  try {
    const result = await apiFetch("/api/patients-to-call");
    patientsToCall = result.patientsToCall || [];
  } catch (error) {
    patientsToCall = [];
  }
}

function renderPatientsToCall() {
  const table = $("#patientsToCallTable");
  if (!table) return;
  const contador = $("#toCallCount");
  if (contador) contador.textContent = `${patientsToCall.length} pendientes`;

  table.innerHTML = patientsToCall.map((fila) => {
    const wa = whatsappPhone(fila.phone);
    const mensaje = `Hola ${fila.name}, le saludamos de ${state.config.clinicName}. Queríamos saber cómo se encuentra y coordinar su próxima cita.`;
    const llamada = fila.contactDate
      ? `${formatDate(fila.contactDate)}<br><span class="muted">${escapeHtml(RESULTADOS_LLAMADA[fila.contactResult] || fila.contactResult || "")}</span>`
      : `<span class="muted">Sin registro</span>`;
    return `<tr>
      <td><span class="status ${CLASE_MOTIVO[fila.motivo] ?? ""}">${escapeHtml(fila.motivo)}</span>
        <br><span class="muted">${fila.dias ?? "-"} días</span></td>
      <td><strong>${escapeHtml(fila.name)}</strong><br><span class="muted">${escapeHtml(fila.mainTreatment || "")}</span></td>
      <td>${escapeHtml(fila.phone || "-")}</td>
      <td>${fila.ultimaAtencion ? formatDate(fila.ultimaAtencion) : "<span class='muted'>Nunca</span>"}</td>
      <td>${llamada}</td>
      <td class="row-actions">
        ${wa ? `<a class="small-btn" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(mensaje)}">WhatsApp</a>` : ""}
        <button class="small-btn" type="button" data-call-patient="${fila.id}">Registrar llamada</button>
      </td>
    </tr>`;
  }).join("") || `<tr><td colspan="6">No hay pacientes pendientes de llamar.</td></tr>`;
}

async function registrarLlamada(patientId) {
  const patient = patientById(patientId);
  if (!patient) return;
  const opciones = Object.entries(RESULTADOS_LLAMADA)
    .map(([clave, texto], indice) => `${indice + 1}. ${texto}`)
    .join("\n");
  const eleccion = (await uiPrompt(`Llamada a ${patient.name}\n\n${opciones}\n\nEscribe el número:`, "1"));
  if (!eleccion) return;
  const claves = Object.keys(RESULTADOS_LLAMADA);
  const result = claves[Number(eleccion) - 1];
  if (!result) return uiAlert("Opción no válida.");

  const cuerpo = { patientId, result, note: "" };
  if (result === "VOLVERA") {
    const fecha = (await uiPrompt("Para cuando quedo? (AAAA-MM-DD)", addDaysISO(todayISO(), 14)));
    if (!fecha) return;
    if (!validISODate(fecha) || fecha <= todayISO()) return uiAlert("Fecha no válida.");
    cuerpo.snoozeUntil = fecha;
  }
  cuerpo.note = (await uiPrompt("Comentario (opcional):", "")) || "";

  try {
    await apiFetch("/api/patient-contact", { method: "POST", body: JSON.stringify(cuerpo) });
  } catch (error) {
    return uiAlert(error.message);
  }
  await refreshPatientsToCall();
  renderPatientsToCall();
}

function renderAppointmentFollowUps() {
  const table = $("#appointmentFollowUpsTable");
  if (!table) return;
  const rows = appointmentFollowUps();
  const count = $("#followUpCount");
  if (count) count.textContent = `${rows.length} pendientes`;
  table.innerHTML = rows.map((appointment) => {
    const patient = patientById(appointment.patientId);
    const waPhone = whatsappPhone(patient?.phone);
    const message = `Hola ${patient?.name || ""}, le saludamos de ${state.config.clinicName}. Tenemos pendiente reprogramar su cita dental. Podemos ayudarle con una nueva fecha.`;
    const wa = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
    /* El pedido que llego por WhatsApp se lee distinto: lo que escribio el
       paciente va en la columna del comentario, y «Cerrar» no da de baja a
       nadie -solo dice que ya se le llamo-, por eso se llama «Atendido». */
    const pideWa = pideReprogramarPorWhatsapp(appointment);
    const dicho = appointment.whatsapp?.respuestaTexto || "";
    const comentario = pideWa
      ? (dicho && dicho.toLowerCase() !== "reprogramar" ? `Escribió: ${dicho}` : "Tocó el botón Reprogramar del recordatorio")
      : (appointment.followUpComment || appointment.notes || "");
    const etiqueta = followUpLabel(appointment);
    return `<tr class="${followUpClass(appointment)}">
      <td>${formatDate(appointment.date)}<br><span class="muted">${agendaTimeLabel(appointment.time)} | ${escapeHtml(appointment.unit || "")}</span></td>
      <td><strong>${escapeHtml(patient?.name || "Paciente")}</strong><br><span class="muted">${escapeHtml(appointment.service || "")}</span></td>
      <td>${escapeHtml(patient?.phone || "-")}</td>
      <td><span class="status ${etiqueta === "REPROG." || pideWa ? "warn" : "danger"}">${escapeHtml(etiqueta)}</span></td>
      <td>${escapeHtml(followUpNextText(appointment))}</td>
      <td>${escapeHtml(comentario)}</td>
      <td class="followup-acciones">
        ${canManageAppointments() ? `<button class="small-btn" data-followup-reschedule="${appointment.id}">Reprogramar</button>` : ""}
        ${waPhone ? `<a class="small-btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
        ${canManageAppointments() ? `<button class="small-btn ${pideWa ? "" : "danger-btn"}" data-followup-close="${appointment.id}">${pideWa ? "Atendido" : "Cerrar"}</button>` : ""}
      </td>
    </tr>`;
  }).join("") || `<tr><td colspan="7">No hay citas en seguimiento.</td></tr>`;
}

function renderCashBox(cashDate = cashViewDate()) {
  const session = cashSessionForDate(cashDate);
  const isOpen = Boolean(session && !session.closedAt);
  const suggestedOpening = pettyCashAmount(cashDate);
  const openingInput = $("#openingCash");
  if (!session && openingInput && document.activeElement !== openingInput) openingInput.value = suggestedOpening || "";
  const opening = Number(session?.openingCash ?? openingInput?.value ?? suggestedOpening ?? 0);
  const income = visibleIncomeForCashView(cashDate);
  const expenses = visibleCashAffectingExpenseTotalForView(cashDate);
  const cashIncome = visibleIncomeByMethodsForCashView(cashDate, ["EFECTIVO"]);
  const walletIncome = visibleIncomeByMethodsForCashView(cashDate, ["YAPE", "PLIN"]);
  const bankIncome = visibleIncomeByMethodsForCashView(cashDate, ["TARJETA", "TRANSFERENCIA"]);
  const cashNet = opening + cashIncome - visibleExpenseByMethodsForCashView(cashDate, ["EFECTIVO"]);
  const walletNet = walletIncome - visibleExpenseByMethodsForCashView(cashDate, ["YAPE", "PLIN"]);
  const bankNet = bankIncome - visibleExpenseByMethodsForCashView(cashDate, ["TARJETA", "TRANSFERENCIA"]);
  const expected = opening + income - expenses;
  $("#cashStatus").textContent = isOpen ? "ABIERTA" : session?.closedAt ? "CERRADA" : "SIN APERTURA";
  $("#cashOpeningLabel").textContent = money(opening);
  $("#cashIncomeLabel").textContent = money(income);
  $("#cashExpenseLabel").textContent = money(expenses);
  $("#cashExpectedLabel").textContent = money(expected);
  $("#cashMethodCash").textContent = money(cashNet);
  $("#cashMethodWallet").textContent = money(walletNet);
  $("#cashMethodBank").textContent = money(bankNet);
  if (session && openingInput) openingInput.value = opening;
  if (openingInput) {
    openingInput.readOnly = true;
    openingInput.title = "La caja chica se modifica desde Caja general.";
  }
  const closingInput = $("#closingCash");
  if (session?.closedAt && closingInput && document.activeElement !== closingInput) closingInput.value = Number(session.closingCash || 0);
  const counted = Number(closingInput?.value || session?.closingCash || 0);
  $("#cashDifference").value = counted ? (counted - expected).toFixed(2) : "";
  toggleCashLockedState(isOpen && cashDate === operatingDate());
}

function renderExpenses(cashDate = cashViewDate()) {
  const expensesTable = $("#expensesTable");
  const expensesHeader = expensesTable?.closest("table")?.querySelector("thead tr");
  if (expensesHeader) {
    expensesHeader.innerHTML = `
      <th>Detalle</th>
      <th>En qué se fue</th>
      <th>Método</th>
      <th>Origen</th>
      <th>Monto</th>
      ${isAdmin() ? "<th>Accion</th>" : ""}
    `;
  }
  const sourceLabel = (expense) => {
    if (isUtilityContribution(expense)) return "A utilidad";
    if (expense.source === "UTILIDAD") return "Utilidad";
    if (expense.source === "CAJA_GENERAL") return "Caja general";
    if (expense.source === "CAJA_CHICA") return "Caja chica";
    if (expense.source === "INGRESO_DEL_DIA") return "Caja del día";
    return expense.source || "";
  };
  const rows = visibleExpensesForCashView(cashDate)
    .filter((expense) => !expenseBelongsToGeneralCashView(expense))
    .map((expense) => `<tr>
    <td>${escapeHtml(expense.detail)}<br><span class="muted">${escapeHtml(expense.receipt || "")}</span></td>
    <td>${celdaDelTipoDeGasto(expense)}</td>
    <td>${escapeHtml(expense.method)}</td>
    <td>${escapeHtml(sourceLabel(expense))}</td>
    <td><strong>${money(expense.amount)}</strong></td>
    ${isAdmin() ? `<td class="row-actions"><button class="small-btn danger-btn" data-delete-expense="${expense.id}">Eliminar</button></td>` : ""}
  </tr>`);
  expensesTable.innerHTML = rows.join("") || `<tr><td colspan="${isAdmin() ? 6 : 5}">No hay egresos registrados en esta fecha.</td></tr>`;
}

function toggleCashLockedState(isOpen) {
  const paymentForm = $("#paymentForm");
  if (paymentForm) {
    $$("input, select, textarea, button", paymentForm).forEach((control) => {
      if (control.type !== "button") control.disabled = !isOpen;
    });
  }
  const openExpenseBtn = $("#openExpenseBtn");
  if (openExpenseBtn) {
    openExpenseBtn.disabled = !isOpen || !canManageExpenses();
    openExpenseBtn.hidden = !canManageExpenses();
  }
  const openCashBtn = $("#openCashBtn");
  const closeCashBtn = $("#closeCashBtn");
  if (openCashBtn) openCashBtn.disabled = !canManageCash();
  if (closeCashBtn) closeCashBtn.disabled = !isOpen || !canManageCash();
  /* Se reabre la ultima caja cerrada. Si es la de hoy, «Abrir caja del día»
     se quita de delante: abrir otra no cabe. Si es de un dia anterior, salen
     los dos botones: reabrir esa, o abrir la de hoy; el de reabrir dice de que
     dia es. A quien no puede reabrir -recepcion-, con la de hoy cerrada el
     boton de abrir le queda apagado hasta manana. */
  const reopenCashBtn = $("#reopenCashBtn");
  const hoy = todayISO();
  const reabrible = puedeReabrirCaja() ? cajaQueSePuedeReabrir() : null;
  const reabribleDeHoy = Boolean(reabrible && reabrible.date === hoy);
  const seReabreAqui = Boolean(reabrible && (reabrible.date === cashViewDate() || cashViewDate() === hoy));
  if (reopenCashBtn) {
    reopenCashBtn.hidden = !seReabreAqui;
    reopenCashBtn.textContent = reabrible && !reabribleDeHoy ? `Reabrir caja del ${formatDate(reabrible.date)}` : "Reabrir caja";
  }
  if (openCashBtn) openCashBtn.hidden = seReabreAqui && reabribleDeHoy;
  const cerradaHoy = Boolean(cajaDeHoyCerrada());
  if (openCashBtn && cerradaHoy) openCashBtn.disabled = true;
  const lockedMessage = $("#cashLockedMessage");
  if (lockedMessage) {
    lockedMessage.hidden = isOpen;
    lockedMessage.textContent = seReabreAqui && reabribleDeHoy
      ? "La caja de hoy ya se cerró. Si faltó anotar algo, usa «Reabrir caja»."
      : cerradaHoy
        ? (puedeReabrirCaja()
          ? "La caja de hoy ya se cerró. Si faltó anotar algo, vuelve a la fecha de hoy y usa «Reabrir caja»."
          : "La caja de hoy ya se cerró. Solo el administrador o el doctor pueden reabrirla.")
        : "Primero abre la caja del día para registrar pagos o egresos.";
  }
}

function renderCampaigns() {
  const inactivePatients = state.patients.filter((patient) => patientStatus(patient) === "INACTIVO" || patientDebt(patient.id) > 0);
  $("#campaignList").innerHTML = inactivePatients.map((patient) => {
    const debt = patientDebt(patient.id);
    const text = debt > 0
      ? `Hola ${patient.name}, le saludamos de ${state.config.clinicName}. Tiene un saldo pendiente de ${money(debt)}. Podemos ayudarle a regularizarlo.`
      : `Hola ${patient.name}, le saludamos de ${state.config.clinicName}. Queremos recordarle que puede agendar su control dental.`;
    const wa = `https://wa.me/51${patient.phone}?text=${encodeURIComponent(text)}`;
    return `<article class="campaign-card">
      <div class="card-title">
        <strong>${escapeHtml(patient.name)}</strong>
        <span class="status ${debt > 0 ? "warn" : ""}">${debt > 0 ? "SALDO" : "INACTIVO"}</span>
      </div>
      <p class="muted">${escapeHtml(patient.phone)} | ${escapeHtml(patient.mainTreatment)}</p>
      <p>${escapeHtml(text)}</p>
      <a class="primary" href="${wa}" target="_blank" rel="noopener">Enviar WhatsApp</a>
    </article>`;
  }).join("") || `<p class="muted">No hay pacientes pendientes para campana.</p>`;
}

function renderStaffPanel() {
  const today = todayISO();
  const todayAppointments = state.appointments.filter((appointment) => appointment.date === today);
  $("#panelWaiting").textContent = todayAppointments.filter((appointment) => ["RESERVADA", "CONFIRMADA"].includes(appointment.status)).length;
  $("#panelAttention").textContent = todayAppointments.filter((appointment) => appointment.status === "EN_ATENCION").length;
  $("#panelDone").textContent = todayAppointments.filter((appointment) => appointment.status === "ATENDIDA").length;
  $("#panelMissed").textContent = todayAppointments.filter((appointment) => appointment.status === "NO_ASISTIO").length;

  $("#receptionQueue").innerHTML = todayAppointments
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((appointment) => {
      const patient = patientById(appointment.patientId);
      return `<article class="appointment-card">
        <div class="card-title">
          <strong>${appointment.time} | ${escapeHtml(patient?.name || "")}</strong>
          <span class="status">${escapeHtml(appointment.status)}</span>
        </div>
        <p class="muted">${escapeHtml(appointment.unit)} | ${escapeHtml(appointment.doctor)} | ${escapeHtml(appointment.service)}</p>
      </article>`;
    }).join("") || `<p class="muted">No hay pacientes en agenda para hoy.</p>`;

  const max = Math.max(1, todayAppointments.length);
  $("#doctorPanel").innerHTML = state.config.doctors.map((doctor) => {
    const count = todayAppointments.filter((appointment) => appointment.doctor === doctor).length;
    const percent = Math.round((count / max) * 100);
    return `<article class="doctor-card">
      <strong>${escapeHtml(doctor)}</strong>
      <p class="muted">${count} citas hoy</p>
      <div class="metric-bar"><span style="width:${percent}%"></span></div>
    </article>`;
  }).join("");
}

function renderReminders() {
  const startDate = todayISO();
  const endDate = addDaysISO(startDate, 2);
  /* Un recordatorio vale por el dia en que se manda, no para siempre. El aviso
     sale la noche anterior a todo el que tenga cita; uno enviado hace ocho dias
     -al agendar, o para una fecha que despues se reprogramo- ya no le recuerda
     nada a nadie, y sin embargo borraba al paciente de la lista para siempre.
     Cuenta solo el de hoy o el de ayer: asi lo enviado anoche no reaparece por
     la manana, y lo viejo vuelve a la lista como una cita mas por avisar. */
  const cuentaDesde = addDaysISO(startDate, -1);
  const avisadoHacePoco = (appointment) => String(appointment.reminderSentAt || "").slice(0, 10) >= cuentaDesde;
  const proximas = state.appointments
    .filter((appointment) =>
      appointment.date >= startDate &&
      appointment.date <= endDate &&
      isSlotBlockingAppointment(appointment)
    )
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const pendientes = proximas.filter((appointment) => !avisadoHacePoco(appointment));
  /* Las que salieron solas por WhatsApp se quedan a la vista con lo que
     contesto el paciente: confirmo, pidio reprogramar, no contesto. Lo mandado
     a mano sigue desapareciendo como siempre. Y solo durante 24 horas desde el
     envio: despues la tarjeta se va sola, para que lo de ayer no siga ocupando
     la pantalla de hoy. */
  const vigente = (appointment) => {
    const momento = Date.parse(whatsappDeCita(appointment)?.enviadoAt || "");
    return Number.isFinite(momento) ? Date.now() - momento < 24 * 60 * 60 * 1000 : true;
  };
  const automaticas = proximas.filter((appointment) => avisadoHacePoco(appointment) && whatsappDeCita(appointment) && vigente(appointment));
  /* Se cortaba en 60 tarjetas para tres dias. Aqui se atienden unos 20
     pacientes diarios, asi que el corte dejaba fuera a los del final -los de
     pasado manana- sin avisar que faltaban. */
  const upcoming = [...pendientes, ...automaticas]
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 200);
  const resumen = $("#remindersSummary");
  if (resumen) {
    const porDia = (fecha) => pendientes.filter((appointment) => appointment.date === fecha).length;
    const automatico = hayWhatsappAutomatico();
    resumen.hidden = !pendientes.length && !automaticas.length && !automatico;
    const partes = [`Por enviar: hoy ${porDia(startDate)} · mañana ${porDia(addDaysISO(startDate, 1))} · pasado mañana ${porDia(endDate)}. Total ${pendientes.length}.`];
    if (automatico) {
      const hora = horaDeTarjeta(`${String(whatsappAutomatico.horaEnvio ?? 20).padStart(2, "0")}:00`);
      // «08:00 p. m.» ya termina en punto: no se le pone otro
      partes.push(`Los recordatorios de mañana salen solos por WhatsApp desde las ${hora.replace(/\.$/, "")}.`);
    }
    if (automaticas.length) {
      const cuenta = (respuesta) => automaticas.filter((appointment) => whatsappDeCita(appointment)?.respuesta === respuesta).length;
      const fallidos = automaticas.filter((appointment) => whatsappDeCita(appointment)?.entrega === "fallido").length;
      const sinRespuesta = automaticas.length - cuenta("CONFIRMA") - cuenta("REPROGRAMAR") - fallidos - cuenta("OTRO");
      partes.push(`WhatsApp: confirmaron ${cuenta("CONFIRMA")} · piden reprogramar ${cuenta("REPROGRAMAR")} · sin respuesta ${sinRespuesta}${fallidos ? ` · no enviados ${fallidos}` : ""}.`);
    }
    resumen.textContent = partes.join(" ");
  }
  $("#remindersList").innerHTML = upcoming.map((appointment) => {
    const patient = patientById(appointment.patientId);
    const text = appointmentReminderMessage(appointment, patient);
    const wa = `https://wa.me/51${patient?.phone || ""}?text=${encodeURIComponent(text)}`;
    const estado = avisadoHacePoco(appointment) ? resumenWhatsapp(appointment) : null;
    /* El aviso automatico salio pero WhatsApp no pudo entregarlo: la cita sigue
       por avisar, y la tarjeta lo dice. Sin esa linea solo se veia el boton y
       parecia que el sistema se habia saltado a ese paciente (2026-11-18). */
    const fallo = !estado && whatsappDeCita(appointment)?.entrega === "fallido" ? resumenWhatsapp(appointment) : null;
    const accion = estado
      ? `<p class="wa-estado ${estado.clase}">${escapeHtml(estado.texto)}</p>
         <a class="ghost small-btn" href="${escapeHtml(wa)}" target="_blank" rel="noopener">Escribir</a>`
      : `${fallo ? `<p class="wa-estado ${fallo.clase}">${escapeHtml(fallo.texto)}</p>` : ""}<button class="primary" type="button" data-send-reminder="${appointment.id}" data-wa="${escapeHtml(wa)}">Enviar recordatorio</button>`;
    return `<article class="campaign-card">
      <div class="card-title">
        <strong>${formatDate(appointment.date)} ${horaDeTarjeta(appointment.time)}</strong>
        <span class="status">${escapeHtml(appointment.status)}</span>
      </div>
      <p>${escapeHtml(friendlyName(patient?.name || ""))}</p>
      <p class="muted">${escapeHtml(appointment.service)} | ${escapeHtml(appointment.doctor)}</p>
      ${accion}
    </article>`;
  }).join("") || `<p class="muted">No hay recordatorios pendientes para hoy, mañana o pasado mañana.</p>`;
}

function monthLabel(month) {
  if (!month) return "";
  const [year, value] = month.split("-");
  const date = new Date(Number(year), Number(value) - 1, 1);
  return date.toLocaleDateString("es-PE", { month: "short", year: "numeric" });
}

function previousMonth(month) {
  const [year, value] = month.split("-").map(Number);
  const date = new Date(year, value - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function uniquePatientCount(items) {
  return new Set(items.map((item) => item.patientId).filter(Boolean)).size;
}

function isReportAppointment(appointment) {
  return isSlotBlockingAppointment(appointment);
}

function agendaExportRow(appointment) {
  const patient = patientById(appointment.patientId);
  return {
    fecha: appointment.date,
    hora: appointment.time,
    unidad: appointment.unit,
    paciente: patient?.name || "",
    dni: patient?.dni || "",
    telefono: patient?.phone || "",
    doctor: appointment.doctor,
    servicio: appointment.service,
    estado: appointment.status,
    notas: appointment.notes || ""
  };
}

function exportAgendaDay() {
  const date = $("#agendaDate")?.value || todayISO();
  if (date < todayISO()) {
    uiAlert("Por seguridad solo se puede exportar agenda de hoy o fechas futuras.");
    return;
  }
  const rows = state.appointments
    .filter((appointment) => appointment.date === date && isSlotBlockingAppointment(appointment))
    .sort((a, b) => `${a.time} ${a.unit}`.localeCompare(`${b.time} ${b.unit}`))
    .map(agendaExportRow);
  if (!rows.length) {
    uiAlert("No hay citas para exportar en esa fecha.");
    return;
  }
  exportCsv(`agenda-${date}.csv`, rows);
}

function exportFutureAgenda() {
  const today = todayISO();
  const rows = state.appointments
    .filter((appointment) => appointment.date >= today && isSlotBlockingAppointment(appointment))
    .sort((a, b) => `${a.date} ${a.time} ${a.unit}`.localeCompare(`${b.date} ${b.time} ${b.unit}`))
    .map(agendaExportRow);
  if (!rows.length) {
    uiAlert("No hay citas futuras para exportar.");
    return;
  }
  exportCsv(`agenda-desde-${today}.csv`, rows);
}

function reportMetrics(month) {
  const appointments = state.appointments.filter((appointment) => appointment.date.startsWith(month) && isReportAppointment(appointment));
  const payments = state.payments.filter((payment) => payment.date.startsWith(month));
  const expenses = state.expenses.filter((expense) => expense.date.startsWith(month));
  const newPatients = state.patients.filter((patient) => patient.createdAt?.startsWith(month));
  const receptionNewPatients = newPatients.filter((patient) => patient.createdByRole === "RECEPCION" && !patient.hideFromReceptionNew);
  const seenPatients = [...new Set(appointments.map((appointment) => appointment.patientId).filter(Boolean))]
    .map((patientId) => patientById(patientId))
    .filter(Boolean);
  const ageGroups = ["Ninos 0-12", "Adolescentes 13-17", "Jovenes 18-29", "Adultos 30-59", "Adultos mayores 60+", "Sin fecha"]
    .map((group) => ({
      group,
      count: seenPatients.filter((patient) => patientAgeGroup(patient, `${month}-28`) === group).length
    }));
  const oldPatientIds = new Set(
    appointments
      .map((appointment) => patientById(appointment.patientId))
      .filter((patient) => patient && !patient.createdAt?.startsWith(month))
      .map((patient) => patient.id)
  );
  const staffExpenses = expenses
    .filter((expense) => expense.category === "PERSONAL_TERCERO")
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const utilityPurchases = expenses
    .filter(isUtilityPurchase)
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const purchaseExpenses = expenses
    .filter((expense) => expense.category !== "PERSONAL_TERCERO" && !isUtilityPurchase(expense) && !isUtilityContribution(expense))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  return {
    appointments,
    payments,
    expenses,
    income: payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
    staffExpenses,
    purchaseExpenses,
    utilityPurchases,
    totalExpenses: staffExpenses + purchaseExpenses + utilityPurchases,
    newPatients,
    receptionNewPatients,
    ageGroups,
    oldPatients: oldPatientIds.size,
    inactivePatients: state.patients.filter((patient) => patientStatus(patient) === "INACTIVO").length,
    attended: appointments.filter((appointment) => appointment.status === "ATENDIDA").length,
    patientsSeen: uniquePatientCount(appointments)
  };
}

function monthRangeForReports(referenceMonth) {
  const [year, month] = referenceMonth.split("-").map(Number);
  const months = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(year, month - 1 - offset, 1);
    months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

function reportRefreshRange(month, compareMonth) {
  const months = [...new Set([...monthRangeForReports(month), compareMonth].filter(Boolean))].sort();
  const from = monthStart(months[0] || month);
  const to = monthEnd(months[months.length - 1] || month);
  return { from, to };
}

/* Comisiones por doctor. Cuenta el dinero que de verdad entro a caja por los
   pacientes que cada doctor atendio, entre dos fechas, y le aplica su
   porcentaje. Lo que el paciente todavia debe no suma: cuenta el dia que paga.
   De quien es cada pago: de quien atendio la nota que se cobra, o de quien
   tenia la cita, o del tratamiento; si no, del doctor asignado al paciente.
   Los productos del mismo cobro se restan, y un descuento de tratamiento llega
   con monto cero. Igual que en el dental de EmpresaFacil. */
const COMISION_POR_DEFECTO = 10;

function porcentajeDeComision(doctor) {
  const valor = Number(state.config.commissions?.[doctor]);
  return Number.isFinite(valor) && valor >= 0 ? valor : COMISION_POR_DEFECTO;
}

function doctorDelPago(payment) {
  /* Lo que se eligio al cobrar manda sobre todo lo demas: es lo unico que
     alguien escribio a proposito sabiendo quien atendio ese dia. Lo de abajo
     son deducciones, buenas pero deducciones. */
  if (payment.attendedBy) return payment.attendedBy;
  const nota = payment.historyId ? historyById(payment.historyId) : null;
  if (nota?.attendedBy) return nota.attendedBy;
  const cita = payment.appointmentId ? state.appointments.find((a) => a.id === payment.appointmentId) : null;
  if (cita?.doctor) return cita.doctor;
  const tratamiento = payment.treatmentId ? historyById(payment.treatmentId) : null;
  if (tratamiento?.attendedBy) return tratamiento.attendedBy;
  return patientById(payment.patientId)?.doctor || "";
}

/* Lo vendido en productos entre dos fechas (CM lo guarda como productAmount
   en cada cobro). Entra a caja pero no comisiona: se muestra aparte, bajo el
   Total del Resumen por doctor, para que el cuadro cierre contra la caja. */
function ventaDeProductos(desde, hasta) {
  const total = state.payments
    .filter((payment) => payment.date >= desde && payment.date <= hasta)
    .reduce((sum, payment) => sum + Number(payment.productAmount || 0), 0);
  return Math.round(total * 100) / 100;
}

function comisionesPorDoctor(desde, hasta) {
  const filas = new Map();
  const fila = (doctor) => {
    if (!filas.has(doctor)) filas.set(doctor, { doctor, cobrado: 0 });
    return filas.get(doctor);
  };
  (state.config.doctors || []).filter(Boolean).forEach(fila);
  state.payments
    .filter((payment) => payment.date >= desde && payment.date <= hasta)
    .forEach((payment) => {
      const monto = Math.max(0, Number(payment.amount || 0) - Number(payment.productAmount || 0));
      if (monto <= 0) return;
      fila(doctorDelPago(payment) || "Sin doctor").cobrado += monto;
    });
  return [...filas.values()].map((item) => {
    const porcentaje = item.doctor === "Sin doctor" ? 0 : porcentajeDeComision(item.doctor);
    const cobrado = Math.round(item.cobrado * 100) / 100;
    return { doctor: item.doctor, cobrado, porcentaje, comision: Math.round(cobrado * porcentaje) / 100 };
  });
}

// montos con dos decimales siempre, para que la columna quede alineada
const soles = (valor) => `S/ ${Number(valor || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* Resumen por doctor. Pacientes, nuevos, citas y atendidas son del mes del
   reporte; Total y Comision van por Desde/Hasta, que arranca en el primer dia
   de ese mes y llega a hoy. El % lo cambian Administrador y Doctor. */
function renderCommissions() {
  const desde = $("#commissionFrom");
  const hasta = $("#commissionTo");
  if (!desde || !hasta) return;
  const month = $("#reportMonth")?.value || todayISO().slice(0, 7);
  const alDia = () => {
    const finDeMes = monthEnd(month);
    return finDeMes < todayISO() ? finDeMes : todayISO();
  };
  // al cambiar el mes del reporte, el rango se va a ese mes
  if (desde.dataset.mes !== month || !desde.value || !hasta.value) {
    desde.value = `${month}-01`;
    hasta.value = alDia();
    desde.dataset.mes = month;
    hasta.dataset.auto = "1";
  } else if (hasta.dataset.auto === "1" && hasta.value !== alDia()) {
    /* El consultorio abre el sistema en la mañana y no lo cierra, a veces en
       varios dias seguidos. El "hasta" se calculaba una sola vez, asi que se
       quedaba en el dia que lo abrieron: los cobros nuevos caian fuera del
       rango y la tabla parecia congelada aunque el dinero si estaba entrando.
       Mientras nadie haya escrito las fechas a mano, el "hasta" se estira
       solo hasta hoy. */
    hasta.value = alDia();
  }
  const metrics = reportMetrics(month);
  const appointments = metrics.appointments;
  const comisiones = comisionesPorDoctor(desde.value, hasta.value);
  const productos = ventaDeProductos(desde.value, hasta.value);
  const doctores = [...new Set([...state.config.doctors.filter(Boolean), ...comisiones.filter((fila) => fila.cobrado > 0).map((fila) => fila.doctor)])];
  const editable = puedeConfigurar();
  let totalCobrado = 0;
  let totalComision = 0;
  const filas = doctores.map((doctor) => {
    const comision = comisiones.find((fila) => fila.doctor === doctor) || { cobrado: 0, porcentaje: 0, comision: 0 };
    totalCobrado += comision.cobrado;
    totalComision += comision.comision;
    const count = appointments.filter((appointment) => appointment.doctor === doctor).length;
    const attended = appointments.filter((appointment) => appointment.doctor === doctor && appointment.status === "ATENDIDA").length;
    const assignedPatients = state.patients.filter((patient) => patient.doctor === doctor).length;
    const newAssigned = metrics.newPatients.filter((patient) => patient.doctor === doctor).length;
    const porcentaje = doctor === "Sin doctor"
      ? "—"
      : editable
        ? `<input class="commission-pct" type="number" min="0" max="100" step="0.5" value="${comision.porcentaje}" data-commission-doctor="${escapeHtml(doctor)}" aria-label="Comision de ${escapeHtml(doctor)}" />`
        : `${comision.porcentaje}`;
    return `<tr><td>${escapeHtml(doctor)}</td><td>${assignedPatients}</td><td>${newAssigned}</td><td>${count}</td><td>${attended}</td><td>${soles(comision.cobrado)}</td><td class="commission-pct-cell">${porcentaje}</td><td><strong>${soles(comision.comision)}</strong></td></tr>`;
  }).join("");
  $("#doctorReport").innerHTML = `<table><thead><tr><th>Doctor</th><th title="Pacientes asignados">Pac.</th><th title="Nuevos del mes">Nuevos</th><th>Citas</th><th title="Atendidas">Atend.</th><th title="Cobrado entre las fechas">Total</th><th>%</th><th>Comision</th></tr></thead><tbody>${filas}</tbody><tfoot><tr><td colspan="5"><strong>Total</strong></td><td><strong>${soles(totalCobrado)}</strong></td><td></td><td><strong>${soles(totalComision)}</strong></td></tr><tr class="doctor-report-productos"><td colspan="8">Venta de productos en el periodo: <strong>${soles(productos)}</strong></td></tr></tfoot></table>`;
}

/* CM trae los pagos por rango: si las fechas salen de lo que el reporte ya
   cargo, se pide el rango que cubre las dos cosas para no perder ninguna. */
function refreshCommissionsRange() {
  // escrita a mano: a partir de aqui el rango es suyo y no se estira solo
  const campoHasta = $("#commissionTo");
  if (campoHasta) campoHasta.dataset.auto = "";
  renderCommissions();
  const month = $("#reportMonth")?.value || todayISO().slice(0, 7);
  const compareMonth = $("#compareMonth")?.value || previousMonth(month);
  const range = reportRefreshRange(month, compareMonth);
  const desde = $("#commissionFrom")?.value || range.from;
  const hasta = $("#commissionTo")?.value || range.to;
  if (desde >= range.from && hasta <= range.to) return;
  refreshRangeThenRender(desde < range.from ? desde : range.from, hasta > range.to ? hasta : range.to, renderReports);
}

async function refreshReportsRange() {
  const month = $("#reportMonth")?.value || todayISO().slice(0, 7);
  const compareMonth = $("#compareMonth")?.value || previousMonth(month);
  const range = reportRefreshRange(month, compareMonth);
  await refreshRangeThenRender(range.from, range.to, renderReports);
}

/* Por mes: las atenciones (visitas), y las personas detras de ellas en dos
   grupos. Nuevo: el que tuvo su primera atencion en el consultorio ese
   mes. Recurrente: el que ya habia sido atendido en un mes anterior y
   volvio (control, siguiente sesion, otro tratamiento). Una persona que
   vino tres veces en el mes cuenta una sola vez en su grupo; por eso las
   atenciones son mas que las personas. Comprobado con Aurea el
   2026-10-28: setiembre 105 atenciones = 43 personas (39 nuevas + 4 que
   venian de agosto). */
function careDataForMonths(months) {
  const primeraAtencion = new Map();
  state.appointments.forEach((appointment) => {
    if (appointment.status !== "ATENDIDA" || !appointment.patientId || !appointment.date) return;
    const previa = primeraAtencion.get(appointment.patientId);
    if (!previa || appointment.date < previa) primeraAtencion.set(appointment.patientId, appointment.date);
  });
  return months.map((month) => {
    const delMes = state.appointments.filter((appointment) => appointment.date.startsWith(month) && appointment.status === "ATENDIDA");
    const personas = [...new Set(delMes.map((appointment) => appointment.patientId).filter(Boolean))];
    const nuevos = personas.filter((id) => String(primeraAtencion.get(id) || "").startsWith(month)).length;
    return {
      month,
      label: monthLabel(month).replace(".", ""),
      count: delMes.length,
      nuevos,
      recurrentes: personas.length - nuevos
    };
  });
}

function monthlyCareData(referenceMonth) {
  return careDataForMonths(monthRangeForReports(referenceMonth));
}

// el ano entero, de enero a diciembre, para la ventana del grafico anual
function yearlyCareData(year) {
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  return careDataForMonths(months);
}

/* El dibujo de las tres lineas: atenciones del mes (visitas), pacientes
   nuevos y pacientes recurrentes (personas, cada una contada una vez por
   mes). Eje con numeros a la izquierda y curvas suaves que pasan por los
   puntos sin pasarse de ellos (el cero se queda en cero). Lo usan el panel
   de Reportes (6 meses) y la ventana del ano completo. */
function graficoDeAtenciones(data, opciones = {}) {
  const width = opciones.width || 580;
  const height = opciones.height || 210;
  const padL = 40;
  const padR = 18;
  const padTop = 26;
  const padBottom = 34;
  /* dibujarHasta: el eje reparte todos los meses de data, pero las curvas y
     los numeros llegan solo hasta ese indice (el ano completo con los meses
     que faltan vacios, sin que la curva caiga a cero). */
  const hastaIndice = Number.isInteger(opciones.dibujarHasta) ? Math.min(opciones.dibujarHasta, data.length - 1) : data.length - 1;
  const dibujados = data.slice(0, hastaIndice + 1);
  const atenciones = dibujados.map((item) => Number(item.count || 0));
  const nuevos = dibujados.map((item) => Number(item.nuevos || 0));
  const recurrentes = dibujados.map((item) => Number(item.recurrentes || 0));
  const tope = Math.max(1, ...atenciones);
  const max = tope * 1.08;
  const x = (index) => padL + (index * (width - padL - padR)) / Math.max(1, data.length - 1);
  const y = (valor) => height - padBottom - (valor / max) * (height - padTop - padBottom);
  const curva = (valores) => {
    const puntos = valores.map((valor, index) => [x(index), y(valor)]);
    const n = puntos.length;
    if (n < 2) return puntos.length ? `M${puntos[0][0]},${puntos[0][1]}` : "";
    const d = puntos.slice(1).map((punto, i) => (punto[1] - puntos[i][1]) / (punto[0] - puntos[i][0]));
    // pendiente en cada punto, limitada (Fritsch-Carlson) para que la curva no se pase
    const m = puntos.map((_, i) => {
      if (i === 0) return d[0];
      if (i === n - 1) return d[n - 2];
      if (d[i - 1] * d[i] <= 0) return 0;
      const medio = (d[i - 1] + d[i]) / 2;
      const limite = 3 * Math.min(Math.abs(d[i - 1]), Math.abs(d[i]));
      return Math.sign(medio) * Math.min(Math.abs(medio), limite);
    });
    let ruta = `M${puntos[0][0]},${puntos[0][1]}`;
    for (let i = 0; i < n - 1; i += 1) {
      const dx = (puntos[i + 1][0] - puntos[i][0]) / 3;
      ruta += ` C${puntos[i][0] + dx},${puntos[i][1] + m[i] * dx} ${puntos[i + 1][0] - dx},${puntos[i + 1][1] - m[i + 1] * dx} ${puntos[i + 1][0]},${puntos[i + 1][1]}`;
    }
    return ruta;
  };
  // las rayas del eje: cuatro divisiones en numeros redondos
  const pasos = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
  const paso = pasos.find((valor) => valor >= tope / 4) || pasos[pasos.length - 1];
  const rayas = [];
  for (let valor = 0; valor <= tope; valor += paso) rayas.push(valor);
  const ultimo = dibujados.length - 1;
  const gridLines = rayas.map((valor) =>
    `<line x1="${padL}" y1="${y(valor)}" x2="${width - padR}" y2="${y(valor)}" class="chart-grid"></line>
     <text x="${padL - 8}" y="${y(valor) + 4}" text-anchor="end" class="chart-eje">${valor}</text>`).join("");
  const area = dibujados.length ? `${curva(atenciones)} L${x(ultimo)},${y(0)} L${padL},${y(0)} Z` : "";
  /* Los numeros de nuevos y recurrentes van debajo de su punto. Si los dos
     puntos quedan casi a la misma altura, el mayor lleva el suyo arriba y
     el menor abajo. Un cero no se escribe: ya se ve en la linea. */
  const etiquetasDePersonas = dibujados.map((item, index) => {
    const lista = [
      { valor: nuevos[index], clase: "chart-value-nuevos" },
      { valor: recurrentes[index], clase: "chart-value-recurrentes" }
    ].filter((etiqueta) => etiqueta.valor > 0).sort((a, b) => b.valor - a.valor);
    const juntos = lista.length === 2 && Math.abs(y(lista[0].valor) - y(lista[1].valor)) < 18;
    return lista.map((etiqueta, orden) => {
      const yEtiqueta = juntos && orden === 0 ? y(etiqueta.valor) - 9 : y(etiqueta.valor) + 16;
      return `<text x="${x(index)}" y="${yEtiqueta}" text-anchor="middle" class="${etiqueta.clase}">${etiqueta.valor}</text>`;
    }).join("");
  }).join("");
  const svg = `<svg class="report-line-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Atenciones mensuales, pacientes nuevos y recurrentes">
      <defs>
        <linearGradient id="careAreaGradient" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="currentColor" stop-opacity="0.20"></stop>
          <stop offset="100%" stop-color="currentColor" stop-opacity="0.02"></stop>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${area}" class="chart-area"></path>
      <path d="${curva(atenciones)}" class="chart-line" fill="none"></path>
      <path d="${curva(recurrentes)}" class="chart-line-recurrentes" fill="none"></path>
      <path d="${curva(nuevos)}" class="chart-line-nuevos" fill="none"></path>
      ${dibujados.map((item, index) => `<circle cx="${x(index)}" cy="${y(atenciones[index])}" r="4.5"></circle>`).join("")}
      ${dibujados.map((item, index) => `<circle cx="${x(index)}" cy="${y(recurrentes[index])}" r="3.5" class="chart-punto-recurrentes"></circle>`).join("")}
      ${dibujados.map((item, index) => `<circle cx="${x(index)}" cy="${y(nuevos[index])}" r="3.5" class="chart-punto-nuevos"></circle>`).join("")}
      ${data.map((item, index) => `<text x="${x(index)}" y="${height - 10}" text-anchor="middle"${index > hastaIndice ? ` class="chart-mes-vacio"` : ""}>${escapeHtml(String(item.label || "").split(" ")[0])}</text>`).join("")}
      ${dibujados.map((item, index) => `<text x="${x(index)}" y="${Math.max(16, y(atenciones[index]) - 10)}" text-anchor="middle" class="chart-value">${atenciones[index]}</text>`).join("")}
      ${etiquetasDePersonas}
    </svg>`;
  const suma = (lista) => lista.reduce((total, valor) => total + valor, 0);
  return { svg, total: suma(atenciones), totalNuevos: suma(nuevos), totalRecurrentes: suma(recurrentes) };
}

const LEYENDA_DEL_GRAFICO = `<div class="chart-leyenda">
      <span class="chart-leyenda-atenciones">Atenciones del mes</span>
      <span class="chart-leyenda-nuevos">Pacientes nuevos</span>
      <span class="chart-leyenda-recurrentes">Pacientes recurrentes</span>
    </div>`;

function renderMiniLineChart(container, data) {
  if (!container) return;
  const atenciones = data.map((item) => Number(item.count || 0));
  const current = atenciones[atenciones.length - 1] || 0;
  const previous = atenciones[atenciones.length - 2] || 0;
  const variation = current - previous;
  const grafico = graficoDeAtenciones(data);
  container.innerHTML = `
    <div class="chart-summary">
      <span>Últimos 6 meses</span>
      <strong>${grafico.total}</strong><span class="chart-unidad">atenciones</span>
      <strong class="chart-nuevos">${grafico.totalNuevos}</strong><span class="chart-unidad">pacientes nuevos</span>
      <small>${variation >= 0 ? "+" : ""}${variation} atenciones vs mes anterior</small>
    </div>
    ${LEYENDA_DEL_GRAFICO}
    ${grafico.svg}
  `;
}

/* ---------- La ventana del ano completo ----------
   Se abre con el icono del panel. Trae el ano de enero a diciembre: la
   curva llega hasta el ultimo mes con atenciones (o el mes en curso), los
   meses que faltan salen con raya en la tabla. Descargar imagen guarda el
   grafico como PNG, Imprimir abre la vista de impresion con grafico y
   tabla, CSV baja los tres numeros de cada mes. */
const MESES_CORTOS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];

/* CM trae las citas por rango de fechas (solo lo que la pantalla necesita),
   asi que antes de dibujar el ano hay que pedirselo entero al servidor una
   vez; despues queda en memoria mientras la pagina siga abierta. */
const aniosCargadosParaElGrafico = new Set();

function renderYearChart(year) {
  const dialogo = $("#yearChartDialog");
  const cuerpo = $("#yearChartBody");
  if (!dialogo || !cuerpo) return;
  const anio = Number(year) || new Date().getFullYear();
  dialogo.dataset.anio = String(anio);
  const titulo = $("#yearChartTitle");
  if (titulo) titulo.textContent = `Atenciones mensuales | ${anio}`;
  const anioTexto = $("#yearChartYear");
  if (anioTexto) anioTexto.textContent = String(anio);
  if (API_ENABLED && apiToken && !aniosCargadosParaElGrafico.has(anio)) {
    cuerpo.innerHTML = `<p class="muted">Cargando el año ${anio}…</p>`;
    Promise.resolve(refreshOperationalRangeApi(`${anio}-01-01`, `${anio}-12-31`, { rerender: false, esperarTurno: true }))
      .catch(() => {})
      .then(() => {
        aniosCargadosParaElGrafico.add(anio);
        // si mientras cargaba se paso a otro ano, ese ya se esta dibujando
        if (dialogo.dataset.anio === String(anio)) renderYearChart(anio);
      });
    return;
  }
  const data = yearlyCareData(anio);
  const hoy = new Date();
  const mesEnCurso = hoy.getFullYear() === anio ? hoy.getMonth() : (hoy.getFullYear() > anio ? 11 : -1);
  let ultimoConDatos = -1;
  data.forEach((item, index) => { if (item.count > 0) ultimoConDatos = index; });
  const hasta = Math.max(ultimoConDatos, mesEnCurso);
  const grafico = graficoDeAtenciones(data, { width: 900, height: 200, dibujarHasta: Math.max(hasta, 1) });
  const periodo = hasta >= 0 ? `Enero a ${MESES_CORTOS[hasta].toLowerCase()}` : "Sin atenciones";
  const celda = (valor, index, clase = "") => `<td class="${clase}">${index > hasta ? "—" : valor}</td>`;
  cuerpo.innerHTML = `
    <div class="chart-summary">
      <span>${periodo}</span>
      <strong>${grafico.total}</strong><span class="chart-unidad">atenciones</span>
      <strong class="chart-nuevos">${grafico.totalNuevos}</strong><span class="chart-unidad">pacientes nuevos</span>
      <strong class="chart-recurrentes">${grafico.totalRecurrentes}</strong><span class="chart-unidad">recurrentes</span>
    </div>
    ${LEYENDA_DEL_GRAFICO}
    <div class="year-chart-lienzo">${grafico.svg}</div>
    <div class="table-wrap"><table class="year-chart-table">
      <thead><tr><th>Mes</th>${MESES_CORTOS.map((mes) => `<th>${mes}</th>`).join("")}</tr></thead>
      <tbody>
        <tr><td>Atenciones</td>${data.map((item, index) => celda(item.count, index)).join("")}</tr>
        <tr><td>Pacientes nuevos</td>${data.map((item, index) => celda(item.nuevos, index, "nuevos")).join("")}</tr>
        <tr><td>Pacientes recurrentes</td>${data.map((item, index) => celda(item.recurrentes, index, "recurrentes")).join("")}</tr>
      </tbody>
    </table></div>
  `;
}

/* El SVG lleva sus colores en la hoja de estilos; para guardarlo como imagen
   hay que copiarselos adentro, porque fuera de la pagina no hay CSS. */
function svgConEstilosAdentro(svg) {
  const copia = svg.cloneNode(true);
  const originales = svg.querySelectorAll("*");
  const copiados = copia.querySelectorAll("*");
  const propiedades = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "font-size", "font-weight", "font-family", "stop-color", "stop-opacity", "color"];
  originales.forEach((original, index) => {
    const estilo = getComputedStyle(original);
    const destino = copiados[index];
    propiedades.forEach((propiedad) => {
      const valor = estilo.getPropertyValue(propiedad);
      if (valor) destino.style.setProperty(propiedad, valor);
    });
  });
  copia.style.color = getComputedStyle(svg).color;
  copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return copia;
}

function descargarGraficoAnual() {
  const svg = $("#yearChartBody svg");
  if (!svg) return;
  const anio = $("#yearChartDialog")?.dataset.anio || new Date().getFullYear();
  const copia = svgConEstilosAdentro(svg);
  const [, , ancho, alto] = (copia.getAttribute("viewBox") || "0 0 900 260").split(" ").map(Number);
  copia.setAttribute("width", ancho);
  copia.setAttribute("height", alto);
  const escala = 2;
  const canvas = document.createElement("canvas");
  canvas.width = ancho * escala;
  canvas.height = alto * escala;
  const ctx = canvas.getContext("2d");
  const imagen = new Image();
  const fuente = new XMLSerializer().serializeToString(copia);
  imagen.onload = () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(escala, escala);
    ctx.drawImage(imagen, 0, 0, ancho, alto);
    const enlace = document.createElement("a");
    enlace.download = `atenciones-${anio}.png`;
    enlace.href = canvas.toDataURL("image/png");
    enlace.click();
  };
  imagen.onerror = () => uiAlert("No se pudo armar la imagen del gráfico.");
  imagen.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fuente)}`;
}

function imprimirGraficoAnual() {
  const cuerpo = $("#yearChartBody");
  const titulo = $("#yearChartTitle")?.textContent || "Atenciones mensuales";
  if (!cuerpo) return;
  const ventana = window.open("", "_blank", "width=1000,height=800");
  if (!ventana) {
    uiAlert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes de esta página.");
    return;
  }
  const hojasDeEstilo = [...document.querySelectorAll('link[rel="stylesheet"][href]')]
    .map((link) => `<link rel="stylesheet" href="${escapeHtml(link.href)}">`)
    .join("");
  const tema = document.documentElement.getAttribute("data-tema");
  ventana.document.write(`<!doctype html><html lang="es"${tema ? ` data-tema="${escapeHtml(tema)}"` : ""}><head><meta charset="utf-8">
    <base href="${escapeHtml(location.href)}">
    <title>${escapeHtml(titulo)}</title>
    ${hojasDeEstilo}
    <style>
      @page { size: A4 landscape; margin: 12mm; }
      html, body { background: #fff !important; }
      body { display: block !important; min-height: 0 !important; margin: 0; padding: 0; color: #1d2327; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      h1 { font-size: 20px; margin: 0 0 8px; }
      .report-line-chart { max-width: 100%; }
      .year-chart-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
      .year-chart-table th, .year-chart-table td { padding: 4px 6px; border-bottom: 1px solid #d5dde1; text-align: right; }
      .year-chart-table th:first-child, .year-chart-table td:first-child { text-align: left; }
    </style></head><body>
    <h1>${escapeHtml(titulo)}</h1>
    ${cuerpo.innerHTML}
    <script>window.addEventListener("load", function () { setTimeout(function () { window.print(); }, 350); });<\/script>
    </body></html>`);
  ventana.document.close();
}

/* Quienes estan detras de los numeros del grafico, para un mes (replica de
   EF, 2026-11-08): cada paciente atendido con si es nuevo o recurrente
   (nuevo = su primera cita atendida fue ese mes), sus atenciones, las
   fechas y lo pagado en el mes sin productos. */
function detalleDeAtencionesDelMes(month) {
  const primeraAtencion = new Map();
  state.appointments.forEach((appointment) => {
    if (appointment.status !== "ATENDIDA" || !appointment.patientId || !appointment.date) return;
    const previa = primeraAtencion.get(appointment.patientId);
    if (!previa || appointment.date < previa) primeraAtencion.set(appointment.patientId, appointment.date);
  });
  const porPaciente = new Map();
  state.appointments
    .filter((appointment) => appointment.status === "ATENDIDA" && appointment.patientId && String(appointment.date || "").startsWith(month))
    .forEach((appointment) => {
      const fila = porPaciente.get(appointment.patientId) || { fechas: [] };
      fila.fechas.push(appointment.date);
      porPaciente.set(appointment.patientId, fila);
    });
  const pagadoPor = new Map();
  state.payments
    .filter((payment) => payment.patientId && String(payment.date || "").startsWith(month))
    .forEach((payment) => {
      const monto = Math.max(0, Number(payment.amount || 0) - Number(payment.productAmount || 0));
      pagadoPor.set(payment.patientId, (pagadoPor.get(payment.patientId) || 0) + monto);
    });
  return [...porPaciente.entries()].map(([patientId, fila]) => {
    const patient = patientById(patientId);
    const nuevo = String(primeraAtencion.get(patientId) || "").startsWith(month);
    return {
      patientId,
      paciente: patient?.name || "Paciente",
      dni: patient?.dni || "",
      telefono: patient?.phone || "",
      tipo: nuevo ? "Nuevo" : "Recurrente",
      primeraAtencion: primeraAtencion.get(patientId) || "",
      atenciones: fila.fechas.length,
      fechas: [...fila.fechas].sort(),
      pagado: Math.round((pagadoPor.get(patientId) || 0) * 100) / 100
    };
  }).sort((a, b) => (a.tipo === b.tipo ? a.paciente.localeCompare(b.paciente) : a.tipo === "Nuevo" ? -1 : 1));
}

function csvDeAtencionesDelMes() {
  const month = $("#reportMonth")?.value || todayISO().slice(0, 7);
  const filas = detalleDeAtencionesDelMes(month);
  if (!filas.length) return;
  const total = (tipo) => filas.filter((fila) => fila.tipo === tipo);
  const suma = (lista, clave) => Math.round(lista.reduce((acumulado, fila) => acumulado + fila[clave], 0) * 100) / 100;
  exportCsv(`atenciones-${month}.csv`, [
    ...filas.map((fila) => ({
      mes: month, paciente: fila.paciente, dni: fila.dni, telefono: fila.telefono, tipo: fila.tipo,
      primera_atencion: fila.primeraAtencion, atenciones_en_el_mes: fila.atenciones,
      fechas: fila.fechas.map((fecha) => formatDate(fecha)).join(" · "), pagado_en_el_mes: fila.pagado
    })),
    { mes: month, paciente: "TOTAL NUEVOS", dni: "", telefono: "", tipo: "Nuevo", primera_atencion: "", atenciones_en_el_mes: suma(total("Nuevo"), "atenciones"), fechas: `${total("Nuevo").length} pacientes`, pagado_en_el_mes: suma(total("Nuevo"), "pagado") },
    { mes: month, paciente: "TOTAL RECURRENTES", dni: "", telefono: "", tipo: "Recurrente", primera_atencion: "", atenciones_en_el_mes: suma(total("Recurrente"), "atenciones"), fechas: `${total("Recurrente").length} pacientes`, pagado_en_el_mes: suma(total("Recurrente"), "pagado") },
    { mes: month, paciente: "TOTAL", dni: "", telefono: "", tipo: "", primera_atencion: "", atenciones_en_el_mes: suma(filas, "atenciones"), fechas: `${filas.length} pacientes`, pagado_en_el_mes: suma(filas, "pagado") }
  ]);
}

function csvDelGraficoAnual() {
  const anio = Number($("#yearChartDialog")?.dataset.anio) || new Date().getFullYear();
  exportCsv(`atenciones-${anio}.csv`, yearlyCareData(anio).map((item) => ({
    mes: item.month, atenciones: item.count, pacientes_nuevos: item.nuevos, pacientes_recurrentes: item.recurrentes
  })));
}

function receptionNewPatientsForMonth(month) {
  return state.patients
    .filter((patient) => patient.createdAt?.startsWith(month) && patient.createdByRole === "RECEPCION" && !patient.hideFromReceptionNew)
    .sort((a, b) => `${b.createdAt || ""} ${b.name || ""}`.localeCompare(`${a.createdAt || ""} ${a.name || ""}`));
}

function renderReceptionNewPatientsWidget(month) {
  const container = $("#monthlyCareChart");
  if (!container) return;
  const patients = receptionNewPatientsForMonth(month);
  container.insertAdjacentHTML("beforeend", `
    <div class="reception-new-card">
      <div>
        <span>Pacientes nuevos por recepción</span>
        <strong>${patients.length}</strong>
        <small>${monthLabel(month)}</small>
      </div>
      <button class="open-mini-modal" id="openReceptionPatientsBtn" type="button" aria-label="Abrir registro de pacientes nuevos">↗</button>
    </div>
  `);
}

function renderReceptionPatientsModal(month = $("#reportMonth")?.value || todayISO().slice(0, 7)) {
  const title = $("#receptionPatientsTitle");
  const body = $("#receptionPatientsBody");
  if (!title || !body) return;
  const patients = receptionNewPatientsForMonth(month);
  title.textContent = `Pacientes nuevos de recepción | ${monthLabel(month)}`;
  body.innerHTML = patients.map((patient) => `
    <tr>
      <td>${formatDate(patient.createdAt)}</td>
      <td><strong>${escapeHtml(patient.name)}</strong><br><span class="muted">${escapeHtml(patient.createdByName || "Recepcion")}</span></td>
      <td>${escapeHtml(patient.dni)}</td>
      <td>${escapeHtml(patient.phone)}</td>
      <td class="row-actions">${isAdmin() ? `<button class="small-btn danger-btn" data-hide-reception-patient="${patient.id}">Ocultar</button>` : ""}</td>
    </tr>
  `).join("") || `<tr><td colspan="5">No hay pacientes nuevos registrados por recepción este mes.</td></tr>`;
}

function openReceptionPatientsModal() {
  renderReceptionPatientsModal();
  $("#receptionPatientsDialog")?.showModal();
}

/* El registro de actividad de los ultimos siete dias: quien hizo que, a que
   hora, en que dia. El servidor guarda una semana y borra lo anterior; aqui se
   elige el dia, se busca y se exporta.

   Se pide al servidor y no se saca del estado: el estado solo trae el dia de
   hoy -es lo que necesita el arranque- y pedir siete dias en cada refresco
   seria traer lo mismo una y otra vez para nada. */
const bitacora = { dia: "", eventos: [], dias: [], cargando: false, error: "" };

function etiquetaDeDia(fecha) {
  if (fecha === todayISO()) return "Hoy";
  const ayer = new Date(`${todayISO()}T12:00:00`);
  ayer.setDate(ayer.getDate() - 1);
  if (fecha === ayer.toISOString().slice(0, 10)) return "Ayer";
  const dia = new Date(`${fecha}T12:00:00`);
  // corto («Mié 04/11»): el mes y el dia van lado a lado junto al titulo (2026-11-10)
  const semana = dia.toLocaleDateString("es-PE", { weekday: "short" }).replace(".", "");
  const texto = `${semana} ${dia.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit" })}`;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

async function cargarBitacora(dia = "") {
  if (!API_ENABLED || !apiToken) {
    bitacora.eventos = state.auditEvents.filter((event) => event.eventDate === todayISO());
    bitacora.dias = [{ fecha: todayISO(), total: bitacora.eventos.length }];
    bitacora.dia = todayISO();
    renderDailyAuditReport();
    return;
  }
  bitacora.cargando = true;
  bitacora.error = "";
  renderDailyAuditReport();
  try {
    const respuesta = await fetch(`/api/audit-events${dia ? `?date=${encodeURIComponent(dia)}` : ""}`, {
      headers: { Authorization: `Bearer ${apiToken}` }
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.error || "No se pudo leer el registro.");
    bitacora.eventos = Array.isArray(datos.auditEvents) ? datos.auditEvents : [];
    bitacora.dias = Array.isArray(datos.dias) ? datos.dias : [];
    bitacora.dia = dia || (bitacora.dias[0]?.fecha || todayISO());
  } catch (error) {
    bitacora.eventos = [];
    bitacora.error = error.message || "No se pudo leer el registro.";
  } finally {
    bitacora.cargando = false;
    renderDailyAuditReport();
  }
}

function eventosDeLaBitacora() {
  const busca = String($("#auditSearch")?.value || "").trim().toLowerCase();
  if (!busca) return bitacora.eventos;
  return bitacora.eventos.filter((evento) => [
    evento.user_name || evento.userName,
    roleLabels[evento.user_role || evento.userRole] || "",
    evento.detail,
    evento.action
  ].join(" ").toLowerCase().includes(busca));
}

function horaDelEvento(evento) {
  const cuando = evento.created_at || evento.createdAt;
  if (!cuando) return "";
  /* El servidor guarda la hora sin zona ("2026-10-14 09:12:03"), que el
     navegador leeria como hora local y mostraria corrida. Se parte el texto. */
  const partes = String(cuando).replace("T", " ").split(" ");
  return (partes[1] || "").slice(0, 5);
}

/* El registro se mira por mes y, dentro del mes, por dia (pedido 2026-11-10). */
function nombreDelMes(mes) {
  const texto = new Date(`${mes}-15T12:00:00`).toLocaleDateString("es-PE", { month: "long", year: "numeric" }).replace(" de ", " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// al cambiar de mes se abre su dia mas reciente con movimientos
function elegirMesDeBitacora(mes) {
  const dias = (bitacora.dias || []).filter((dia) => dia.fecha.startsWith(mes));
  const dia = (dias.find((item) => item.total) || dias[0])?.fecha;
  if (dia) cargarBitacora(dia);
}

function renderDailyAuditReport() {
  const caja = $("#dailyAuditReport");
  if (!caja) return;

  const todosLosDias = bitacora.dias.length ? bitacora.dias : [{ fecha: todayISO(), total: 0 }];
  const mesElegido = String(bitacora.dia || todayISO()).slice(0, 7);
  const selectorMes = $("#auditMonth");
  if (selectorMes) {
    const meses = [...new Set(todosLosDias.map((dia) => dia.fecha.slice(0, 7)))];
    const html = meses.map((mes) => {
      const total = todosLosDias.filter((dia) => dia.fecha.startsWith(mes)).reduce((suma, dia) => suma + dia.total, 0);
      return `<option value="${mes}"${mes === mesElegido ? " selected" : ""}>${escapeHtml(nombreDelMes(mes))} — ${total}</option>`;
    }).join("");
    if (selectorMes.dataset.pintado !== html) {
      selectorMes.innerHTML = html;
      selectorMes.dataset.pintado = html;
    }
  }
  const selector = $("#auditDay");
  if (selector) {
    const dias = todosLosDias.filter((dia) => dia.fecha.startsWith(mesElegido));
    const html = dias.map((dia) => {
      return `<option value="${dia.fecha}"${dia.fecha === bitacora.dia ? " selected" : ""}>${escapeHtml(etiquetaDeDia(dia.fecha))} — ${dia.total}</option>`;
    }).join("");
    if (selector.dataset.pintado !== html) {
      selector.innerHTML = html;
      selector.dataset.pintado = html;
    }
  }

  if (bitacora.cargando && !bitacora.eventos.length) {
    caja.innerHTML = `<p class="muted">Leyendo el registro…</p>`;
    return;
  }
  if (bitacora.error) {
    caja.innerHTML = `<p class="muted">${escapeHtml(bitacora.error)}</p>`;
    return;
  }

  const eventos = eventosDeLaBitacora();
  const rows = eventos.map((evento) => `<tr>
      <td>${escapeHtml(horaDelEvento(evento))}</td>
      <td>${escapeHtml(evento.user_name || evento.userName || "Usuario")}</td>
      <td>${escapeHtml(roleLabels[evento.user_role || evento.userRole] || evento.user_role || evento.userRole || "")}</td>
      <td>${escapeHtml(evento.detail || "")}</td>
    </tr>`).join("");
  const vacio = bitacora.eventos.length
    ? "Ningún movimiento coincide con lo que buscas."
    : "Sin actividad registrada este día.";
  caja.innerHTML = `<table><thead><tr><th>Hora</th><th>Usuario</th><th>Rol</th><th>Movimiento</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="4">${vacio}</td></tr>`}</tbody></table>`;
}

/* Para abrir en Excel: punto y coma como separador y la marca del inicio, que
   es lo que hace que Excel en castellano respete las columnas y los acentos. */
function exportarBitacora() {
  const eventos = eventosDeLaBitacora();
  if (!eventos.length) {
    uiAlert("No hay movimientos para exportar en este día.");
    return;
  }
  const campo = (texto) => `"${String(texto ?? "").replace(/"/g, '""')}"`;
  const lineas = [["Fecha", "Hora", "Usuario", "Rol", "Accion", "Movimiento"].map(campo).join(";")];
  eventos.forEach((evento) => {
    lineas.push([
      evento.event_date || evento.eventDate || bitacora.dia,
      horaDelEvento(evento),
      evento.user_name || evento.userName || "",
      roleLabels[evento.user_role || evento.userRole] || evento.user_role || evento.userRole || "",
      evento.action || "",
      evento.detail || ""
    ].map(campo).join(";"));
  });
  // sin escapes en el codigo: la marca del inicio y el salto, por su numero
  const marcaDeExcel = String.fromCharCode(0xFEFF);
  const salto = String.fromCharCode(13, 10);
  const blob = new Blob([marcaDeExcel + lineas.join(salto)], { type: "text/csv;charset=utf-8;" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(blob);
  enlace.download = `actividad-${bitacora.dia || todayISO()}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

function dailyIncomeBreakdownRows(month) {
  const dates = [...new Set([
    ...state.payments.filter((payment) => payment.date.startsWith(month)).map((payment) => payment.date),
    ...state.expenses.filter((expense) => expense.date.startsWith(month)).map((expense) => expense.date)
  ])].sort();
  return dates.map((date) => {
    const gross = incomeForDate(date);
    const cash = incomeForDate(date, "EFECTIVO");
    const yape = incomeForDate(date, "YAPE");
    const plin = incomeForDate(date, "PLIN");
    const transfer = incomeForDate(date, "TRANSFERENCIA");
    const card = incomeForDate(date, "TARJETA");
    const operationalExpenses = dailyExpenseTotal(date);
    const generalExpenses = dailyGeneralExpenseTotal(date);
    const utilityTransfer = utilityContributionTotalForDate(date);
    const operationalExpenseMethods = {
      cash: operationalExpenseByMethodsForDate(date, ["EFECTIVO"]),
      yape: operationalExpenseByMethodsForDate(date, ["YAPE"]),
      plin: operationalExpenseByMethodsForDate(date, ["PLIN"]),
      transfer: operationalExpenseByMethodsForDate(date, ["TRANSFERENCIA"]),
      card: operationalExpenseByMethodsForDate(date, ["TARJETA"])
    };
    const generalExpenseMethods = {
      cash: generalCashExpenseByMethodsForDate(date, ["EFECTIVO"]),
      yape: generalCashExpenseByMethodsForDate(date, ["YAPE"]),
      plin: generalCashExpenseByMethodsForDate(date, ["PLIN"]),
      transfer: generalCashExpenseByMethodsForDate(date, ["TRANSFERENCIA"]),
      card: generalCashExpenseByMethodsForDate(date, ["TARJETA"])
    };
    const net = gross - operationalExpenses - generalExpenses - utilityTransfer;
    return { date, gross, cash, yape, plin, transfer, card, operationalExpenses, generalExpenses, utilityTransfer, operationalExpenseMethods, generalExpenseMethods, net };
  });
}

function renderDailyIncomeBreakdown(month) {
  const rows = dailyIncomeBreakdownRows(month).map((row) => {
    return `<tr>
      <td>${formatDate(row.date)}</td>
      <td><strong>${money(row.gross)}</strong></td>
      <td>${money(row.cash)}</td>
      <td>${money(row.yape)}</td>
      <td>${money(row.plin)}</td>
      <td>${money(row.transfer)}</td>
      <td>${money(row.card)}</td>
      <td>${money(row.operationalExpenses)}</td>
      <td>${money(row.operationalExpenseMethods.cash)}</td>
      <td>${money(row.operationalExpenseMethods.yape)}</td>
      <td>${money(row.operationalExpenseMethods.plin)}</td>
      <td>${money(row.operationalExpenseMethods.transfer)}</td>
      <td>${money(row.operationalExpenseMethods.card)}</td>
      <td>${money(row.generalExpenses)}</td>
      <td>${money(row.generalExpenseMethods.cash)}</td>
      <td>${money(row.generalExpenseMethods.yape)}</td>
      <td>${money(row.generalExpenseMethods.plin)}</td>
      <td>${money(row.generalExpenseMethods.transfer)}</td>
      <td>${money(row.generalExpenseMethods.card)}</td>
      <td>${money(row.utilityTransfer)}</td>
      <td><strong>${money(row.net)}</strong></td>
    </tr>`;
  }).join("");
  $("#dailyIncomeBreakdownReport").innerHTML = `<table class="daily-income-table"><thead><tr><th>Fecha</th><th>Bruto</th><th>Efectivo</th><th>Yape</th><th>Plin</th><th>Transfer.</th><th>Tarjeta</th><th>Egresos oper.</th><th>Op. efectivo</th><th>Op. yape</th><th>Op. plin</th><th>Op. transfer.</th><th>Op. tarjeta</th><th>Egresos caja gral.</th><th>Caja efectivo</th><th>Caja yape</th><th>Caja plin</th><th>Caja transfer.</th><th>Caja tarjeta</th><th>A utilidad</th><th>Neto</th></tr></thead><tbody>${rows || `<tr><td colspan="21">Sin ingresos registrados este mes.</td></tr>`}</tbody></table>`;
}

/* Semana a semana: los ingresos de cada dia de una semana, al lado del mismo
   dia de la semana del mes con el que se compara, y la diferencia en verde o
   en rojo. Viene de EmpresaFacil (demo/dental/js/render/admin.js), donde lo
   pidio Aurea; el 2026-12-11 el dueno pidio publicarlo para todos. El codigo
   es el mismo: si se cambia alla, se cambia aqui.

   Las semanas son las del calendario, de lunes a domingo, y cada mes tiene
   las suyas; se compara la semana 1 con la semana 1, dia contra el mismo dia.
   Un domingo suelto al inicio del mes se queda en la primera semana.

   El ingreso es incomeForDate, el mismo «Bruto» de «Ingresos por día y
   método». El total de la semana suma todo lo que se ve en cada columna; la
   semana en curso lleva ademas «Hasta hoy», a la misma altura. */
const DIAS_DE_LA_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const semanaElegida = { mes: "", semana: 1 };

function semanasDelMes(mes) {
  const anio = Number(mes.slice(0, 4));
  const numeroDeMes = Number(mes.slice(5, 7));
  const ultimo = new Date(anio, numeroDeMes, 0).getDate();
  const semanas = [];
  let semana = null;
  for (let dia = 1; dia <= ultimo; dia++) {
    const diaDeLaSemana = new Date(anio, numeroDeMes - 1, dia).getDay();
    if (!semana || diaDeLaSemana === 1) {
      if (semana && semana.soloDomingo) {
        semana.soloDomingo = false;
      } else {
        semana = { dias: {}, desde: dia, hasta: dia, soloDomingo: diaDeLaSemana === 0 };
        semanas.push(semana);
      }
    }
    if (!semana.dias[diaDeLaSemana]) semana.dias[diaDeLaSemana] = [];
    semana.dias[diaDeLaSemana].push(`${mes}-${String(dia).padStart(2, "0")}`);
    semana.hasta = dia;
  }
  return semanas;
}

function filasDeSemanaASemana(mes, mesAnterior, semana, hoy = todayISO()) {
  const actuales = semanasDelMes(mes)[semana - 1]?.dias || {};
  const anteriores = semanasDelMes(mesAnterior)[semana - 1]?.dias || {};
  const suma = (fechas) => fechas.reduce((total, fecha) => total + incomeForDate(fecha), 0);
  const filas = [];
  // de lunes a sabado; el domingo solo si ese dia entro algo
  for (const dia of [1, 2, 3, 4, 5, 6, 0]) {
    const fechas = actuales[dia] || [];
    const fechasAnteriores = anteriores[dia] || [];
    if (!fechas.length && !fechasAnteriores.length) continue;
    const yaLlegaron = fechas.filter((fecha) => fecha <= hoy);
    const pendiente = fechas.length > 0 && yaLlegaron.length === 0;
    const actual = yaLlegaron.length ? suma(yaLlegaron) : null;
    const anterior = fechasAnteriores.length ? suma(fechasAnteriores) : null;
    if (dia === 0 && !actual && !anterior) continue;
    const comparable = actual !== null && anterior !== null;
    filas.push({ dia: DIAS_DE_LA_SEMANA[dia], fechas, fechasAnteriores, actual, anterior, pendiente, esHoy: fechas.includes(hoy), diferencia: comparable ? Math.round((actual - anterior) * 100) / 100 : null });
  }
  return filas;
}

function renderSemanaASemana(mes, mesAnterior, oculto) {
  const panel = $("#semanaComparaPanel");
  if (!panel) return;
  panel.hidden = Boolean(oculto);
  if (panel.hidden) return;
  const hoy = todayISO();
  const semanas = semanasDelMes(mes);
  const semanasAnteriores = semanasDelMes(mesAnterior);
  // al entrar o cambiar de mes: la semana de hoy si es el mes en curso
  if (semanaElegida.mes !== mes) {
    semanaElegida.mes = mes;
    const laDeHoy = semanas.findIndex((item) => Object.values(item.dias).some((fechas) => fechas.includes(hoy)));
    semanaElegida.semana = laDeHoy >= 0 ? laDeHoy + 1 : 1;
  }
  if (semanaElegida.semana > semanas.length) semanaElegida.semana = semanas.length;
  const semana = semanaElegida.semana;
  const botones = $("#semanaComparaBotones");
  botones.innerHTML = semanas.map((item, i) => `<button type="button" class="small-btn${i + 1 === semana ? " activo" : ""}" data-semana-compara="${i + 1}" aria-pressed="${i + 1 === semana}" title="Del ${item.desde} al ${item.hasta}">Semana ${i + 1}</button>`).join("");
  if (!botones.dataset.listo) {
    botones.dataset.listo = "1";
    botones.addEventListener("click", (event) => {
      const boton = event.target.closest("[data-semana-compara]");
      if (!boton) return;
      semanaElegida.semana = Number(boton.dataset.semanaCompara) || 1;
      renderReports();
    });
  }
  const filas = filasDeSemanaASemana(mes, mesAnterior, semana, hoy);
  const diaYMes = (fecha) => formatDate(fecha).replace(/\s*\d{4}$/, "");
  const fechasEscritas = (fechas) => escapeHtml(fechas.map(diaYMes).join(" y "));
  const flecha = (diferencia) => {
    if (diferencia === null) return `<span class="muted">—</span>`;
    if (diferencia === 0) return `<span class="semana-compara-dif igual">= igual</span>`;
    return `<span class="semana-compara-dif ${diferencia > 0 ? "sube" : "baja"}">${diferencia > 0 ? "▲ +" : "▼ −"}${money(Math.abs(diferencia))}</span>`;
  };
  const monto = (valor, hayFechas) => (valor === null
    ? `<span class="muted">${hayFechas ? "aún no llega" : "no hay ese día"}</span>`
    : money(valor));
  /* El total suma todo lo que se ve en su columna. La version anterior dejaba
     fuera lo que no tenia con que compararse, y una semana que aun no llega
     mostraba noviembre con sus seis montos y un total de S/ 0: Aurea lo
     reporto como que «falta el total» (2026-12-10). Para la semana en curso
     va ademas la fila «Hasta hoy», que compara solo los dias que ya pasaron:
     ahi es donde se ve si se va ganando o perdiendo. */
  let totalActual = 0;
  let totalAnterior = 0;
  let hastaHoyActual = 0;
  let hastaHoyAnterior = 0;
  const pendientes = filas.filter((fila) => fila.pendiente).length;
  const llegaron = filas.filter((fila) => fila.actual !== null).length;
  const cuerpo = filas.map((fila) => {
    totalActual += fila.actual || 0;
    totalAnterior += fila.anterior || 0;
    if (!fila.pendiente) {
      hastaHoyActual += fila.actual || 0;
      hastaHoyAnterior += fila.anterior || 0;
    }
    return `<tr>
      <td><strong>${fila.dia}</strong>${fila.esHoy ? ` <span class="semana-compara-hoy">hoy</span>` : ""}</td>
      <td>${monto(fila.anterior, fila.fechasAnteriores.length > 0)}<small>${fechasEscritas(fila.fechasAnteriores)}</small></td>
      <td><strong>${monto(fila.actual, fila.fechas.length > 0)}</strong><small>${fechasEscritas(fila.fechas)}</small></td>
      <td>${flecha(fila.diferencia)}</td>
    </tr>`;
  }).join("");
  const redondo = (valor) => Math.round(valor * 100) / 100;
  const enCurso = pendientes > 0 && llegaron > 0;
  const filaHastaHoy = enCurso
    ? `<tr class="semana-compara-hasta-hoy"><td><strong>Hasta hoy</strong></td><td><strong>${money(hastaHoyAnterior)}</strong></td><td><strong>${money(hastaHoyActual)}</strong></td><td>${flecha(redondo(hastaHoyActual - hastaHoyAnterior))}</td></tr>`
    : "";
  const totalDelMes = llegaron > 0 ? money(totalActual) : `<span class="muted">aún no llega</span>`;
  const diferenciaDelTotal = pendientes > 0
    ? `<span class="muted">${enCurso ? "semana en curso" : "—"}</span>`
    : flecha(filas.length ? redondo(totalActual - totalAnterior) : null);
  const nombreDelMes = (cual) => new Date(Number(cual.slice(0, 4)), Number(cual.slice(5, 7)) - 1, 1).toLocaleDateString("es-PE", { month: "long" }).toLowerCase();
  const tramo = (item, cual) => (item ? `${item.desde === item.hasta ? `el ${item.desde}` : `del ${item.desde} al ${item.hasta}`} de ${nombreDelMes(cual)}` : `${nombreDelMes(cual)} no tiene esa semana`);
  const nota = enCurso
    ? "La semana aún no termina: «Hasta hoy» compara solo los días que ya pasaron."
    : pendientes > 0
      ? `Esta semana aún no llega en ${nombreDelMes(mes)}.`
      : "Cada día se compara con el mismo día de la semana del otro mes.";
  $("#semanaComparaReport").innerHTML = `<table class="semana-compara-tabla">
    <thead><tr><th>Día</th><th>${escapeHtml(monthLabel(mesAnterior))}</th><th>${escapeHtml(monthLabel(mes))}</th><th>Diferencia</th></tr></thead>
    <tbody>${cuerpo || `<tr><td colspan="4">Sin días en esta semana.</td></tr>`}</tbody>
    <tfoot>${filaHastaHoy}<tr><td><strong>Total de la semana</strong></td><td><strong>${money(totalAnterior)}</strong></td><td><strong>${totalDelMes}</strong></td><td>${diferenciaDelTotal}</td></tr></tfoot>
  </table>
  <p class="muted semana-compara-nota">Semana ${semana}: ${escapeHtml(tramo(semanas[semana - 1], mes))}, contra ${escapeHtml(tramo(semanasAnteriores[semana - 1], mesAnterior))}. ${nota}</p>`;
}


/* ---------- «Mes a mes» detallado por tipo de gasto ----------
   Las filas del cuadro de Reportes (dos meses) y de la ventana de todos los
   meses. Los gastos salen cada uno en su tipo -materiales, laboratorio,
   personal, local...- en vez de las tres bolsas de antes («Gastos compras»,
   «Compras con utilidad», «Pagos a terceros»), que juntaban todo y no decian
   en que se iba la plata. Solo se listan los tipos con movimiento en alguno
   de los meses pedidos. El retiro del dueno y las compras con utilidad van
   despues del total: no son gasto de la operacion. Igual que en Aurea. */
const COLOR_SIN_CLASIFICAR_MES_A_MES = "#b0a99a";
const COLOR_DEL_TOTAL_MES_A_MES = "#c2553f";
const COLOR_CON_UTILIDAD_MES_A_MES = "#4b5563";

function gastosPorTipoDelMes(month) {
  const montos = {};
  let sinClasificar = 0;
  state.expenses
    .filter((expense) => String(expense.date || "").startsWith(month))
    .forEach((expense) => {
      const tipo = tipoDeGasto(expense);
      if (tipo === null) return;
      const monto = Number(expense.amount || 0);
      if (tipo === "") sinClasificar += monto;
      else montos[tipo] = (montos[tipo] || 0) + monto;
    });
  return { montos, sinClasificar };
}

function filasDeMesAMes(meses) {
  const redondo = (valor) => Math.round(Number(valor || 0) * 100) / 100;
  const hayMovimiento = (valores) => valores.some((valor) => Math.abs(valor) > 0.004);
  const metricas = meses.map((month) => reportMetrics(month));
  const fila = (id, nombre, valores, extra = {}) => ({ id, nombre, valores: valores.map(redondo), dinero: true, suma: true, ...extra });
  const filas = [fila("ingresos", "Ingresos", metricas.map((metrica) => metrica.income))];

  const gastos = meses.map(gastosPorTipoDelMes);
  TIPOS_DE_GASTO.filter((tipo) => tipo.id !== "RETIRO").forEach((tipo) => {
    const valores = gastos.map((gasto) => gasto.montos[tipo.id] || 0);
    if (hayMovimiento(valores)) filas.push(fila(`tipo-${tipo.id}`, tipo.nombre, valores, { gasto: true, color: tipo.color }));
  });
  const sinClasificar = gastos.map((gasto) => gasto.sinClasificar);
  if (hayMovimiento(sinClasificar)) filas.push(fila("tipo-sin-clasificar", "Sin clasificar", sinClasificar, { gasto: true, color: COLOR_SIN_CLASIFICAR_MES_A_MES }));
  const total = gastos.map((gasto) =>
    Object.entries(gasto.montos).reduce((suma, [id, monto]) => suma + (id === "RETIRO" ? 0 : monto), 0) + gasto.sinClasificar);
  filas.push(fila("gastos", "Total de gastos", total, { gasto: true, total: true, color: COLOR_DEL_TOTAL_MES_A_MES }));
  const retiro = gastos.map((gasto) => gasto.montos.RETIRO || 0);
  if (hayMovimiento(retiro)) filas.push(fila("tipo-RETIRO", "Retiro del dueño", retiro, { gasto: true, color: tipoDeGastoPorId("RETIRO").color }));
  const conUtilidad = metricas.map((metrica) => metrica.utilityPurchases);
  if (hayMovimiento(conUtilidad)) filas.push(fila("utilidad", "Compras con utilidad", conUtilidad, { gasto: true, color: COLOR_CON_UTILIDAD_MES_A_MES }));

  filas.push(
    { id: "nuevos", nombre: "Pacientes nuevos", valores: metricas.map((metrica) => metrica.newPatients.length), dinero: false, suma: true },
    { id: "atendidos", nombre: "Pacientes atendidos", valores: metricas.map((metrica) => metrica.attended), dinero: false, suma: true },
    // la misma persona con cita en dos meses se contaria dos veces: sin total
    { id: "con-cita", nombre: "Pacientes con cita", valores: metricas.map((metrica) => metrica.patientsSeen), dinero: false, suma: false }
  );
  return filas;
}

/* El punto de color junto al nombre de la fila. Las filas sin color propio
   (los ingresos) llevan el del sistema; `vacio` deja el hueco para que los
   nombres queden alineados. */
function puntoDeFilaMesAMes(fila, { vacio = false } = {}) {
  if (vacio) return `<span class="mes-a-mes-punto vacio"></span>`;
  return `<span class="mes-a-mes-punto"${fila.color ? ` style="background:${escapeHtml(fila.color)}"` : ""}></span>`;
}

/* Del primer mes con cobros, egresos o citas hasta el mes en curso, con tope
   de 24: mas meses ya no se leen en una linea. Siempre al menos dos, porque
   con un solo punto no hay linea. */
const MAXIMO_DE_MESES_MES_A_MES = 24;

function mesesHastaHoyParaMesAMes() {
  const actual = todayISO().slice(0, 7);
  const esMes = (texto) => /^\d{4}-\d{2}$/.test(texto);
  let primero = actual;
  [state.payments, state.expenses, state.appointments].forEach((lista) => {
    (lista || []).forEach((item) => {
      const mes = String(item?.date || "").slice(0, 7);
      if (esMes(mes) && mes < primero) primero = mes;
    });
  });
  const meses = [];
  let [anio, mes] = actual.split("-").map(Number);
  while (meses.length < MAXIMO_DE_MESES_MES_A_MES) {
    const texto = `${anio}-${String(mes).padStart(2, "0")}`;
    meses.unshift(texto);
    if (texto <= primero && meses.length >= 2) break;
    mes -= 1;
    if (mes === 0) { mes = 12; anio -= 1; }
  }
  return meses;
}

/* Una curva suave que pasa por todos los puntos sin pasarse de ellos: entre
   dos meses iguales se queda plana y el cero se queda en cero (Fritsch-Carlson). */
function curvaSuaveMesAMes(puntos) {
  const n = puntos.length;
  if (n < 2) return n ? `M${puntos[0][0]},${puntos[0][1]}` : "";
  const d = puntos.slice(1).map((punto, i) => (punto[1] - puntos[i][1]) / (punto[0] - puntos[i][0]));
  const m = puntos.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    if (d[i - 1] * d[i] <= 0) return 0;
    const medio = (d[i - 1] + d[i]) / 2;
    const limite = 3 * Math.min(Math.abs(d[i - 1]), Math.abs(d[i]));
    return Math.sign(medio) * Math.min(Math.abs(medio), limite);
  });
  let ruta = `M${puntos[0][0]},${puntos[0][1]}`;
  for (let i = 0; i < n - 1; i += 1) {
    const dx = (puntos[i + 1][0] - puntos[i][0]) / 3;
    ruta += ` C${puntos[i][0] + dx},${puntos[i][1] + m[i] * dx} ${puntos[i + 1][0] - dx},${puntos[i + 1][1] - m[i + 1] * dx} ${puntos[i + 1][0]},${puntos[i + 1][1]}`;
  }
  return ruta;
}

const mesCortoMesAMes = (month) => `${MESES_CORTOS[Number(month.slice(5, 7)) - 1]} ${month.slice(2, 4)}`;
const enteroMesAMes = (valor) => Math.round(Number(valor || 0)).toLocaleString("es-PE");

function graficoDeLineasMesAMes(meses, series) {
  const width = 900;
  const height = 280;
  const padL = 62;
  const padR = 28;
  const padTop = 28;
  const padBottom = 36;
  const base = height - padBottom;
  const tope = Math.max(1, ...series.flatMap((serie) => serie.valores));
  const pasoRedondo = (minimo) => {
    if (minimo <= 1) return 1;
    const magnitud = 10 ** Math.floor(Math.log10(minimo));
    return [1, 2, 5, 10].map((factor) => factor * magnitud).find((paso) => paso >= minimo);
  };
  const paso = pasoRedondo(tope / 4);
  const max = tope * 1.1;
  const x = (index) => padL + (index * (width - padL - padR)) / Math.max(1, meses.length - 1);
  const y = (valor) => base - (valor / max) * (base - padTop);
  const rayas = [];
  for (let valor = 0; valor <= tope * 1.001; valor += paso) rayas.push(valor);
  const cuadricula = rayas.map((valor) =>
    `<line x1="${padL}" y1="${y(valor)}" x2="${width - padR}" y2="${y(valor)}" class="chart-grid"></line>
     <text x="${padL - 8}" y="${y(valor) + 4}" text-anchor="end" class="chart-eje">${enteroMesAMes(valor)}</text>`).join("");
  // con muchos meses las etiquetas de abajo se pisan: se salta de a dos o de a tres
  const salto = Math.ceil(meses.length / 13);
  const etiquetasDeMes = meses.map((month, index) =>
    ((meses.length - 1 - index) % salto === 0 ? `<text x="${x(index)}" y="${height - 10}" text-anchor="middle">${mesCortoMesAMes(month)}</text>` : "")).join("");
  /* El monto de cada punto, con el color de su linea. Cuando varios gastos
     del mismo mes quedan a la misma altura se apilan uno debajo del otro en
     vez de montarse. Un cero no se escribe, salvo en la primera linea. Con
     mas de trece meses no se escribe ninguno: no entrarian. */
  const principal = series[0];
  const ALTO_DE_RENGLON = 12;
  const numeros = meses.length > 13 ? "" : meses.map((_, index) => {
    const delMes = series
      .filter((serie) => serie === principal || serie.valores[index] > 0)
      .map((serie) => ({ valor: serie.valores[index], color: serie.color, fina: serie !== principal, alto: y(serie.valores[index]) - 9 }))
      .sort((a, b) => a.alto - b.alto);
    delMes.forEach((numero, orden) => {
      const minimo = orden === 0 ? 14 : delMes[orden - 1].alto + ALTO_DE_RENGLON;
      if (numero.alto < minimo) numero.alto = minimo;
    });
    for (let orden = delMes.length - 1; orden >= 0; orden -= 1) {
      const maximo = orden === delMes.length - 1 ? base - 4 : delMes[orden + 1].alto - ALTO_DE_RENGLON;
      if (delMes[orden].alto > maximo) delMes[orden].alto = maximo;
    }
    return delMes.map((numero) =>
      `<text x="${x(index)}" y="${numero.alto}" text-anchor="middle" class="chart-value${numero.fina ? " chart-value-fina" : ""}"${numero.color ? ` style="fill:${escapeHtml(numero.color)}"` : ""}>${enteroMesAMes(numero.valor)}</text>`).join("");
  }).join("");
  const ruta = (serie) => curvaSuaveMesAMes(serie.valores.map((valor, index) => [x(index), y(valor)]));
  const area = `${ruta(principal)} L${x(meses.length - 1)},${base} L${padL},${base} Z`;
  const colorDelArea = principal.color ? escapeHtml(principal.color) : "currentColor";
  // la primera linea es la gruesa, con su area; las demas van finas
  const lineas = [...series].reverse().map((serie) => {
    const gruesa = serie === principal;
    return `<path d="${ruta(serie)}" class="${gruesa ? "chart-line" : "chart-line-fina"}" fill="none"${serie.color ? ` style="stroke:${escapeHtml(serie.color)}"` : ""}></path>`;
  }).join("");
  const puntos = [...series].reverse().map((serie) => serie.valores.map((valor, index) =>
    `<circle cx="${x(index)}" cy="${y(valor)}" r="${serie === principal ? 4.5 : 3.2}"${serie === principal ? "" : ` class="chart-punto-fino"`}${serie.color ? ` style="fill:${escapeHtml(serie.color)}"` : ""}></circle>`).join("")).join("");
  return `<svg class="report-line-chart mes-a-mes-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(series.map((serie) => serie.nombre).join(", "))}, mes a mes">
      <defs>
        <linearGradient id="mesAMesArea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="${colorDelArea}" stop-opacity="0.16"></stop>
          <stop offset="100%" stop-color="${colorDelArea}" stop-opacity="0.01"></stop>
        </linearGradient>
      </defs>
      ${cuadricula}
      <path d="${area}" fill="url(#mesAMesArea)" stroke="none"></path>
      ${lineas}
      ${puntos}
      ${etiquetasDeMes}
      ${numeros}
    </svg>`;
}

/* La ventana de «Mes a mes» (icono del panel): todos los meses en un grafico
   de lineas y una tabla. Arranca con los ingresos y una linea por cada gasto;
   con la lista de arriba -o tocando una fila- se ve un solo indicador, o los
   ingresos contra el total de gastos. */
const MES_A_MES_DETALLE = "";
const MES_A_MES_TOTALES = "totales";

function renderGraficoMesAMes(elegido) {
  const cuerpo = $("#mesAMesBody");
  const lista = $("#mesAMesIndicador");
  if (!cuerpo || !lista) return;
  const meses = mesesHastaHoyParaMesAMes();
  const filas = filasDeMesAMes(meses);
  let indicador = elegido === undefined ? lista.value : elegido;
  if (indicador !== MES_A_MES_DETALLE && indicador !== MES_A_MES_TOTALES && !filas.some((fila) => fila.id === indicador)) indicador = MES_A_MES_DETALLE;
  lista.innerHTML = `<option value="${MES_A_MES_DETALLE}">Ingresos y cada gasto</option><option value="${MES_A_MES_TOTALES}">Ingresos y total de gastos</option>`
    + filas.map((fila) => `<option value="${escapeHtml(fila.id)}">${escapeHtml(fila.nombre)}</option>`).join("");
  lista.value = indicador;

  let series;
  if (indicador === MES_A_MES_DETALLE) series = filas.filter((fila) => fila.id === "ingresos" || (fila.gasto && !fila.total));
  else if (indicador === MES_A_MES_TOTALES) series = filas.filter((fila) => fila.id === "ingresos" || fila.id === "gastos");
  else series = filas.filter((fila) => fila.id === indicador);
  // en el detalle estan casi todas dibujadas: resaltarlas a todas no dice nada
  const dibujadas = new Set(series.length <= 2 ? series.map((serie) => serie.id) : []);
  const enSoles = series.every((serie) => serie.dinero);
  const leyenda = series.map((serie) => `<span>${puntoDeFilaMesAMes(serie)}${escapeHtml(serie.nombre)}</span>`).join("");
  const conDecimales = (valor) => Number(valor || 0).toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const celda = (fila, valor) => (fila.dinero ? conDecimales(valor) : valor);
  const total = (fila) => (fila.suma ? celda(fila, fila.valores.reduce((suma, valor) => suma + valor, 0)) : "—");

  cuerpo.innerHTML = `
    <div class="chart-summary">
      <span>${mesCortoMesAMes(meses[0])} a ${mesCortoMesAMes(meses[meses.length - 1])} · ${meses.length} meses${enSoles ? " · montos en soles" : ""}</span>
    </div>
    <div class="mes-a-mes-leyenda">${leyenda}</div>
    <div class="year-chart-lienzo">${graficoDeLineasMesAMes(meses, series)}</div>
    <div class="table-wrap"><table class="year-chart-table mes-a-mes-tabla">
      <thead><tr><th>Indicador</th>${meses.map((month) => `<th>${mesCortoMesAMes(month)}</th>`).join("")}<th>Total</th></tr></thead>
      <tbody>
        ${filas.map((fila) => `<tr data-mes-a-mes-fila="${escapeHtml(fila.id)}" class="${[fila.total ? "mes-a-mes-total" : "", dibujadas.has(fila.id) ? "elegida" : ""].join(" ").trim()}" title="Ver en el gráfico">
          <td>${puntoDeFilaMesAMes(fila, { vacio: !fila.dinero })}${escapeHtml(fila.nombre)}</td>${fila.valores.map((valor) => `<td>${celda(fila, valor)}</td>`).join("")}<td>${total(fila)}</td>
        </tr>`).join("")}
      </tbody>
    </table></div>
    <p class="mes-a-mes-nota">Toca una fila para verla sola en el gráfico.</p>
  `;
}

/* CM trae citas, cobros y egresos por rango de fechas (solo lo que la
   pantalla necesita), asi que antes de dibujar todos los meses hay que
   pedirselos al servidor una vez; despues quedan en memoria mientras la
   pagina siga abierta. Si la carga falla se dibuja con lo que haya y se
   vuelve a intentar la proxima vez que se abra. */
let mesAMesYaCargado = false;

function abrirMesAMes() {
  const dialogo = $("#mesAMesDialog");
  const cuerpo = $("#mesAMesBody");
  if (!dialogo || !cuerpo) return;
  dialogo.showModal();
  if (API_ENABLED && apiToken && !mesAMesYaCargado) {
    cuerpo.innerHTML = `<p class="muted">Cargando todos los meses…</p>`;
    const hoy = todayISO();
    const inicio = new Date(Number(hoy.slice(0, 4)), Number(hoy.slice(5, 7)) - MAXIMO_DE_MESES_MES_A_MES, 1);
    const desde = `${inicio.getFullYear()}-${String(inicio.getMonth() + 1).padStart(2, "0")}-01`;
    Promise.resolve(refreshOperationalRangeApi(desde, monthEnd(hoy.slice(0, 7)), { rerender: false, esperarTurno: true }))
      .then(() => { mesAMesYaCargado = true; }, () => {})
      .then(() => { if (dialogo.open) renderGraficoMesAMes(MES_A_MES_DETALLE); });
    return;
  }
  renderGraficoMesAMes(MES_A_MES_DETALLE);
}

function renderReports() {
  if (!$("#reportMonth").value) $("#reportMonth").value = todayISO().slice(0, 7);
  if (!$("#compareMonth").value) $("#compareMonth").value = previousMonth($("#reportMonth").value);
  const month = $("#reportMonth").value;
  const compareMonth = $("#compareMonth").value;
  const metrics = reportMetrics(month);
  const compare = reportMetrics(compareMonth);
  const appointments = metrics.appointments;
  $("#reportAppointments").textContent = appointments.length;
  $("#reportIncome").textContent = money(metrics.income);
  $("#reportNewPatients").textContent = metrics.newPatients.length;
  $("#reportReceptionNewPatients").textContent = metrics.receptionNewPatients.length;
  $("#reportOldPatients").textContent = metrics.oldPatients;
  $("#reportInactivePatients").textContent = metrics.inactivePatients;
  $("#reportStaffExpenses").textContent = money(metrics.staffExpenses);
  $("#reportPurchaseExpenses").textContent = money(metrics.purchaseExpenses);
  $("#reportUtilityPurchases").textContent = money(metrics.utilityPurchases);

  /* Las filas salen de filasDeMesAMes: cada gasto va en su tipo, con su
     punto de color, y son las mismas filas del grafico de todos los meses
     (icono del panel). */
  const compareRows = filasDeMesAMes([month, compareMonth]).map((fila) => {
    const [current, previous] = fila.valores;
    const escribir = (valor) => (fila.dinero ? money(valor) : valor);
    return `<tr${fila.total ? ` class="mes-a-mes-total"` : ""}><td>${puntoDeFilaMesAMes(fila, { vacio: !fila.dinero })}${escapeHtml(fila.nombre)}</td><td>${escribir(current)}</td><td>${escribir(previous)}</td><td><strong>${escribir(Math.round((current - previous) * 100) / 100)}</strong></td></tr>`;
  }).join("");
  $("#monthCompareReport").classList.add("mes-a-mes-detallado");
  $("#monthCompareReport").innerHTML = `<table><thead><tr><th>Indicador</th><th>${monthLabel(month)}</th><th>${monthLabel(compareMonth)}</th><th>Variación</th></tr></thead><tbody>${compareRows}</tbody></table>`;
  renderDailyIncomeBreakdown(month);
  renderSemanaASemana(month, compareMonth, false);

  renderCommissions();

  const serviceMap = appointments.reduce((map, appointment) => {
    map[appointment.service] = (map[appointment.service] || 0) + 1;
    return map;
  }, {});
  const serviceRows = Object.entries(serviceMap)
    .sort((a, b) => b[1] - a[1])
    .map(([service, count]) => `<tr><td>${escapeHtml(service)}</td><td>${count}</td></tr>`)
    .join("");
  $("#serviceReport").innerHTML = `<table><thead><tr><th>Servicio</th><th>Citas</th></tr></thead><tbody>${serviceRows || `<tr><td colspan="2">Sin datos</td></tr>`}</tbody></table>`;

  const ageRows = metrics.ageGroups
    .map((item) => `<tr><td>${escapeHtml(item.group)}</td><td>${item.count}</td></tr>`)
    .join("");
  $("#ageReport").innerHTML = `<table><thead><tr><th>Grupo de edad</th><th>Pacientes con cita</th></tr></thead><tbody>${ageRows}</tbody></table>`;
  renderDailyAuditReport();
  renderMiniLineChart($("#monthlyCareChart"), monthlyCareData(month));
  renderReceptionNewPatientsWidget(month);
}

/* Un precio por cada servicio escrito arriba. Sale de la caja de servicios y no
   de la lista guardada, para que al escribir uno nuevo aparezca su fila; lo ya
   tecleado en una fila se respeta mientras se escribe. Al pintar desde cero
   manda lo guardado, que puede venir de otro equipo. */
function renderPreciosDeConfig(conservarTecleado = false) {
  const form = $("#configForm");
  const caja = $("#configPreciosLista");
  if (!form || !caja) return;
  const tecleados = new Map(!conservarTecleado ? [] : [...caja.querySelectorAll("[data-precio-de]")]
    .map((campo) => [campo.dataset.precioDe.toLowerCase(), campo.value]));
  const guardados = new Map(state.services.map((service) => [service.name.toLowerCase(), service.price]));
  const nombres = String(form.services.value || "").split(",").map((item) => item.trim()).filter(Boolean);
  /* Lo que el odontograma puede mandar al plan y esta lista no tiene: sin
     servicio no hay de donde sacar el precio y la linea baja vacia. Se dice
     aqui, donde se arregla, y sale de la lista guardada. */
  const aviso = $("#configPreciosAviso");
  if (aviso) {
    const faltan = trabajosSinPrecio(state.services || []);
    aviso.hidden = !faltan.length;
    aviso.innerHTML = faltan.length
      ? `<strong>El odontograma no encuentra precio para ${faltan.length === 1 ? "1 trabajo" : `${faltan.length} trabajos`}</strong>
        <span>Si haces alguno, agrégalo arriba en «Servicios» y ponle su precio: bajará solo al plan de tratamiento.</span>
        <div class="config-precios-faltan">${faltan.map((nombre) => `<span>${escapeHtml(nombre)}</span>`).join("")}</div>`
      : "";
  }
  caja.innerHTML = nombres.length
    ? nombres.map((nombre, i) => {
      const clave = nombre.toLowerCase();
      const original = Number(guardados.get(clave) || 0);
      const valor = tecleados.has(clave) ? tecleados.get(clave) : original;
      return `<div class="config-precio-item">
        <label for="cfg-precio-${i}">${escapeHtml(nombre)}</label>
        <span class="muted">S/</span>
        <input id="cfg-precio-${i}" type="number" min="0" step="0.5" inputmode="decimal" value="${escapeHtml(String(valor))}" data-precio-de="${escapeHtml(nombre)}" data-original="${original}" />
      </div>`;
    }).join("")
    : `<p class="muted">Escribe primero los servicios.</p>`;
}


/* Si el formulario tiene algo escrito sin guardar, el refresco de los datos no
   lo toca. Antes el unico escudo era que el cursor estuviera dentro: bastaba
   hacer clic fuera y el siguiente refresco reescribia los campos con lo que
   habia en el servidor, asi que un tratamiento recien renombrado volvia a su
   nombre viejo y al pulsar Guardar se guardaba lo viejo. */
function configTieneCambiosSinGuardar() {
  const form = $("#configForm");
  return Boolean(form && form.dataset.tocado === "1");
}

function olvidarCambiosDeConfig() {
  const form = $("#configForm");
  if (form) delete form.dataset.tocado;
}

function renderConfig() {
  const form = $("#configForm");
  const escribiendo = (document.activeElement && form.contains(document.activeElement))
    || configTieneCambiosSinGuardar();
  if (!escribiendo) {
    form.clinicName.value = state.config.clinicName;
    /* La direccion y la ciudad salen en el membrete de la historia, del
       consentimiento y de la proforma, y en el "En Moyobamba" del cierre. */
    if (form.issuerAddress) form.issuerAddress.value = state.config.issuerAddress || "";
    if (form.issuerRuc) form.issuerRuc.value = state.config.issuerRuc || "";
    if (form.issuerDistrict) form.issuerDistrict.value = state.config.issuerDistrict || "";
    form.start.value = state.config.start;
    form.end.value = state.config.end;
    form.interval.value = state.config.interval;
    form.inactiveDays.value = state.config.inactiveDays;
    if (form.lockAfterMinutes) form.lockAfterMinutes.value = String(state.config.lockAfterMinutes || 0);
    form.whatsapp.value = state.config.whatsapp;
    form.enableAgendaPayments.checked = state.config.enableAgendaPayments !== false;
    form.doctors.value = state.config.doctors.join(", ");
    form.units.value = state.config.units.join(", ");
    form.services.value = state.services.filter((service) => service.active).map((service) => service.name).join(", ");
  }
  renderPreciosDeConfig();
  window.RespaldoDrive?.render();
  renderUsers();
}

/* «Pasar pacientes a otro doctor». Lo que cada doctor tiene a su nombre lo
   cuenta el servidor, porque el navegador solo carga las citas de unos dias.
   En «De» sale tambien quien ya no tiene usuario activo -primero, que es de
   quien casi siempre se quiere pasar-; en «A», los doctores activos. */
let asignacionesDeDoctores = null;
function pintarPasarPacientes() {
  const de = $("#pasarPacientesDe");
  const a = $("#pasarPacientesA");
  if (!de || !a) return;
  const elegidoDe = de.value;
  const elegidoA = a.value;
  const doctores = state.config.doctors || [];
  const activos = new Set(doctores);
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const filas = [...(asignacionesDeDoctores || [])]
    .sort((x, y) => (activos.has(x.doctor) ? 1 : 0) - (activos.has(y.doctor) ? 1 : 0) || x.doctor.localeCompare(y.doctor, "es"));
  de.innerHTML = filas
    .map((fila) => `<option value="${escapeHtml(fila.doctor)}">${escapeHtml(fila.doctor)} — ${plural(fila.pacientes, "paciente", "pacientes")}, ${plural(fila.citas, "cita pendiente", "citas pendientes")}</option>`)
    .join("") || `<option value="">${asignacionesDeDoctores ? "No hay pacientes con doctor asignado" : "Cargando…"}</option>`;
  a.innerHTML = doctores.map((doctor) => `<option value="${escapeHtml(doctor)}">${escapeHtml(doctor)}</option>`).join("");
  if (elegidoDe && filas.some((fila) => fila.doctor === elegidoDe)) de.value = elegidoDe;
  if (elegidoA && doctores.includes(elegidoA)) a.value = elegidoA;
}
async function cargarAsignacionesDeDoctores() {
  if (!API_ENABLED || !apiToken || !puedeAdministrarUsuarios()) return;
  try {
    const resultado = await apiFetch("/api/doctor-assignments");
    asignacionesDeDoctores = Array.isArray(resultado.assignments) ? resultado.assignments : [];
  } catch {
    asignacionesDeDoctores = asignacionesDeDoctores || [];
  }
  pintarPasarPacientes();
}

function renderUsers() {
  pintarPasarPacientes();
  const table = $("#usersTable");
  if (!table) return;
  // el dueno ve las cuentas de administrador, pero no las toca
  const intocable = (user) => user.role === "ADMIN" && !isAdmin();
  table.innerHTML = state.users.map((user) => `<tr>
    <td>${escapeHtml(user.name)}</td>
    <td>${escapeHtml(user.username)}</td>
    <td>${roleLabels[user.role] || user.role}</td>
    <td>${user.active ? "Activo" : "Inactivo"}</td>
    <td>
      ${intocable(user) ? "" : `<button class="ghost" data-edit-user="${user.id}">Editar</button>`}
      ${user.id !== "u-admin" && !intocable(user) ? `<button class="ghost" data-toggle-user="${user.id}">${user.active ? "Desactivar" : "Activar"}</button>` : ""}
      ${user.id !== "u-admin" && user.id !== currentUserId && !intocable(user)
        ? `<button class="ghost danger-btn" data-delete-user="${user.id}">Eliminar</button>`
        : ""}
    </td>
  </tr>`).join("");
}

function cashBalanceStartDate() {
  const today = todayISO();
  const day = Number(today.slice(8, 10));
  const month = today.slice(0, 7);
  return `${day <= 5 ? previousMonth(month) : month}-01`;
}

function isFromCashBalancePeriod(item) {
  return String(item?.date || "") >= cashBalanceStartDate();
}

function cashBalancePeriodLabel() {
  return `${formatDate(cashBalanceStartDate())} - ${formatDate(todayISO())}`;
}

function nextMonth(month) {
  const [year, value] = String(month || todayISO().slice(0, 7)).split("-").map(Number);
  const date = new Date(year, value, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthKeysInRange(fromDate, toDate) {
  const months = [];
  let month = String(fromDate || todayISO()).slice(0, 7);
  const lastMonth = String(toDate || fromDate || todayISO()).slice(0, 7);
  while (month <= lastMonth) {
    months.push(month);
    month = nextMonth(month);
  }
  return months;
}

function monthlyOpening(month) {
  const opening = state.config.monthlyOpenings?.[month] || {};
  return {
    cash: Number(opening.cash || 0),
    bank: Number(opening.bank || 0)
  };
}

function monthlyOpeningForRange(fromDate, toDate) {
  return monthKeysInRange(fromDate, toDate).reduce((total, month) => {
    const opening = monthlyOpening(month);
    total.cash += opening.cash;
    total.bank += opening.bank;
    return total;
  }, { cash: 0, bank: 0 });
}

function openingMonthForForm() {
  return selectedCashReportRange?.month || todayISO().slice(0, 7);
}

function generalCashBalances(options = {}) {
  const fromDate = options.from || cashBalanceStartDate();
  const toDate = options.to || todayISO();
  const opening = monthlyOpeningForRange(fromDate, toDate);
  const inRange = (item) => {
    const date = String(item?.date || "");
    return date >= fromDate && date <= toDate;
  };
  const balancePayments = state.payments.filter(inRange);
  const balanceExpenses = state.expenses.filter(inRange);
  const allUtilityMovements = state.expenses.filter((expense) => isUtilityContribution(expense) || isUtilityPurchase(expense));
  const pettyCashDates = [...new Set([
    ...state.pettyCashAllocations.map((item) => item.date),
    ...state.cashSessions.map((session) => session.date)
  ])].filter((date) => String(date || "") >= fromDate && String(date || "") <= toDate);
  const pettyCash = pettyCashDates.reduce((sum, date) => sum + pettyCashDeliveredForDate(date), 0);
  const cashIncome = balancePayments
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, ["EFECTIVO"]), 0);
  const walletIncome = balancePayments
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, ["YAPE", "PLIN"]), 0);
  const transferIncome = balancePayments
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, ["TRANSFERENCIA"]), 0);
  /* La tarjeta entra por el POS, no por la billetera: es su propia bolsa. */
  const cardIncome = balancePayments
    .reduce((sum, payment) => sum + paymentAmountForMethods(payment, ["TARJETA"]), 0);
  const cashExpenses = balanceExpenses
    .filter((expense) => expense.source !== "UTILIDAD" && String(expense.method || "").toUpperCase() === "EFECTIVO")
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const walletExpenses = balanceExpenses
    .filter((expense) => expense.source !== "UTILIDAD" && ["YAPE", "PLIN"].includes(String(expense.method || "").toUpperCase()))
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const transferExpenses = balanceExpenses
    .filter((expense) => expense.source !== "UTILIDAD" && String(expense.method || "").toUpperCase() === "TRANSFERENCIA")
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const cardExpenses = balanceExpenses
    .filter((expense) => expense.source !== "UTILIDAD" && String(expense.method || "").toUpperCase() === "TARJETA")
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const utilityContributions = allUtilityMovements
    .filter(isUtilityContribution)
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const utilityPurchases = allUtilityMovements
    .filter(isUtilityPurchase)
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const cash = opening.cash + cashIncome - cashExpenses - pettyCash;
  const wallet = opening.bank + walletIncome - walletExpenses;
  const transfer = transferIncome - transferExpenses;
  const card = cardIncome - cardExpenses;
  const bank = wallet + transfer + card;
  const utility = Number(state.config.generalUtilityOpening || 0) + utilityContributions - utilityPurchases;
  return {
    cash,
    bank,
    wallet,
    transfer,
    card,
    utility,
    total: cash + bank,
    cashOpening: opening.cash,
    bankOpening: opening.bank,
    utilityOpening: Number(state.config.generalUtilityOpening || 0),
    cashIncome,
    walletIncome,
    transferIncome,
    cardIncome,
    cashExpenses,
    walletExpenses,
    transferExpenses,
    cardExpenses,
    utilityContributions,
    utilityPurchases,
    pettyCash,
    fromDate,
    toDate
  };
}

function openGeneralBalanceDetail(type, options = {}) {
  const title = $("#generalBalanceDetailTitle");
  const summary = $("#generalBalanceDetailSummary");
  const head = $("#generalBalanceDetailHead");
  const body = $("#generalBalanceDetailBody");
  if (!title || !summary || !head || !body) return;
  const isCash = type === "cash";
  const isUtility = type === "utility";
  const fromDate = options.from || cashBalanceStartDate();
  const toDate = options.to || todayISO();
  const periodLabel = options.label || `${formatDate(fromDate)} - ${formatDate(toDate)}`;
  const balances = generalCashBalances({ from: fromDate, to: toDate });
  if (isUtility) {
    const movements = utilityMovements();
    const totalContributions = movements.filter(isUtilityContribution).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalPurchases = movements.filter(isUtilityPurchase).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    title.textContent = "Movimientos de utilidad";
    summary.innerHTML = `<span>Utilidad inicial: <strong>${money(balances.utilityOpening)}</strong></span><span>Aportes: <strong>${money(totalContributions)}</strong></span><span>Compras: <strong>${money(totalPurchases)}</strong></span><span>Saldo actual: <strong>${money(balances.utility)}</strong></span>`;
    head.innerHTML = `<tr><th>Fecha</th><th>Movimiento</th><th>Método</th><th>Monto</th><th>Detalle</th></tr>`;
    body.innerHTML = movements.map((item) => {
      const isPurchase = isUtilityPurchase(item);
      return `<tr>
        <td>${formatDate(item.date)}</td>
        <td><span class="status ${isPurchase ? "danger" : ""}">${isPurchase ? "COMPRA" : "APORTE"}</span></td>
        <td>${escapeHtml(item.method || "")}</td>
        <td><strong>${isPurchase ? "-" : ""}${money(item.amount)}</strong></td>
        <td>${escapeHtml(item.detail || "")}</td>
      </tr>`;
    }).join("") || `<tr><td colspan="5">Aun no hay movimientos de utilidad.</td></tr>`;
    $("#generalBalanceDetailDialog")?.showModal();
    return;
  }
  const rows = allDatesWithCashActivity()
    .filter((date) => date >= fromDate && date <= toDate)
    .sort()
    .map((date) => ({
      date,
      cash: incomeForDate(date, "EFECTIVO"),
      yape: incomeForDate(date, "YAPE"),
      plin: incomeForDate(date, "PLIN"),
      transfer: incomeForDate(date, "TRANSFERENCIA"),
      card: incomeForDate(date, "TARJETA")
    }));
  const titlePrefix = isCash ? "Ingresos efectivo" : "Ingresos billeteras y bancos";
  const startLabel = formatDate(fromDate);
  title.textContent = `${titlePrefix} | ${periodLabel}`;
  const total = rows.reduce((sum, row) => {
    return sum + (isCash ? row.cash : row.yape + row.plin + row.transfer + row.card);
  }, 0);
  if (isCash) {
    const cashRows = rows.map((row) => ({
      ...row,
      cashExpense: cashBoxDetailExpenseByMethodsForDate(row.date, ["EFECTIVO"]),
      pettyCash: pettyCashDeliveredForDate(row.date),
      utilityOut: utilityContributionByMethodsForDate(row.date, ["EFECTIVO"])
    })).filter((row) => row.cash > 0 || row.cashExpense > 0 || row.pettyCash > 0 || row.utilityOut > 0);
    const totalExpense = cashRows.reduce((sum, row) => sum + row.cashExpense, 0);
    const totalPettyCash = cashRows.reduce((sum, row) => sum + row.pettyCash, 0);
    const utilityOut = cashRows.reduce((sum, row) => sum + row.utilityOut, 0);
    summary.innerHTML = `<span>Saldo inicial: <strong>${money(balances.cashOpening)}</strong></span><span>Desde ${startLabel}: <strong>${money(total)}</strong></span><span>Egresos efectivo: <strong>${money(totalExpense)}</strong></span><span>Salida caja chica: <strong>${money(totalPettyCash)}</strong></span><span>A utilidad: <strong>${money(utilityOut)}</strong></span><span>Neto disponible: <strong>${money(total - totalExpense - totalPettyCash - utilityOut)}</strong></span><span>Saldo actual: <strong>${money(balances.cash)}</strong></span>`;
    head.innerHTML = `<tr><th>Fecha</th><th>Efectivo</th><th>Egreso efectivo</th><th>Caja chica</th><th>A utilidad</th><th>Neto disponible</th></tr>`;
    body.innerHTML = cashRows.map((row) => `<tr>
      <td>${formatDate(row.date)}</td>
      <td>${money(row.cash)}</td>
      <td>${money(row.cashExpense)}</td>
      <td>${money(row.pettyCash)}</td>
      <td>${money(row.utilityOut)}</td>
      <td><strong>${money(row.cash - row.cashExpense - row.pettyCash - row.utilityOut)}</strong></td>
    </tr>`).join("") || `<tr><td colspan="6">Sin movimientos en efectivo desde ${startLabel}.</td></tr>`;
  } else {
    const bankRows = rows.map((row) => ({
      ...row,
      bankExpense: cashBoxDetailExpenseByMethodsForDate(row.date, ["YAPE", "PLIN", "TRANSFERENCIA", "TARJETA"]),
      utilityOut: utilityContributionByMethodsForDate(row.date, ["YAPE", "PLIN", "TRANSFERENCIA", "TARJETA"])
    })).filter((row) => row.yape + row.plin + row.transfer + row.card > 0 || row.bankExpense > 0 || row.utilityOut > 0);
    const totalExpense = bankRows.reduce((sum, row) => sum + row.bankExpense, 0);
    const utilityOut = bankRows.reduce((sum, row) => sum + row.utilityOut, 0);
    summary.innerHTML = `<span>Saldo inicial: <strong>${money(balances.bankOpening)}</strong></span><span>Desde ${startLabel}: <strong>${money(total)}</strong></span><span>Egresos billeteras/bancos: <strong>${money(totalExpense)}</strong></span><span>A utilidad: <strong>${money(utilityOut)}</strong></span><span>Neto disponible: <strong>${money(total - totalExpense - utilityOut)}</strong></span><span>Saldo actual: <strong>${money(balances.bank)}</strong></span>`;
    head.innerHTML = `<tr><th>Fecha</th><th>Yape</th><th>Plin</th><th>Transferencia</th><th>Tarjeta</th><th>Egresos</th><th>A utilidad</th><th>Neto disponible</th></tr>`;
    body.innerHTML = bankRows.map((row) => {
      const dayTotal = row.yape + row.plin + row.transfer + row.card;
      return `<tr>
        <td>${formatDate(row.date)}</td>
        <td>${money(row.yape)}</td>
        <td>${money(row.plin)}</td>
        <td>${money(row.transfer)}</td>
        <td>${money(row.card)}</td>
        <td>${money(row.bankExpense)}</td>
        <td>${money(row.utilityOut)}</td>
        <td><strong>${money(dayTotal - row.bankExpense - row.utilityOut)}</strong></td>
      </tr>`;
    }).join("") || `<tr><td colspan="8">Sin movimientos por billeteras o bancos desde ${startLabel}.</td></tr>`;
  }
  $("#generalBalanceDetailDialog")?.showModal();
}

function generalSummaryDates() {
  const fromInput = $("#generalSummaryFrom");
  const toInput = $("#generalSummaryTo");
  const defaultFrom = todayISO();
  const defaultTo = todayISO();
  if (fromInput && !fromInput.value) fromInput.value = defaultFrom;
  if (toInput && !toInput.value) toInput.value = defaultTo;
  const from = fromInput?.value || defaultFrom;
  const to = toInput?.value || defaultTo;
  return allDatesWithCashActivity()
    .filter((date) => date >= from && date <= to)
    .sort()
    .reverse();
}

function monthStart(month = todayISO().slice(0, 7)) {
  return `${month}-01`;
}

function monthEnd(month = todayISO().slice(0, 7)) {
  const [year, value] = month.split("-").map(Number);
  const date = new Date(year, value, 0);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function cashReportRangeForMonth(month) {
  const from = monthStart(month);
  const to = month === todayISO().slice(0, 7) ? todayISO() : monthEnd(month);
  return {
    from,
    to,
    month,
    mode: "month",
    label: `${formatDate(from)} - ${formatDate(to)}`
  };
}

function cashReportRangeForDates(from, to) {
  let start = from || todayISO();
  let end = to || start;
  if (start > end) [start, end] = [end, start];
  return {
    from: start,
    to: end,
    month: start.slice(0, 7) === end.slice(0, 7) ? start.slice(0, 7) : "",
    mode: "range",
    label: `${formatDate(start)} - ${formatDate(end)}`
  };
}

/* El periodo se arma con dos fechas y solo se aplica cuando estan las dos. Entre
   una y otra hay un momento en que solo hay media respuesta escrita: si un
   refresco entra justo ahi y limpia los campos, la persona nunca llega a poner
   la segunda fecha y parece que el sistema no la deja elegir el periodo.
   Por eso solo se limpia cuando alguien lo pide de verdad -al elegir un mes-,
   no en cada repintado. */
function syncCashTitleRangeInputs({ limpiarSiNoHayRango = false } = {}) {
  const fromInput = $("#cashTitleFrom");
  const toInput = $("#cashTitleTo");
  if (!fromInput || !toInput) return;
  if (selectedCashReportRange?.mode === "range") {
    fromInput.value = selectedCashReportRange.from;
    toInput.value = selectedCashReportRange.to;
    return;
  }
  if (!limpiarSiNoHayRango) return;
  fromInput.value = "";
  toInput.value = "";
}

function openCashPeriodDialog() {
  const month = todayISO().slice(0, 7);
  const picker = $("#cashTitleMonthPicker");
  if (picker) picker.value = selectedCashReportRange?.month || month;
  picker?.focus();
  if (!picker?.showPicker) {
    openCashPeriodForMonth(month);
    return;
  }
  try {
    picker.showPicker();
  } catch (error) {
    openCashPeriodForMonth(month);
  }
}

function openCashPeriodForMonth(month) {
  selectedCashReportRange = cashReportRangeForMonth(month);
  /* Al elegir un mes si corresponde vaciar las fechas sueltas: son otra forma
     de pedir el periodo y quedarian contradiciendo al mes elegido. */
  syncCashTitleRangeInputs({ limpiarSiNoHayRango: true });
  const picker = $("#cashTitleMonthPicker");
  if (picker) picker.value = month;
  const summaryFrom = $("#generalSummaryFrom");
  const summaryTo = $("#generalSummaryTo");
  if (summaryFrom) summaryFrom.value = selectedCashReportRange.from;
  if (summaryTo) summaryTo.value = selectedCashReportRange.to;
  renderGeneralCash();
  refreshRangeThenRender(selectedCashReportRange.from, selectedCashReportRange.to, renderGeneralCash);
}

function openCashPeriodForDateRange(from, to) {
  selectedCashReportRange = cashReportRangeForDates(from, to);
  syncCashTitleRangeInputs();
  const picker = $("#cashTitleMonthPicker");
  if (picker) picker.value = selectedCashReportRange.month || "";
  const summaryFrom = $("#generalSummaryFrom");
  const summaryTo = $("#generalSummaryTo");
  if (summaryFrom) summaryFrom.value = selectedCashReportRange.from;
  if (summaryTo) summaryTo.value = selectedCashReportRange.to;
  renderGeneralCash();
  refreshRangeThenRender(selectedCashReportRange.from, selectedCashReportRange.to, renderGeneralCash);
}

function utilityMovements() {
  return state.expenses
    .filter((expense) => isUtilityContribution(expense) || isUtilityPurchase(expense))
    .slice()
    .sort((a, b) => `${b.date || ""}${b.id || ""}`.localeCompare(`${a.date || ""}${a.id || ""}`));
}

function renderUtilityMovements() {
  const table = $("#utilityMovementsTable");
  if (!table) return;
  table.innerHTML = utilityMovements().map((item) => {
    const isPurchase = isUtilityPurchase(item);
    const action = isAdmin() && isPurchase
      ? `<button class="small-btn" data-utility-to-contribution="${item.id}">Pasar a utilidad</button>`
      : "";
    const deleteAction = isAdmin()
      ? `<button class="small-btn danger-btn" data-delete-utility-movement="${item.id}">Eliminar</button>`
      : "";
    return `<tr>
      <td>${formatDate(item.date)}</td>
      <td><span class="status ${isPurchase ? "danger" : ""}">${isPurchase ? "COMPRA" : "APORTE"}</span></td>
      <td>${escapeHtml(item.method || "")}</td>
      <td><strong>${isPurchase ? "-" : ""}${money(item.amount)}</strong></td>
      <td>${escapeHtml(item.detail || "")}</td>
      <td class="row-actions">${action}${deleteAction}</td>
    </tr>`;
  }).join("") || `<tr><td colspan="6">Aun no hay movimientos de utilidad.</td></tr>`;
}

function renderCardFees() {
  const form = $("#cardFeeForm");
  const table = $("#cardFeeTable");
  if (!form || !table) return;
  const month = form.month.value || "";
  const cobrado = cardChargedForMonth(month);
  const registrado = cardFeeTotalForMonth(month);
  const neto = cobrado - registrado;
  $("#cardFeeCharged").textContent = money(cobrado);
  $("#cardFeeRegistered").textContent = money(registrado);
  $("#cardFeeNet").textContent = money(neto);

  const nota = $("#cardFeeNote");
  if (!month) nota.textContent = "Elige el mes que quieres cuadrar.";
  else if (cobrado <= 0) nota.textContent = `No hay cobros con tarjeta en ${monthLabel(month)}.`;
  else if (registrado > 0) nota.textContent = `Ya se registró ${money(registrado)} de comisión para ${monthLabel(month)}. Si vuelves a registrar, se suma a lo anterior.`;
  else nota.textContent = `Si el banco depositó ${money(neto)}, no hubo comisión que registrar.`;

  const meses = [...new Set(state.expenses.filter(isCardFee).map(cardFeeMonth))]
    .filter(Boolean)
    .sort()
    .reverse();
  table.innerHTML = meses.map((mes) => {
    const comision = cardFeeTotalForMonth(mes);
    const cobradoMes = cardChargedForMonth(mes);
    const depositado = cobradoMes - comision;
    const porcentaje = cobradoMes > 0 ? `${(comision / cobradoMes * 100).toFixed(2)} %` : "-";
    const borrar = isAdmin()
      ? `<button class="small-btn danger-btn" data-delete-card-fee="${escapeHtml(mes)}">Eliminar</button>`
      : "";
    return `<tr>
      <td>${escapeHtml(monthLabel(mes))}</td>
      <td>${money(cobradoMes)}</td>
      <td><strong>-${money(comision)}</strong></td>
      <td>${money(depositado)}</td>
      <td>${porcentaje}</td>
      <td class="row-actions">${borrar}</td>
    </tr>`;
  }).join("") || `<tr><td colspan="6">Aún no se cuadraron comisiones de tarjeta.</td></tr>`;
}

function renderGeneralCash() {
  const cashDate = todayISO();
  syncCashTitleRangeInputs();
  const balanceOptions = selectedCashReportRange
    ? { from: selectedCashReportRange.from, to: selectedCashReportRange.to }
    : {};
  const balances = generalCashBalances(balanceOptions);
  $("#generalCashBalance").textContent = money(balances.cash);
  $("#generalBankBalance").textContent = money(balances.bank);
  $("#generalWalletBalance").textContent = money(balances.wallet);
  $("#generalTransferBalance").textContent = money(balances.transfer);
  $("#generalCardBalance").textContent = money(balances.card);
  $("#utilityBalance").textContent = money(balances.utility);
  $("#generalTotalBalance").textContent = money(balances.total);
  $("#generalTodayIncome").textContent = money(todayIncome());
  const form = $("#generalCashForm");
  if (form && (!document.activeElement || !form.contains(document.activeElement))) {
    const openingMonth = openingMonthForForm();
    const opening = monthlyOpening(openingMonth);
    form.openingMonth.value = openingMonth;
    form.cash.value = opening.cash;
    form.bank.value = opening.bank;
    form.utility.value = state.config.generalUtilityOpening || "";
    form.pettyCash.value = pettyCashAmount(cashDate) || "";
  }
  if (form) {
    form.openingMonth.disabled = !isAdmin();
    form.cash.readOnly = !isAdmin();
    form.bank.readOnly = !isAdmin();
    form.utility.readOnly = !isAdmin();
    form.cash.title = isAdmin() ? "" : "Solo el administrador puede cambiar el saldo inicial.";
    form.bank.title = isAdmin() ? "" : "Solo el administrador puede cambiar el saldo inicial.";
    form.utility.title = isAdmin() ? "" : "Solo el administrador puede cambiar la utilidad inicial.";
  }
  $("#generalDailyTable").innerHTML = generalSummaryDates().map((date) => {
    const income = incomeForDate(date);
    const opExpenses = dailyExpenseTotal(date);
    const generalExpenses = dailyGeneralExpenseTotal(date);
    const utilityTransfer = utilityContributionTotalForDate(date);
    const details = printableRowsForDailyClose(date);
    const detailRows = details.map((row) => `<tr><td>${escapeHtml(row.tipo)}</td><td>${escapeHtml(row.detalle)}</td><td>${escapeHtml(row.metodo || "")}</td><td>${escapeHtml(row.origen || "")}</td><td>${moneyForPrint(row.monto)}</td></tr>`).join("");
    return `<tr>
      <td>${formatDate(date)}</td>
      <td>${money(income)}</td>
      <td>${money(opExpenses)}</td>
      <td>${money(generalExpenses)}</td>
      <td>${money(utilityTransfer)}</td>
      <td><strong>${money(income - opExpenses - generalExpenses - utilityTransfer)}</strong>
        <details class="day-detail"><summary>Ver detalle</summary>
          <table><thead><tr><th>Tipo</th><th>Detalle</th><th>Método</th><th>Origen</th><th>Monto</th></tr></thead><tbody>${detailRows}</tbody></table>
        </details>
      </td>
    </tr>`;
  }).join("") || `<tr><td colspan="6">No hay movimientos en el rango seleccionado.</td></tr>`;
  renderUtilityMovements();
  renderCardFees();
  renderStaffPayments();
  ajustarCifrasDeSaldo();
}

/* Los saldos crecen con el negocio y "S/ 30,301.86" ya no entraba en su tarjeta:
   el navegador lo partia en dos lineas y esa tarjeta perdia la forma de las
   demas. En vez de achicar todas las cifras por si acaso, cada una arranca en
   su tamano normal y solo baja la que no entra. */
function ajustarCifrasDeSaldo() {
  const MINIMO = 16;
  $$("#caja-general .kpi strong").forEach((cifra) => {
    /* Se parte del tamano que manda la hoja de estilos, no de uno fijo: en
       celular las cifras ya arrancan mas chicas. */
    cifra.style.fontSize = "";
    if (!cifra.clientWidth) return;
    let tamano = parseFloat(getComputedStyle(cifra).fontSize) || 28;
    /* La comparacion va contra el ancho de la propia cifra, que al ser un
       bloque ya vale el espacio util de la tarjeta. Medir contra el padre
       daba 32px de mas -su relleno- y las cifras largas se colaban. */
    while (cifra.scrollWidth > cifra.clientWidth && tamano > MINIMO) {
      tamano -= 1;
      cifra.style.fontSize = `${tamano}px`;
    }
  });
}

function staffPayments() {
  return state.expenses
    .filter((expense) => expense.category === "PERSONAL_TERCERO")
    .slice()
    .sort((a, b) => `${b.date || ""}${b.id || ""}`.localeCompare(`${a.date || ""}${a.id || ""}`));
}

/* La lista completa se vuelve larga con los meses, y casi siempre se revisa un
   mes a la vez. El filtro solo ofrece los meses que tienen pagos. */
function staffPaymentMonths() {
  return [...new Set(staffPayments().map((payment) => String(payment.date || "").slice(0, 7)))]
    .filter(Boolean)
    .sort()
    .reverse();
}

function selectedStaffPaymentMonth() {
  return $("#staffPaymentMonth")?.value || "";
}

function staffPaymentsForSelectedMonth() {
  const month = selectedStaffPaymentMonth();
  const pagos = staffPayments();
  return month ? pagos.filter((payment) => String(payment.date || "").slice(0, 7) === month) : pagos;
}

function renderStaffPaymentMonths() {
  const select = $("#staffPaymentMonth");
  if (!select) return;
  const meses = staffPaymentMonths();
  const elegido = select.value;
  select.innerHTML = `<option value="">Todos los meses</option>` +
    meses.map((mes) => `<option value="${escapeHtml(mes)}">${escapeHtml(monthLabel(mes))}</option>`).join("");
  /* Al entrar se muestra el mes mas reciente; despues manda lo que haya elegido,
     aunque sea "todos". */
  if (meses.includes(elegido)) select.value = elegido;
  else if (select.dataset.tocado) select.value = "";
  else if (meses.length) select.value = meses[0];
}

/* Un pago mal escrito se corrige, pero no para siempre: pasados cuatro dias
   la caja de ese periodo ya se reviso y rehacerla a destiempo descuadra lo que
   ya se dio por bueno. El administrador si puede, porque es quien arregla los
   errores que se descubren tarde.

   Los dias se cuentan desde que se registro el pago, no desde la fecha que
   dice: si contaran desde la fecha escrita, poner una futura daria ventana de
   sobra. Los pagos de antes de este cambio no tienen fecha de registro; para
   esos se usa la del pago, que es lo mas cercano que hay. */
const DIAS_PARA_EDITAR_PAGO = 4;

function sePuedeEditarPagoDePersonal(pago) {
  if (!pago) return false;
  if (isAdmin()) return true;
  const registrado = String(pago.createdAt || pago.date || "").slice(0, 10);
  if (!registrado) return false;
  const dias = Math.floor((Date.parse(`${todayISO()}T00:00:00`) - Date.parse(`${registrado}T00:00:00`)) / 86400000);
  return dias >= 0 && dias < DIAS_PARA_EDITAR_PAGO;
}


function renderStaffPayments() {
  const table = $("#staffPaymentsTable");
  if (!table) return;
  renderStaffPaymentMonths();
  const visibles = staffPaymentsForSelectedMonth();
  const total = visibles.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const resumen = $("#staffPaymentTotal");
  if (resumen) {
    const mes = selectedStaffPaymentMonth();
    resumen.textContent = visibles.length
      ? `${visibles.length} pago${visibles.length === 1 ? "" : "s"} en ${mes ? monthLabel(mes) : "todos los meses"}: ${money(total)}`
      : "";
  }
  /* Un pago «Otro» no dice en que se fue: lleva debajo una linea con el
     tipo, para elegirlo o corregirlo. Va en su propia linea porque la lista
     es angosta y dentro de la columna el desplegable quedaba cortado. */
  const lineaDelTipo = (payment) => (String(payment.type || "OTRO").toUpperCase() === "OTRO"
    ? `<tr class="fila-del-tipo-de-gasto"><td></td><td colspan="6"><span class="muted">En qué se fue:</span> ${celdaDelTipoDeGasto(payment)}</td></tr>`
    : "");
  table.innerHTML = visibles.map((payment) => `<tr${String(payment.type || "OTRO").toUpperCase() === "OTRO" ? ` class="con-fila-del-tipo-de-gasto"` : ""}>
    <td>${formatDate(payment.date)}</td>
    <td>${escapeHtml(payment.person || "")}</td>
    <td>${escapeHtml(payment.type || "OTRO")}</td>
    <td>${escapeHtml(payment.method || "")}</td>
    <td><strong>${money(payment.amount)}</strong></td>
    <td>${escapeHtml(payment.detail || "")}</td>
    <td class="row-actions">${sePuedeEditarPagoDePersonal(payment)
      ? `<button class="small-btn" data-edit-staff-payment="${payment.id}">Editar</button>`
      : ""}${isAdmin() ? `<button class="small-btn danger-btn" data-delete-staff-payment="${payment.id}">Eliminar</button>` : ""}</td>
  </tr>${lineaDelTipo(payment)}`).join("") || `<tr><td colspan="7">${staffPayments().length ? "No hay pagos en el mes elegido." : "Aún no hay pagos de personal o terceros."}</td></tr>`;
}

function openAppointment(appointment = {}) {
  const form = $("#appointmentForm");
  const isNew = !appointment.id;
  fillPatientSelect(form.patientId, appointment.patientId || "", isNew);
  form.id.value = appointment.id || "";
  form.date.value = appointment.date || $("#agendaDate").value || todayISO();
  form.time.value = appointment.time || "09:00";
  form.unit.value = appointment.unit || state.config.units[0];
  form.patientId.value = appointment.patientId || "";
  form.doctor.value = appointment.doctor || patientById(form.patientId.value)?.doctor || "";
  form.service.value = appointment.service || state.services[0]?.name || "";
  fillSelect(form.status, estadosDeCitaAMano(appointment.status), appointment.status || "RESERVADA");
  form.notes.value = appointment.notes || "";
  $("#openRescheduleBtn").style.display = appointment.id ? "inline-flex" : "none";
  $("#appointmentDialog").showModal();
}

function openReschedule(appointment) {
  if (!appointment?.id) return;
  const form = $("#rescheduleForm");
  form.appointmentId.value = appointment.id;
  form.comment.value = appointment.notes || "";
  form.date.value = appointment.date;
  form.time.value = appointment.time;
  form.unit.value = appointment.unit || state.config.units[0];
  form.doctor.value = appointment.doctor || patientById(appointment.patientId)?.doctor || "";
  $("#appointmentDialog").close();
  $("#rescheduleDialog").showModal();
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function resetPatientFormMode() {
  patientEditingId = "";
  const form = $("#patientForm");
  if (!form) return;
  const idInput = form.elements.namedItem("id");
  if (idInput) idInput.value = "";
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "Guardar paciente";
}

/* Por que un paciente no se puede eliminar; "" si se puede.
   Con pagos solo se elimina al que ya esta INACTIVO (pedido 2026-11-25), y sus
   pagos no se tocan: se quedan en caja. Antes el servidor borraba al paciente
   con sus pagos en cadena y ese dinero desaparecia de la caja. El servidor
   aplica la misma regla; aqui se dice antes de preguntar nada. */
function motivoParaNoEliminar(id) {
  const paciente = state.patients.find((item) => item.id === id);
  if (!paciente) return "";
  const pagos = state.payments.filter((pago) => pago.patientId === id);
  if (pagos.length && patientStatus(paciente) !== "INACTIVO") {
    const total = pagos.reduce((suma, pago) => suma + Number(pago.amount || 0), 0);
    return `No se puede eliminar todavía: este paciente tiene ${pagos.length} pago${pagos.length === 1 ? "" : "s"} ` +
      `por S/ ${total.toLocaleString("es-PE")} en caja y sigue activo.\n\n` +
      `Un paciente con pagos se puede eliminar cuando pase a INACTIVO (más de ${Number(state.config.inactiveDays) || 30} días sin venir); sus pagos se quedan en caja.\n\n` +
      `Si el problema es que el nombre está mal escrito, edítalo con el botón Editar.`;
  }
  const saldo = Number(patientDebt(id) || 0);
  if (saldo > 0) {
    return `No se puede eliminar: este paciente tiene un saldo pendiente de S/ ${saldo.toLocaleString("es-PE")}.\n\n` +
      `Cóbralo o anúlalo en Cuentas por cobrar y vuelve a intentar: si se elimina ahora, esa deuda desaparece con su historia.`;
  }
  return "";
}

async function deletePatientRecord(id) {
  const impedimento = motivoParaNoEliminar(id);
  if (impedimento) {
    uiAlert(impedimento);
    return false;
  }
  const eliminado = state.patients.find((item) => item.id === id);
  const conPagos = state.payments.some((pago) => pago.patientId === id);
  try {
    await deletePatientApi(id);
  } catch (error) {
    uiAlert(error.message);
    return false;
  }
  /* De quien fue cada cobro que queda en caja: solo el nombre y el DNI. */
  if (conPagos && eliminado) {
    state.deletedPatients = [
      ...(state.deletedPatients || []).filter((item) => item.id !== id),
      { id, name: eliminado.name, dni: eliminado.dni || "" }
    ];
  }
  state.patients = state.patients.filter((item) => item.id !== id);
  state.appointments = state.appointments.filter((item) => item.patientId !== id);
  // con pagos, ni los pagos ni sus tratamientos se tocan: lo cobrado se queda en caja
  if (!conPagos) state.treatments = state.treatments.filter((item) => item.patientId !== id);
  state.clinicalHistory = state.clinicalHistory.filter((item) => item.patientId !== id);
  state.odontogram = state.odontogram.filter((item) => item.patientId !== id);
  if (!API_ENABLED) saveState();
  render();
  return true;
}

function upsert(collection, item) {
  const index = collection.findIndex((current) => current.id === item.id);
  if (index >= 0) collection[index] = item;
  else collection.push(item);
}

/* Una lista como Excel de verdad (.xlsx). El CSV se abria bien en unas
   computadoras y en otras salia todo en una sola columna: separa con punto y
   coma, y Excel solo lo entiende asi donde Windows esta configurado con ese
   separador. Un .xlsx se abre igual en cualquiera (2026-12-08). La libreria se
   trae de internet al pulsar; si no hay internet, sale el CSV de siempre.
   «textos» son las columnas que no deben perder el cero de adelante (DNI,
   celular); «fechas», las que van como fecha; «soles», las de dinero. */
async function descargarExcel(nombre, filas, { hoja = "Lista", textos = [], fechas = [], soles = [] } = {}) {
  if (!filas.length) return;
  try {
    const XLSX = await import("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm");
    const columnas = [...new Set(filas.flatMap((fila) => Object.keys(fila)))];
    // la fecha, como numero de dia de Excel sacado de sus componentes: sin zona horaria
    const diaDeExcel = (iso) => {
      const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
      return partes ? Date.UTC(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])) / 86400000 + 25569 : "";
    };
    const celdas = filas.map((fila) => columnas.map((columna) => {
      const valor = fila[columna];
      if (textos.includes(columna)) return String(valor ?? "");
      if (fechas.includes(columna)) return diaDeExcel(valor);
      return valor ?? "";
    }));
    const ws = XLSX.utils.aoa_to_sheet([columnas, ...celdas]);
    celdas.forEach((fila, r) => {
      columnas.forEach((columna, c) => {
        const celda = ws[XLSX.utils.encode_cell({ r: r + 1, c })];
        if (!celda || typeof celda.v !== "number") return;
        if (fechas.includes(columna)) { celda.t = "n"; celda.z = "dd/mm/yyyy"; }
        else if (soles.includes(columna)) celda.z = '"S/" #,##0.00';
      });
    });
    ws["!cols"] = columnas.map((columna, c) => ({
      wch: Math.min(45, Math.max(10, columna.length + 2, ...celdas.slice(0, 400).map((fila) => (fechas.includes(columna) ? 10 : String(fila[c] ?? "").length) + 2)))
    }));
    ws["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: celdas.length, c: columnas.length - 1 } }) };
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, ws, hoja);
    XLSX.writeFile(libro, `${nombre}.xlsx`, { compression: true });
  } catch (error) {
    console.warn("No se pudo armar el Excel; sale el CSV.", error);
    exportCsv(`${nombre}.csv`, filas);
  }
}

function exportCsv(filename, rows) {
  if (!rows.length) return;
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const csv = [
    headers.join(";"),
    ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(";"))
  ].join("\r\n");
  download(filename, `\uFEFF${csv}`, "text/csv;charset=utf-8");
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function csvRowsForDailyClose(date = todayISO()) {
  const session = state.cashSessions.find((item) => item.date === date) || {};
  const opening = Number(session.openingCash || 0);
  const incomeCash = incomeByMethodsForCashView(date, ["EFECTIVO"]);
  const incomeWallet = incomeByMethodsForCashView(date, ["YAPE", "PLIN"]);
  const incomeBank = incomeByMethodsForCashView(date, ["TARJETA", "TRANSFERENCIA"]);
  const incomeTotal = incomeForCashView(date);
  const operatingExpenses = cashAffectingExpenseTotalForView(date);
  const expected = opening + incomeTotal - operatingExpenses;
  const closingCash = Number(session.closingCash || 0);
  const difference = session.closedAt ? Number(session.difference || closingCash - expected) : Number(session.difference || 0);
  const rows = [
    { seccion: "RESUMEN", fecha: date, concepto: "Caja chica inicial", metodo: "", origen: "", ingreso: "", egreso: "", saldo: opening, comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Ingreso bruto efectivo", metodo: "EFECTIVO", origen: "INGRESOS DEL DIA", ingreso: incomeCash, egreso: "", saldo: "", comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Ingreso bruto Yape + Plin", metodo: "YAPE/PLIN", origen: "INGRESOS DEL DIA", ingreso: incomeWallet, egreso: "", saldo: "", comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Ingreso bruto tarjeta + transferencia", metodo: "TARJETA/TRANSFERENCIA", origen: "INGRESOS DEL DIA", ingreso: incomeBank, egreso: "", saldo: "", comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Total ingresos brutos", metodo: "", origen: "", ingreso: incomeTotal, egreso: "", saldo: "", comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Total egresos operativos", metodo: "", origen: "INGRESO_DEL_DIA / CAJA_CHICA", ingreso: "", egreso: operatingExpenses, saldo: "", comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Esperado al cierre", metodo: "", origen: "CAJA CHICA + INGRESOS - EGRESOS", ingreso: "", egreso: "", saldo: expected, comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Contado al cierre", metodo: "", origen: "", ingreso: "", egreso: "", saldo: closingCash, comprobante: "" },
    { seccion: "RESUMEN", fecha: date, concepto: "Diferencia", metodo: "", origen: "", ingreso: "", egreso: "", saldo: difference, comprobante: "" }
  ];
  paymentsForCashView(date).forEach((payment) => {
    rows.push({
      seccion: "PAGO",
      fecha: payment.date || date,
      concepto: nombreDelPagador(payment),
      metodo: paymentMethodLabel(payment),
      origen: "INGRESO",
      ingreso: Number(payment.amount || 0),
      egreso: "",
      saldo: "",
      comprobante: payment.receipt || ""
    });
  });
  expensesForCashView(date).forEach((expense) => {
    rows.push({
      seccion: "EGRESO",
      fecha: expense.date || date,
      concepto: expense.detail,
      metodo: expense.method,
      origen: expense.source,
      ingreso: "",
      egreso: Number(expense.amount || 0),
      saldo: "",
      comprobante: expense.receipt || ""
    });
  });
  return rows;
}

function printableRowsForDailyClose(date = todayISO()) {
  const session = state.cashSessions.find((item) => item.date === date) || {};
  const opening = Number(session.openingCash || 0);
  const incomeCash = incomeByMethodsForCashView(date, ["EFECTIVO"]);
  const incomeWallet = incomeByMethodsForCashView(date, ["YAPE", "PLIN"]);
  const incomeBank = incomeByMethodsForCashView(date, ["TARJETA", "TRANSFERENCIA"]);
  const operatingExpenses = cashAffectingExpenseTotalForView(date);
  const expected = opening + incomeForCashView(date) - operatingExpenses;
  const closingCash = Number(session.closingCash || 0);
  const difference = session.closedAt ? Number(session.difference || closingCash - expected) : Number(session.difference || 0);
  const rows = [
    { tipo: "RESUMEN", detalle: "Caja chica inicial", metodo: "", origen: "", monto: opening, comprobante: "" },
    { tipo: "RESUMEN", detalle: "Ingresos efectivo", metodo: "EFECTIVO", origen: "", monto: incomeCash, comprobante: "" },
    { tipo: "RESUMEN", detalle: "Ingresos Yape + Plin", metodo: "YAPE/PLIN", origen: "", monto: incomeWallet, comprobante: "" },
    { tipo: "RESUMEN", detalle: "Ingresos tarjeta + transferencia", metodo: "TARJETA/TRANSFERENCIA", origen: "", monto: incomeBank, comprobante: "" },
    { tipo: "RESUMEN", detalle: "Egresos operativos", metodo: "", origen: "INGRESO_DIA/CAJA_CHICA", monto: -operatingExpenses, comprobante: "" },
    { tipo: "RESUMEN", detalle: "Esperado", metodo: "", origen: "", monto: expected, comprobante: "" },
    { tipo: "RESUMEN", detalle: "Contado cierre", metodo: "", origen: "", monto: closingCash, comprobante: "" },
    { tipo: "RESUMEN", detalle: "Diferencia", metodo: "", origen: "", monto: difference, comprobante: "" }
  ];
  paymentsForCashView(date).forEach((payment) => {
    rows.push({
      tipo: "PAGO",
      detalle: nombreDelPagador(payment),
      metodo: paymentMethodLabel(payment),
      origen: "INGRESO",
      monto: Number(payment.amount || 0),
      comprobante: payment.receipt || ""
    });
  });
  expensesForCashView(date).forEach((expense) => {
    rows.push({
      tipo: "EGRESO",
      detalle: expense.detail,
      metodo: expense.method,
      origen: expense.source,
      monto: -Number(expense.amount || 0),
      comprobante: expense.receipt || ""
    });
  });
  return rows;
}

function moneyForPrint(value) {
  const amount = Number(value || 0);
  if (amount < 0) return `S/ (${Math.abs(amount).toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })})`;
  return money(amount);
}

function printDailyClose(date = todayISO()) {
  const rows = printableRowsForDailyClose(date);
  const htmlRows = rows.map((row) => `<tr class="${row.tipo.toLowerCase()}"><td>${escapeHtml(row.tipo)}</td><td>${escapeHtml(row.detalle)}</td><td>${escapeHtml(row.metodo || "")}</td><td>${escapeHtml(row.origen || "")}</td><td class="amount">${moneyForPrint(row.monto)}</td><td>${escapeHtml(row.comprobante || "")}</td></tr>`).join("");
  const w = window.open("", "_blank");
  w.document.write(`<!doctype html><html><head><title>Cierre de caja ${date}</title><style>
    body{font-family:Arial,sans-serif;padding:24px;color:#111}
    h1{margin:0 0 4px;font-size:22px}
    p{margin:0 0 18px}
    table{width:100%;border-collapse:collapse;font-size:14px}
    td,th{border:1px solid #cfcfcf;padding:8px 10px;text-align:left}
    th{background:#eaf7fa;font-weight:700}
    tr.resumen td{font-weight:600}
    tr.egreso td{color:#9b1c1c}
    .amount{white-space:nowrap;font-weight:700}
    @media print{body{padding:12px} button{display:none}}
  </style></head><body><h1>Cierre de caja ${formatDate(date)}</h1><p>${escapeHtml(state.config.clinicName)}</p><table><thead><tr><th>Tipo</th><th>Detalle</th><th>Método</th><th>Origen</th><th>Monto</th><th>Comprobante</th></tr></thead><tbody>${htmlRows}</tbody></table><script>window.print();</script></body></html>`);
  w.document.close();
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/* Las hojas extra (hojas-extra.js): Ficha de datos con foto, Hoja de
   evolucion, Ficha estomatologica y el presupuesto impreso. */
function bindHojasExtra() {
  const H = window.HojasExtra;
  const linea = $("#historyTimeline");
  if (!linea || !H) return;
  linea.addEventListener("click", async (event) => {
    const imprimir = event.target.closest("[data-imprimir-ficha]");
    if (imprimir) {
      H.imprimirFichaDeDatos(imprimir.dataset.imprimirFicha);
      return;
    }
    const borrarFila = event.target.closest("[data-ev-borrar]");
    if (borrarFila) {
      if (await H.borrarFilaDeEvolucion(borrarFila.dataset.paciente, borrarFila.dataset.evBorrar)) renderClinicalHistory();
      return;
    }
    const quitarNota = event.target.closest("[data-ev-quitar-nota]");
    if (quitarNota) {
      if (await H.quitarNotaDeEvolucion(quitarNota.dataset.paciente, quitarNota.dataset.evQuitarNota)) renderClinicalHistory();
      return;
    }
    const imprimirEstomatologica = event.target.closest("[data-imprimir-estomatologica]");
    if (imprimirEstomatologica) {
      H.imprimirFichaEstomatologica(imprimirEstomatologica.dataset.imprimirEstomatologica);
      return;
    }
    // las casillas de la ficha estomatologica: un clic marca, otro desmarca
    // las casillas SI/NO de la ficha de datos, igual que las de la estomatologica
    const siNo = event.target.closest("[data-fd-sino]");
    if (siNo) {
      const paciente = H.marcarSiNoDeLaFicha(siNo.dataset.paciente, siNo.dataset.fdSino, siNo.dataset.fdRespuesta);
      if (paciente) {
        savePatientApi(paciente).catch((error) => uiAlert(error.message));
        if (!API_ENABLED) saveState();
        renderClinicalHistory();
      }
      return;
    }
    const marca = event.target.closest("[data-est-marca]");
    if (marca) {
      const paciente = H.alternarMarcaEstomatologica(marca.dataset.paciente, marca.dataset.estMarca, marca.dataset.estValor);
      if (paciente) {
        savePatientApi(paciente).catch((error) => uiAlert(error.message));
        if (!API_ENABLED) saveState();
        renderClinicalHistory();
      }
      return;
    }
    const imprimirEvolucion = event.target.closest("[data-imprimir-evolucion]");
    if (imprimirEvolucion) {
      H.imprimirHojaDeEvolucion(imprimirEvolucion.dataset.imprimirEvolucion);
      return;
    }
    // la receta medica: imprimir una guardada o borrarla, y agregar o quitar filas de medicamentos
    const agregarRx = event.target.closest("[data-rx-agregar]");
    if (agregarRx) {
      // el + de una fila abre la nueva justo debajo de ella; fuera de una fila, al final
      const fila = agregarRx.closest(".rx-med-fila");
      if (fila) {
        fila.insertAdjacentHTML("afterend", window.Recetas.filaDeMedicamento());
        fila.nextElementSibling?.querySelector("input")?.focus();
        return;
      }
      const filas = agregarRx.closest(".rx-meds")?.querySelector(".rx-med-filas");
      if (filas) {
        filas.insertAdjacentHTML("beforeend", window.Recetas.filaDeMedicamento());
        filas.lastElementChild?.querySelector("input")?.focus();
      }
      return;
    }
    const quitarRx = event.target.closest("[data-rx-quitar]");
    if (quitarRx) {
      const filas = quitarRx.closest(".rx-med-filas");
      // la ultima fila no se quita: se vacia
      if (filas && filas.children.length > 1) quitarRx.closest(".rx-med-fila").remove();
      else quitarRx.closest(".rx-med-fila")?.querySelectorAll("input").forEach((campo) => { campo.value = ""; });
      return;
    }
    // la receta como imagen, para mandarsela al paciente por WhatsApp (2026-11-08)
    const imagenRx = event.target.closest("[data-imagen-receta]");
    if (imagenRx) {
      window.Recetas.imprimirReceta(imagenRx.dataset.paciente, imagenRx.dataset.imagenReceta, true);
      return;
    }
    const imprimirRx = event.target.closest("[data-imprimir-receta]");
    if (imprimirRx) {
      window.Recetas.imprimirReceta(imprimirRx.dataset.paciente, imprimirRx.dataset.imprimirReceta);
      return;
    }
    const borrarRx = event.target.closest("[data-borrar-receta]");
    if (borrarRx) {
      if (await window.Recetas.borrarReceta(borrarRx.dataset.paciente, borrarRx.dataset.borrarReceta)) renderClinicalHistory();
      return;
    }
    // corregir una receta guardada: sube al formulario de arriba con lo suyo
    const editarRx = event.target.closest("[data-editar-receta]");
    if (editarRx) {
      if (window.Recetas.empezarAEditarReceta(editarRx.dataset.paciente, editarRx.dataset.editarReceta)) {
        renderClinicalHistory();
        $("#historyTimeline form.rx-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    const cancelarRx = event.target.closest("[data-rx-cancelar]");
    if (cancelarRx) {
      window.Recetas.dejarDeEditarReceta();
      renderClinicalHistory();
      return;
    }
    const quitar = event.target.closest("[data-quitar-foto]");
    if (!quitar) return;
    try {
      await H.quitarFoto(quitar.dataset.quitarFoto);
    } catch (error) {
      uiAlert(error.message);
    }
    renderClinicalHistory();
  });
  /* Las cajas de la receta se escriben como una lista: cada Enter baja de
     linea y pone el guion solo, y la primera letra en una caja vacia
     tambien lo lleva (pedido 2026-10-29: «cirugia, enter, endodoncia»). */
  $("#historyTimeline").addEventListener("keydown", (event) => {
    const caja = event.target.closest(".rx-form textarea");
    if (!caja) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const inicio = caja.selectionStart;
      const fin = caja.selectionEnd;
      caja.setRangeText("\n- ", inicio, fin, "end");
      caja.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
  });
  /* El buscador CIE-10 de la receta: al escribir salen las coincidencias por
     nombre o codigo; al elegir una, el codigo se suma al campo de la derecha. */
  $("#historyTimeline").addEventListener("input", (event) => {
    const buscador = event.target.closest(".rx-form [name=\"cieBusqueda\"]");
    if (!buscador) return;
    const lista = buscador.parentElement.querySelector(".rx-sugerencias");
    const sugerencias = window.Recetas.sugerenciasCie(buscador.value);
    lista.innerHTML = sugerencias.map(([codigo, nombre]) =>
      `<button type="button" data-cie="${escapeHtml(codigo)}"><b>${escapeHtml(codigo)}</b> ${escapeHtml(nombre)}</button>`).join("");
    lista.hidden = !sugerencias.length;
  });
  $("#historyTimeline").addEventListener("keydown", (event) => {
    const buscador = event.target.closest(".rx-form [name=\"cieBusqueda\"]");
    if (!buscador || event.key !== "Enter") return;
    event.preventDefault();
    buscador.parentElement.querySelector(".rx-sugerencias button")?.click();
  });
  $("#historyTimeline").addEventListener("click", (event) => {
    const elegido = event.target.closest(".rx-sugerencias [data-cie]");
    if (!elegido) return;
    const form = elegido.closest("form");
    const campo = form.querySelector('[name="cie10"]');
    const codigos = String(campo.value || "").split(/[,\s]+/).filter(Boolean);
    if (!codigos.includes(elegido.dataset.cie)) codigos.push(elegido.dataset.cie);
    campo.value = codigos.join(", ");
    const buscador = form.querySelector('[name="cieBusqueda"]');
    buscador.value = "";
    const lista = elegido.closest(".rx-sugerencias");
    lista.hidden = true;
    lista.innerHTML = "";
  });
  $("#historyTimeline").addEventListener("focusout", (event) => {
    const buscador = event.target.closest(".rx-form [name=\"cieBusqueda\"]");
    if (!buscador) return;
    // un momento, por si el clic fue sobre una sugerencia
    setTimeout(() => { const lista = buscador.parentElement.querySelector(".rx-sugerencias"); if (lista) lista.hidden = true; }, 200);
  });
  // la dosis y la frecuencia son listas; «Otra…» las vuelve un campo para escribirlas a mano
  $("#historyTimeline").addEventListener("change", (event) => {
    const lista = event.target.closest('.rx-med-fila select[data-rx="dosis"], .rx-med-fila select[data-rx="frecuencia"]');
    if (!lista || lista.value !== "__otra") return;
    const nombre = lista.dataset.rx === "dosis" ? "Dosis" : "Frecuencia";
    const campo = document.createElement("input");
    campo.dataset.rx = lista.dataset.rx;
    campo.maxLength = 30;
    campo.placeholder = nombre;
    campo.setAttribute("aria-label", nombre);
    campo.title = `Escribe la ${nombre.toLowerCase()}. Si la dejas vacía, vuelve la lista.`;
    /* Vuelve la lista si el campo se deja vacio: antes, una vez elegido
       «Otra…», ya no habia como regresar a las dosis de la lista. */
    campo.addEventListener("blur", () => {
      if (campo.value.trim()) return;
      lista.value = "";
      campo.replaceWith(lista);
    });
    lista.replaceWith(campo);
    campo.focus();
  });
  /* Dentro del cuadro de medicamentos, Enter pasa a la linea siguiente y la
     crea si es la ultima, como en un cuadro de texto (pedido 2026-10-29). */
  $("#historyTimeline").addEventListener("keydown", (event) => {
    const campo = event.target.closest(".rx-med-fila input, .rx-med-fila select");
    if (!campo || event.key !== "Enter") return;
    event.preventDefault();
    const fila = campo.closest(".rx-med-fila");
    const filas = fila.parentElement;
    if (!fila.querySelector('[data-rx="medicamento"]').value.trim()) return;
    if (fila === filas.lastElementChild) filas.insertAdjacentHTML("beforeend", window.Recetas.filaDeMedicamento());
    fila.nextElementSibling?.querySelector('[data-rx="medicamento"]')?.focus();
  });
  // las cajas crecen con lo escrito, sin barra vertical (pedido 2026-10-29)
  $("#historyTimeline").addEventListener("input", (event) => {
    const caja = event.target.closest(".rx-form textarea");
    if (!caja) return;
    caja.style.height = "auto";
    caja.style.height = `${caja.scrollHeight + 2}px`;
  });
  // la primera linea tambien lleva su guion, se escriba como se escriba (teclado, dictado o pegado)
  $("#historyTimeline").addEventListener("input", (event) => {
    const caja = event.target.closest(".rx-form textarea");
    if (!caja || !caja.value.trim() || /^\s*[-–•]/.test(caja.value)) return;
    const posicion = caja.selectionStart + 2;
    caja.value = `- ${caja.value}`;
    caja.setSelectionRange(posicion, posicion);
  });
  /* Receta medica: al guardar queda en el paciente con su folio; con
     «Guardar e imprimir» se abre ademas la hoja para imprimirla. */
  $("#historyTimeline").addEventListener("submit", (event) => {
    const form = event.target.closest("form.rx-form");
    if (!form) return;
    event.preventDefault();
    const imprimir = Boolean(event.submitter?.hasAttribute("data-rx-imprimir"));
    const receta = window.Recetas.guardarReceta(form);
    if (!receta) return;
    renderClinicalHistory();
    if (imprimir) window.Recetas.imprimirReceta(form.dataset.paciente, receta.id);
  });
  /* Hoja de evolucion: lo escrito se guarda al salir de la celda. La fila nueva
     espera a que se salga de toda la fila, para poder pasar del procedimiento
     al CIE-10 o al doctor sin que se guarde a medias. */
  linea.addEventListener("focusout", (event) => {
    const nueva = event.target.closest("tr.ev-nueva");
    if (nueva) {
      if (event.relatedTarget && nueva.contains(event.relatedTarget)) return;
      const texto = nueva.querySelector('[data-ev-nueva="texto"]');
      if (texto && H.guardarCeldaDeEvolucion(texto)) renderClinicalHistory();
      return;
    }
    const celda = event.target.closest("[data-ev-fila][contenteditable]");
    if (celda && H.guardarCeldaDeEvolucion(celda)) renderClinicalHistory();
  });
  linea.addEventListener("keydown", (event) => {
    const celda = event.target.closest("[data-ev-nueva][contenteditable], [data-ev-fila][contenteditable]");
    if (!celda || event.key !== "Enter" || celda.classList.contains("hcf-caja")) return;
    event.preventDefault();
    celda.blur();
  });
  linea.addEventListener("change", async (event) => {
    // ficha estomatologica: el odontograma de la casa o el del Colegio
    const casilla = event.target.closest("[data-odontograma-colegio]");
    if (casilla) {
      if (H.cambiarFormatoDelOdontograma(casilla.checked)) {
        if (puedeConfigurar()) saveConfigApi({ fichaOdontogramaColegio: state.config.fichaOdontogramaColegio }).catch((error) => uiAlert(error.message));
        renderClinicalHistory();
      }
      return;
    }
    const lista = event.target.closest("select.ev-doctor");
    if (lista) {
      if (H.cambiarDoctorDeEvolucion(lista)) renderClinicalHistory();
      return;
    }
    const campo = event.target.closest("[data-poner-foto]");
    if (!campo || !campo.files?.[0]) return;
    try {
      await H.ponerFoto(campo.dataset.ponerFoto, campo.files[0]);
    } catch (error) {
      uiAlert(error.message);
    }
    renderClinicalHistory();
  });
  // el presupuesto impreso sale de cualquier lista de proformas
  document.addEventListener("click", (event) => {
    const imagen = event.target.closest("[data-imagen-presupuesto]");
    if (imagen) { H.imprimirPresupuesto(imagen.dataset.imagenPresupuesto, true); return; }
    const boton = event.target.closest("[data-imprimir-presupuesto]");
    if (boton) H.imprimirPresupuesto(boton.dataset.imprimirPresupuesto);
  });
}

function bindEvents() {
  bindHojasExtra();
  const on = (selector, eventName, handler) => {
    const element = $(selector);
    if (element) element.addEventListener(eventName, handler);
  };

  /* El menu vuelve solo por el borde izquierdo: acercando el puntero o
     deslizando el dedo desde ahi. No hay boton, y no se cierra por retirar el
     puntero ni por tiempo: se queda hasta que se vuelva a entrar a Registrar
     paciente. Son clases, no un redibujado: lo escrito en la ficha no se toca. */
  on("#edgeZone", "pointerenter", () => {
    document.body.classList.add("menu-a-la-vista");
  });
  /* Al salir el puntero del menu se vuelve a esconder: en Registrar paciente
     estorba encima de la ficha. Si se eligio otro modulo ya no hay nada que
     esconder, porque el menu volvio a su sitio. */
  on(".sidebar", "pointerleave", () => {
    document.body.classList.remove("menu-a-la-vista");
  });
  // en una tablet no hay puntero que se retire: se cierra tocando fuera
  document.addEventListener("pointerdown", (event) => {
    if (!document.body.classList.contains("menu-a-la-vista")) return;
    if (event.target.closest(".sidebar") || event.target.closest("#edgeZone")) return;
    document.body.classList.remove("menu-a-la-vista");
  });
  let dedo = null;
  document.addEventListener("touchstart", (event) => {
    if (!document.body.classList.contains("sin-menu")) return;
    if (document.body.classList.contains("menu-a-la-vista")) return;
    const toque = event.touches[0];
    dedo = toque && toque.clientX <= 28 ? { x: toque.clientX, y: toque.clientY } : null;
  }, { passive: true });
  document.addEventListener("touchmove", (event) => {
    if (!dedo) return;
    const toque = event.touches[0];
    if (!toque) return;
    const aLoAncho = toque.clientX - dedo.x;
    // si el dedo va mas hacia abajo que de lado, es desplazar la ficha
    if (Math.abs(toque.clientY - dedo.y) > Math.abs(aLoAncho)) { dedo = null; return; }
    if (aLoAncho > 40) {
      document.body.classList.add("menu-a-la-vista");
      dedo = null;
    }
  }, { passive: true });
  document.addEventListener("touchend", () => { dedo = null; }, { passive: true });

  document.addEventListener("click", async (event) => {
    const generalDetail = event.target.closest("[data-open-general-detail]");
    if (generalDetail) {
      const detailType = generalDetail.dataset.openGeneralDetail;
      const useSelectedRange = selectedCashReportRange && ["cash", "bank"].includes(detailType);
      openGeneralBalanceDetail(detailType, useSelectedRange ? {
        from: selectedCashReportRange.from,
        to: selectedCashReportRange.to,
        label: selectedCashReportRange.label
      } : {});
      return;
    }
    const printReceipt = event.target.closest("[data-print-receipt]");
    if (printReceipt) {
      printElectronicReceipt(printReceipt.dataset.printReceipt);
      return;
    }
    const sendSunat = event.target.closest("[data-send-sunat]");
    if (sendSunat) {
      reintentarComprobanteSunat(sendSunat.dataset.sendSunat);
      return;
    }
    const openReceptionRegistry = event.target.closest("#openReceptionPatientsBtn");
    if (openReceptionRegistry) {
      openReceptionPatientsModal();
      return;
    }
    const hideReceptionPatient = event.target.closest("[data-hide-reception-patient]");
    if (hideReceptionPatient) {
      if (!isAdmin()) {
        uiAlert("Solo el administrador puede ocultar pacientes de este registro.");
        return;
      }
      const patient = patientById(hideReceptionPatient.dataset.hideReceptionPatient);
      if (!patient || !(await uiConfirm(`¿Quitar a ${patient.name} solo de la lista de pacientes nuevos de recepción? No se eliminará su ficha, citas, historial, odontograma ni pagos.`))) return;
      try {
        await hideReceptionNewPatientApi(patient.id);
        patient.hideFromReceptionNew = true;
        addLocalAuditEvent("PATIENT_RECEPTION_NEW_HIDDEN", `Ocultó de nuevos recepción: ${patient.name} (${patient.dni})`, patient.id);
        if (!API_ENABLED) saveState();
      } catch (error) {
        uiAlert(error.message);
        return;
      }
      renderReports();
      if ($("#receptionPatientsDialog")?.open) renderReceptionPatientsModal();
      return;
    }
    const reminderButton = event.target.closest("[data-send-reminder]");
    if (reminderButton) {
      const appointment = state.appointments.find((item) => item.id === reminderButton.dataset.sendReminder);
      if (!appointment) return;
      const updated = {
        ...appointment,
        reminderSentAt: new Date().toISOString(),
        reminderSentBy: currentUser()?.name || ""
      };
      reminderButton.disabled = true;
      reminderButton.textContent = "Abriendo WhatsApp...";
      try {
        await saveAppointmentApi(updated);
      } catch (error) {
        uiAlert(error.message);
        reminderButton.disabled = false;
        reminderButton.textContent = "Enviar recordatorio";
        return;
      }
      upsert(state.appointments, updated);
      if (!API_ENABLED) saveState();
      window.open(reminderButton.dataset.wa, "_blank", "noopener");
      renderReminders();
      return;
    }
    const closeButton = event.target.closest("[data-close-dialog]");
    if (!closeButton) return;
    const dialog = document.getElementById(closeButton.dataset.closeDialog);
    if (dialog?.open) dialog.close("cancel");
  });

  $("#loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const data = formData(event.currentTarget);
    if (API_ENABLED) {
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Ingresando...";
      }
      $("#loginMessage").textContent = "Conectando con el sistema...";
      apiFetch("/api/login", { method: "POST", body: JSON.stringify({ username: data.username, password: data.password, rememberDevice: data.rememberDevice === "on" }) })
        .then((payload) => {
          rememberApiSession(payload.token, payload.expiresAt, payload.user);
          marcarUso();
          $("#loginMessage").textContent = "Cargando datos...";
          form.reset();
          return loadFromApi();
        })
        .then(() => {
          $("#loginMessage").textContent = "";
        })
        .catch((error) => {
          $("#loginMessage").textContent = error.message;
        })
        .finally(() => {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Ingresar";
          }
        });
      return;
    }
    const user = state.users.find((item) =>
      item.active && item.username.toLowerCase() === data.username.trim().toLowerCase() && item.password === data.password
    );
    if (!user) {
      $("#loginMessage").textContent = "Usuario o contraseña incorrectos.";
      return;
    }
    currentUserId = user.id;
    localStorage.setItem(`${STORAGE_KEY}-current-user`, currentUserId);
    marcarUso();
    $("#loginMessage").textContent = "";
    event.currentTarget.reset();
    render();
  });
  $("#logoutBtn").addEventListener("click", () => {
    if (API_ENABLED && apiToken) {
      apiFetch("/api/logout", { method: "POST", body: "{}" }).catch(() => {});
    }
    clearApiSession();
    currentUserId = "";
    localStorage.removeItem(`${STORAGE_KEY}-current-user`);
    try { localStorage.removeItem(CLAVE_ULTIMO_USO); } catch {}
    render();
  });
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $$("[data-go]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.go)));
  on("#globalSearch", "input", () => {
    if (currentView === "cuentas-cobrar") renderReceivables();
    else renderPatients();
  });
  /* Buscar el nombre por DNI sin que nadie pulse nada. La consulta ya existia
     -y el servidor tambien- pero nada la llamaba: quedo escrita esperando un
     boton que nunca se puso en la pantalla.

     Se dispara al completar los ocho digitos y tambien al salir del campo,
     porque en el celular el numero se pega de un tiron y el evento de tecla no
     siempre llega. No se repite la consulta del mismo DNI, y nunca pisa un
     nombre ya escrito: en recepcion se corrigen tildes y el orden de los
     apellidos, y perder esa correccion molesta mas de lo que ayuda. */
  let ultimoDniConsultado = "";
  async function autocompletarPacientePorDni() {
    const form = $("#patientForm");
    const dniField = form?.elements.namedItem("dni");
    const nameField = form?.elements.namedItem("name");
    if (!dniField || !nameField) return;
    const numero = onlyDigits(dniField.value);
    if (numero.length !== 8 || numero === ultimoDniConsultado) return;
    if (String(nameField.value || "").trim()) return;
    ultimoDniConsultado = numero;
    await lookupPatientDni();
  }
  /* El representante legal solo se pide si el paciente es menor: a un adulto
     no se le pregunta quien firma por el. */
  const ajustarRepresentante = () => {
    const bloque = $("#patientGuardian");
    if (!bloque) return;
    const fecha = $('#patientForm input[name="birthDate"]')?.value || "";
    const edad = ageFromBirthDate(fecha);
    bloque.hidden = !(edad !== null && edad < 18);
  };
  on('#patientForm input[name="birthDate"]', "change", ajustarRepresentante);
  on('#patientForm input[name="birthDate"]', "input", ajustarRepresentante);
  on("#patientForm", "reset", () => setTimeout(ajustarRepresentante, 0));

  /* El detalle de la enfermedad nace cerrado: el que viene a una limpieza no
     tiene relato cronologico que contar. Se abre al escribir la enfermedad
     actual y se queda abierto si ya habia algo dentro. */
  const ajustarDetalleDeEnfermedad = () => {
    const detalle = $("#patientIllnessDetail");
    if (!detalle) return;
    const form = $("#patientForm");
    const hayMal = String(form?.elements?.currentIllness?.value || "").trim();
    const hayDetalle = ["illnessTime", "symptoms", "anamnesis", "biologicalFunctions"]
      .some((campo) => String(form?.elements?.[campo]?.value || "").trim());
    detalle.hidden = !(hayMal || hayDetalle);
  };
  on('#patientForm [name="currentIllness"]', "input", ajustarDetalleDeEnfermedad);
  on("#patientForm", "reset", () => setTimeout(ajustarDetalleDeEnfermedad, 0));

  /* Si el paciente es menor, a quien se llama en una emergencia es a quien lo
     trae: se copia el representante con su celular. Se deja de copiar en cuanto
     alguien escribe otra cosa ahi, porque puede ser otra persona. */
  const copiarEmergenciaDelRepresentante = () => {
    const form = $("#patientForm");
    const destino = form?.elements?.emergencyContact;
    const bloque = $("#patientGuardian");
    if (!destino || !bloque || bloque.hidden) return;
    const nombre = String(form.elements.guardianName?.value || "").trim();
    const celular = String(form.elements.guardianPhone?.value || "").trim();
    const copia = [nombre, celular].filter(Boolean).join(" - ");
    const escrito = String(destino.value || "").trim();
    if (escrito && escrito !== destino.dataset.copiado) return;
    destino.value = copia;
    destino.dataset.copiado = copia;
  };
  ["guardianName", "guardianPhone"].forEach((campo) => {
    on(`#patientForm [name="${campo}"]`, "input", copiarEmergenciaDelRepresentante);
  });

  on('#patientForm input[name="dni"]', "input", autocompletarPacientePorDni);
  on('#patientForm input[name="dni"]', "blur", autocompletarPacientePorDni);
  on('#patientForm input[name="guardianDni"]', "input", buscarNombreDelRepresentante);
  on('#patientForm input[name="guardianDni"]', "blur", buscarNombreDelRepresentante);
  on("#patientForm", "reset", () => {
    ultimoDniConsultado = "";
    ultimoDniDelRepresentante = "";
    const hint = $("#patientDniLookupHint");
    if (hint) hint.textContent = "";
    const hintRepresentante = $("#guardianDniHint");
    if (hintRepresentante) hintRepresentante.textContent = "";
  });

  on("#agendaDate", "change", () => {
    renderAgenda();
    refreshActiveViewApi({ porAccionDelUsuario: true });
  });
  on("#reportMonth", "change", () => {
    renderReports();
    refreshReportsRange();
  });
  on("#commissionFrom", "change", refreshCommissionsRange);
  on("#commissionTo", "change", refreshCommissionsRange);
  /* El % de cada doctor queda en la configuracion del servidor. Se guarda al
     salir del campo para no redibujar mientras se escribe. */
  on("#doctorReport", "change", async (event) => {
    const campo = event.target.closest("[data-commission-doctor]");
    if (!campo || !puedeConfigurar()) return;
    const valor = Number(campo.value);
    if (!Number.isFinite(valor) || valor < 0 || valor > 100) {
      uiAlert("El porcentaje debe estar entre 0 y 100.");
      renderCommissions();
      return;
    }
    state.config.commissions = { ...(state.config.commissions || {}), [campo.dataset.commissionDoctor]: valor };
    try {
      await saveConfigApi({ commissions: state.config.commissions });
    } catch (error) {
      uiAlert(error.message);
    }
    if (!API_ENABLED) saveState();
    renderCommissions();
  });
  // la ventana del grafico anual: abrir, cambiar de ano, descargar, imprimir y CSV
  // quienes son los nuevos, los recurrentes y las atenciones del grafico, con lo pagado en el mes
  on("#careCsvBtn", "click", csvDeAtencionesDelMes);
  $("#openYearChartBtn")?.addEventListener("click", () => {
    renderYearChart(new Date().getFullYear());
    $("#yearChartDialog")?.showModal();
  });
  $("#yearChartDialog")?.addEventListener("click", (event) => {
    const anio = Number($("#yearChartDialog").dataset.anio) || new Date().getFullYear();
    if (event.target.closest("[data-year-chart-prev]")) return renderYearChart(anio - 1);
    if (event.target.closest("[data-year-chart-next]")) return renderYearChart(anio + 1);
    if (event.target.closest("#yearChartDownloadBtn")) return descargarGraficoAnual();
    if (event.target.closest("#yearChartPrintBtn")) return imprimirGraficoAnual();
    if (event.target.closest("#yearChartCsvBtn")) return csvDelGraficoAnual();
    return undefined;
  });
  on("#exportCommissionsBtn", "click", () => {
    const desde = $("#commissionFrom").value;
    const hasta = $("#commissionTo").value;
    exportCsv(`comisiones-${desde}-a-${hasta}.csv`, [
      ...comisionesPorDoctor(desde, hasta).map((fila) => ({
        desde, hasta, doctor: fila.doctor, cobrado: fila.cobrado, porcentaje: fila.porcentaje, comision: fila.comision
      })),
      // la venta de productos del periodo, aparte: entra a caja pero no comisiona
      { desde, hasta, doctor: "Venta de productos (no comisiona)", cobrado: ventaDeProductos(desde, hasta), porcentaje: "", comision: "" }
    ]);
  });
  on("#compareMonth", "change", () => {
    renderReports();
    refreshReportsRange();
  });
  /* El paciente de la historia se busca escribiendo el nombre o el DNI
     (pedido 2026-11-08): la lista desplegable sigue escondida y es la que
     lee el resto del codigo, asi que aqui solo se le pone el valor y se
     avisa como si la persona hubiera elegido. */
  const elegirPacienteDeHistoria = (patient) => {
    const select = $("#historyPatientFilter");
    if (!patient || !select) return;
    select.value = patient.id;
    const buscador = $("#historyPatientSearch");
    if (buscador) {
      buscador.value = patientOptionLabel(patient);
      // ya eligio: se suelta el foco para que en el celular se cierre el teclado
      buscador.blur();
    }
    const lista = $("#historyPatientSuggestions");
    if (lista) { lista.innerHTML = ""; lista.classList.remove("lista-completa"); }
    select.dispatchEvent(new Event("change", { bubbles: true }));
  };
  /* Tambien por numero de historia (pedido del 2026-11-15): "6", "0006" o
     "HC N.° 0006" traen la historia 6, y "DNI - HC N.° 0006", como sale en las
     hojas, trae a ese paciente. El numero va primero; despues, lo de siempre
     por nombre, DNI o celular. */
  const coincidenciasDeHistoria = (texto) => {
    const escrito = String(texto || "").trim();
    const sinPrefijo = (valor) => valor.replace(/^hc\s*(n\s*\.?\s*°?)?\s*/i, "");
    const conDni = escrito.match(/^(\d+)\s*-\s*(.+)$/);
    const numeroConDni = conDni && /^\d{1,6}$/.test(sinPrefijo(conDni[2].trim())) ? Number(sinPrefijo(conDni[2].trim())) : null;
    const suelto = sinPrefijo(escrito);
    const soloNumero = !conDni && /^\d{1,5}$/.test(suelto) ? Number(suelto) : null;
    const porHistoria = state.patients.filter((patient) => {
      const numero = Number(patient.historiaNumero || 0);
      if (!numero) return false;
      if (numeroConDni !== null) return String(patient.dni || "").startsWith(conDni[1]) && numero === numeroConDni;
      return soloNumero !== null && numero === soloNumero;
    });
    const resto = numeroConDni !== null ? [] : receivablePatientMatches(escrito).filter((patient) => !porHistoria.includes(patient));
    return [...porHistoria, ...resto].slice(0, 12);
  };
  const filaDePacienteDeHistoria = (patient) =>
    `<button type="button" data-select-history-patient="${patient.id}"><strong>${escapeHtml(patient.name)}</strong><span>${patient.historiaNumero ? `${escapeHtml(numeroDeHistoria(patient.historiaNumero))} · ` : ""}${escapeHtml(patient.dni || "")}${patient.phone ? ` · ${escapeHtml(patient.phone)}` : ""}</span></button>`;
  const sugerirPacientesDeHistoria = () => {
    const buscador = $("#historyPatientSearch");
    const lista = $("#historyPatientSuggestions");
    if (!buscador || !lista) return;
    lista.classList.remove("lista-completa");
    lista.innerHTML = coincidenciasDeHistoria(buscador.value).map(filaDePacienteDeHistoria).join("");
  };
  on("#historyPatientSearch", "input", sugerirPacientesDeHistoria);
  on("#historyPatientSearch", "focus", (event) => { event.target.select(); sugerirPacientesDeHistoria(); });
  on("#historyPatientSearch", "keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const primero = $("#historyPatientSuggestions button");
    if (primero) elegirPacienteDeHistoria(patientById(primero.dataset.selectHistoryPatient));
  });
  on("#historyPatientSearch", "blur", (event) => {
    // un momento, por si el clic fue sobre una sugerencia; si no eligio nada, vuelve el paciente actual
    setTimeout(() => {
      const lista = $("#historyPatientSuggestions");
      if (lista) { lista.innerHTML = ""; lista.classList.remove("lista-completa"); }
      const actual = patientById($("#historyPatientFilter")?.value || "");
      // sin nadie elegido, lo escrito a medias no se queda colgado en la caja
      event.target.value = actual ? patientOptionLabel(actual) : "";
    }, 200);
  });
  /* Al apretar sobre una sugerencia el buscador perdia el foco, y 200 ms despues
     el blur borraba la lista y devolvia el nombre de antes. Con un raton eso no
     se nota, pero en el trackpad de una laptop apretar y soltar tarda mas que
     eso: el clic llegaba a una lista que ya no estaba y parecia que no
     aceptaba. Frenar el mousedown deja el foco donde estaba, asi que no hay
     blur ni carrera; de paso, apretar sobre el nombre ya no empieza a
     seleccionar texto si el dedo se mueve un poco. */
  $("#historyPatientSuggestions")?.addEventListener("mousedown", (event) => event.preventDefault());
  $("#historyPatientSuggestions")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-select-history-patient]");
    if (button) elegirPacienteDeHistoria(patientById(button.dataset.selectHistoryPatient));
  });
  /* El triangulo de la caja (pedido 2026-11-24): abre la lista de todos los
     pacientes, por orden alfabetico, para elegir sin escribir. No le da el foco
     a la caja -en el celular abriria el teclado encima de la lista-, asi que se
     cierra al elegir, al tocar fuera o al volver a apretarlo. Escribir en la
     caja la reemplaza por las coincidencias de siempre. */
  const listaCompletaAbierta = () => {
    const lista = $("#historyPatientSuggestions");
    return Boolean(lista && lista.classList.contains("lista-completa") && lista.childElementCount);
  };
  const cerrarListaCompletaDeHistoria = () => {
    if (!listaCompletaAbierta()) return;
    const lista = $("#historyPatientSuggestions");
    lista.classList.remove("lista-completa");
    lista.innerHTML = "";
  };
  $("#historyPatientTodosBtn")?.addEventListener("mousedown", (event) => event.preventDefault());
  $("#historyPatientTodosBtn")?.addEventListener("click", () => {
    const lista = $("#historyPatientSuggestions");
    if (!lista) return;
    if (listaCompletaAbierta()) { cerrarListaCompletaDeHistoria(); return; }
    const todos = [...state.patients].sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
    lista.innerHTML = todos.map(filaDePacienteDeHistoria).join("") || `<p class="lista-vacia">Todavía no hay pacientes registrados.</p>`;
    lista.classList.add("lista-completa");
    lista.scrollTop = 0;
  });
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest?.(".history-patient-search")) cerrarListaCompletaDeHistoria();
  });
  on("#historyPatientFilter", "change", () => {
    // el consentimiento abierto era de ese paciente, no del siguiente
    consentimientoElegido = "";
    renderClinicalHistory();
    renderOdontogramSnapshots();
  });

  on("#saveOdontogramCopyBtn", "click", async (event) => {
    const boton = event.currentTarget;
    const campo = $("#odontogramCopyNote");
    boton.disabled = true;
    boton.textContent = "Guardando...";
    const guardado = await guardarCopiaDelOdontograma(campo?.value || "");
    boton.disabled = false;
    boton.textContent = "Guardar en la historia";
    if (!guardado) return;
    if (campo) campo.value = "";
    render();
    uiAlert("Copia guardada. Puedes verla en Historial clínico.");
  });

  on("#odontogramViewingCopy", "click", (event) => {
    if (!event.target.closest("#backToLiveOdontogram")) return;
    volverAlOdontogramaActual();
    render();
  });

  on("#odontogramSnapshots", "click", async (event) => {
    const ver = event.target.closest("[data-ver-copia-odontograma]");
    if (ver) {
      verCopiaDelOdontograma(ver.dataset.verCopiaOdontograma);
      setView("odontograma");
      render();
      return;
    }
    const restaurar = event.target.closest("[data-restaurar-copia-odontograma]");
    if (!restaurar) return;
    if (!(await uiConfirm("El odontograma actual de este paciente se reemplazará por esta copia. La copia no se borra y puedes volver a la que quieras. ¿Continuar?"))) return;
    if (!(await restaurarCopiaDelOdontograma(restaurar.dataset.restaurarCopiaOdontograma))) return;
    setView("odontograma");
    render();
  });
  on("#doctorFilter", "change", renderAgenda);
  on("#unitFilter", "change", renderAgenda);
  on("#newAppointmentBtn", "click", () => openAppointment());
  on("#quickAppointmentBtn", "click", () => {
    if (currentView === "cuentas-cobrar") {
      renderReceivablePatientSuggestions();
      $("#manualReceivableForm input[name='patientSearch']")?.focus();
      return;
    }
    openAppointment();
  });
  on("#openRescheduleBtn", "click", () => {
    const appointment = state.appointments.find((item) => item.id === $("#appointmentForm").id.value);
    openReschedule(appointment);
  });
  on("#quickPatientBtn", "click", () => {
    setView("pacientes");
    const form = $("#patientForm");
    if (form) {
      form.reset();
      resetPatientFormMode();
    }
    setTimeout(() => $('#patientForm input[name="dni"]')?.focus(), 0);
  });
  on("#openExpenseBtn", "click", () => {
    if (!canManageExpenses()) {
      uiAlert("Tu usuario no tiene permiso para registrar egresos.");
      return;
    }
    if (!cashSessionToday()) {
      uiAlert("Primero abre la caja del día para registrar egresos.");
      return;
    }
    const form = $("#expenseForm");
    form.date.value = operatingDate();
    form.detail.value = "";
    form.amount.value = "";
    form.receipt.value = "";
    prepararTipoDeGasto(form);
    $("#expenseDialog").showModal();
  });

  /* El tipo se sugiere solo mientras se escribe el detalle: "resinas" pone
     Materiales, "alquiler" pone Local. Casi siempre es confirmar. Si se
     eligio uno a mano, lo escrito despues ya no lo cambia. */
  function prepararTipoDeGasto(form) {
    const select = form.tipo;
    if (!select) return;
    select.innerHTML = `<option value="">Elige en qué se fue</option>` + TIPOS_DE_GASTO
      .map((tipo) => `<option value="${tipo.id}">${escapeHtml(tipo.nombre)}</option>`)
      .join("");
    select.value = "";
    delete select.dataset.elegidoAMano;
    mostrarPistaDelTipo(form, "");
  }

  function mostrarPistaDelTipo(form, origen) {
    const hint = $("#expenseTipoHint");
    if (!hint) return;
    const tipo = tipoDeGastoPorId(form.tipo.value);
    hint.textContent = tipo ? `${origen}${tipo.ejemplo}` : "Materiales, laboratorio, personal, local, equipos, oficina o retiro del dueño.";
  }

  $("#expenseForm textarea[name=detail]")?.addEventListener("input", (event) => {
    const form = event.target.form;
    if (!form?.tipo || form.tipo.dataset.elegidoAMano) return;
    const sugerido = sugerirTipoDeGasto(event.target.value);
    form.tipo.value = sugerido;
    mostrarPistaDelTipo(form, sugerido ? "Sugerido por el detalle: " : "");
  });

  $("#expenseForm select[name=tipo]")?.addEventListener("change", (event) => {
    if (event.target.value) event.target.dataset.elegidoAMano = "1";
    else delete event.target.dataset.elegidoAMano;
    mostrarPistaDelTipo(event.target.form, "");
  });

  /* Clasificar un egreso ya anotado, desde la lista de egresos del dia o la
     de pagos a personal y terceros. */
  document.addEventListener("change", async (event) => {
    const select = event.target.closest?.("select[data-tipo-expense]");
    if (!select) return;
    if (!canManageExpenses()) {
      uiAlert("Tu usuario no tiene permiso para clasificar egresos.");
      render();
      return;
    }
    const expense = state.expenses.find((item) => item.id === select.dataset.tipoExpense);
    const tipo = tipoDeGastoPorId(select.value);
    if (!expense || !tipo) return;
    select.disabled = true;
    try {
      await clasificarEgresoApi(expense.id, tipo.id);
    } catch (error) {
      uiAlert(error.message);
      render();
      return;
    }
    expense.tipo = tipo.id;
    if (!API_ENABLED) {
      addLocalAuditEvent("EGRESO_CLASIFICADO", `Clasificó el egreso "${expense.detail || "sin detalle"}" de ${money(expense.amount)} como ${tipo.nombre}`, "");
      saveState();
    }
    render();
  });

  // la ventana de «Mes a mes» con todos los meses
  $("#openMesAMesBtn")?.addEventListener("click", abrirMesAMes);
  $("#mesAMesIndicador")?.addEventListener("change", () => renderGraficoMesAMes());
  $("#mesAMesBody")?.addEventListener("click", (event) => {
    const fila = event.target.closest("[data-mes-a-mes-fila]");
    if (fila) renderGraficoMesAMes(fila.dataset.mesAMesFila);
  });
  on('#appointmentForm select[name="patientId"]', "change", syncAppointmentDoctor);
  on('#historyForm input[name="date"]', "change", () => {
    fillAppointmentPatientSelectForDate($('#historyForm select[name="patientId"]'), $('#historyForm input[name="date"]').value, $('#historyForm select[name="patientId"]').value);
    avisoDeDeudaDelDia();
  });
  on('#historyForm select[name="patientId"]', "change", () => {
    syncAssignedDoctor();
    avisoDeDeudaDelDia();
  });
  on('#historyForm input[name="creditPending"]', "change", (event) => {
    if (event.target.checked) openCreditDialog();
    else {
      const form = $("#historyForm");
      form.creditAmount.value = "";
      form.creditDueDate.value = "";
      form.creditNote.value = "";
      updateCreditSummary();
    }
  });
  on("#cancelCreditBtn", "click", () => {
    const form = $("#historyForm");
    form.creditPending.checked = false;
    form.creditAmount.value = "";
    form.creditDueDate.value = "";
    form.creditNote.value = "";
    updateCreditSummary();
    $("#creditDialog").close();
  });
  on("#saveCreditBtn", "click", () => {
    const historyForm = $("#historyForm");
    const creditForm = $("#creditForm");
    if (!creditForm.reportValidity()) return;
    historyForm.creditAmount.value = creditForm.creditAmount.value;
    historyForm.creditDueDate.value = creditForm.creditDueDate.value;
    historyForm.creditNote.value = creditForm.creditNote.value;
    historyForm.creditPending.checked = true;
    updateCreditSummary();
    $("#creditDialog").close();
  });

  $("#agendaBoard").addEventListener("click", async (event) => {
    if (!canManageAppointments()) return;
    /* Se atiende antes que el de editar: el boton vive dentro de la franja, y
       la franja entera abre la cita. Sin esto, marcar confirmado abriria
       tambien el formulario encima. */
    const confirmar = event.target.closest("[data-confirm-appointment]");
    if (confirmar) {
      event.stopPropagation();
      const cita = state.appointments.find((item) => item.id === confirmar.dataset.confirmAppointment);
      if (!cita) return;
      /* Mientras esa cita se esta guardando no se atiende otro clic sobre
         ella: el viaje a Render tarda, y un segundo clic deshace el primero. */
      if (confirmacionesEnCurso.has(cita.id)) return;
      const antes = Boolean(cita.confirmada);
      const marcada = !antes;
      /* Se pinta al instante y recien despues se guarda: el boton «Confir» se
         vuelve la etiqueta «Confirmó» junto al estado, o al reves. Esperar la
         respuesta del servidor dejaba la franja quieta varios segundos y
         parecia que el clic no habia entrado. */
      const poner = (valor) => {
        cita.confirmada = valor;
        /* Mientras se guardaba pudo entrar un refresco por rango y reemplazar
           la cita por la copia del servidor, que no tenia la confirmacion. */
        const vigente = state.appointments.find((item) => item.id === cita.id);
        if (vigente) vigente.confirmada = valor;
        renderAgenda();
      };
      confirmacionesEnCurso.add(cita.id);
      poner(marcada);
      try {
        await saveAppointmentApi(cita);
      } catch (error) {
        // si el servidor no lo acepta se deshace: la agenda no puede decir que
        // el paciente confirmo cuando eso no quedo guardado en ningun lado
        confirmacionesEnCurso.delete(cita.id);
        poner(antes);
        uiAlert(error.message || "No se pudo guardar la confirmacion.");
        return;
      }
      confirmacionesEnCurso.delete(cita.id);
      if (!API_ENABLED) saveState();
      poner(marcada);
      return;
    }
    const edit = event.target.closest("[data-edit-appointment]");
    const empty = event.target.closest("[data-new-at]");
    if (edit) openAppointment(state.appointments.find((appointment) => appointment.id === edit.dataset.editAppointment));
    if (empty) openAppointment({ date: $("#agendaDate").value, time: empty.dataset.newAt, unit: empty.dataset.unit });
  });

  const followUpsTable = $("#appointmentFollowUpsTable");
  if (followUpsTable) {
    followUpsTable.addEventListener("click", async (event) => {
      const reschedule = event.target.closest("[data-followup-reschedule]");
      if (reschedule && canManageAppointments()) {
        const appointment = state.appointments.find((item) => item.id === reschedule.dataset.followupReschedule);
        if (appointment) openReschedule(appointment);
        return;
      }
      const close = event.target.closest("[data-followup-close]");
      if (close && canManageAppointments()) {
        const appointment = state.appointments.find((item) => item.id === close.dataset.followupClose);
        if (!appointment) return;
        /* El pedido de reprogramar que llego por WhatsApp se atiende, no se
           cierra: la cita sigue en pie y el paciente no pasa a inactivo. */
        if (pideReprogramarPorWhatsapp(appointment)) {
          if (!(await uiConfirm("¿Ya se habló con el paciente? El pedido deja de aparecer y la cita se queda como está."))) return;
          const cuando = new Date().toISOString();
          const atendida = { ...appointment, whatsapp: { ...appointment.whatsapp, atendidoAt: cuando } };
          try {
            await saveAppointmentApi({ ...atendida, whatsappAtendidoAt: cuando });
          } catch (error) {
            uiAlert(error.message);
            return;
          }
          upsert(state.appointments, atendida);
          if (!API_ENABLED) saveState();
          render();
          return;
        }
        const patient = patientById(appointment.patientId);
        if (!(await uiConfirm("¿Cerrar este seguimiento? El paciente quedará como INACTIVO para recuperarlo luego en campañas."))) return;
        const updated = {
          ...appointment,
          followUpStatus: "CERRADO",
          followUpComment: appointment.followUpComment || appointment.notes || "No continuara"
        };
        const inactivePatient = patient ? { ...patient, status: "INACTIVO" } : null;
        try {
          await saveAppointmentApi(updated);
          if (inactivePatient) await savePatientApi(inactivePatient);
        } catch (error) {
          uiAlert(error.message);
          return;
        }
        upsert(state.appointments, updated);
        if (inactivePatient) upsert(state.patients, inactivePatient);
        if (!API_ENABLED) saveState();
        render();
      }
    });
  }

  $("#saveAppointmentBtn").addEventListener("click", async () => {
    if (!canManageAppointments()) {
      uiAlert("Tu usuario solo puede visualizar la agenda.");
      return;
    }
    const data = formData($("#appointmentForm"));
    if (!data.patientId) {
      uiAlert("Selecciona el paciente antes de guardar la cita.");
      return;
    }
    const service = serviceByName(data.service);
    const existingAppointment = state.appointments.find((item) => item.id === (data.id || ""));
    const appointment = {
      id: data.id || appointmentId(),
      date: data.date,
      time: data.time,
      unit: data.unit,
      doctor: data.doctor,
      patientId: data.patientId,
      service: data.service,
      duration: service?.duration || state.config.interval,
      status: data.status,
      notes: data.notes,
      reminderSentAt: existingAppointment?.reminderSentAt || "",
      reminderSentBy: existingAppointment?.reminderSentBy || ""
    };
    /* Si la cita se mueve de dia, el recordatorio que tenia era de la fecha
       vieja: se le quita la marca para que vuelva a la lista de Recordatorios
       y el aviso automatico de WhatsApp le salga para la fecha nueva. */
    if (existingAppointment && existingAppointment.date !== appointment.date) {
      appointment.reminderSentAt = "";
      appointment.reminderSentBy = "";
    }
    if (["CANCELADA", "NO_ASISTIO"].includes(appointment.status)) {
      appointment.followUpStatus = "PENDIENTE_REPROGRAMAR";
      appointment.followUpComment = appointment.notes || existingAppointment?.followUpComment || "";
      appointment.newAppointmentId = "";
    } else if (appointment.status === "REPROGRAMADA") {
      appointment.followUpStatus = existingAppointment?.newAppointmentId ? "REPROGRAMADO" : "PENDIENTE_REPROGRAMAR";
      appointment.followUpComment = appointment.notes || existingAppointment?.followUpComment || "";
      appointment.newAppointmentId = existingAppointment?.newAppointmentId || "";
    } else {
      appointment.followUpStatus = "";
      appointment.followUpComment = "";
      appointment.newAppointmentId = "";
    }
    if (isSlotBlockingAppointment(appointment)) {
      const availabilityError = appointmentAvailabilityError(appointment);
      if (availabilityError) {
        uiAlert(availabilityError);
        return;
      }
      const conflict = findAppointmentConflict(appointment);
      if (conflict) {
        uiAlert(conflict.message);
        return;
      }
    }
    try {
      await saveAppointmentApi(appointment);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    upsert(state.appointments, appointment);
    const auditEvent = appointmentAuditEvent(existingAppointment, appointment);
    if (auditEvent) addLocalAuditEvent(auditEvent.action, auditEvent.detail, appointment.patientId);
    if (!API_ENABLED) saveState();
    $("#appointmentDialog").close();
    render();
  });

  $("#saveRescheduleBtn").addEventListener("click", async () => {
    if (rescheduleSaving) return;
    const button = $("#saveRescheduleBtn");
    const restoreRescheduleButton = () => {
      rescheduleSaving = false;
      if (button) {
        button.disabled = false;
        button.textContent = "Guardar reprogramacion";
      }
    };
    rescheduleSaving = true;
    if (button) {
      button.disabled = true;
      button.textContent = "Guardando...";
    }
    if (!canManageAppointments()) {
      uiAlert("Tu usuario no tiene permiso para reprogramar citas.");
      restoreRescheduleButton();
      return;
    }
    const data = formData($("#rescheduleForm"));
    const original = state.appointments.find((appointment) => appointment.id === data.appointmentId);
    if (!original) {
      restoreRescheduleButton();
      return;
    }
    if (!data.comment.trim()) {
      uiAlert("Agrega un comentario para registrar el seguimiento de la reprogramacion.");
      restoreRescheduleButton();
      return;
    }
    const previousStatus = original.status;
    const previousNotes = original.notes;
    const previousFollowUpStatus = original.followUpStatus;
    const previousFollowUpComment = original.followUpComment;
    const previousNewAppointmentId = original.newAppointmentId;
    original.status = "REPROGRAMADA";
    original.notes = data.comment.trim();
    const newAppointment = {
      id: appointmentId(),
      date: data.date,
      time: data.time,
      unit: data.unit,
      doctor: data.doctor,
      patientId: original.patientId,
      service: original.service,
      duration: original.duration || serviceByName(original.service)?.duration || state.config.interval,
      status: "RESERVADA",
      notes: `Reprogramada desde ${formatDate(original.date)} ${original.time}. ${data.comment.trim()}`,
      followUpStatus: "",
      followUpComment: "",
      newAppointmentId: ""
    };
    original.followUpStatus = "REPROGRAMADO";
    original.followUpComment = data.comment.trim();
    original.newAppointmentId = newAppointment.id;
    const availabilityError = appointmentAvailabilityError(newAppointment);
    if (availabilityError) {
      original.status = previousStatus;
      original.notes = previousNotes;
      original.followUpStatus = previousFollowUpStatus;
      original.followUpComment = previousFollowUpComment;
      original.newAppointmentId = previousNewAppointmentId;
      uiAlert(availabilityError);
      restoreRescheduleButton();
      return;
    }
    const conflict = findAppointmentConflict(newAppointment);
    if (conflict) {
      original.status = previousStatus;
      original.notes = previousNotes;
      original.followUpStatus = previousFollowUpStatus;
      original.followUpComment = previousFollowUpComment;
      original.newAppointmentId = previousNewAppointmentId;
      uiAlert(conflict.message);
      restoreRescheduleButton();
      return;
    }
    try {
      await saveAppointmentApi(original);
      await saveAppointmentApi(newAppointment);
    } catch (error) {
      original.status = previousStatus;
      original.notes = previousNotes;
      original.followUpStatus = previousFollowUpStatus;
      original.followUpComment = previousFollowUpComment;
      original.newAppointmentId = previousNewAppointmentId;
      uiAlert(error.message);
      restoreRescheduleButton();
      return;
    }
    state.appointments.push(newAppointment);
    addLocalAuditEvent(
      "APPOINTMENT_RESCHEDULED",
      `Reprogramo cita: ${patientById(original.patientId)?.name || "Paciente"} ${original.date} ${original.time}`,
      original.patientId
    );
    if (!API_ENABLED) saveState();
    $("#rescheduleDialog").close();
    render();
    restoreRescheduleButton();
  });

  $("#patientForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (patientSaving) return;
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const saveMessage = $("#patientSaveMessage");
    patientSaving = true;
    if (saveMessage) saveMessage.hidden = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Guardando...";
    }
    const data = formData(form);
    const editingId = form.elements.namedItem("id")?.value || "";
    const validation = validatePatientData(data);
    if (validation.errors.length) {
      uiAlert(validation.errors.join("\n"));
      patientSaving = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = editingId ? "Actualizar paciente" : "Guardar paciente";
      }
      return;
    }
    const duplicateDni = state.patients.find((patient) => patient.id !== editingId && String(patient.dni || "") === validation.values.dni);
    if (duplicateDni) {
      uiAlert(`Ya existe otro paciente registrado con ese DNI: ${duplicateDni.name}.`);
      patientSaving = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = editingId ? "Actualizar paciente" : "Guardar paciente";
      }
      return;
    }
    const existingPatient = editingId ? patientById(editingId) : null;
    const user = currentUser();
    const patient = {
      /* Lo que no esta en este formulario -lo escrito sobre la ficha de datos,
         las marcas de la ficha estomatologica, la hoja de evolucion- se
         conserva: antes editar al paciente lo borraba sin aviso. */
      ...(existingPatient || {}),
      id: editingId || uid("p"),
      dni: validation.values.dni,
      name: validation.values.name.toUpperCase(),
      phone: validation.values.phone,
      birthDate: validation.values.birthDate,
      doctor: data.doctor,
      mainTreatment: data.mainTreatment,
      status: existingPatient?.status || "NUEVO",
      createdAt: existingPatient?.createdAt || todayISO(),
      createdById: existingPatient?.createdById || user?.id || "",
      createdByName: existingPatient?.createdByName || user?.name || "",
      createdByRole: existingPatient?.createdByRole || user?.role || "",
      hideFromReceptionNew: Boolean(existingPatient?.hideFromReceptionNew),
      // el presupuesto que el doctor ajusto: no se pierde al editar la ficha
      presupuesto: existingPatient?.presupuesto,
      /* El numero de historia y el momento en que se abrio no se tocan desde la
         ficha: se dan una sola vez y acompanan al paciente. */
      historiaNumero: existingPatient?.historiaNumero || 0,
      historiaDesde: existingPatient?.historiaDesde || "",
      historiaHora: existingPatient?.historiaHora || "",
      // el acompanante dejo de pedirse, pero lo ya escrito se conserva
      companion: existingPatient?.companion || "",
      /* Domicilio, representante y antecedentes: los pide la historia del
         Colegio y hasta ahora se llenaban a mano en cada hoja. */
      address: String(data.address || "").trim(),
      sexo: data.sexo === "F" || data.sexo === "M" ? data.sexo : "",
      birthPlace: String(data.birthPlace || "").trim(),
      origin: String(data.origin || "").trim(),
      education: String(data.education || "").trim(),
      maritalStatus: String(data.maritalStatus || "").trim(),
      occupation: String(data.occupation || "").trim(),
      travels: String(data.travels || "").trim(),
      emergencyContact: String(data.emergencyContact || "").trim(),
      chiefComplaint: String(data.chiefComplaint || "").trim(),
      allergies: String(data.allergies || "").trim(),
      medications: String(data.medications || "").trim(),
      personalHistory: String(data.personalHistory || "").trim(),
      familyHistory: String(data.familyHistory || "").trim(),
      currentIllness: String(data.currentIllness || "").trim(),
      illnessTime: String(data.illnessTime || "").trim(),
      symptoms: String(data.symptoms || "").trim(),
      anamnesis: String(data.anamnesis || "").trim(),
      biologicalFunctions: String(data.biologicalFunctions || "").trim(),
      guardianName: String(data.guardianName || "").trim().toUpperCase(),
      guardianDni: String(data.guardianDni || "").trim(),
      guardianRelation: String(data.guardianRelation || "").trim(),
      guardianPhone: String(data.guardianPhone || "").trim(),
      guardianAddress: String(data.guardianAddress || "").trim(),
      notes: data.notes
    };
    const previousPatient = existingPatient ? { ...existingPatient } : null;
    upsert(state.patients, patient);
    lastSavedPatientId = patient.id;
    form.reset();
    resetPatientFormMode();
    const search = $("#globalSearch");
    if (search) search.value = "";
    if (!API_ENABLED) saveState();
    render();
    if (saveMessage) {
      saveMessage.textContent = "Paciente guardado. Sincronizando con la nube...";
      saveMessage.hidden = false;
    }
    try {
      await savePatientApi(patient);
    } catch (error) {
      if (previousPatient) upsert(state.patients, previousPatient);
      else state.patients = state.patients.filter((item) => item.id !== patient.id);
      if (!API_ENABLED) saveState();
      render();
      Object.entries(patient).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (field) field.value = value;
      });
      if (editingId) patientEditingId = editingId;
      uiAlert(error.message);
      patientSaving = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = editingId ? "Actualizar paciente" : "Guardar paciente";
      }
      return;
    }
    addLocalAuditEvent(existingPatient ? "PATIENT_UPDATED" : "PATIENT_CREATED", `${existingPatient ? "Edito paciente" : "Ingreso paciente"}: ${patient.name} (${patient.dni})`, patient.id);
    /* La foto del DNI va al paciente nuevo y al que se edito sin tener una;
       la que ya estaba (tomada en el consultorio) no se pisa. */
    if (fotoDelDniConsultado?.dni === patient.dni && window.HojasExtra?.ponerFotoDelDni) {
      const foto = fotoDelDniConsultado.foto;
      (existingPatient ? window.HojasExtra.cargarFoto(patient.id) : Promise.resolve(""))
        .then((yaTenia) => (yaTenia ? null : window.HojasExtra.ponerFotoDelDni(patient.id, foto)))
        .catch((error) => console.warn("No se pudo guardar la foto del DNI.", error));
    }
    fotoDelDniConsultado = null;
    if (!API_ENABLED) saveState();
    render();
    if (saveMessage) {
      saveMessage.textContent = `Paciente guardado correctamente. Total registrado: ${state.patients.length} pacientes.`;
      saveMessage.hidden = false;
    }
    setTimeout(() => {
      document.querySelector(`[data-patient-row="${lastSavedPatientId}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 0);
    patientSaving = false;
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Guardar paciente";
    }
  });

  $("#patientForm").addEventListener("reset", () => {
    setTimeout(resetPatientFormMode, 0);
  });

  $("#patientsTable").addEventListener("click", async (event) => {
    const toggleInfo = event.target.closest("[data-toggle-patient-info]");
    const edit = event.target.closest("[data-edit-patient]");
    const del = event.target.closest("[data-delete-patient]");
    if (toggleInfo) {
      const patientId = toggleInfo.dataset.togglePatientInfo;
      const opening = expandedPatientInfoId !== patientId;
      expandedPatientInfoId = opening ? patientId : "";
      renderPatients();
      if (opening) await refreshPatientAppointmentsApi(patientId);
      return;
    }
    if (edit) {
      const patient = patientById(edit.dataset.editPatient);
      const form = $("#patientForm");
      patientEditingId = patient.id;
      Object.entries(patient).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (!field) return;
        // el sexo son dos redondeles, no un cuadro de texto
        if (field instanceof RadioNodeList || field.type === "radio") {
          form.querySelectorAll(`[name="${key}"]`).forEach((radio) => { radio.checked = radio.value === value; });
          return;
        }
        field.value = value;
      });
      /* El representante y el detalle de la enfermedad se abren solos si el
         paciente los tiene: al editar hay que volver a mirarlos. */
      ajustarRepresentante();
      ajustarDetalleDeEnfermedad();
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) submitButton.textContent = "Actualizar paciente";
    }
    if (del) {
      if (!canDeletePatients()) {
        uiAlert("Tu usuario no tiene permiso para eliminar pacientes.");
        return;
      }
      const patient = patientById(del.dataset.deletePatient);
      if (!patient) return;
      /* Primero se dice si no se puede, y por que; recien despues se pregunta. */
      const impedimento = motivoParaNoEliminar(patient.id);
      if (impedimento) {
        uiAlert(impedimento);
        return;
      }
      const susPagos = state.payments.filter((pago) => pago.patientId === patient.id);
      const quedan = susPagos.length
        ? `\n\n${susPagos.length === 1 ? "Su pago" : `Sus ${susPagos.length} pagos`} por S/ ${susPagos.reduce((suma, pago) => suma + Number(pago.amount || 0), 0).toLocaleString("es-PE")} ${susPagos.length === 1 ? "se queda en caja tal como está" : "se quedan en caja tal como están"}.`
        : "";
      if (!(await uiConfirm(`¿Eliminar paciente ${patient.name} y sus citas, historial y odontograma?${quedan}`))) return;
      await deletePatientRecord(patient.id);
    }
  });

  $("#paymentsTable")?.addEventListener("click", async (event) => {
    const del = event.target.closest("[data-delete-payment]");
    if (!del || !puedeEliminarPagos()) return;
    const payment = state.payments.find((item) => item.id === del.dataset.deletePayment);
    if (!payment) return;
    const patient = patientById(payment.patientId);
    if (!(await uiConfirm(`¿Eliminar este pago de ${patient?.name || "paciente"} por ${money(payment.amount)}? La caja se recalculará automáticamente.`))) return;
    try {
      await deletePaymentApi(payment.id);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.payments = state.payments.filter((item) => item.id !== payment.id);
    if (!API_ENABLED) saveState();
    render();
  });

  const handleExpenseDelete = async (event) => {
    const del = event.target.closest("[data-delete-expense]");
    if (!del || !isAdmin()) return;
    const expense = state.expenses.find((item) => item.id === del.dataset.deleteExpense);
    if (!expense) return;
    if (!(await uiConfirm(`¿Eliminar este egreso por ${money(expense.amount)}? La caja se recalculará automáticamente.`))) return;
    try {
      await deleteExpenseApi(expense.id);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.expenses = state.expenses.filter((item) => item.id !== expense.id);
    if (!API_ENABLED) saveState();
    render();
  };
  $("#expensesTable")?.addEventListener("click", handleExpenseDelete);
  $("#utilityMovementsTable")?.addEventListener("click", async (event) => {
    const del = event.target.closest("[data-delete-utility-movement]");
    if (del && isAdmin()) {
      const expense = state.expenses.find((item) => item.id === del.dataset.deleteUtilityMovement && (isUtilityContribution(item) || isUtilityPurchase(item)));
      if (!expense) return;
      if (!(await uiConfirm(`¿Eliminar este movimiento de utilidad por ${money(expense.amount)}? Los saldos se recalcularán automáticamente.`))) return;
      try {
        await deleteExpenseApi(expense.id);
      } catch (error) {
        uiAlert(error.message);
        return;
      }
      state.expenses = state.expenses.filter((item) => item.id !== expense.id);
      if (!API_ENABLED) saveState();
      render();
      return;
    }
    const convert = event.target.closest("[data-utility-to-contribution]");
    if (!convert || !isAdmin()) return;
    const expense = state.expenses.find((item) => item.id === convert.dataset.utilityToContribution);
    if (!expense || !isUtilityPurchase(expense)) return;
    if (!(await uiConfirm(`¿Cambiar ${money(expense.amount)} de compra a aporte de utilidad? Esto sumará utilidad y descontará caja general según su método.`))) return;
    const updated = {
      ...expense,
      source: "CAJA_GENERAL",
      category: "UTILIDAD_APORTE",
      receipt: "Aporte a utilidad"
    };
    try {
      await saveExpenseApi(updated);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    upsert(state.expenses, updated);
    if (!API_ENABLED) saveState();
    render();
  });
  /* Lleva el pago al formulario de arriba: es el mismo con el que se creo,
     asi que no hay dos sitios donde escribir lo mismo. */
  function entrarEnLaEdicionDelPago(expense) {
    const form = $("#staffPaymentForm");
    if (!form || !expense) return;
    form.id.value = expense.id;
    form.date.value = expense.date || todayISO();
    form.person.value = expense.person || "";
    form.type.value = expense.type || "OTRO";
    form.detail.value = expense.detail || "";
    form.amount.value = expense.amount ?? "";
    form.method.value = expense.method || "";
    const titulo = $("#staffPaymentFormTitle");
    if (titulo) titulo.textContent = "Corregir pago";
    const guardar = form.querySelector('button[type="submit"]');
    if (guardar) guardar.textContent = "Guardar corrección";
    const cancelar = $("#cancelStaffPaymentEditBtn");
    if (cancelar) cancelar.hidden = false;
    form.scrollIntoView({ block: "center" });
    form.person.focus();
  }

  function salirDeLaEdicionDelPago() {
    const form = $("#staffPaymentForm");
    if (!form) return;
    form.reset();
    form.id.value = "";
    form.date.value = todayISO();
    const titulo = $("#staffPaymentFormTitle");
    if (titulo) titulo.textContent = "Pago personal / terceros";
    const guardar = form.querySelector('button[type="submit"]');
    if (guardar) guardar.textContent = "Guardar pago";
    const cancelar = $("#cancelStaffPaymentEditBtn");
    if (cancelar) cancelar.hidden = true;
  }

  $("#cancelStaffPaymentEditBtn")?.addEventListener("click", salirDeLaEdicionDelPago);

  $("#staffPaymentsTable")?.addEventListener("click", async (event) => {
    const editar = event.target.closest("[data-edit-staff-payment]");
    if (editar) {
      const expense = state.expenses.find((item) => item.id === editar.dataset.editStaffPayment && item.category === "PERSONAL_TERCERO");
      if (!expense) return;
      if (!sePuedeEditarPagoDePersonal(expense)) {
        uiAlert(`Ese pago ya tiene más de ${DIAS_PARA_EDITAR_PAGO} días registrado y solo el administrador puede corregirlo.`);
        return;
      }
      entrarEnLaEdicionDelPago(expense);
      return;
    }
    const del = event.target.closest("[data-delete-staff-payment]");
    if (!del || !isAdmin()) return;
    const expense = state.expenses.find((item) => item.id === del.dataset.deleteStaffPayment && item.category === "PERSONAL_TERCERO");
    if (!expense) return;
    if (!(await uiConfirm(`¿Eliminar este pago de ${expense.person || "personal/tercero"} por ${money(expense.amount)}? La caja general se recalculará automáticamente.`))) return;
    try {
      await deleteExpenseApi(expense.id);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.expenses = state.expenses.filter((item) => item.id !== expense.id);
    if (!API_ENABLED) saveState();
    render();
  });

  $("#receivablesTable")?.addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit-receivable]");
    if (edit) {
      if (!canEditReceivableAmount()) {
        uiAlert("Solo doctores y administrador pueden editar el monto.");
        return;
      }
      const entry = historyById(edit.dataset.editReceivable);
      if (!entry) return;
      const currentBalance = historyBalance(entry.id);
      const currentPaid = historyPaid(entry.id);
      const value = (await uiPrompt("Nuevo saldo pendiente S/", String(currentBalance)));
      if (value === null) return;
      const amount = Number(value);
      if (!amount || amount <= 0) {
        uiAlert("Ingresa un monto válido.");
        return;
      }
      const newAgreedPrice = currentPaid + amount;
      updateReceivableAmount(entry, newAgreedPrice).catch((error) => uiAlert(error.message));
      return;
    }
    const voidBtn = event.target.closest("[data-void-receivable]");
    if (voidBtn) {
      if (!canEditReceivableAmount()) {
        uiAlert("Solo doctores y administrador pueden anular una deuda.");
        return;
      }
      const entry = historyById(voidBtn.dataset.voidReceivable);
      if (!entry) return;
      if (!(await uiConfirm("¿Anular esta deuda? El paciente dejará de aparecer en cuentas por cobrar."))) return;
      voidReceivable(entry).catch((error) => uiAlert(error.message));
      return;
    }
    const pay = event.target.closest("[data-pay-history]");
    if (!pay) return;
    openPaymentForHistory(pay.dataset.payHistory);
  });

  $("#manualReceivableForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = formData(form);
    let patient = patientById(data.patientId);
    if (!patient) {
      const matches = receivablePatientMatches(data.patientSearch);
      if (matches.length === 1) {
        patient = matches[0];
        form.patientId.value = patient.id;
        data.patientId = patient.id;
      }
    }
    if (!patient) {
      uiAlert("Busca y selecciona un paciente de la lista.");
      return;
    }
    const amount = Number(data.creditAmount || 0);
    if (!amount || amount <= 0) {
      uiAlert("Ingresa el monto de deuda.");
      return;
    }
    const entry = receivableEntryFromForm(data);
    // la cita que se pone en verde; el servidor la marca junto con la deuda
    const citaDeLaDeuda = citaParaLaDeuda(entry.patientId, entry.date);
    entry.appointmentId = citaDeLaDeuda?.id || "";
    try {
      await saveReceivableApi(entry);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    upsert(state.clinicalHistory, entry);
    if (citaDeLaDeuda) {
      citaDeLaDeuda.status = "ATENDIDA";
      addLocalAuditEvent(
        "APPOINTMENT_ATTENDED",
        `Marcó atendida desde cuenta por cobrar: ${patient?.name || "Paciente"} ${citaDeLaDeuda.date} ${citaDeLaDeuda.time}`,
        citaDeLaDeuda.patientId
      );
    }
    form.reset();
    form.creditDueDate.value = todayISO();
    if (form.attentionDate) form.attentionDate.value = todayISO();
    // sin paciente vuelve a la lista sin ordenar: la siguiente seleccion manda
    sugerirDoctorDeLaCuenta();
    const suggestions = $("#receivablePatientSuggestions");
    if (suggestions) suggestions.innerHTML = "";
    if (!API_ENABLED) saveState();
    render();
  });

  on('#manualReceivableForm input[name="patientSearch"]', "input", (event) => {
    const form = $("#manualReceivableForm");
    if (form?.patientId) form.patientId.value = "";
    renderReceivablePatientSuggestions();
  });

  $("#receivablePatientSuggestions")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-select-receivable-patient]");
    if (!button) return;
    const patient = patientById(button.dataset.selectReceivablePatient);
    selectReceivablePatient(patient);
  });

  $("#historyForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (historySaving) return;
    if (!canEditClinicalNote()) {
      uiAlert("Tu usuario no tiene permiso para guardar historial clínico.");
      return;
    }
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    historySaving = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Guardando...";
    }
    const data = formData(event.currentTarget);
    if (!data.attended) {
      uiAlert("Marca la opción Atendido para poder guardar el historial.");
      historySaving = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Guardar historial";
      }
      return;
    }
    const creditPending = data.creditPending === "on";
    const creditAmount = Number(data.creditAmount || data.agreedPrice || 0);
    if (creditPending && !data.creditDueDate) {
      uiAlert("Completa la fecha compromiso del pago pendiente.");
      historySaving = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Guardar historial";
      }
      openCreditDialog();
      return;
    }
    /* La historia clinica se escribe sobre su hoja, no aqui; el tratamiento y
       su costo, en la pestana Plan de tratamiento. La nota los arrastra tal
       cual para no borrarlos al corregir el motivo o el cobro. */
    // si la hoja ya abrio la atencion de ese dia, la nota la completa
    if (!data.id) data.id = atencionAbiertaPorLaHoja(data.patientId, data.date)?.id || "";
    const anterior = data.id ? state.clinicalHistory.find((item) => item.id === data.id) : null;
    const entry = {
      id: data.id || uid("h"),
      patientId: data.patientId,
      date: data.date,
      attendedBy: data.attendedBy,
      attended: true,
      reason: data.reason || "",
      ...Object.fromEntries(CAMPOS_CLINICOS.map((campo) => [campo, anterior?.[campo] || ""])),
      discharged: Boolean(anterior?.discharged),
      firma: anterior?.firma || "",
      firmadaPor: anterior?.firmadaPor || "",
      hora: anterior?.hora || new Date().toTimeString().slice(0, 5),
      firmadaEl: anterior?.firmadaEl || "",
      professional: anterior?.professional || "",
      plan: anterior?.plan || "",
      procedure: data.procedure || "",
      instructions: anterior?.instructions || "",
      agreedPrice: Number(data.agreedPrice || 0),
      planBudget: Number(anterior?.planBudget || 0),
      creditPending,
      creditAmount,
      creditDueDate: data.creditDueDate || "",
      creditNote: data.creditNote || ""
    };
    // la cita de esta nota; el servidor marca solo esa
    const citaDeLaNota = citaParaLaNota(data.patientId, data.date, data.id || "");
    entry.appointmentId = citaDeLaNota?.id || "";
    const attendedPatient = patientById(data.patientId);
    const activePatient = attendedPatient ? { ...attendedPatient, status: "ACTIVO" } : null;
    try {
      await saveClinicalHistoryApi(entry);
      if (activePatient) await savePatientApi(activePatient);
    } catch (error) {
      uiAlert(error.message);
      historySaving = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Guardar historial";
      }
      return;
    }
    upsert(state.clinicalHistory, entry);
    if (activePatient) upsert(state.patients, activePatient);
    if (citaDeLaNota) citaDeLaNota.status = "ATENDIDA";
    $("#historyPatientFilter").value = data.patientId;
    form.reset();
    form.creditPending.checked = false;
    form.creditAmount.value = "";
    form.creditDueDate.value = "";
    form.creditNote.value = "";
    updateCreditSummary();
    $('#historyForm input[name="date"]').value = todayISO();
    if (!API_ENABLED) saveState();
    render();
    historySaving = false;
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Guardar historial";
    }
  });

  $('#historyForm input[name="agreedPrice"]')?.addEventListener("input", (event) => {
    event.target.dataset.manual = event.target.value !== "" ? "1" : "";
    // el aviso de la deuda del dia mira este campo: solo estorba si hay cobro
    avisoDeDeudaDelDia();
  });
  $("#historyForm")?.addEventListener("reset", () => {
    const cobro = $('#historyForm input[name="agreedPrice"]');
    if (cobro) cobro.dataset.manual = "";
    const avisoDeuda = $("#historyDebtNotice");
    if (avisoDeuda) avisoDeuda.hidden = true;
  });

  /* La hoja de la historia se escribe encima: cada raya es su campo y al salir
     de ella se guarda sola, sin boton. Es como se llena en papel, y evita ir y
     volver al formulario de la nota por cada dato. */
  $("#historyTimeline")?.addEventListener("focusout", (event) => {
    const campo = event.target.closest("[data-campo][contenteditable]");
    if (campo) guardarCampoDeLaHoja(campo);
  });
  /* Enter cierra el campo de una linea en vez de partirlo en dos; en las cajas
     de varias lineas se escribe con Enter como en cualquier otro sitio. */
  $("#historyTimeline")?.addEventListener("keydown", (event) => {
    const campo = event.target.closest("[data-campo][contenteditable]");
    if (!campo) return;
    if (event.key === "Escape") {
      campo.dataset.cancelado = "1";
      campo.blur();
      renderClinicalHistory();
      return;
    }
    if (event.key === "Enter" && !campo.classList.contains("hcf-caja")) {
      event.preventDefault();
      campo.blur();
    }
  });
  /* Quien firma la historia se elige: en un consultorio con varios doctores no
     siempre atiende el de la ficha. */
  $("#historyTimeline")?.addEventListener("change", (event) => {
    const select = event.target.closest("[data-profesional]");
    if (!select || !canManageClinical()) return;
    const entrada = state.clinicalHistory.find((item) => item.id === select.dataset.profesional);
    if (!entrada || entrada.professional === select.value) return;
    entrada.professional = select.value;
    // firmar o elegir quien firma no atiende a nadie: no se tocan las citas
    saveClinicalHistoryApi({ ...entrada, appointmentId: "" }).catch((error) => uiAlert(error.message));
    if (!API_ENABLED) saveState();
    renderClinicalHistory();
  });
  /* Abrir la historia, firmarla e imprimirla: los tres botones del pie. */
  $("#historyTimeline")?.addEventListener("click", (event) => {
    const abrirHistoria = event.target.closest("[data-guardar-historia]");
    if (abrirHistoria) {
      guardarHistoriaClinica(abrirHistoria.dataset.guardarHistoria);
      return;
    }
    const firmarHistoria = event.target.closest("[data-firmar-profesional]");
    if (firmarHistoria) {
      abrirFirmaDelProfesional(firmarHistoria.dataset.firmarProfesional);
      return;
    }
    const imprimirHoja = event.target.closest("[data-imprimir-historia]");
    if (imprimirHoja) imprimirHistoria(imprimirHoja.dataset.imprimirHistoria);
  });

  bindFirmaDelConsentimiento();

  /* El consentimiento: elegir el tratamiento, firmarlo e imprimirlo. */
  $("#historyTimeline")?.addEventListener("click", (event) => {
    const elegir = event.target.closest("[data-consentimiento]");
    if (elegir) {
      consentimientoElegido = elegir.dataset.consentimiento;
      renderClinicalHistory();
      return;
    }
    const firmar = event.target.closest("[data-firmar-consentimiento]");
    if (firmar) {
      abrirFirmaDelConsentimiento($("#historyPatientFilter")?.value || "", firmar.dataset.firmarConsentimiento);
      return;
    }
    const firmarDentista = event.target.closest("[data-firmar-dentista]");
    if (firmarDentista) {
      if (!canManageClinical()) {
        uiAlert("Tu usuario no puede firmar consentimientos.");
        return;
      }
      prepararLienzoDeFirma(
        { destino: "consentimiento-dentista", consentimientoId: firmarDentista.dataset.firmarDentista, titulo: "Firma del cirujano dentista" },
        `${currentUser()?.name || "El cirujano dentista"} firma con el dedo o con el mouse dentro del recuadro.`
      );
      return;
    }
    const firmarDocumento = event.target.closest("[data-firmar-documento]");
    if (firmarDocumento) {
      abrirFirmaDeDocumento(firmarDocumento.dataset);
      return;
    }
    // la copia del consentimiento como imagen, para mandarsela al paciente por WhatsApp (2026-11-08)
    const imagenConsent = event.target.closest("[data-imagen-consentimiento]");
    if (imagenConsent) {
      imprimirConsentimiento($("#historyPatientFilter")?.value || "", imagenConsent.dataset.imagenConsentimiento, true);
      return;
    }
    const imprimir = event.target.closest("[data-imprimir-consentimiento]");
    if (imprimir) imprimirConsentimiento($("#historyPatientFilter")?.value || "", imprimir.dataset.imprimirConsentimiento);
  });

  window.FotosDrive.iniciarFotos();
  // el respaldo del consultorio en su Google Drive (respaldo-drive.js)
  window.RespaldoDrive?.iniciar();
  $("#historySheetTabs")?.addEventListener("click", (event) => {
    const pestana = event.target.closest("[data-hoja]");
    if (!pestana) return;
    historySheetTab = pestana.dataset.hoja;
    if (historySheetTab !== "plan") olvidarBorradorDePrecios();
    renderClinicalHistory();
  });

  /* Los dos botones del pie del odontograma: seguir marcando donde se quedo, o
     llevarse la hoja impresa. */
  $("#historyTimeline")?.addEventListener("click", (event) => {
    const editar = event.target.closest("[data-editar-odontograma]");
    if (editar) {
      const patientId = editar.dataset.editarOdontograma;
      if (!patientId) return;
      odontogramPatientId = patientId;
      setView("odontograma");
      render();
      return;
    }
    const imprimir = event.target.closest("[data-imprimir-odontograma]");
    if (imprimir) {
      imprimirOdontogramas(imprimir.dataset.imprimirOdontograma);
      return;
    }
    const guardarOdo = event.target.closest("[data-guardar-odontograma-historia]");
    if (guardarOdo) {
      guardarOdo.disabled = true;
      guardarOdo.textContent = "Guardando...";
      (async () => {
        await guardarEnLaHistoriaLoPendiente(guardarOdo.dataset.guardarOdontogramaHistoria);
        // la hoja se vuelve a pintar: sin nada pendiente, el aviso ya no sale
        render();
      })();
    }
  });

  /* ---------- Plan de tratamiento ---------- */
  const guardarPresupuesto = async (paciente) => {
    try {
      await savePatientApi(paciente);
    } catch (error) {
      uiAlert(error.message);
    }
    renderPlanDeTratamiento();
  };

  const presupuestoDeLaFicha = (paciente) => {
    const guardado = paciente?.presupuesto || {};
    return {
      descuento: Number(guardado.descuento || 0),
      precios: { ...(guardado.precios || {}) },
      descuentos: { ...(guardado.descuentos || {}) },
      quitadas: Array.isArray(guardado.quitadas) ? [...guardado.quitadas] : [],
      elegidos: { ...(guardado.elegidos || {}) },
      sueltos: Array.isArray(guardado.sueltos) ? guardado.sueltos.map((suelto) => ({ ...suelto })) : []
    };
  };

  $("#historyTimeline")?.addEventListener("change", async (event) => {
    /* Una linea con varias opciones de la lista -dos coronas, cinco marcas de
       brackets-: el doctor elige cual y su precio queda puesto. Se guarda en
       la ficha, para esa linea, y en el consultorio, para que la proxima
       corona ya baje con la que cobran siempre. La lista de precios no se
       toca: solo se anota cual de sus servicios se uso. */
    const elegir = event.target.closest("[data-elegir-opcion]");
    if (elegir) {
      const paciente = patientById(elegir.dataset.paciente);
      if (!paciente || !canManageClinical()) return;
      const clave = elegir.dataset.elegirOpcion;
      const presupuesto = presupuestoDeLaFicha(paciente);
      if (elegir.value) presupuesto.elegidos[clave] = elegir.value;
      else delete presupuesto.elegidos[clave];
      // el precio escrito a mano era para lo anterior: ahora manda el del servicio elegido
      delete presupuesto.precios[clave];
      paciente.presupuesto = presupuesto;
      const recuerdo = elegir.dataset.recuerdo;
      if (elegir.value && recuerdo) {
        state.config.preciosElegidos = { ...(state.config.preciosElegidos || {}), [recuerdo]: elegir.value };
        // quien no puede tocar la configuracion elige igual; solo no queda recordado
        saveConfigApi({ preciosElegidos: state.config.preciosElegidos }).catch(() => {});
      }
      await guardarPresupuesto(paciente);
      return;
    }
    const precio = event.target.closest("[data-precio]");
    const rebaja = event.target.closest("[data-descuento]");
    const rebajaLinea = event.target.closest("[data-descuento-linea]");
    if (precio || rebaja || rebajaLinea) {
      const control = precio || rebaja || rebajaLinea;
      const paciente = patientById(control.dataset.paciente);
      if (!paciente || !canManageClinical()) return;
      const presupuesto = presupuestoDeLaFicha(paciente);
      // borrar el campo deja la linea sin precio; escribir 0 es cobrar 0
      if (precio) presupuesto.precios = { ...presupuesto.precios, [precio.dataset.precio]: precio.value === "" ? "" : Number(precio.value || 0) };
      // el descuento de una linea, en soles (pedido 2026-10-31)
      else if (rebajaLinea) presupuesto.descuentos = { ...presupuesto.descuentos, [rebajaLinea.dataset.descuentoLinea]: Math.max(0, Number(rebajaLinea.value || 0)) };
      else presupuesto.descuento = Math.min(100, Math.max(0, Number(rebaja.value || 0)));
      paciente.presupuesto = presupuesto;
      await guardarPresupuesto(paciente);
      return;
    }
    // el tratamiento y el precio se graban en cuanto se terminan de escribir
    const campo = event.target.closest(".servicio-campo[data-campo='name'], .servicio-campo[data-campo='price']");
    if (campo) {
      const lineas = leerTablaDeServicios();
      let cambio = false;
      lineas.forEach((linea) => {
        if (linea.tipo === "nueva" && linea.name) { linea.tipo = "plantilla"; cambio = true; }
      });
      if (cambio && !lineas.some((linea) => linea.tipo === "nueva")) {
        lineas.push({ tipo: "nueva", name: "", price: "", pz: "" });
      }
      guardarListaDePrecios();
      if (cambio) renderPlanDeTratamiento();
      return;
    }
    const casilla = event.target.closest("[data-elegir-servicio]");
    if (!casilla) return;
    const paciente = patientById(casilla.dataset.paciente);
    if (!paciente || !canManageClinical()) return;
    const lineas = leerTablaDeServicios();
    const linea = lineas[Number(casilla.dataset.elegirServicio)];
    if (!linea?.name) return;
    const presupuesto = presupuestoDeLaFicha(paciente);
    // pz es la pieza a la que se le hace, no cuantas veces: va en su columna
    const pieza = String(linea.pz || "").trim();
    const esLaMisma = (suelto) => suelto.servicio === linea.name && String(suelto.pieza || "").trim() === pieza;
    if (!casilla.checked) {
      presupuesto.sueltos = presupuesto.sueltos.filter((suelto) => !esLaMisma(suelto));
    } else {
      const precioLinea = Number(linea.price || 0);
      const yaEsta = presupuesto.sueltos.find(esLaMisma);
      if (yaEsta) Object.assign(yaEsta, { pieza, precio: precioLinea });
      else {
        presupuesto.sueltos = [...presupuesto.sueltos, {
          clave: uid("mano"), pieza, servicio: linea.name, detalle: linea.name, cantidad: 1, precio: precioLinea
        }];
      }
    }
    paciente.presupuesto = presupuesto;
    await guardarPresupuesto(paciente);
  });

  $("#historyTimeline")?.addEventListener("click", async (event) => {
    const subPestana = event.target.closest("[data-plan-hoja]");
    if (subPestana) {
      planSubTab = subPestana.dataset.planHoja;
      if (planSubTab !== "precios") olvidarBorradorDePrecios();
      renderPlanDeTratamiento();
      return;
    }
    const usar = event.target.closest("[data-usar-precio]");
    if (usar) {
      const lineas = leerTablaDeServicios();
      const i = Number(usar.dataset.usarPrecio);
      const plantilla = lineas[i];
      if (!plantilla?.name) return;
      lineas.splice(i + 1, 0, { tipo: "trabajo", name: plantilla.name, price: plantilla.price, pz: "" });
      renderPlanDeTratamiento();
      const nueva = $("#servicesTable")?.querySelectorAll("tr")[i + 1]?.querySelector("[data-campo='pz']");
      if (nueva) nueva.focus();
      return;
    }
    if (event.target.closest("#addServiceBtn")) {
      leerTablaDeServicios().push({ tipo: "nueva", name: "", price: "", pz: "" });
      renderPlanDeTratamiento();
      const ultima = $("#servicesTable")?.querySelector("tr:last-child [data-campo='name']");
      if (ultima) ultima.focus();
      return;
    }
    if (event.target.closest("#exitPricesBtn")) {
      leerTablaDeServicios();
      guardarListaDePrecios();
      olvidarBorradorDePrecios();
      planSubTab = "plan";
      renderPlanDeTratamiento();
      return;
    }
    const quitarPrecio = event.target.closest("[data-quitar-precio]");
    if (quitarPrecio) {
      const lineas = leerTablaDeServicios();
      const i = Number(quitarPrecio.dataset.quitarPrecio);
      const fuera = lineas[i];
      const conSusLineas = fuera?.tipo === "plantilla"
        ? lineas.filter((linea, j) => j !== i && !(linea.tipo === "trabajo" && linea.name === fuera.name))
        : lineas.filter((linea, j) => j !== i);
      serviciosBorrador = conSusLineas.length ? conSusLineas : [{ tipo: "nueva", name: "", price: "", pz: "" }];
      guardarListaDePrecios();
      const paciente = patientById($("#historyPatientFilter")?.value || "");
      if (fuera?.name && paciente && canManageClinical()) {
        const presupuesto = presupuestoDeLaFicha(paciente);
        const pieza = String(fuera.pz || "").trim();
        presupuesto.sueltos = presupuesto.sueltos.filter((suelto) => suelto.servicio !== fuera.name
          || (fuera.tipo === "trabajo" && String(suelto.pieza || "").trim() !== pieza));
        paciente.presupuesto = presupuesto;
        await guardarPresupuesto(paciente);
        return;
      }
      renderPlanDeTratamiento();
      return;
    }
    const quitarLinea = event.target.closest("[data-quitar-linea]");
    if (quitarLinea) {
      const paciente = patientById(quitarLinea.dataset.paciente);
      if (!paciente || !canManageClinical()) return;
      const presupuesto = presupuestoDeLaFicha(paciente);
      const clave = quitarLinea.dataset.quitarLinea;
      if (quitarLinea.dataset.suelto) {
        presupuesto.sueltos = presupuesto.sueltos.filter((suelto) => suelto.clave !== clave);
        delete presupuesto.precios[clave];
      } else {
        presupuesto.quitadas = presupuesto.quitadas.includes(clave)
          ? presupuesto.quitadas.filter((item) => item !== clave)
          : [...presupuesto.quitadas, clave];
      }
      paciente.presupuesto = presupuesto;
      await guardarPresupuesto(paciente);
      return;
    }
    const guardarProf = event.target.closest("[data-guardar-proforma]");
    if (guardarProf) {
      if (!canManageClinical()) return;
      const faltan = piezasSinPrecio(guardarProf.dataset.guardarProforma);
      if (faltan.length) {
        uiAlert(`Falta ponerle precio a ${faltan.length === 1 ? "la pieza" : "las piezas"} ${faltan.join(", ")}. Escríbelo o quita esa línea antes de entregar la proforma.`);
        return;
      }
      const proforma = proformaDelPresupuesto(guardarProf.dataset.guardarProforma);
      if (!proforma) {
        uiAlert("No hay nada en el presupuesto para entregar.");
        return;
      }
      upsert(state.proformas, proforma);
      try {
        await saveProformaApi(proforma);
      } catch (error) {
        uiAlert(error.message);
        return;
      }
      renderPlanDeTratamiento();
      return;
    }
    const aceptarProf = event.target.closest("[data-aceptar-proforma]");
    if (aceptarProf) {
      await aceptarProforma(aceptarProf.dataset.aceptarProforma);
      return;
    }
    const imprimirProf = event.target.closest("[data-imprimir-proforma]");
    if (imprimirProf) {
      imprimirProforma(imprimirProf.dataset.imprimirProforma);
      return;
    }
    const borrarProf = event.target.closest("[data-borrar-proforma]");
    if (borrarProf) {
      if (!canManageClinical()) return;
      const proforma = (state.proformas || []).find((item) => item.id === borrarProf.dataset.borrarProforma);
      if (!proforma) return;
      if (!(await uiConfirm("¿Borrar la proforma " + numeroDeProforma(proforma.numero) + "? Si el paciente ya se la llevó, quedará sin respaldo en el sistema."))) return;
      state.proformas = state.proformas.filter((item) => item.id !== proforma.id);
      try {
        await deleteProformaApi(proforma.id, proforma.patientId);
      } catch (error) {
        uiAlert(error.message);
        return;
      }
      renderPlanDeTratamiento();
      return;
    }
  });

  $("#historyTimeline").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-history]");
    if (!edit) return;
    const entry = state.clinicalHistory.find((item) => item.id === edit.dataset.editHistory);
    const form = $("#historyForm");
    fillPatientSelect(form.patientId, entry.patientId);
    Object.entries(entry).forEach(([key, value]) => {
      if (!form[key]) return;
      if (form[key].type === "checkbox") form[key].checked = Boolean(value);
      else form[key].value = value;
    });
    updateCreditSummary();
    // una nota guardada ya tiene su cobro de hoy decidido: no se pisa
    if (form.agreedPrice) form.agreedPrice.dataset.manual = "1";
    avisoDeDeudaDelDia();
  });

  // El odontograma se maneja por completo dentro de odontograma.js: sus
  // eventos los registra el propio modulo al crearse en renderOdontogram().

  $('#paymentForm select[name="patientId"]').addEventListener("change", () => {
    // la venta de mostrador elegida a mano se respeta en los redibujos; cualquier otra eleccion lo olvida
    const lista = $('#paymentForm select[name="patientId"]');
    lista.dataset.mostradorAMano = esVentaDeMostrador(lista.value) ? "1" : "";
    const selectedPatient = patientIdFromPaymentSelection(lista.value);
    const forcedHistory = historyById(forcedPaymentHistoryId);
    if (!forcedHistory || forcedHistory.patientId !== selectedPatient) forcedPaymentHistoryId = "";
    renderTreatmentPaymentOptions();
    /* El elegido debe algo en Cuentas por cobrar: salta el aviso. Lo que se
       conteste vale para este cobro -no se vuelve a preguntar al guardar-;
       con otro paciente, se pregunta de nuevo. */
    const seleccion = lista.value;
    deudaAvisadaPara = "";
    volverAlCobro = "";
    if (deudasFueraDeEsteCobro(seleccion).length) {
      avisarDeudaDelCobro(seleccion).then((respuesta) => {
        if (respuesta.startsWith("cobrar:")) {
          openPaymentForHistory(respuesta.slice(7));
          // la cita que se iba a cobrar no se pierde: al guardar la deuda se vuelve a ella
          if (seleccion.startsWith("appt:")) volverAlCobro = seleccion;
        } else if (lista.value === seleccion) deudaAvisadaPara = seleccion;
      });
    }
  });
  $('#paymentForm select[name="historyId"]').addEventListener("change", () => {
    forcedPaymentHistoryId = "";
    updatePaymentDue();
  });
  $("#clearHistoryDebtBtn")?.addEventListener("click", clearSelectedHistoryDebt);
  $('#paymentForm input[name="amount"]').addEventListener("input", () => {
    /* La cifra escrita a mano pasa a ser la base sobre la que se suman los
       productos. Sin esto, agregar un producto despues de escribir un abono de
       30 devolvia el total de la deuda y se cobraba de mas. */
    const form = $("#paymentForm");
    if (form) form.dataset.basePaymentAmount = Math.max(0, Number(form.amount.value || 0) - paymentProductTotal() - serviciosExtraTotal());
    updatePaymentChange();
    aplicarCuadroDeDescuento();
  });
  /* Servicios escritos a mano en el cobro. Si ya hay un renglon en blanco, el
     boton usa ese: no se apilan vacios. */
  $("#agregarServicioExtraBtn")?.addEventListener("click", () => {
    let vacio = serviciosExtra.findIndex((item) => !String(item.texto || "").trim() && !Number(item.monto || 0));
    if (vacio < 0) {
      serviciosExtra = [...serviciosExtra, { texto: "", monto: "" }];
      vacio = serviciosExtra.length - 1;
      renderServiciosExtra();
    }
    $(`#serviciosExtra [data-servicio-texto="${vacio}"]`)?.focus();
  });
  $("#serviciosExtra")?.addEventListener("input", (event) => {
    const campo = event.target;
    const item = serviciosExtra[Number(campo.dataset.servicioTexto ?? campo.dataset.servicioMonto)];
    if (!item) return;
    if (campo.dataset.servicioTexto !== undefined) {
      item.texto = campo.value;
      return;
    }
    item.monto = campo.value === "" ? "" : Math.max(0, Number(campo.value || 0));
    applyProductTotalToPaymentForm();
  });
  $("#serviciosExtra")?.addEventListener("click", (event) => {
    const boton = event.target.closest("[data-servicio-quitar]");
    if (!boton) return;
    serviciosExtra = serviciosExtra.filter((_, index) => index !== Number(boton.dataset.servicioQuitar));
    renderServiciosExtra();
    applyProductTotalToPaymentForm();
  });
  $('#paymentForm input[name="descontarTratamiento"]')?.addEventListener("change", aplicarCuadroDeDescuento);
  $('#paymentForm input[name="cashReceived"]').addEventListener("input", updatePaymentChange);
  $('#paymentForm select[name="method"]').addEventListener("change", () => {
    toggleMixedPaymentFields();
    updatePaymentChange();
  });
  $("#openMixedPaymentBtn")?.addEventListener("click", openMixedPaymentDialog);
  $("#saveMixedPaymentBtn")?.addEventListener("click", applyMixedPaymentDialog);
  $("#mixedPaymentForm")?.addEventListener("input", updateMixedPaymentDialogSummary);
  $("#openProductSaleBtn")?.addEventListener("click", openProductSaleDialog);
  $("#paymentProductSummary")?.addEventListener("click", (event) => {
    if (!event.target.closest("#removePaymentProductsBtn")) return;
    selectedProductSaleItems = [];
    applyProductTotalToPaymentForm();
  });
  $("#productSaleList")?.addEventListener("click", (event) => {
    const stepButton = event.target.closest("[data-product-step]");
    if (!stepButton) return;
    const productId = stepButton.dataset.productStep;
    const current = Number(productSaleItemById(productId)?.quantity || 0);
    setProductSaleQuantity(productId, current + Number(stepButton.dataset.step || 0));
  });
  $("#productSaleList")?.addEventListener("change", (event) => {
    const input = event.target.closest("[data-product-qty]");
    if (!input) return;
    setProductSaleQuantity(input.dataset.productQty, Number(input.value || 0));
  });
  $("#clearProductSaleBtn")?.addEventListener("click", () => {
    selectedProductSaleItems = [];
    renderProductSaleDialog();
    applyProductTotalToPaymentForm();
  });
  $("#saveProductSaleBtn")?.addEventListener("click", () => {
    applyProductTotalToPaymentForm();
    $("#productSaleDialog")?.close("ok");
  });
  $("#savePaymentOnlyBtn")?.addEventListener("click", () => completePendingPayment(null));
  $("#openReceiptIssueBtn")?.addEventListener("click", () => {
    $("#receiptPromptDialog")?.close("emitir");
    setupReceiptIssueForm();
    $("#receiptIssueDialog")?.showModal();
  });
  $("#cancelReceiptIssueBtn")?.addEventListener("click", () => {
    $("#receiptIssueDialog")?.close("cancel");
    pendingPaymentContext?.restorePaymentButton();
    pendingPaymentContext = null;
  });
  $("#receiptIssueForm")?.elements.namedItem("type")?.addEventListener("change", applyReceiptTypeUI);
  $("#lookupReceiptDocBtn")?.addEventListener("click", lookupReceiptDocument);
  $("#receiptIssueForm")?.elements.namedItem("customerDoc")?.addEventListener("blur", lookupReceiptDocument);
  $("#receiptIssueForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formData(form);
    if (values.type === "FACTURA" && !/^\d{11}$/.test(String(values.customerDoc || ""))) {
      uiAlert("Para factura ingresa RUC de 11 digitos.");
      return;
    }
    if (!String(values.customerName || "").trim()) {
      uiAlert("Ingresa el nombre o razón social.");
      return;
    }
    await completePendingPayment(values);
  });
  $("#receiptIssueDialog")?.addEventListener("close", () => {
    if (pendingPaymentContext && $("#receiptIssueDialog")?.returnValue !== "ok") {
      pendingPaymentContext.restorePaymentButton();
      pendingPaymentContext = null;
    }
  });
  // con la tecla Esc se vuelve al cobro sin guardar nada
  $("#receiptPromptDialog")?.addEventListener("cancel", (event) => {
    event.preventDefault();
    $("#receiptPromptDialog")?.close("cancel");
  });
  $("#receiptPromptDialog")?.addEventListener("close", () => {
    if (pendingPaymentContext && $("#receiptPromptDialog")?.returnValue === "cancel") {
      pendingPaymentContext.restorePaymentButton();
      pendingPaymentContext = null;
    }
  });
  $("#paymentForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (paymentSaving) return;
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const restorePaymentButton = () => {
      paymentSaving = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Guardar pago";
      }
    };
    paymentSaving = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Guardando...";
    }
    if (!cashSessionToday()) {
      uiAlert("Primero abre la caja del día para registrar pagos.");
      restorePaymentButton();
      return;
    }
    if (!canManagePayments()) {
      uiAlert("Tu usuario no tiene permiso para registrar pagos.");
      restorePaymentButton();
      return;
    }
    const data = formData(form);
    // descontar del tratamiento no es un cobro: no pide boleta ni toca caja
    if (data.descontarTratamiento === "on") {
      await guardarDescuentoDeTratamiento({ form, data, restorePaymentButton });
      return;
    }
    const appointment = appointmentFromPaymentSelection(data.patientId);
    const cashDate = appointment?.date || operatingDate();
    const paymentPatientId = patientIdFromPaymentSelection(data.patientId);
    const tratamientoCobrado = String(data.historyId || "").startsWith("trat:") ? tratamientoPorId(String(data.historyId).slice(5)) : null;
    const due = tratamientoCobrado ? tratamientoCobrado.porPagar : appointment ? 0 : historyBalance(data.historyId);
    const amount = Number(data.amount || 0);
    const productsTotal = paymentProductTotal();
    const hasProducts = productsTotal > 0 && selectedProductSaleItems.length > 0;
    const extrasDelPago = serviciosExtra
      .map((item) => ({ texto: String(item.texto || "").replace(/\s+/g, " ").trim(), monto: cents(Number(item.monto || 0)) / 100 }))
      .filter((item) => item.texto || item.monto > 0);
    if (extrasDelPago.some((item) => !item.texto || item.monto <= 0)) {
      uiAlert("A cada servicio agregado ponle su nombre y su precio, o quitalo.");
      restorePaymentButton();
      return;
    }
    const extrasTotal = extrasDelPago.reduce((suma, item) => suma + item.monto, 0);
    if (amount < productsTotal + extrasTotal) {
      uiAlert(`El monto que paga no cubre los servicios y productos agregados (${money(productsTotal + extrasTotal)}).`);
      restorePaymentButton();
      return;
    }
    const careAmount = Math.max(0, amount - productsTotal - extrasTotal);
    const ventaDeMostrador = esVentaDeMostrador(data.patientId);
    if (!appointment && !data.historyId && !hasProducts) {
      uiAlert(ventaDeMostrador ? "Agrega lo que se vende con «+ Producto»." : "Selecciona una atención pendiente, una cita del día o agrega un producto.");
      restorePaymentButton();
      return;
    }
    const paymentPatient = patientById(paymentPatientId);
    // la venta de mostrador no lleva paciente: no hay datos que completar
    const missingPatientFields = ventaDeMostrador ? [] : patientPaymentMissingFields(paymentPatient);
    if (missingPatientFields.length) {
      uiAlert(`Antes de registrar el pago, completa los datos del paciente: ${missingPatientFields.join(", ")}.`);
      restorePaymentButton();
      setView("pacientes");
      const patientForm = $("#patientForm");
      if (paymentPatient && patientForm) {
        patientEditingId = paymentPatient.id;
        Object.entries(paymentPatient).forEach(([key, value]) => {
          const field = patientForm.elements.namedItem(key);
          if (field) field.value = value;
        });
        const submitButton = patientForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.textContent = "Actualizar paciente";
      }
      return;
    }
    if (amount <= 0 || ((tratamientoCobrado || (!appointment && data.historyId)) && (careAmount <= 0 || careAmount > due))) {
      uiAlert(appointment ? "El monto debe ser mayor a cero." : "El monto debe ser mayor a cero y no puede superar el saldo pendiente.");
      restorePaymentButton();
      return;
    }
    /* El paciente debe algo en Cuentas por cobrar y este cobro no es esa
       deuda. Si el aviso ya salto al elegirlo y contestaron «seguir», no se
       repite; si no lo vio nadie -el paciente llego puesto solo, como el
       primero de la agenda-, salta ahora, antes de guardar. */
    if (deudaAvisadaPara !== data.patientId && deudasFueraDeEsteCobro(data.patientId).length) {
      const respuesta = await avisarDeudaDelCobro(data.patientId, { alGuardar: true, monto: amount });
      if (respuesta !== "seguir") {
        restorePaymentButton();
        return;
      }
      deudaAvisadaPara = data.patientId;
    }
    const splitResult = paymentSplitFromForm(data, amount);
    if (splitResult.error) {
      uiAlert(splitResult.error);
      restorePaymentButton();
      return;
    }
    const split = splitResult.split;
    const cashPortion = Number(split.cashAmount || 0);
    const cashReceived = cashPortion > 0 ? Number(data.cashReceived || cashPortion || 0) : 0;
    const payment = {
      id: data.id || uid("pay"),
      patientId: paymentPatientId,
      historyId: appointment || tratamientoCobrado ? "" : data.historyId,
      appointmentId: appointment?.id || "",
      treatmentId: tratamientoCobrado?.entry.id || "",
      date: cashDate,
      amount,
      productAmount: productsTotal,
      serviciosExtra: extrasDelPago,
      extrasAmount: extrasTotal,
      cashReceived,
      change: Math.max(0, cashReceived - cashPortion),
      method: String(data.method || "").toUpperCase(),
      ...split,
      productItems: selectedProductSaleItems.map((item) => ({
        productId: item.productId,
        name: item.name,
        quantity: Number(item.quantity || 0),
        price: Number(item.price || 0)
      })),
      // los servicios agregados quedan escritos en la nota, como los productos
      receipt: [
        tratamientoCobrado && !String(data.receipt || "").trim()
          ? `Tratamiento: ${tratamientoCobrado.entry.plan}`
          : ventaDeMostrador && !String(data.receipt || "").trim()
            ? "Venta de mostrador" // el servidor le agrega «Productos: …» con lo vendido
            : buildPaymentReceiptText(data.receipt, appointment, selectedProductSaleItems),
        extrasDelPago.length ? `Servicios: ${extrasDelPago.map((item) => `${item.texto} ${money(item.monto)}`).join(", ")}` : ""
      ].filter((parte) => String(parte || "").trim()).join(" | "),
      /* Quien atendio ese dia, que no siempre es el doctor asignado: si Carlos
         se demora, lo atiende otra y la comision le toca a ella. Se guarda en el
         pago porque es ahi donde se sabe y donde se cuenta el dinero. */
      // la venta de mostrador no es atencion de nadie: no comisiona ni lleva doctor
      attendedBy: ventaDeMostrador ? "" : String(data.attendedBy || "").trim(),
      /* El servidor guarda quien cobro tomandolo de la sesion, no de aqui. Se
         anota igual en la copia local para que la fila lo muestre al momento y
         no recien despues de recargar; es el mismo usuario, asi que coincide. */
      registeredBy: currentUser()?.name || ""
    };
    openPaymentReceiptPrompt({ payment, form, restorePaymentButton });
  });
  $("#paymentForm")?.addEventListener("reset", () => {
    const lista = $('#paymentForm select[name="patientId"]');
    if (lista) lista.dataset.mostradorAMano = "";
    deudaAvisadaPara = "";
    volverAlCobro = "";
    selectedProductSaleItems = [];
    serviciosExtra = [];
    renderServiciosExtra();
    setTimeout(() => {
      renderPaymentProductSummary();
      const form = $("#paymentForm");
      if (form) form.dataset.basePaymentAmount = "";
      aplicarCuadroDeDescuento();
      dibujarSelectorDeDoctor();
    }, 0);
  });
  /* Quien atendio, junto a Notas: el nombre con su flechita, y al tocarlo una
     lista propia con un check en el elegido. El dato sigue en el select
     escondido, que es lo que llena sugerirDoctorDelPago y lo que se guarda. */
  const selectorDoctor = $("#paymentAttendedBy");
  const botonDoctor = $("#doctorPickerBtn");
  const listaDoctor = $("#doctorPickerLista");
  const cerrarListaDeDoctor = () => {
    if (!listaDoctor || listaDoctor.hidden) return;
    listaDoctor.hidden = true;
    botonDoctor?.setAttribute("aria-expanded", "false");
  };
  function dibujarSelectorDeDoctor() {
    if (!selectorDoctor || !botonDoctor || !listaDoctor) return;
    const elegido = selectorDoctor.value;
    $("#doctorPickerNombre").textContent = elegido || "Doctor";
    /* Un nombre largo -con el cargo y la especialidad- no entra en la letra de
       siempre: va mas chico y en dos renglones, para leerse entero sin ensanchar
       el formulario. Los nombres cortos no cambian. */
    botonDoctor.parentElement?.classList.toggle("nombre-largo", elegido.length > 24);
    listaDoctor.innerHTML = [...selectorDoctor.options].map((opcion) => `<li role="option" data-doctor="${escapeHtml(opcion.value)}" aria-selected="${opcion.value === elegido}">
        <span>${escapeHtml(opcion.textContent)}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7"/></svg>
      </li>`).join("");
  }
  if (selectorDoctor) {
    // fillSelect cambia las opciones sin avisar: se vuelve a dibujar al notarlo
    new MutationObserver(dibujarSelectorDeDoctor).observe(selectorDoctor, { childList: true });
    selectorDoctor.addEventListener("change", dibujarSelectorDeDoctor);
    dibujarSelectorDeDoctor();
  }
  botonDoctor?.addEventListener("click", () => {
    if (!listaDoctor) return;
    const abrir = listaDoctor.hidden;
    dibujarSelectorDeDoctor();
    listaDoctor.hidden = !abrir;
    botonDoctor.setAttribute("aria-expanded", String(abrir));
  });
  listaDoctor?.addEventListener("click", (event) => {
    const opcion = event.target.closest("[data-doctor]");
    if (!opcion) return;
    selectorDoctor.value = opcion.dataset.doctor;
    selectorDoctor.dispatchEvent(new Event("change", { bubbles: true }));
    cerrarListaDeDoctor();
    botonDoctor?.focus();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".doctor-picker")) cerrarListaDeDoctor();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") cerrarListaDeDoctor();
  });

  $("#inventoryProductForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canManageInventory()) return;
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton?.disabled) return;
    const data = formData(form);
    const product = {
      id: data.id || uid("prod"),
      name: String(data.name || "").trim().toUpperCase(),
      unit: String(data.unit || "Unidad").trim() || "Unidad",
      price: Number(data.price || 0),
      stock: Number(data.stock || 0),
      minStock: Number(data.minStock || 0),
      active: true
    };
    if (!product.name || product.price < 0 || product.stock < 0) {
      uiAlert("Completa nombre, precio y stock del producto.");
      return;
    }
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Guardando...";
    }
    try {
      await saveInventoryProductApi(product);
    } catch (error) {
      uiAlert(error.message || "No se pudo guardar el producto.");
      return;
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Guardar producto";
      }
    }
    if (!API_ENABLED) upsert(state.inventoryProducts, product);
    if (!API_ENABLED) saveState();
    form.reset();
    if (form.id) form.id.value = "";
    render();
  });

  $("#inventoryProductForm")?.addEventListener("reset", (event) => {
    const form = event.currentTarget;
    setTimeout(() => {
      if (form.id) form.id.value = "";
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Guardar producto";
      }
    }, 0);
  });

  // Venta de productos (2026-11-08)
  $("#productSalesMonth")?.addEventListener("change", (event) => {
    event.currentTarget.dataset.tocado = "1";
    render();
  });
  $("#printProductSalesBtn")?.addEventListener("click", imprimirVentasDeProductos);
  $("#exportProductSalesBtn")?.addEventListener("click", exportarVentasDeProductos);

  $("#inventoryMovementMonth")?.addEventListener("change", (event) => {
    // marcar que la eleccion es suya: sin esto cada refresco volveria al mes mas reciente
    event.currentTarget.dataset.tocado = "1";
    render();
  });

  $("#inventoryProductsTable")?.addEventListener("click", async (event) => {
    const borrar = event.target.closest("[data-delete-product]");
    if (borrar) {
      if (!canDeleteInventoryProducts()) {
        uiAlert("Solo el doctor o el administrador pueden eliminar productos.");
        return;
      }
      const product = inventoryProductById(borrar.dataset.deleteProduct);
      if (!product) return;
      const stock = Number(product.stock || 0);
      /* No se borra la ficha: se apaga. Los movimientos y las ventas donde
         aparecio siguen mostrando su nombre, y si hiciera falta se podria
         volver a encender. Lo que si deja es de salir en la lista y en el
         cobro. */
      if (!confirm(`¿Eliminar ${product.name}${stock > 0 ? ` (tiene ${stock} en stock)` : ""}? Deja de aparecer en el inventario y en las ventas. Sus movimientos anteriores se conservan.`)) return;
      const apagado = { ...product, active: false };
      try {
        await saveInventoryProductApi(apagado);
      } catch (error) {
        uiAlert(error.message || "No se pudo eliminar el producto.");
        return;
      }
      upsert(state.inventoryProducts, apagado);
      const form = $("#inventoryProductForm");
      if (form && form.id.value === product.id) {
        form.reset();
        form.id.value = "";
      }
      if (!API_ENABLED) saveState();
      render();
      return;
    }
    const edit = event.target.closest("[data-edit-product]");
    if (!edit) return;
    const product = inventoryProductById(edit.dataset.editProduct);
    const form = $("#inventoryProductForm");
    if (!product || !form) return;
    form.id.value = product.id;
    form.name.value = product.name;
    form.price.value = product.price;
    form.stock.value = product.stock;
    form.minStock.value = product.minStock || 0;
    form.unit.value = product.unit || "Unidad";
    form.name.focus();
  });

  $("#openCashBtn").addEventListener("click", async () => {
    if (!canManageCash()) {
      uiAlert("Tu usuario no tiene permiso para abrir caja.");
      return;
    }
    const existing = cashSessionToday();
    if (existing) {
      uiAlert(`La caja de ${formatDate(existing.date)} sigue abierta. Primero debes cerrar esa caja antes de abrir otra.`);
      return;
    }
    const cashDate = todayISO();
    const sessionForDate = state.cashSessions.find((session) => session.date === cashDate);
    if (sessionForDate) {
      /* Una caja por dia: con la de hoy cerrada no se abre otra. Lo que cabe
         es reabrir la misma, con todo lo del dia, y eso le toca al
         administrador o al doctor. */
      uiAlert(puedeReabrirCaja()
        ? "La caja de hoy ya se cerró. Para anotar algo que faltó usa «Reabrir caja»: se abre la misma caja, con todos los pagos del día."
        : "La caja de hoy ya se cerró. Solo el administrador o el doctor pueden reabrirla.");
      selectedCashViewDate = cashDate;
      render();
      return;
    }
    const openingCash = Number(pettyCashAmount(cashDate) || 0);
    // en centimos enteros: el saldo acumulado arrastra fracciones invisibles y
    // entregar justo lo que hay en caja se rechazaba por una millonesima
    if (Math.round(openingCash * 100) > Math.round(Number(generalCashBalances().cash || 0) * 100)) {
      uiAlert("La caja general no tiene suficiente efectivo para entregar esa caja chica.");
      return;
    }
    const session = { id: uid("cash"), date: cashDate, openingCash, openedAt: new Date().toISOString(), closedAt: "", closingCash: 0, difference: 0 };
    try {
      await openCashApi(session);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.cashSessions.push(session);
    if (!API_ENABLED) saveState();
    render();
  });

  $("#closeCashBtn").addEventListener("click", async () => {
    if (!canManageCash()) {
      uiAlert("Tu usuario no tiene permiso para cerrar caja.");
      return;
    }
    const session = activeOpenCashSession();
    const cashDate = session?.date || cashViewDate();
    if (!session) {
      uiAlert("Primero abre la caja del día.");
      return;
    }
    const unresolved = state.appointments.filter(
      (appointment) => appointment.date === cashDate && isSlotBlockingAppointment(appointment) && appointment.status !== "ATENDIDA"
    );
    if (unresolved.length) {
      const names = unresolved.map((appointment) => patientById(appointment.patientId)?.name || "Paciente").join(", ");
      uiAlert(`No puedes cerrar caja. Debes atender o reprogramar con comentario a: ${names}`);
      return;
    }
    const pendingFollowUps = appointmentFollowUps().filter((appointment) => appointment.date === cashDate);
    if (pendingFollowUps.length) {
      const names = pendingFollowUps.map((appointment) => patientById(appointment.patientId)?.name || "Paciente").join(", ");
      if (!(await uiConfirm(`Hay citas en seguimiento pendientes: ${names}. Puedes cerrar caja, pero recuerda gestionarlas. ¿Continuar?`))) return;
    }
    if ($("#closingCash").value === "") {
      uiAlert("Ingresa el efectivo contado al cierre antes de cerrar caja.").then(() => $("#closingCash").focus());
      
      return;
    }
    const incomeTotal = incomeForCashView(cashDate);
    const expenseTotal = cashAffectingExpenseTotalForView(cashDate);
    const expected = Number(session.openingCash || 0) + incomeTotal - expenseTotal;
    const reviewOnlyClose = hasOnlyClosedVisibleCashMovements(cashDate);
    let closing = Number($("#closingCash").value || 0);
    if (reviewOnlyClose) {
      closing = expected;
      $("#closingCash").value = expected.toFixed(2);
    }
    const difference = closing - expected;
    if (Math.abs(difference) > 0.009) {
      uiAlert(`No puedes cerrar caja con diferencia. Esperado: ${money(expected)}. Contado: ${money(closing)}. Diferencia: ${money(difference)}. Corrige el efectivo contado hasta que la diferencia sea S/ 0.00.`);
      $("#closingCash").focus();
      renderCashBox(cashDate);
      return;
    }
    const cashDates = cashOperationDates(cashDate);
    const closureRows = printableRowsForDailyClose(cashDate);
    const closureCsvRows = csvRowsForDailyClose(cashDate);
    session.closingCash = closing;
    session.difference = difference;
    session.incomeTotal = incomeTotal;
    session.expenseTotal = expenseTotal;
    session.closedAt = new Date().toISOString();
    try {
      await closeCashApi({ date: cashDate, includedDates: cashDates, closingCash: closing, closedAt: session.closedAt });
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.payments.forEach((payment) => {
      if (cashDates.includes(payment.date)) payment.closed = true;
    });
    state.expenses.forEach((expense) => {
      if (cashDates.includes(expense.date)) expense.closed = true;
    });
    state.cashSessions = state.cashSessions.filter((item) => item.date === cashDate || item.closedAt);
    setPettyCashAllocation(cashDate, 0);
    const existingClosureIndex = state.dailyClosures.findIndex((closure) => closure.date === cashDate);
    const closure = { id: uid("close"), date: cashDate, closedAt: session.closedAt, rows: closureRows, csvRows: closureCsvRows };
    if (existingClosureIndex >= 0) state.dailyClosures[existingClosureIndex] = closure;
    else state.dailyClosures.push(closure);
    if (!API_ENABLED) saveState();
    render();
    printDailyClose(cashDate);
    uiAlert(reviewOnlyClose
      ? `Caja cerrada sin volver a sumar movimientos ya registrados. Diferencia: ${money(session.difference)}`
      : `Caja cerrada. Diferencia: ${money(session.difference)}`);
  });

  $("#openingCash").addEventListener("input", () => renderCashBox());
  $("#closingCash").addEventListener("input", () => renderCashBox());
  /* Reabrir la caja (2026-12-14, igual que en EmpresaFacil). Se deshace el
     cierre en vez de abrir otra caja: la misma vuelve a quedar abierta con
     todo lo suyo y al terminar se cierra y se cuadra de nuevo. El servidor
     hace el cambio; aqui se refleja y se vuelve a pedir lo del dia. */
  $("#reopenCashBtn")?.addEventListener("click", async () => {
    if (!puedeReabrirCaja()) {
      uiAlert("Reabrir la caja le toca al administrador o al doctor.");
      return;
    }
    let session = cajaQueSePuedeReabrir();
    if (!session) {
      uiAlert("No hay una caja cerrada para reabrir.");
      return;
    }
    const idDeLaCaja = session.id;
    const cierre = new Date(session.closedAt);
    const hora = cierre.toLocaleTimeString("es-PE", { hour: "numeric", minute: "2-digit" });
    const esDeHoy = session.date === todayISO();
    const cual = esDeHoy ? "La caja de hoy" : `La caja del ${formatDate(session.date)}`;
    const diaDelCierre = cierre.toLocaleDateString("en-CA");
    const cuando = diaDelCierre === todayISO() ? (esDeHoy ? `cerrada a las ${hora}` : `cerrada hoy a las ${hora}`) : `cerrada el ${formatDate(diaDelCierre)} a las ${hora}`;
    const despues = esDeHoy ? "Después hay que cerrarla y cuadrarla otra vez." : "Después hay que cerrarla y cuadrarla otra vez, y recién entonces abrir la caja de hoy.";
    if (!(await uiConfirm(`${cual}, ${cuando}, se va a reabrir tal como quedó: vuelven a verse todos sus pagos y se puede anotar lo que faltó. ${despues} ¿Reabrir la caja?`))) return;
    // la pantalla se refresca sola cada pocos segundos: se vuelve a tomar la caja despues de la pregunta
    session = cajaQueSePuedeReabrir();
    if (!session || session.id !== idDeLaCaja) {
      render();
      uiAlert("La caja cambió mientras respondías (otro equipo la actualizó). Revisa la pantalla.");
      return;
    }
    try {
      await reopenCashApi(session.id);
    } catch (error) {
      uiAlert(error.message);
      refreshCashStateApi().catch(() => {});
      return;
    }
    const fecha = session.date;
    const contadoAntes = Number(session.closingCash || 0);
    session = state.cashSessions.find((item) => item.id === idDeLaCaja) || session;
    session.closedAt = "";
    session.closingCash = 0;
    session.difference = 0;
    session.incomeTotal = 0;
    session.expenseTotal = 0;
    state.payments.forEach((payment) => {
      if (payment.date === fecha) payment.closed = false;
    });
    state.expenses.forEach((expense) => {
      if (expense.date === fecha) expense.closed = false;
    });
    setPettyCashAllocation(fecha, Number(session.openingCash || 0));
    // la pantalla pasa a mostrar la caja reabierta, sea de hoy o de antes
    selectedCashViewDate = "";
    if (!API_ENABLED) {
      addLocalAuditEvent("CAJA_REABIERTA", `Reabrió la caja del ${formatDate(fecha)} (estaba cerrada con ${money(contadoAntes)} contados)`);
      saveState();
    }
    render();
    refreshActiveViewApi({ porAccionDelUsuario: true });
  });

  $("#cashViewDate")?.addEventListener("change", (event) => {
    selectedCashViewDate = event.target.value || "";
    renderPayments();
    refreshActiveViewApi({ porAccionDelUsuario: true });
  });

  $("#saveExpenseBtn").addEventListener("click", async () => {
    if (!canManageExpenses()) {
      uiAlert("Tu usuario no tiene permiso para registrar egresos.");
      return;
    }
    if (!cashSessionToday()) {
      uiAlert("Primero abre la caja del día para registrar egresos.");
      return;
    }
    const data = formData($("#expenseForm"));
    if (!data.detail.trim() || Number(data.amount || 0) <= 0) {
      uiAlert("Completa el detalle y el monto del egreso.");
      return;
    }
    if (!tipoDeGastoPorId(data.tipo)) {
      uiAlert("Falta decir en qué se fue el gasto: elige el tipo.");
      $("#expenseForm select[name=tipo]")?.focus();
      return;
    }
    const expense = {
      id: uid("exp"),
      date: operatingDate(),
      detail: data.detail.trim(),
      tipo: data.tipo,
      amount: Number(data.amount || 0),
      method: data.method,
      source: data.source,
      receipt: data.receipt
    };
    try {
      await saveExpenseApi(expense);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.expenses.push(expense);
    if (!API_ENABLED) saveState();
    $("#expenseDialog").close();
    render();
  });

  $("#auditMonth")?.addEventListener("change", (event) => elegirMesDeBitacora(event.target.value));
  $("#auditDay")?.addEventListener("change", (event) => cargarBitacora(event.target.value));
  $("#auditSearch")?.addEventListener("input", () => renderDailyAuditReport());
  $("#auditExport")?.addEventListener("click", exportarBitacora);

  $("#configForm").services?.addEventListener("input", () => renderPreciosDeConfig(true));
  /* En cuanto se escribe algo, el formulario queda marcado y el refresco de los
     datos deja de tocarlo hasta que se guarde o se salga de la pantalla. */
  ["input", "change"].forEach((evento) => {
    $("#configForm").addEventListener(evento, (ev) => {
      if (ev.target instanceof HTMLElement && ev.target.closest("#configForm")) {
        $("#configForm").dataset.tocado = "1";
      }
    });
  });
  $("#configForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    /* Quien entra solo por los precios guarda la lista de servicios y sus
       precios; el resto de la configuracion no lo ve y aqui no se toca. */
    const soloPrecios = soloPreciosEnConfig();
    if (!puedeConfigurar() && !soloPrecios) {
      uiAlert("Solo el administrador o el doctor pueden cambiar la configuración.");
      return;
    }
    const data = formData(event.currentTarget);
    const doctors = data.doctors.split(",").map((item) => item.trim()).filter(Boolean);
    const units = data.units.split(",").map((item) => item.trim()).filter(Boolean);
    const serviceNames = data.services.split(",").map((item) => item.trim()).filter(Boolean);
    const previousServices = new Map(state.services.map((service) => [service.name.toLowerCase(), service]));
    /* Solo los precios que de verdad se tocaron: si no, una fila que ni se miro
       pisaria con un cero el precio puesto desde otro equipo. */
    const preciosEscritos = new Map([...event.currentTarget.querySelectorAll("[data-precio-de]")]
      .filter((campo) => campo.value !== "" && Number(campo.value) !== Number(campo.dataset.original ?? NaN))
      .map((campo) => [campo.dataset.precioDe.toLowerCase(), Math.max(0, Number(campo.value) || 0)]));
    state.services = (serviceNames.length ? serviceNames : seedData.services.map((service) => service.name)).map((name) => {
      const existing = previousServices.get(name.toLowerCase()) || seedData.services.find((service) => service.name.toLowerCase() === name.toLowerCase());
      return {
        name,
        category: existing?.category || "General",
        duration: Number(existing?.duration || state.config.interval || 30),
        price: preciosEscritos.has(name.toLowerCase()) ? preciosEscritos.get(name.toLowerCase()) : Number(existing?.price || 0),
        active: true
      };
    });
    state.config = soloPrecios ? { ...state.config, servicesCustomized: true } : {
      ...state.config,
      clinicName: data.clinicName,
      issuerAddress: String(data.issuerAddress || "").trim(),
      // sale en la Ficha de datos; vacio o mal escrito, se queda el de antes
      issuerRuc: /^\d{11}$/.test(String(data.issuerRuc || "").trim()) ? String(data.issuerRuc).trim() : state.config.issuerRuc,
      issuerDistrict: String(data.issuerDistrict || "").trim(),
      start: data.start,
      end: data.end,
      interval: Number(data.interval),
      inactiveDays: Number(data.inactiveDays),
      lockAfterMinutes: Number(data.lockAfterMinutes) || 0,
      lockElegido: true,
      enableAgendaPayments: data.enableAgendaPayments === "on",
      whatsapp: data.whatsapp,
      doctors: doctors.length ? doctors : seedData.config.doctors,
      units: units.length ? units : seedData.config.units,
      servicesCustomized: true
    };
    try {
      // solo precios: al servidor va unicamente la lista, que es lo unico que les recibe
      await saveConfigApi(soloPrecios ? { services: state.services, servicesCustomized: true } : {
        clinicName: state.config.clinicName,
        issuerAddress: state.config.issuerAddress,
        issuerRuc: state.config.issuerRuc,
        issuerDistrict: state.config.issuerDistrict,
        start: state.config.start,
        end: state.config.end,
        interval: state.config.interval,
        inactiveDays: state.config.inactiveDays,
        lockAfterMinutes: state.config.lockAfterMinutes,
        lockElegido: state.config.lockElegido,
        enableAgendaPayments: state.config.enableAgendaPayments,
        whatsapp: state.config.whatsapp,
        doctors: state.config.doctors,
        units: state.config.units,
        services: state.services,
        servicesCustomized: state.config.servicesCustomized
      });
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    olvidarCambiosDeConfig();
    if (!API_ENABLED) saveState();
    render();
  });

  $("#resetDataBtn").addEventListener("click", async () => {
    if (!isAdmin()) return;
    if (!(await uiConfirm("Se reemplazarán los datos guardados por los datos iniciales. ¿Deseas continuar?"))) return;
    state = structuredClone(seedData);
    saveState();
    render();
  });
  $("#blankDataBtn").addEventListener("click", async () => {
    if (!isAdmin()) return;
    if (!(await uiConfirm("Esto dejará el sistema en cero: sin pacientes, citas, pagos, historiales, caja ni saldos iniciales. Se conservarán configuración, servicios y usuarios. Deseas continuar?"))) return;
    try {
      await resetOperationalApi();
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state = blankStateFromCurrent();
    if (!API_ENABLED) saveState();
    setView("dashboard");
  });

  /* El respaldo sale del servidor, completo. Antes se descargaba lo que el
     navegador tenia cargado en ese momento, y el navegador solo carga lo que
     necesita para trabajar: las citas de hoy y dos dias mas, la actividad del
     dia. El archivo parecia un respaldo y le faltaba casi todo el historial
     de citas. Ahora se pide la base entera y, si el servidor no la entrega, no
     se descarga nada a medias: se avisa. Las fotos del DNI van en un archivo
     aparte, porque pesan y no forman parte del sistema que se vuelve a cargar. */
  $("#backupBtn").addEventListener("click", async (event) => {
    if (!isAdmin()) return;
    if (!API_ENABLED || !apiToken) {
      download("respaldo-cm-odontologia.json", JSON.stringify(state, null, 2), "application/json");
      return;
    }
    const boton = event.currentTarget;
    boton.disabled = true;
    boton.textContent = "Preparando el respaldo…";
    try {
      const { estado, fotos } = await respaldoCompleto();
      download(`respaldo-cm-odontologia-${todayISO()}.json`, JSON.stringify(estado, null, 2), "application/json");
      if (fotos.length) {
        download(`fotos-dni-cm-odontologia-${todayISO()}.json`, JSON.stringify(fotos), "application/json");
      }
      uiAlert(
        `Respaldo completo descargado: ${estado.patients.length} pacientes, ${estado.appointments.length} citas, ` +
        `${estado.clinicalHistory.length} atenciones y ${estado.payments.length} pagos.` +
        (fotos.length ? `\n\n${fotos.length === 1 ? "La foto de DNI va" : `Las ${fotos.length} fotos de DNI van`} en un segundo archivo.` : "")
      );
    } catch (error) {
      uiAlert(`No se pudo traer el respaldo completo del servidor, así que no se descargó nada.\n\n${error.message}\n\nInténtalo otra vez en un momento.`);
    } finally {
      boton.disabled = false;
      boton.textContent = "Exportar respaldo";
    }
  });
  $("#restoreInput").addEventListener("change", async (event) => {
    if (!isAdmin()) return;
    const file = event.target.files[0];
    if (!file) return;
    state = JSON.parse(await file.text());
    saveState();
    render();
  });

  /* Primero a quien hay que llamar: sin cita, control vencido e inactivos;
     al final los nuevos y los que ya tienen su cita. */
  const ORDEN_DEL_CSV = ["SIN CITA", "CONTROL VENCIDO", "INACTIVO", "NUEVO", "ACTIVO"];
  const lugarEnElCsv = (estado) => (ORDEN_DEL_CSV.includes(estado) ? ORDEN_DEL_CSV.indexOf(estado) : ORDEN_DEL_CSV.length);
  $("#exportPatientsBtn").addEventListener("click", async () => {
    const enOrden = [...state.patients].sort((a, b) =>
      lugarEnElCsv(patientStatus(a)) - lugarEnElCsv(patientStatus(b)) || String(a.name || "").localeCompare(String(b.name || "")));
    const boton = $("#exportPatientsBtn");
    const rotulo = boton.textContent;
    boton.disabled = true;
    boton.textContent = "Armando…";
    await descargarExcel(`pacientes-${todayISO()}`, enOrden.map((patient) => {
      const estado = patientStatus(patient);
      const dias = patient.lastAttended ? daysSince(patient.lastAttended) : null;
      return {
        estado,
        que_falta: queLeFalta(patient, estado, dias),
        proxima_cita: patient.nextAppointment || "",
        ultima_atencion: patient.lastAttended || "",
        dias_sin_venir: dias === null ? "" : dias,
        paciente: patient.name,
        dni: patient.dni,
        celular: patient.phone,
        edad: patientAgeText(patient) || "",
        doctor: patient.doctor,
        /* Lo ultimo que se le hizo: el tratamiento de su ultima cita atendida.
           Antes salia el de la ficha, que casi siempre dice «Consulta». Si
           nunca se atendio, queda el de la ficha, que es a lo que vino. */
        tratamiento: patient.lastService || patient.mainTreatment || "",
        saldo: patientDebt(patient.id),
        veces_atendido: patient.totalAppointments ?? "",
        ultima_llamada: patient.contactDate || "",
        resultado_llamada: RESULTADOS_LLAMADA[patient.contactResult] || "",
        comentario_llamada: patient.contactNote || "",
        notas: patient.notes,
        nacimiento: patient.birthDate,
        registrado: patient.createdAt,
        registrado_por: patient.createdByName,
        id: patient.id,
      };
    }), { hoja: "Pacientes", textos: ["dni", "celular"], fechas: ["proxima_cita", "ultima_atencion", "ultima_llamada", "nacimiento", "registrado"], soles: ["saldo"] });
    boton.disabled = false;
    boton.textContent = rotulo;
  });
  $("#patientsToCallTable")?.addEventListener("click", (event) => {
    const boton = event.target.closest("[data-call-patient]");
    if (!boton) return;
    registrarLlamada(boton.dataset.callPatient);
  });
  $("#exportToCallBtn")?.addEventListener("click", () => $("#exportFollowUpBtn")?.click());

  $("#exportFollowUpBtn")?.addEventListener("click", async () => {
    await refreshPatientsToCall();
    const filas = patientsToCall.map((fila) => ({
      motivo: fila.motivo,
      dias: fila.dias ?? "",
      paciente: fila.name,
      celular: fila.phone,
      dni: fila.dni,
      doctor: fila.doctor || "",
      tratamiento: fila.mainTreatment || "",
      ultima_atencion: fila.ultimaAtencion || "",
      ultimo_contacto: fila.ultimoContacto || "",
      saldo: patientDebt(fila.id),
      observaciones: fila.notes || "",
      ultima_llamada: fila.contactDate || "",
      resultado_anterior: RESULTADOS_LLAMADA[fila.contactResult] || "",
      comentario_llamada: fila.contactNote || "",
      llamado: "",
      resultado: "",
    }));
    if (!filas.length) {
      uiAlert("No hay pacientes pendientes de llamar.");
      return;
    }
    exportCsv(`pacientes-por-llamar-${todayISO()}.csv`, filas);
  });

  $("#exportPaymentsBtn").addEventListener("click", () => {
    const cashDate = cashViewDate();
    exportCsv(`pagos-${cashDate}.csv`, visiblePaymentsForCashView(cashDate).map((payment) => ({
      fecha: payment.date || cashDate,
      paciente: nombreDelPagador(payment),
      metodo: payment.method,
      monto: Number(payment.amount || 0),
      vuelto: Number(payment.change || 0),
      comprobante: payment.receipt || historyById(payment.historyId)?.reason || ""
    })));
  });
  $("#exportReceivablesBtn").addEventListener("click", () => exportCsv("cuentas-por-cobrar.csv", receivableEntries().map(({ entry, patient, balance, dueDate }) => ({
    fecha_compromiso: dueDate,
    paciente: patient?.name || "",
    telefono: patient?.phone || "",
    doctor: entry.attendedBy || patient?.doctor || "",
    monto_pendiente: balance,
    comentario: entry.creditNote || entry.reason || ""
  }))));
  $("#exportCloseBtn").addEventListener("click", () => {
    const cashDate = cashViewDate();
    exportCsv(`cierre-caja-${cashDate}.csv`, csvRowsForDailyClose(cashDate));
  });
  $("#printCloseBtn").addEventListener("click", () => printDailyClose(cashViewDate()));
  $("#generalCashForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formData(event.currentTarget);
    const configUpdates = {};
    const cashDate = operatingDate();
    const previousMonthlyOpenings = JSON.parse(JSON.stringify(state.config.monthlyOpenings || {}));
    const previousCashOpening = state.config.generalCashOpening;
    const previousBankOpening = state.config.generalBankOpening;
    const previousUtilityOpening = state.config.generalUtilityOpening;
    const previousPettyAllocation = pettyCashAllocation(cashDate);
    const previousPettyAmount = previousPettyAllocation ? Number(previousPettyAllocation.amount || 0) : null;
    const session = cashSessionToday();
    const previousSessionOpening = session ? session.openingCash : undefined;
    if (isAdmin()) {
      const openingMonth = data.openingMonth || todayISO().slice(0, 7);
      state.config.monthlyOpenings = {
        ...(state.config.monthlyOpenings || {}),
        [openingMonth]: {
          cash: Number(data.cash || 0),
          bank: Number(data.bank || 0)
        }
      };
      if (openingMonth === "2026-06") {
        state.config.generalCashOpening = Number(data.cash || 0);
        state.config.generalBankOpening = Number(data.bank || 0);
        configUpdates.generalCashOpening = state.config.generalCashOpening;
        configUpdates.generalBankOpening = state.config.generalBankOpening;
      }
      state.config.generalUtilityOpening = Number(data.utility || 0);
      configUpdates.monthlyOpenings = state.config.monthlyOpenings;
      configUpdates.generalUtilityOpening = state.config.generalUtilityOpening;
    }
    const pettyAmount = Number(data.pettyCash || 0);
    setPettyCashAllocation(cashDate, pettyAmount);
    if (session) session.openingCash = pettyAmount;
    if (!API_ENABLED) saveState();
    render();
    try {
      await saveConfigApi(configUpdates);
      await savePettyCashApi(cashDate, pettyAmount);
    } catch (error) {
      state.config.monthlyOpenings = previousMonthlyOpenings;
      state.config.generalCashOpening = previousCashOpening;
      state.config.generalBankOpening = previousBankOpening;
      state.config.generalUtilityOpening = previousUtilityOpening;
      if (previousPettyAllocation) previousPettyAllocation.amount = previousPettyAmount;
      else state.pettyCashAllocations = state.pettyCashAllocations.filter((item) => item.date !== cashDate);
      if (session) session.openingCash = previousSessionOpening;
      if (!API_ENABLED) saveState();
      render();
      uiAlert(error.message);
      return;
    }
  });
  $("#generalCashForm").openingMonth?.addEventListener("change", (event) => {
    const form = event.currentTarget.form;
    const opening = monthlyOpening(event.currentTarget.value || todayISO().slice(0, 7));
    form.cash.value = opening.cash;
    form.bank.value = opening.bank;
  });
  $("#suggestUtilityTransferBtn")?.addEventListener("click", () => {
    const form = $("#utilityForm");
    if (!form) return;
    /* El saldo de "billeteras y bancos" son en realidad dos bolsas distintas:
       Yape, Plin y tarjeta por un lado, y transferencia por el otro. Antes se
       sugeria el total de las dos pero se registraba siempre como
       TRANSFERENCIA, asi que si el dinero estaba en Yape el sistema lo
       descontaba de transferencia y dejaba el saldo de Yape intacto: los dos
       medios quedaban descuadrados, uno en negativo y el otro de sobra.
       Ahora se propone una bolsa a la vez, con su propio metodo. */
    const balances = generalCashBalances();
    const bolsas = [
      { metodo: "EFECTIVO", saldo: balances.cash, nombre: "efectivo" },
      { metodo: "YAPE", saldo: balances.wallet, nombre: "Yape y Plin" },
      { metodo: "TRANSFERENCIA", saldo: balances.transfer, nombre: "transferencias" },
      { metodo: "TARJETA", saldo: balances.card, nombre: "tarjeta" },
    ].filter((bolsa) => bolsa.saldo > 0.009);

    if (!bolsas.length) {
      uiAlert("No queda saldo del mes para pasar a utilidad.");
      return;
    }
    const elegida = bolsas[0];
    form.type.value = "APORTE";
    form.method.value = elegida.metodo;
    form.amount.value = elegida.saldo.toFixed(2);
    form.detail.value = `Cierre de mes: traslado a utilidad ${monthLabel(operatingDate().slice(0, 7))}`;
    renderGeneralCash();

    if (bolsas.length > 1) {
      uiAlert(
        `Queda saldo en ${bolsas.length} medios distintos y cada uno se pasa por separado:\n\n` +
        bolsas.map((b) => `  ${b.nombre}: ${money(b.saldo)}`).join("\n") +
        `\n\nSe cargo el de ${elegida.nombre}. Guarda ese movimiento y vuelve a ` +
        `pulsar el boton para el siguiente.`
      );
    }
  });
  /* El metodo depende del movimiento, asi que se rehace al cambiarlo. Si estaba
     puesto EFECTIVO y se pasa a una compra, fillSelect cae a la primera opcion
     que si es valida. */
  $('#utilityForm select[name="type"]')?.addEventListener("change", () => {
    const select = $('#utilityForm select[name="method"]');
    fillSelect(select, utilityMethodOptions(), select?.value);
  });
  $("#utilityForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isAdmin()) {
      uiAlert("Solo el administrador puede registrar movimientos de utilidad.");
      return;
    }
    const form = event.currentTarget;
    const data = formData(form);
    const amount = Number(data.amount || 0);
    const isPurchase = data.type === "COMPRA";
    if (!data.detail.trim() || amount <= 0) {
      uiAlert("Completa el detalle y un monto mayor a cero.");
      return;
    }
    /* Los saldos se acumulan sumando importe por importe, y esas sumas dejan
       una fraccion invisible: un saldo que en pantalla dice 11 127,60 puede
       valer 11 127,599999999999. Si se compara tal cual, pasar a utilidad el
       sobrante exacto que muestra la pantalla se rechaza por una millonesima
       de centimo. Por eso el dinero se compara en centimos enteros. */
    const centimos = (valor) => Math.round(Number(valor || 0) * 100);

    if (isPurchase && centimos(amount) > centimos(generalCashBalances().utility)) {
      uiAlert("La compra supera la utilidad disponible.");
      return;
    }

    /* Para el aporte se toma el saldo mas favorable entre el periodo corriente
       y el del mes al que pertenece el movimiento. Al cerrar un mes el
       sobrante se registra con fecha del ultimo dia, y no tiene por que quedar
       bloqueado por gastos posteriores que no salieron de ese dinero. */
    const fechaMovimiento = data.date || todayISO();
    const balances = generalCashBalances();
    const balancesDelMes = generalCashBalances({
      from: `${fechaMovimiento.slice(0, 7)}-01`,
      to: fechaMovimiento,
    });
    const disponible = Math.max(
      balances.cash + balances.bank,
      balancesDelMes.cash + balancesDelMes.bank,
    );
    if (!isPurchase && centimos(amount) > centimos(disponible)) {
      uiAlert(
        `El aporte de ${money(amount)} supera lo disponible.\n\n` +
        `Hoy: ${money(balances.cash + balances.bank)}\n` +
        `Al ${formatDate(fechaMovimiento)}: ${money(balancesDelMes.cash + balancesDelMes.bank)}`
      );
      return;
    }
    const expense = {
      id: uid(isPurchase ? "utcompra" : "utaporte"),
      date: data.date || todayISO(),
      detail: data.detail.trim(),
      amount,
      method: data.method || "TRANSFERENCIA",
      source: isPurchase ? "UTILIDAD" : "CAJA_GENERAL",
      category: isPurchase ? "UTILIDAD_COMPRA" : "UTILIDAD_APORTE",
      receipt: isPurchase ? "Compra desde utilidad" : "Aporte a utilidad"
    };
    try {
      await saveExpenseApi(expense);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.expenses.push(expense);
    form.reset();
    form.date.value = todayISO();
    if (!API_ENABLED) saveState();
    render();
  });
  $("#userForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!puedeAdministrarUsuarios()) {
      uiAlert("Solo el administrador o el doctor pueden crear usuarios.");
      return;
    }
    const data = formData(event.currentTarget);
    const username = data.username.trim();
    const duplicate = state.users.find((user) => user.username.toLowerCase() === username.toLowerCase() && user.id !== data.id);
    if (duplicate) {
      uiAlert("Ese nombre de usuario ya existe.");
      return;
    }
    const existing = state.users.find((user) => user.id === data.id);
    // las cuentas de administrador son solo del administrador
    if (!isAdmin() && (data.role === "ADMIN" || existing?.role === "ADMIN")) {
      uiAlert("Solo el administrador puede crear o cambiar cuentas de administrador.");
      return;
    }
    if (!existing && !data.password) {
      uiAlert("Ingresa una contraseña para crear el usuario.");
      return;
    }
    const user = {
      id: data.id || uid("user"),
      name: data.name.trim(),
      username,
      password: data.password || existing?.password || "",
      role: data.role,
      active: data.active === "on",
      // lo que sale impreso bajo su firma
      cop: String(data.cop || "").trim(),
      sello: data.sello || ""
    };
    if (existing?.id === "u-admin") user.active = true;
    try {
      await saveUserApi(user);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    user.password = "";
    upsert(state.users, user);
    /* El formulario se busca otra vez: despues de esperar al servidor,
       event.currentTarget ya es null y limpiarlo reventaba ahi mismo, asi que
       el usuario se guardaba pero el formulario se quedaba lleno. */
    const form = $("#userForm");
    form.reset();
    form.id.value = "";
    form.active.checked = true;
    mostrarSelloDelUsuario("");
    if (!API_ENABLED) saveState();
    render();
  });
  $("#clearUserFormBtn").addEventListener("click", () => {
    const form = $("#userForm");
    form.reset();
    form.id.value = "";
    form.active.checked = true;
    mostrarSelloDelUsuario("");
  });
  $("#userSealFile")?.addEventListener("change", (event) => {
    ponerSelloDelUsuario(event.currentTarget);
  });
  $("#quitarFondoSelloBtn")?.addEventListener("click", quitarFondoAlSelloGuardado);
  $("#clearUserSealBtn")?.addEventListener("click", () => {
    mostrarSelloDelUsuario("");
  });

  /* Pasar pacientes a otro doctor (2026-12-02): cambia el doctor asignado y
     las citas pendientes; lo ya atendido, cobrado o firmado no se toca. */
  $("#pasarPacientesCaja")?.addEventListener("toggle", (event) => {
    if (event.currentTarget.open) cargarAsignacionesDeDoctores();
  });
  $("#pasarPacientesBtn")?.addEventListener("click", async () => {
    if (!puedeAdministrarUsuarios()) {
      uiAlert("Solo quien administra los usuarios puede pasar pacientes a otro doctor.");
      return;
    }
    const de = String($("#pasarPacientesDe")?.value || "").trim();
    const a = String($("#pasarPacientesA")?.value || "").trim();
    if (!de || !a) {
      uiAlert("Elige de qué doctor salen los pacientes y a cuál pasan.");
      return;
    }
    if (de === a) {
      uiAlert("Elige dos doctores distintos.");
      return;
    }
    const tiene = (asignacionesDeDoctores || []).find((fila) => fila.doctor === de) || { pacientes: 0, citas: 0 };
    const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
    if (!(await uiConfirm(
      `Se van a pasar ${plural(tiene.pacientes, "paciente", "pacientes")} y ${plural(tiene.citas, "cita pendiente", "citas pendientes")} de ${de} a ${a}.\n\n` +
      `Lo que ${de} ya atendió, cobró o firmó se queda a su nombre.\n\n¿Pasarlos?`
    ))) return;
    let resultado;
    try {
      resultado = await apiFetch("/api/doctor-assignments", { method: "POST", body: JSON.stringify({ from: de, to: a }) });
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    asignacionesDeDoctores = Array.isArray(resultado.assignments) ? resultado.assignments : null;
    // lo que este equipo tiene cargado, para no esperar a la siguiente recarga
    state.patients.forEach((patient) => { if (String(patient.doctor || "").trim() === de) patient.doctor = a; });
    const hoy = todayISO();
    state.appointments.forEach((cita) => {
      if (String(cita.doctor || "").trim() === de && String(cita.date || "") >= hoy && ["RESERVADA", "CONFIRMADA"].includes(String(cita.status || "").toUpperCase())) cita.doctor = a;
    });
    render();
    uiAlert(`Listo: ${plural(resultado.pacientes, "paciente pasó", "pacientes pasaron")} a ${a}${resultado.citas ? `, con ${plural(resultado.citas, "cita pendiente", "citas pendientes")}` : ""}.`);
  });

  $("#usersTable").addEventListener("click", async (event) => {
    if (!puedeAdministrarUsuarios()) return;
    // el dueno no toca las cuentas de administrador
    const boton = event.target.closest("[data-edit-user], [data-toggle-user], [data-delete-user]");
    const objetivo = state.users.find((item) => item.id === (boton?.dataset.editUser || boton?.dataset.toggleUser || boton?.dataset.deleteUser));
    if (objetivo?.role === "ADMIN" && !isAdmin()) return;
    /* Eliminar deja al consultorio sin esa cuenta: no se puede volver atras y
       no hace falta para cerrarle el paso -un usuario desactivado ya no entra-.
       Por eso se pregunta nombrando a la persona y se ofrece lo otro. */
    const borrar = event.target.closest("[data-delete-user]");
    if (borrar) {
      const user = state.users.find((item) => item.id === borrar.dataset.deleteUser);
      if (!user || user.id === "u-admin" || user.id === currentUserId) return;
      if (!(await uiConfirm(`Se elimina la cuenta de ${user.name}.

No podrá volver a entrar y la cuenta no se puede recuperar. Lo que atendió y firmó se queda en las historias, con su nombre.

Si solo quieres cerrarle el paso, usa Desactivar.

¿Eliminar la cuenta?`))) return;
      const antes = [...state.users];
      state.users = state.users.filter((item) => item.id !== user.id);
      deleteUserApi(user.id).catch((error) => {
        state.users = antes;
        uiAlert(error.message);
        render();
      });
      addLocalAuditEvent("USUARIO_ELIMINADO", `Eliminó la cuenta de ${user.name}`, "");
      if (!API_ENABLED) saveState();
      render();
      return;
    }
    const edit = event.target.closest("[data-edit-user]");
    const toggle = event.target.closest("[data-toggle-user]");
    if (edit) {
      const user = state.users.find((item) => item.id === edit.dataset.editUser);
      const form = $("#userForm");
      form.id.value = user.id;
      form.name.value = user.name;
      form.username.value = user.username;
      form.password.value = "";
      form.role.value = user.role;
      form.active.checked = user.active;
      if (form.cop) form.cop.value = user.cop || "";
      mostrarSelloDelUsuario(user.sello || "");
    }
    if (toggle) {
      const user = state.users.find((item) => item.id === toggle.dataset.toggleUser);
      if (!user || user.id === "u-admin") return;
      const previous = user.active;
      user.active = !user.active;
      saveUserApi(user).catch((error) => {
        user.active = previous;
        uiAlert(error.message);
        render();
      });
      if (!API_ENABLED) saveState();
      render();
    }
  });
  $("#staffPaymentForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.dataset.saving === "1") return;
    const submitButton = form.querySelector('button[type="submit"]');
    const previousText = submitButton?.textContent || "Guardar pago";
    form.dataset.saving = "1";
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Guardando...";
    }
    const data = formData(form);
    const amount = Number(data.amount || 0);
    if (!data.person.trim() || !data.detail.trim() || amount <= 0) {
      uiAlert("Completa la persona, el detalle y un monto mayor a cero.");
      delete form.dataset.saving;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = previousText;
      }
      return;
    }
    /* Corregir no es volver a pagar: si el formulario trae un id, se reescribe
       ese pago en vez de crear otro. */
    const editandoId = String(data.id || "").trim();
    const anterior = editandoId ? state.expenses.find((item) => item.id === editandoId) : null;
    if (editandoId && (!anterior || !sePuedeEditarPagoDePersonal(anterior))) {
      uiAlert(anterior
        ? `Ese pago ya tiene más de ${DIAS_PARA_EDITAR_PAGO} días registrado y solo el administrador puede corregirlo.`
        : "Ese pago ya no está en la lista.");
      delete form.dataset.saving;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = previousText;
      }
      return;
    }
    const normalizedPerson = data.person.trim().toUpperCase();
    const normalizedDetail = data.detail.trim().toUpperCase();
    // al corregir, el propio pago no cuenta como duplicado de si mismo
    const duplicate = state.expenses.find((expense) =>
      expense.id !== editandoId &&
      expense.category === "PERSONAL_TERCERO" &&
      expense.date === (data.date || todayISO()) &&
      String(expense.person || "").toUpperCase() === normalizedPerson &&
      String(expense.detail || "").toUpperCase() === normalizedDetail &&
      String(expense.method || "").toUpperCase() === String(data.method || "").toUpperCase() &&
      cents(expense.amount) === cents(amount)
    );
    if (duplicate && !(await uiConfirm("Ya existe un pago igual registrado en esa fecha. ¿Deseas guardarlo nuevamente?"))) {
      delete form.dataset.saving;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = previousText;
      }
      return;
    }
    const expense = {
      ...(anterior || {}),
      id: editandoId || uid("staff"),
      date: data.date || todayISO(),
      person: normalizedPerson,
      type: data.type || "OTRO",
      detail: data.detail.trim(),
      amount,
      method: data.method,
      source: "CAJA_GENERAL",
      category: "PERSONAL_TERCERO",
      receipt: "Pago personal / tercero"
    };
    try {
      await saveExpenseApi(expense);
    } catch (error) {
      uiAlert(error.message);
      delete form.dataset.saving;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = previousText;
      }
      return;
    }
    if (anterior) {
      Object.assign(anterior, expense);
      addLocalAuditEvent("PAGO_PERSONAL_CORREGIDO", `Corrigió el pago a ${expense.person}: ${expense.detail}`, "");
    } else {
      state.expenses.push(expense);
    }
    salirDeLaEdicionDelPago();
    delete form.dataset.saving;
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = previousText;
    }
    if (!API_ENABLED) saveState();
    render();
  });
  $("#exportGeneralBtn").addEventListener("click", () => {
    const rows = generalSummaryDates().slice().reverse().map((date) => ({
      fecha: date,
      ingresos: incomeForDate(date),
      egresos_operativos: dailyExpenseTotal(date),
      egresos_caja_general: dailyGeneralExpenseTotal(date),
      aportes_utilidad: state.expenses.filter((expense) => expense.date === date && isUtilityContribution(expense)).reduce((sum, expense) => sum + Number(expense.amount || 0), 0),
      compras_utilidad: state.expenses.filter((expense) => expense.date === date && isUtilityPurchase(expense)).reduce((sum, expense) => sum + Number(expense.amount || 0), 0),
      neto: incomeForDate(date) - dailyExpenseTotal(date) - dailyGeneralExpenseTotal(date) - utilityContributionTotalForDate(date)
    }));
    exportCsv("caja-general.csv", rows);
  });
  $("#openCashPeriodBtn")?.addEventListener("click", openCashPeriodDialog);
  const applyCashTitleMonth = (event) => {
    if (event.target.value) openCashPeriodForMonth(event.target.value);
  };
  $("#cashTitleMonthPicker")?.addEventListener("input", applyCashTitleMonth);
  $("#cashTitleMonthPicker")?.addEventListener("change", applyCashTitleMonth);
  const applyCashTitleRange = () => {
    const from = $("#cashTitleFrom")?.value;
    const to = $("#cashTitleTo")?.value;
    if (from && to) openCashPeriodForDateRange(from, to);
  };
  $("#cashTitleFrom")?.addEventListener("change", applyCashTitleRange);
  $("#cashTitleTo")?.addEventListener("change", applyCashTitleRange);
  /* Los dos campos son la misma cuenta vista al reves: el banco puede informar
     el deposito o la comision, y se escriba el que se escriba el otro sale
     solo, para no obligar a sacar la resta a mano. */
  const sincronizarComision = (origen) => {
    const form = $("#cardFeeForm");
    if (!form) return;
    const month = form.month.value || "";
    const neto = cardChargedForMonth(month) - cardFeeTotalForMonth(month);
    if (origen === "deposited") {
      const depositado = form.deposited.value;
      form.fee.value = depositado === "" ? "" : Math.max(0, neto - Number(depositado || 0)).toFixed(2);
    } else {
      const comision = form.fee.value;
      form.deposited.value = comision === "" ? "" : Math.max(0, neto - Number(comision || 0)).toFixed(2);
    }
  };
  $('#cardFeeForm [name="deposited"]')?.addEventListener("input", () => sincronizarComision("deposited"));
  $('#cardFeeForm [name="fee"]')?.addEventListener("input", () => sincronizarComision("fee"));
  $('#cardFeeForm [name="month"]')?.addEventListener("change", () => {
    const form = $("#cardFeeForm");
    form.deposited.value = "";
    form.fee.value = "";
    renderCardFees();
  });

  $("#cardFeeForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isAdmin()) {
      uiAlert("Solo el administrador puede registrar comisiones de tarjeta.");
      return;
    }
    const form = event.currentTarget;
    const month = form.month.value || "";
    if (!month) {
      uiAlert("Elige el mes que quieres cuadrar.");
      return;
    }
    const comision = Number(form.fee.value || 0);
    if (comision <= 0) {
      uiAlert("Pon lo que depositó el banco, o la comisión directamente, para calcular la diferencia.");
      return;
    }
    const cobrado = cardChargedForMonth(month);
    const neto = cobrado - cardFeeTotalForMonth(month);
    const centimos = (valor) => Math.round(Number(valor || 0) * 100);
    if (centimos(comision) > centimos(neto)) {
      uiAlert(`La comisión de ${money(comision)} supera lo que queda por cuadrar de ${monthLabel(month)}, que es ${money(neto)}.`);
      return;
    }
    const depositado = neto - comision;
    if (!(await uiConfirm(
      `Cuadrar ${monthLabel(month)}:\n\n` +
      `  Cobrado con tarjeta: ${money(cobrado)}\n` +
      `  Comisión del banco: ${money(comision)}\n` +
      `  Queda en tarjeta: ${money(depositado)}\n\n` +
      `Se registra la comisión como egreso del ${formatDate(cardFeeDateForMonth(month))}.`
    ))) return;

    const expense = {
      id: uid("exp"),
      date: cardFeeDateForMonth(month),
      detail: `Comisión de tarjeta ${monthLabel(month)}`,
      amount: comision,
      method: "TARJETA",
      source: "CAJA_GENERAL",
      category: "COMISION_TARJETA",
      receipt: ""
    };
    try {
      await saveExpenseApi(expense);
    } catch (error) {
      uiAlert(error.message);
      return;
    }
    state.expenses.push(expense);
    if (!API_ENABLED) saveState();
    form.deposited.value = "";
    form.fee.value = "";
    render();
  });

  $("#cardFeeTable")?.addEventListener("click", async (event) => {
    const boton = event.target.closest("[data-delete-card-fee]");
    if (!boton || !isAdmin()) return;
    const mes = boton.dataset.deleteCardFee;
    const comisiones = cardFeesForMonth(mes);
    if (!comisiones.length) return;
    if (!(await uiConfirm(`¿Eliminar la comisión de ${monthLabel(mes)} por ${money(cardFeeTotalForMonth(mes))}? El saldo de tarjeta vuelve a subir.`))) return;
    for (const expense of comisiones) {
      try {
        await deleteExpenseApi(expense.id);
      } catch (error) {
        uiAlert(error.message);
        return;
      }
      state.expenses = state.expenses.filter((item) => item.id !== expense.id);
    }
    if (!API_ENABLED) saveState();
    render();
  });

  $("#exportCardFeeBtn")?.addEventListener("click", () => {
    const meses = [...new Set(state.expenses.filter(isCardFee).map(cardFeeMonth))]
      .filter(Boolean)
      .sort()
      .reverse();
    exportCsv("comisiones-tarjeta.csv", meses.map((mes) => {
      const comision = cardFeeTotalForMonth(mes);
      const cobrado = cardChargedForMonth(mes);
      return {
        mes,
        cobrado_por_tarjeta: cobrado,
        comision: -comision,
        depositado: cobrado - comision,
        porcentaje: cobrado > 0 ? Number((comision / cobrado * 100).toFixed(2)) : 0
      };
    }));
  });

  $("#exportUtilityBtn")?.addEventListener("click", () => {
    exportCsv("movimientos-utilidad.csv", utilityMovements().map((item) => ({
      fecha: item.date,
      movimiento: isUtilityPurchase(item) ? "COMPRA" : "APORTE",
      metodo: item.method,
      monto: isUtilityPurchase(item) ? -Number(item.amount || 0) : Number(item.amount || 0),
      detalle: item.detail,
      comprobante: item.receipt || ""
    })));
  });
  $("#generalSummaryFrom")?.addEventListener("change", renderGeneralCash);
  $("#generalSummaryTo")?.addEventListener("change", renderGeneralCash);
  $("#exportReceiptsBtn")?.addEventListener("click", () => {
    exportCsv("comprobantes-internos.csv", state.electronicReceipts.map((receipt) => ({
      fecha: receipt.issueDate,
      tipo: receipt.type,
      serie: receipt.series,
      numero: receipt.number,
      comprobante: receiptFullNumber(receipt),
      cliente_documento: receipt.customerDoc,
      cliente_nombre: receipt.customerName,
      descripcion: receipt.description,
      condicion: receipt.taxCondition,
      igv: receipt.igv,
      total: receipt.total,
      estado: receipt.status,
      estado_sunat: receipt.sunatEstado || "",
      respuesta_sunat: receipt.sunatDescripcion || ""
    })));
  });
  $("#refreshReceiptsBtn")?.addEventListener("click", async () => {
    try {
      await refreshElectronicReceiptsApi();
      await refreshSunatStatus();
    } catch (error) {
      uiAlert(error.message);
    }
    renderElectronicReceipts();
  });
  $("#sendSunatSummaryBtn")?.addEventListener("click", enviarResumenDiarioDeBoletas);
  $("#checkSunatSummaryBtn")?.addEventListener("click", revisarResumenesSunat);
  /* Al cambiar el ancho de la ventana cambia el espacio de cada tarjeta, asi
     que las cifras se vuelven a medir. */
  let recalculoDeCifras = null;
  window.addEventListener("resize", () => {
    clearTimeout(recalculoDeCifras);
    recalculoDeCifras = setTimeout(ajustarCifrasDeSaldo, 120);
  });

  $("#staffPaymentMonth")?.addEventListener("change", (event) => {
    /* Marcar que la eleccion es suya: sin esto, cada refresco volveria al mes
       mas reciente y le quitaria de la vista el mes que esta mirando. */
    event.currentTarget.dataset.tocado = "1";
    renderStaffPayments();
  });
  $("#exportStaffPaymentsBtn").addEventListener("click", () => {
    const mes = selectedStaffPaymentMonth();
    const nombre = mes ? `pagos-personal-terceros-${mes}.csv` : "pagos-personal-terceros.csv";
    exportCsv(nombre, staffPaymentsForSelectedMonth().map((payment) => ({
      fecha: payment.date,
      persona: payment.person,
      tipo: payment.type,
      metodo: payment.method,
      origen: payment.source,
      monto: -Number(payment.amount || 0),
      detalle: payment.detail
    })));
  });
  $("#exportCampaignBtn").addEventListener("click", () => exportCsv("campanas.csv", state.patients.map((patient) => ({ nombre: patient.name, telefono: patient.phone, estado: patientStatus(patient), saldo: patientDebt(patient.id) }))));

  $("#exportPromoBtn")?.addEventListener("click", async () => {
    let promociones = [];
    try {
      promociones = (await apiFetch("/api/patients-to-call")).promotions || [];
    } catch (error) {
      return uiAlert(error.message);
    }
    const filas = promociones.map((fila) => ({
      segmento: fila.segmento,
      meses_sin_venir: fila.meses,
      paciente: fila.name,
      celular: fila.phone,
      dni: fila.dni,
      tratamiento: fila.mainTreatment || "",
      ultima_atencion: fila.ultimaAtencion || "",
      doctor: fila.doctor || "",
      saldo: patientDebt(fila.id),
      tiene_deuda: patientDebt(fila.id) > 0 ? "SI" : "NO",
    }));
    if (!filas.length) {
      uiAlert("No hay pacientes inactivos para promocionar.");
      return;
    }
    exportCsv(`promociones-inactivos-${todayISO()}.csv`, filas);
  });
  $("#exportAgendaDayBtn").addEventListener("click", exportAgendaDay);
  $("#exportAgendaFutureBtn").addEventListener("click", exportFutureAgenda);
  $("#exportRemindersBtn").addEventListener("click", () => exportCsv("recordatorios.csv", state.appointments.filter((appointment) => appointment.date >= todayISO()).map((appointment) => ({ fecha: appointment.date, hora: appointment.time, paciente: patientById(appointment.patientId)?.name, telefono: patientById(appointment.patientId)?.phone, servicio: appointment.service, doctor: appointment.doctor, estado: appointment.status }))));
  $("#exportReportsBtn").addEventListener("click", () => {
    const month = $("#reportMonth").value || todayISO().slice(0, 7);
    const metrics = reportMetrics(month);
    const rows = [
      { seccion: "RESUMEN", indicador: "Ingresos", mes: month, monto: metrics.income },
      { seccion: "RESUMEN", indicador: "Gastos compras", mes: month, monto: -metrics.purchaseExpenses },
      { seccion: "RESUMEN", indicador: "Compras con utilidad", mes: month, monto: -metrics.utilityPurchases },
      { seccion: "RESUMEN", indicador: "Pagos a terceros", mes: month, monto: -metrics.staffExpenses },
      { seccion: "RESUMEN", indicador: "Pacientes nuevos", mes: month, cantidad: metrics.newPatients.length },
      { seccion: "RESUMEN", indicador: "Pacientes nuevos recepción", mes: month, cantidad: metrics.receptionNewPatients.length },
      { seccion: "RESUMEN", indicador: "Pacientes antiguos", mes: month, cantidad: metrics.oldPatients },
      { seccion: "RESUMEN", indicador: "Pacientes inactivos", mes: month, cantidad: metrics.inactivePatients },
      ...dailyIncomeBreakdownRows(month).map((row) => ({
        seccion: "INGRESOS POR DIA",
        fecha: row.date,
        bruto: row.gross,
        efectivo: row.cash,
        yape: row.yape,
        plin: row.plin,
        transferencia: row.transfer,
        tarjeta: row.card,
        egresos_operativos: row.operationalExpenses,
        egresos_operativos_efectivo: row.operationalExpenseMethods.cash,
        egresos_operativos_yape: row.operationalExpenseMethods.yape,
        egresos_operativos_plin: row.operationalExpenseMethods.plin,
        egresos_operativos_transferencia: row.operationalExpenseMethods.transfer,
        egresos_operativos_tarjeta: row.operationalExpenseMethods.card,
        egresos_caja_general: row.generalExpenses,
        egresos_caja_general_efectivo: row.generalExpenseMethods.cash,
        egresos_caja_general_yape: row.generalExpenseMethods.yape,
        egresos_caja_general_plin: row.generalExpenseMethods.plin,
        egresos_caja_general_transferencia: row.generalExpenseMethods.transfer,
        egresos_caja_general_tarjeta: row.generalExpenseMethods.card,
        a_utilidad: row.utilityTransfer,
        neto: row.net
      })),
      ...monthlyCareData(month).map((item) => ({ seccion: "ATENCIONES_MENSUALES", mes: item.month, cantidad: item.count })),
      ...metrics.ageGroups.map((item) => ({ seccion: "EDAD", grupo: item.group, mes: month, cantidad: item.count })),
      ...state.config.doctors.map((doctor) => ({
        seccion: "DOCTOR",
        doctor,
        pacientes_asignados: state.patients.filter((patient) => patient.doctor === doctor).length,
        pacientes_nuevos_mes: metrics.newPatients.filter((patient) => patient.doctor === doctor).length,
        citas_mes: metrics.appointments.filter((appointment) => appointment.doctor === doctor).length,
        atendidas_mes: metrics.appointments.filter((appointment) => appointment.doctor === doctor && appointment.status === "ATENDIDA").length
      })),
      ...metrics.appointments.map((appointment) => ({
        seccion: "CITA",
        fecha: appointment.date,
        hora: appointment.time,
        paciente: patientById(appointment.patientId)?.name,
        servicio: appointment.service,
        doctor: appointment.doctor,
        estado: appointment.status
      }))
    ];
    exportCsv("reporte-mensual.csv", rows);
  });
  $("#exportDailyIncomeBreakdownBtn")?.addEventListener("click", () => {
    const month = $("#reportMonth").value || todayISO().slice(0, 7);
    const rows = dailyIncomeBreakdownRows(month).map((row) => ({
      fecha: row.date,
      bruto: row.gross,
      efectivo: row.cash,
      yape: row.yape,
      plin: row.plin,
      transferencia: row.transfer,
      tarjeta: row.card,
      egresos_operativos: row.operationalExpenses,
      egresos_operativos_efectivo: row.operationalExpenseMethods.cash,
      egresos_operativos_yape: row.operationalExpenseMethods.yape,
      egresos_operativos_plin: row.operationalExpenseMethods.plin,
      egresos_operativos_transferencia: row.operationalExpenseMethods.transfer,
      egresos_operativos_tarjeta: row.operationalExpenseMethods.card,
      egresos_caja_general: row.generalExpenses,
      egresos_caja_general_efectivo: row.generalExpenseMethods.cash,
      egresos_caja_general_yape: row.generalExpenseMethods.yape,
      egresos_caja_general_plin: row.generalExpenseMethods.plin,
      egresos_caja_general_transferencia: row.generalExpenseMethods.transfer,
      egresos_caja_general_tarjeta: row.generalExpenseMethods.card,
      a_utilidad: row.utilityTransfer,
      neto: row.net
    }));
    exportCsv(`ingresos-por-dia-${month}.csv`, rows);
  });
}

function init() {
  if (API_ENABLED && apiSessionExpired()) clearApiSession();
  $("#agendaDate").value = todayISO();
  $('#paymentForm input[name="date"]').value = operatingDate();
  $('#historyForm input[name="date"]').value = todayISO();
  $('#staffPaymentForm input[name="date"]').value = todayISO();
  $('#utilityForm input[name="date"]').value = todayISO();
  /* Las comisiones se cuadran cuando el banco ya informo el mes completo, o sea
     sobre el mes pasado. */
  const campoMesComision = $('#cardFeeForm input[name="month"]');
  if (campoMesComision && !campoMesComision.value) {
    campoMesComision.value = previousMonth(todayISO().slice(0, 7));
  }
  $("#reportMonth").value = todayISO().slice(0, 7);
  $("#compareMonth").value = previousMonth($("#reportMonth").value);
  bindEvents();
  setupApiAutoRefresh();
  render();
  if (API_ENABLED && apiToken) loadFromApi();
}

if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}

try {
  init();
} catch (error) {
  console.error(error);
  document.body.classList.add("locked");
  const message = $("#loginMessage");
  if (message) message.textContent = "No se pudo cargar la pantalla. Actualiza la página o borra cache si el problema continua.";
}

/* ---- Bloqueo por inactividad ---------------------------------------------
   Igual que en el dental de EmpresaFacil: se apunta la hora del ultimo uso
   real y, pasados los minutos de Configuracion, se pide usuario y clave otra
   vez. La marca vive en localStorage para sobrevivir recargas y compartirse
   entre pestanas abiertas. */
const CLAVE_ULTIMO_USO = `${STORAGE_KEY}-ultimo-uso`;

function minutosDeBloqueo() {
  const minutos = Number(state?.config?.lockAfterMinutes || 0);
  return Number.isFinite(minutos) && minutos > 0 ? minutos : 0;
}

function marcarUso() {
  if (!currentUserId) return;
  try { localStorage.setItem(CLAVE_ULTIMO_USO, String(Date.now())); } catch {}
}

function ultimoUso() {
  const marca = Number(localStorage.getItem(CLAVE_ULTIMO_USO));
  return Number.isFinite(marca) && marca > 0 ? marca : 0;
}

function sesionVencidaPorInactividad() {
  const minutos = minutosDeBloqueo();
  if (!minutos || !currentUserId) return false;
  const marca = ultimoUso();
  // sin marca previa no se cierra: cerrar aqui sacaria a quien esta trabajando
  if (!marca) return false;
  return Date.now() - marca > minutos * 60000;
}

function bloquearPorInactividad() {
  const minutos = minutosDeBloqueo();
  if (API_ENABLED && apiToken) {
    apiFetch("/api/logout", { method: "POST", body: "{}" }).catch(() => {});
  }
  clearApiSession();
  currentUserId = "";
  localStorage.removeItem(`${STORAGE_KEY}-current-user`);
  try { localStorage.removeItem(CLAVE_ULTIMO_USO); } catch {}
  render();
  const aviso = $("#loginMessage");
  // se dice el motivo: si no, la pantalla de ingreso aparece de la nada
  if (aviso) aviso.textContent = `Se cerró la sesión tras ${minutos >= 60 ? `${minutos / 60} h` : `${minutos} min`} sin uso. Ingresa de nuevo.`;
}

function revisarInactividad() {
  if (sesionVencidaPorInactividad()) bloquearPorInactividad();
}

(function vigilarInactividad() {
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((senal) => {
    document.addEventListener(senal, marcarUso, { passive: true, capture: true });
  });
  // al volver a la pestana se revisa de inmediato: con el equipo suspendido
  // el temporizador no corre
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") revisarInactividad();
  });
  setInterval(revisarInactividad, 30000);
  setTimeout(revisarInactividad, 1500);
})();

/* Cada equipo sigue con el codigo que cargo al abrir hasta que alguien
   recargue, y un equipo que queda abierto todo el dia se pasaba semanas con
   la version vieja. Lo guardado si viaja al momento; esto es solo para el
   codigo. Cada cinco minutos se mira la etiqueta de version de app.js en la
   pagina publicada: si cambio, se avisa con una pastilla abajo y, cuando nadie
   ha tocado el equipo en tres minutos y no hay nada a medio escribir, se
   recarga solo. Lo pidio el usuario el 2026-10-28. Igual que en el dental de
   EmpresaFacil (js/version.js). */
(function vigilarVersionNueva() {
  if (location.protocol !== "https:") return;
  const REVISION_MS = 5 * 60 * 1000;
  const QUIETO_MS = 3 * 60 * 1000;
  const PATRON = /app\.js\?v=([^"'&\s]+)/;
  let ultimoToque = Date.now();
  let pastilla = null;

  function versionCargada() {
    const script = [...document.scripts].find((item) => PATRON.test(item.src));
    return script ? script.src.match(PATRON)[1] : "";
  }

  async function versionPublicada() {
    const respuesta = await fetch(location.pathname, { cache: "no-store" });
    if (!respuesta.ok) return "";
    const encontrada = (await respuesta.text()).match(PATRON);
    return encontrada ? encontrada[1] : "";
  }

  /* Un campo de texto a la vista con algo escrito, o una ventana abierta: hay
     trabajo a medio hacer y recargar lo perderia. Se espera. */
  function algoAMedioEscribir() {
    if (document.querySelector("dialog[open]")) return true;
    return [...document.querySelectorAll("input, textarea")].some((campo) => {
      if (campo.disabled || campo.readOnly || !campo.offsetParent) return false;
      if (campo.tagName === "INPUT" && !["text", "tel", "email", "search", "password"].includes(campo.type)) return false;
      return campo.value !== "" && campo.value !== campo.defaultValue;
    });
  }

  /* Como una alerta: la linea sale arriba unos segundos y se va sola. Si no
     se actualizo, vuelve a asomar en la siguiente revision. Lo pidio el
     usuario el 2026-10-29: que no se quede ahi. */
  const AVISO_MS = 10000;
  let hayVersionNueva = false;
  let temporizadorDelAviso = null;

  function ocultarAviso() {
    if (!pastilla) return;
    const aviso = pastilla;
    pastilla = null;
    aviso.classList.add("se-va");
    setTimeout(() => aviso.remove(), 350);
  }

  function mostrarAviso() {
    hayVersionNueva = true;
    if (pastilla) return;
    pastilla = document.createElement("div");
    pastilla.className = "version-nueva";
    pastilla.setAttribute("role", "status");
    pastilla.innerHTML = '<span>Versión nueva disponible</span><button type="button">Actualizar</button>';
    pastilla.querySelector("button").addEventListener("click", () => location.reload());
    document.body.appendChild(pastilla);
    clearTimeout(temporizadorDelAviso);
    temporizadorDelAviso = setTimeout(ocultarAviso, AVISO_MS);
  }

  async function revisar() {
    if (document.visibilityState !== "visible") return;
    const actual = versionCargada();
    if (!actual) return;
    let publicada = "";
    try { publicada = await versionPublicada(); } catch { return; }
    if (publicada && publicada !== actual) mostrarAviso();
  }

  function quizaRecargar() {
    if (!hayVersionNueva) return;
    if (Date.now() - ultimoToque < QUIETO_MS) return;
    if (algoAMedioEscribir()) return;
    location.reload();
  }

  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((senal) => {
    document.addEventListener(senal, () => { ultimoToque = Date.now(); }, { passive: true, capture: true });
  });
  setInterval(revisar, REVISION_MS);
  setInterval(quizaRecargar, 30000);
  // al volver a la pestana se revisa de inmediato: suspendido, el reloj no corre
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") revisar();
  });
})();
