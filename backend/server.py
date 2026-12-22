from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from datetime import date, datetime, timedelta
from pathlib import Path
from urllib.parse import parse_qs, quote, urlparse
import urllib.error
import urllib.request
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import socket
import sqlite3
import threading
import time
import uuid

import drive as google_drive
import recordatorios
from sunat import config as sunat_config
from sunat import emision as sunat_emision

try:
    from zoneinfo import ZoneInfo
except ImportError:
    ZoneInfo = None

try:
    import psycopg
    from psycopg.rows import dict_row
except ImportError:
    psycopg = None
    dict_row = None

try:
    from psycopg_pool import ConnectionPool
except ImportError:
    ConnectionPool = None


ROOT = Path(__file__).resolve().parents[1]
DB_DIR = Path(os.environ.get("DATA_DIR", ROOT / "database"))
DB_PATH = DB_DIR / "dental.sqlite3"
SCHEMA_PATH = ROOT / "backend" / "schema.sql"
SESSION_SECONDS = int(os.environ.get("SESSION_SECONDS", 60 * 60 * 4))
DOCTOR_SESSION_SECONDS = int(os.environ.get("DOCTOR_SESSION_SECONDS", 60 * 60 * 12))
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
USE_POSTGRES = bool(DATABASE_URL)
TOKEN_SECRET = os.environ.get("TOKEN_SECRET") or os.environ.get("ADMIN_PASSWORD", "cm-odontologia-local-secret")
# La consulta de DNI y RUC se le compra a un proveedor y el proveedor cambia:
# ya se cambio una vez. Por eso las variables no llevan su nombre.
DOC_LOOKUP_KEY = os.environ.get("DOC_LOOKUP_KEY", "").strip()
DOC_LOOKUP_BASE_URL = os.environ.get("DOC_LOOKUP_BASE_URL", "").strip().rstrip("/")
DOC_LOOKUP_DNI_URL = os.environ.get("DOC_LOOKUP_DNI_URL", "").strip()
DOC_LOOKUP_RUC_URL = os.environ.get("DOC_LOOKUP_RUC_URL", "").strip()
# El proveedor de respaldo. El 2026-11-13 el proveedor del consultorio paso el
# dia lento -respondia bien, pero en 20 segundos o mas- y aqui se cortaba a los
# 12 con un "No se pudo contactar". Si hay clave de respaldo, cuando el
# proveedor propio no responde a tiempo, falla o se queda sin cupo, se le
# pregunta a este otro y recepcion recibe los datos igual. En cuanto el propio
# vuelve a contestar bien se usa el propio: cada consulta empieza por el.
# Se activa cargando DOC_LOOKUP_RESPALDO_KEY en Render; por defecto es DevEx.
DOC_LOOKUP_RESPALDO_KEY = os.environ.get("DOC_LOOKUP_RESPALDO_KEY", "").strip()
DOC_LOOKUP_RESPALDO_DNI_URL = os.environ.get("DOC_LOOKUP_RESPALDO_DNI_URL", "").strip() or "https://tools.devex.pe/api/v1/person/{numero}"
DOC_LOOKUP_RESPALDO_RUC_URL = os.environ.get("DOC_LOOKUP_RESPALDO_RUC_URL", "").strip() or "https://tools.devex.pe/api/v1/company/{numero}"

sessions = {}


# Cuantos dias se puede corregir un pago de personal o terceros. Pasados esos
# dias la caja de ese periodo ya se reviso; solo el administrador la reabre.
DIAS_PARA_EDITAR_PAGO = 4


def dias_desde(fecha_iso):
    """Dias cumplidos entre esa fecha y hoy. Vive aqui arriba a proposito: en
    do_POST el nombre date se usa como variable local y tapa al del modulo."""
    try:
        return (date.fromisoformat(today_lima()) - date.fromisoformat(str(fecha_iso)[:10])).days
    except ValueError:
        return None


def now_id(prefix):
    return f"{prefix}-{uuid.uuid4().hex[:12]}"


# el paciente de sistema de las ventas de mostrador (2026-11-08)
PACIENTE_MOSTRADOR = "mostrador"


def today_lima():
    if ZoneInfo:
        return datetime.now(ZoneInfo("America/Lima")).date().isoformat()
    return date.today().isoformat()


def now_lima():
    """La hora del consultorio. Sin la zona horaria el servidor de Render
    responde en UTC y la historia se abriria cinco horas despues."""
    if ZoneInfo:
        return datetime.now(ZoneInfo("America/Lima"))
    return datetime.now()


def add_days_iso(value, days):
    try:
        return date.fromordinal(date.fromisoformat(value).toordinal() + days).isoformat()
    except Exception:
        return value


def normalize_role(role):
    value = str(role or "").strip().upper()
    aliases = {
        "ADMINISTRADOR": "ADMIN",
        "RECEPCIONISTA": "RECEPCION",
        "RECEPCIÓN": "RECEPCION",
        "RECEPCION": "RECEPCION",
        "DOCTORA": "DOCTOR",
        "DOCTOR TRABAJADOR": "DOCTOR_TRABAJADOR",
        "DOCTORA TRABAJADORA": "DOCTOR_TRABAJADOR",
        "DOCTOR_TRABAJADOR": "DOCTOR_TRABAJADOR",
        "TRABAJADOR / CAJA": "DOCTOR_TRABAJADOR",
        "DOCTOR_ATENCION": "DOCTOR_ATENCION",
    }
    return aliases.get(value, value)


def validate_patient_payload(data):
    errors = []
    dni = str(data.get("dni") or "").strip()
    phone = str(data.get("phone") or "").strip()
    name = re.sub(r"\s+", " ", str(data.get("name") or "").strip())
    birth_date = str(data.get("birthDate") or data.get("birth_date") or "").strip()
    if not re.fullmatch(r"\d{8}", dni):
        errors.append("El DNI debe tener exactamente 8 digitos.")
    if not re.fullmatch(r"9\d{8}", phone):
        errors.append("El celular debe tener 9 digitos y empezar con 9.")
    if len([part for part in name.split(" ") if part]) < 2:
        errors.append("Ingresa nombres y apellidos completos del paciente.")
    if not re.fullmatch(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+", name):
        errors.append("El nombre solo debe contener letras y espacios.")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", birth_date):
        errors.append("Ingresa una fecha de nacimiento valida.")
    else:
        try:
            parsed_birth = datetime.strptime(birth_date, "%Y-%m-%d").date()
            today = date.today()
            age = today.year - parsed_birth.year - ((today.month, today.day) < (parsed_birth.month, parsed_birth.day))
            if parsed_birth > today:
                errors.append("La fecha de nacimiento no puede ser futura.")
            elif age > 120:
                errors.append("La fecha de nacimiento no parece correcta. Verifica el anio.")
        except ValueError:
            errors.append("Ingresa una fecha de nacimiento valida.")
    return errors, {"dni": dni, "phone": phone, "name": name.upper(), "birthDate": birth_date}


def make_token(user_id, expires=None):
    expires = int(expires or time.time() + SESSION_SECONDS)
    payload = f"{user_id}:{expires}"
    signature = hmac.new(TOKEN_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return base64.urlsafe_b64encode(f"{payload}:{signature}".encode("utf-8")).decode("ascii")


def read_token(token):
    try:
        decoded = base64.urlsafe_b64decode(token.encode("ascii")).decode("utf-8")
        user_id, expires, signature = decoded.rsplit(":", 2)
        payload = f"{user_id}:{expires}"
        expected = hmac.new(TOKEN_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected) or int(expires) < time.time():
            return None
        return user_id
    except Exception:
        return None


def session_seconds_for_role(role, remember_device=False):
    role = normalize_role(role)
    if remember_device and role in {"DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR"}:
        return max(SESSION_SECONDS, DOCTOR_SESSION_SECONDS)
    return SESSION_SECONDS


class CompatConnection:
    def __init__(self, conn, postgres=False, release_cm=None):
        self.conn = conn
        self.postgres = postgres
        self._release_cm = release_cm

    def __enter__(self):
        if self._release_cm is not None:
            self.conn = self._release_cm.__enter__()
        else:
            self.conn.__enter__()
        return self

    def __exit__(self, exc_type, exc, tb):
        if self._release_cm is not None:
            return self._release_cm.__exit__(exc_type, exc, tb)
        return self.conn.__exit__(exc_type, exc, tb)

    def execute(self, sql, params=None):
        if self.postgres:
            sql = sql.replace("?", "%s")
        return self.conn.execute(sql, params or ())

    def executescript(self, script):
        if not self.postgres:
            return self.conn.executescript(script)
        statements = [statement.strip() for statement in script.split(";") if statement.strip()]
        for statement in statements:
            if statement.upper().startswith("PRAGMA "):
                continue
            self.execute(statement)


_pg_pool = None
_pg_pool_lock = threading.Lock()


def get_pg_pool():
    global _pg_pool
    if _pg_pool is None:
        with _pg_pool_lock:
            if _pg_pool is None:
                if ConnectionPool is None:
                    raise RuntimeError("Instala psycopg-pool para usar DATABASE_URL con PostgreSQL.")
                _pg_pool = ConnectionPool(
                    DATABASE_URL,
                    min_size=1,
                    max_size=10,
                    kwargs={"row_factory": dict_row},
                    open=True,
                    check=ConnectionPool.check_connection,
                    max_idle=120,
                )
    return _pg_pool


def db():
    if USE_POSTGRES:
        if psycopg is None:
            raise RuntimeError("Instala psycopg para usar DATABASE_URL con PostgreSQL.")
        pool = get_pg_pool()
        return CompatConnection(None, postgres=True, release_cm=pool.connection())
    DB_DIR.mkdir(exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return CompatConnection(conn)


def hash_password(password, salt=None):
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 120000)
    return base64.b64encode(salt + digest).decode("ascii")


def verify_password(password, stored):
    try:
        raw = base64.b64decode(stored.encode("ascii"))
        salt, digest = raw[:16], raw[16:]
        test = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 120000)
        return hmac.compare_digest(digest, test)
    except Exception:
        return False


def row_to_dict(row):
    if isinstance(row, dict):
        return dict(row)
    return {key: row[key] for key in row.keys()}


def ensure_column(conn, table, column, definition):
    if conn.postgres:
        exists = conn.execute(
            "SELECT column_name FROM information_schema.columns WHERE table_name = ? AND column_name = ?",
            (table, column),
        ).fetchone()
    else:
        exists = any(row["name"] == column for row in conn.execute(f"PRAGMA table_info({table})").fetchall())
    if not exists:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")


# En que se fue cada egreso (materiales, laboratorio, local...). Son los
# mismos tipos del dental de EmpresaFacil; lo que no este en la lista no se
# guarda. Vacio quiere decir "sin clasificar".
TIPOS_DE_GASTO = {
    "MATERIALES", "LABORATORIO", "PERSONAL", "LOCAL", "SERVICIOS", "PUBLICIDAD",
    "IMPUESTOS", "RESIDUOS_SOLIDOS", "EQUIPOS", "OFICINA", "RETIRO",
}


def tipo_de_gasto_valido(valor):
    tipo = str(valor or "").strip().upper()
    return tipo if tipo in TIPOS_DE_GASTO else ""


def migrate_db(conn):
    ensure_column(conn, "proformas", "ficha", "TEXT")
    # el tipo de gasto del egreso («¿En que se fue?»); los de antes quedan vacios
    ensure_column(conn, "expenses", "tipo", "TEXT")
    # las firmas dibujadas en pantalla de la proforma (paciente y doctor), en JSON
    ensure_column(conn, "proformas", "firmas", "TEXT")
    ensure_column(conn, "patients", "birth_date", "TEXT")
    ensure_column(conn, "patients", "status", "TEXT NOT NULL DEFAULT 'NUEVO'")
    ensure_column(conn, "patients", "created_by_id", "TEXT")
    ensure_column(conn, "patients", "created_by_name", "TEXT")
    ensure_column(conn, "patients", "created_by_role", "TEXT")
    ensure_column(conn, "patients", "hide_from_reception_new", "INTEGER NOT NULL DEFAULT 0")
    # El presupuesto del paciente: el precio que el doctor dejo en cada linea,
    # el descuento y los tratamientos elegidos a mano. Va en JSON porque es una
    # propuesta, no un cobro: lo cobrado vive en payments.
    ensure_column(conn, "patients", "presupuesto", "TEXT")
    # La hora en que se abrio la historia: la hoja la pide al lado de la fecha.
    # El numero de colegiatura y el sello de cada profesional: salen bajo su
    # firma en la historia, en el consentimiento y en la proforma. Son de la
    # persona, no del consultorio: con varios doctores, cada hoja lleva el suyo.
    ensure_column(conn, "users", "cop", "TEXT")
    ensure_column(conn, "users", "sello", "TEXT")
    ensure_column(conn, "patients", "historia_hora", "TEXT")
    # Lo que pide el formato de historia clinica del Colegio y la nota no
    # guardaba: la enfermedad actual, los antecedentes, los signos vitales,
    # el pronostico y la firma del profesional.
    ensure_column(conn, "clinical_history", "current_illness", "TEXT")
    ensure_column(conn, "clinical_history", "illness_time", "TEXT")
    ensure_column(conn, "clinical_history", "symptoms", "TEXT")
    ensure_column(conn, "clinical_history", "biological_functions", "TEXT")
    ensure_column(conn, "clinical_history", "family_history", "TEXT")
    ensure_column(conn, "clinical_history", "personal_history", "TEXT")
    ensure_column(conn, "clinical_history", "blood_pressure", "TEXT")
    ensure_column(conn, "clinical_history", "pulse", "TEXT")
    ensure_column(conn, "clinical_history", "temperature", "TEXT")
    ensure_column(conn, "clinical_history", "heart_rate", "TEXT")
    ensure_column(conn, "clinical_history", "resp_rate", "TEXT")
    ensure_column(conn, "clinical_history", "oral_exam", "TEXT")
    ensure_column(conn, "clinical_history", "final_diagnosis", "TEXT")
    ensure_column(conn, "clinical_history", "work_plan", "TEXT")
    ensure_column(conn, "clinical_history", "prognosis", "TEXT")
    ensure_column(conn, "clinical_history", "recommendations", "TEXT")
    ensure_column(conn, "clinical_history", "follow_up", "TEXT")
    ensure_column(conn, "clinical_history", "professional", "TEXT")
    ensure_column(conn, "clinical_history", "firma", "TEXT")
    ensure_column(conn, "clinical_history", "firmada_por", "TEXT")
    ensure_column(conn, "clinical_history", "firmada_el", "TEXT")
    ensure_column(conn, "clinical_history", "discharged", "INTEGER NOT NULL DEFAULT 0")
    # Los datos que pide la historia clinica del Colegio: domicilio, el
    # representante del menor y los antecedentes. Antes se escribian a mano
    # en cada hoja; guardados aqui salen solos en todas.
    ensure_column(conn, "patients", "address", "TEXT")
    ensure_column(conn, "patients", "sexo", "TEXT")
    ensure_column(conn, "patients", "birth_place", "TEXT")
    ensure_column(conn, "patients", "origin", "TEXT")
    ensure_column(conn, "patients", "education", "TEXT")
    ensure_column(conn, "patients", "marital_status", "TEXT")
    ensure_column(conn, "patients", "occupation", "TEXT")
    ensure_column(conn, "patients", "travels", "TEXT")
    ensure_column(conn, "patients", "emergency_contact", "TEXT")
    ensure_column(conn, "patients", "chief_complaint", "TEXT")
    ensure_column(conn, "patients", "companion", "TEXT")
    ensure_column(conn, "patients", "allergies", "TEXT")
    ensure_column(conn, "patients", "medications", "TEXT")
    ensure_column(conn, "patients", "personal_history", "TEXT")
    ensure_column(conn, "patients", "family_history", "TEXT")
    ensure_column(conn, "patients", "current_illness", "TEXT")
    ensure_column(conn, "patients", "illness_time", "TEXT")
    ensure_column(conn, "patients", "symptoms", "TEXT")
    ensure_column(conn, "patients", "anamnesis", "TEXT")
    ensure_column(conn, "patients", "biological_functions", "TEXT")
    ensure_column(conn, "patients", "guardian_name", "TEXT")
    ensure_column(conn, "patients", "guardian_dni", "TEXT")
    ensure_column(conn, "patients", "guardian_relation", "TEXT")
    ensure_column(conn, "patients", "guardian_phone", "TEXT")
    ensure_column(conn, "patients", "guardian_address", "TEXT")
    # Resultado de la llamada de seguimiento. contact_snooze evita que el mismo
    # paciente reaparezca al dia siguiente cuando ya se le llamo y quedo en algo.
    ensure_column(conn, "patients", "contact_date", "TEXT")
    ensure_column(conn, "patients", "contact_result", "TEXT")
    ensure_column(conn, "patients", "contact_note", "TEXT")
    ensure_column(conn, "patients", "contact_snooze", "TEXT")
    ensure_column(conn, "patients", "contact_by", "TEXT")
    ensure_column(conn, "clinical_history", "credit_pending", "INTEGER NOT NULL DEFAULT 0")
    ensure_column(conn, "clinical_history", "credit_amount", "REAL NOT NULL DEFAULT 0")
    ensure_column(conn, "clinical_history", "credit_due_date", "TEXT")
    ensure_column(conn, "clinical_history", "credit_note", "TEXT")
    ensure_column(conn, "payments", "cash_amount", "REAL NOT NULL DEFAULT 0")
    ensure_column(conn, "payments", "yape_amount", "REAL NOT NULL DEFAULT 0")
    ensure_column(conn, "payments", "plin_amount", "REAL NOT NULL DEFAULT 0")
    ensure_column(conn, "payments", "card_amount", "REAL NOT NULL DEFAULT 0")
    ensure_column(conn, "payments", "transfer_amount", "REAL NOT NULL DEFAULT 0")
    ensure_column(conn, "payments", "appointment_id", "TEXT")
    ensure_column(conn, "payments", "product_total", "REAL NOT NULL DEFAULT 0")
    # receipt es donde la persona anota que se le hizo al paciente. Emitir el
    # comprobante escribia su numero encima y la nota desaparecia sin aviso,
    # asi que el numero pasa a tener su propia columna.
    ensure_column(conn, "payments", "comprobante", "TEXT")
    # Quien recibio el cobro. Se guarda para que la cuenta por cobrar pueda
    # decir de donde salio cada abono: esos cobros los hace recepcion y quien
    # no lo registro no tenia como saber si ese dinero entro.
    ensure_column(conn, "payments", "registered_by", "TEXT")
    # Quien atendio ese dia. Puede no ser el doctor asignado al paciente, y es
    # quien se lleva la comision de este cobro.
    ensure_column(conn, "payments", "attended_by", "TEXT")
    # Tratamiento con costo total que nace de la nota clinica. El dinero se
    # maneja en Pagos: cobros con treatment_id que entran a caja, y descuentos de
    # cada control (tipo DESCUENTO_TRATAMIENTO) que van en S/ 0 y llevan lo
    # descontado aparte, para que ninguna suma de caja los cuente.
    ensure_column(conn, "clinical_history", "plan_budget", "REAL NOT NULL DEFAULT 0")
    ensure_column(conn, "payments", "treatment_id", "TEXT")
    ensure_column(conn, "payments", "tipo", "TEXT")
    ensure_column(conn, "payments", "descontado", "REAL NOT NULL DEFAULT 0")
    # Servicios que el doctor escribe a mano al cobrar (una consulta, una
    # radiografia), con su precio. Entran a caja con el pago, pero no abonan a la
    # deuda ni al tratamiento que se cobra: por eso su total va aparte.
    ensure_column(conn, "payments", "servicios_extra", "TEXT")
    ensure_column(conn, "payments", "extras_total", "REAL NOT NULL DEFAULT 0")
    # Numero de historia clinica: se asigna la primera vez que se imprime.
    ensure_column(conn, "patients", "historia_numero", "INTEGER")
    ensure_column(conn, "patients", "historia_desde", "TEXT")
    mudar_numeros_de_comprobante(conn)
    ensure_column(conn, "appointments", "follow_up_status", "TEXT")
    ensure_column(conn, "appointments", "follow_up_comment", "TEXT")
    ensure_column(conn, "appointments", "new_appointment_id", "TEXT")
    ensure_column(conn, "appointments", "reminder_sent_at", "TEXT")
    ensure_column(conn, "appointments", "reminder_sent_by", "TEXT")
    # Que el paciente contesto el recordatorio. Va aparte del estado de la cita:
    # confirmar no es lo mismo que haber venido, y una cita confirmada sigue
    # RESERVADA hasta que se atiende.
    ensure_column(conn, "appointments", "confirmada", "INTEGER NOT NULL DEFAULT 0")
    # Lo que dejo el recordatorio automatico por WhatsApp: si salio, si llego y
    # que contesto el paciente, en JSON (ver recordatorios.py). Lo escribe el
    # servidor; guardar la cita desde la agenda no lo toca.
    ensure_column(conn, "appointments", "whatsapp", "TEXT")
    # Las hojas extra del paciente (las pidio Smart Medic en EmpresaFacil y se
    # pasaron a CM): la Hoja de evolucion escrita a mano y los datos de la
    # Ficha estomatologica van juntos en JSON en el paciente. La nota guarda su
    # hora y lo que se corrigio sobre la hoja de evolucion, sin tocar el motivo
    # ni el procedimiento originales.
    ensure_column(conn, "patients", "hojas", "TEXT")
    ensure_column(conn, "clinical_history", "evolucion", "TEXT")
    ensure_column(conn, "clinical_history", "cie10", "TEXT")
    ensure_column(conn, "clinical_history", "hora", "TEXT")
    ensure_column(conn, "clinical_history", "alta_paciente", "TEXT")
    # La nota que se saco de la Hoja de evolucion con su «x»: sigue en el
    # historial, con su cobro, y solo deja de salir en esa hoja.
    ensure_column(conn, "clinical_history", "fuera_de_evolucion", "TEXT")
    # La firma del cirujano dentista en el consentimiento, con su propia fecha.
    ensure_column(conn, "consentimientos", "firma_doctor", "TEXT")
    ensure_column(conn, "consentimientos", "fecha_doctor", "TEXT")
    ensure_column(conn, "consentimientos", "doctor_firmante", "TEXT")
    # La foto de la Ficha de datos va aparte: no viaja en el bootstrap, se pide
    # solo al abrir o imprimir la ficha.
    # La conexion con el Google Drive del consultorio (fotos y radiografias,
    # 2026-11-15): una sola fila, cifrada. Ver backend/drive.py.
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS google_drive (
          id TEXT PRIMARY KEY,
          datos TEXT NOT NULL,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS patient_photos (
          patient_id TEXT PRIMARY KEY,
          foto TEXT NOT NULL,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS electronic_receipts (
          id TEXT PRIMARY KEY,
          payment_id TEXT,
          patient_id TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('BOLETA', 'FACTURA')),
          series TEXT NOT NULL,
          number INTEGER NOT NULL,
          issue_date TEXT NOT NULL,
          customer_doc_type TEXT NOT NULL,
          customer_doc TEXT NOT NULL,
          customer_name TEXT NOT NULL,
          customer_address TEXT,
          description TEXT NOT NULL,
          quantity REAL NOT NULL DEFAULT 1,
          unit_value REAL NOT NULL DEFAULT 0,
          total REAL NOT NULL DEFAULT 0,
          tax_condition TEXT NOT NULL DEFAULT 'EXONERADO',
          igv REAL NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'BORRADOR',
          notes TEXT,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(type, series, number)
        )
        """
    )
    ensure_column(conn, "electronic_receipts", "customer_address", "TEXT")
    # Facturacion electronica ante SUNAT. Son columnas nuevas y vacias: mientras
    # no se configure, el comprobante se sigue registrando solo internamente.
    for columna in ["sunat_estado", "sunat_codigo", "sunat_descripcion", "sunat_ticket",
                    "sunat_xml", "sunat_cdr", "sunat_hash", "sunat_nombre",
                    "sunat_notas", "sunat_enviado_at"]:
        ensure_column(conn, "electronic_receipts", columna, "TEXT")
    # El correlativo lo lleva la base de datos y no el navegador: dos cobros a
    # la vez no pueden tomar el mismo numero, porque SUNAT rechaza duplicados.
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS sunat_correlativos (
          serie TEXT PRIMARY KEY,
          siguiente INTEGER NOT NULL DEFAULT 1
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS sunat_resumenes (
          id TEXT PRIMARY KEY,
          fecha_referencia TEXT NOT NULL,
          ticket TEXT,
          estado TEXT NOT NULL DEFAULT 'ENVIADO',
          codigo TEXT,
          descripcion TEXT,
          xml TEXT,
          cdr TEXT,
          comprobantes TEXT,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          revisado_at TEXT
        )
        """
    )
    # Hallazgos del odontograma segun la Norma Tecnica del MINSA, en JSON.
    # La columna condition se mantiene con un resumen legible para no romper
    # los registros anteriores ni los respaldos ya generados.
    ensure_column(conn, "odontogram", "findings", "TEXT")
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS inventory_products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          unit TEXT,
          price REAL NOT NULL DEFAULT 0,
          stock REAL NOT NULL DEFAULT 0,
          min_stock REAL NOT NULL DEFAULT 0,
          active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS inventory_movements (
          id TEXT PRIMARY KEY,
          product_id TEXT NOT NULL,
          date TEXT NOT NULL,
          type TEXT NOT NULL,
          quantity REAL NOT NULL DEFAULT 0,
          unit_price REAL NOT NULL DEFAULT 0,
          total REAL NOT NULL DEFAULT 0,
          detail TEXT,
          payment_id TEXT,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    corregir_metodo_de_compras_con_utilidad(conn)


ROLES_VALIDOS = ("ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION")


def ampliar_roles_de_usuarios(conn):
    """La tabla users nacio aceptando solo ADMIN, DOCTOR y RECEPCION, y por eso
    crear un Doctor trabajador fallaba con "Ese nombre de usuario ya existe".
    Aqui la regla pasa a aceptar los cinco roles. Los usuarios que ya estan no
    se tocan: solo se cambia lo que se permite guardar."""
    lista = ", ".join(f"'{rol}'" for rol in ROLES_VALIDOS)
    if conn.postgres:
        reglas = conn.execute(
            """
            SELECT conname, pg_get_constraintdef(oid) AS def
            FROM pg_constraint
            WHERE conrelid = 'users'::regclass AND contype = 'c'
            """
        ).fetchall()
        reglas_de_rol = [r for r in reglas if "role" in r["def"]]
        if reglas_de_rol and all("DOCTOR_ATENCION" in r["def"] for r in reglas_de_rol):
            return
        for regla in reglas_de_rol:
            conn.execute(f'ALTER TABLE users DROP CONSTRAINT "{regla["conname"]}"')
        conn.execute(f"ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ({lista}))")
        return
    fila = conn.execute("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'").fetchone()
    if not fila or "DOCTOR_ATENCION" in fila["sql"]:
        return
    # SQLite no deja cambiar un CHECK: se arma la tabla de nuevo con la misma
    # definicion -columnas agregadas despues incluidas- y se copian las filas.
    nueva = re.sub(r"CHECK\s*\(\s*role\s+IN\s*\([^)]*\)\s*\)", f"CHECK (role IN ({lista}))", fila["sql"], count=1)
    nueva = re.sub(r"^CREATE TABLE\s+\"?users\"?", "CREATE TABLE users_nuevo", nueva, count=1)
    columnas = ", ".join(row["name"] for row in conn.execute("PRAGMA table_info(users)").fetchall())
    conn.execute(nueva)
    conn.execute(f"INSERT INTO users_nuevo ({columnas}) SELECT {columnas} FROM users")
    conn.execute("DROP TABLE users")
    conn.execute("ALTER TABLE users_nuevo RENAME TO users")


def corregir_metodo_de_compras_con_utilidad(conn):
    """Las compras hechas con la utilidad decian EFECTIVO; se pagaron por Plin.

    El formulario ofrecia efectivo y por ahi se colaron. La utilidad no es
    dinero fisico: vive en una cuenta. El metodo de una compra con utilidad es
    solo una etiqueta -ninguna de las cuatro bolsas lo mira y el saldo de
    utilidad no depende de el-, asi que corregirlo no mueve un solo sol.

    Se limita a lo anterior al 4 de setiembre de 2026, que es el dia en que el
    formulario dejo de ofrecer efectivo. Lo que se registre despues no pudo
    entrar por ese error y esta linea no tiene por que tocarlo nunca.
    """
    condicion = "source = 'UTILIDAD' AND method = 'EFECTIVO' AND date < '2026-09-04'"
    # se anotan antes de tocarlas: si mañana hay que devolverlas, el registro de
    # Render dice exactamente cuales fueron y no hay que adivinar entre las que
    # ya estaban en Plin
    afectadas = [
        (fila["id"], fila["date"], fila["detail"])
        for fila in conn.execute(f"SELECT id, date, detail FROM expenses WHERE {condicion}")
    ]
    if not afectadas:
        return
    conn.execute(f"UPDATE expenses SET method = 'PLIN' WHERE {condicion}")
    print(f"[Dental] Compras con utilidad pasadas de efectivo a Plin: {len(afectadas)}")
    for identificador, fecha, detalle in afectadas:
        print(f"[Dental]   {identificador} {fecha} {detalle}")


# Cuanto se guarda el registro de actividad: el mes en curso y el anterior
# completo (pedido 2026-11-10; antes una semana). El dia 1 todavia se mira
# entero el mes que acaba de cerrar, y no crece sin fin.
def dias_de_bitacora():
    """Los dias que se pueden consultar, del mas reciente al mas antiguo."""
    hoy = date.fromisoformat(today_lima())
    desde = (hoy.replace(day=1) - timedelta(days=1)).replace(day=1)
    return [(hoy - timedelta(days=n)).isoformat() for n in range((hoy - desde).days + 1)]


def purge_old_audit_events(conn):
    conn.execute("DELETE FROM audit_events WHERE event_date < ?", (dias_de_bitacora()[-1],))


def add_audit_event(conn, user, action, detail, patient_id=""):
    purge_old_audit_events(conn)
    conn.execute(
        """
        INSERT INTO audit_events (id, event_date, action, detail, patient_id, user_id, user_name, user_role, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            now_id("audit"),
            today_lima(),
            action,
            detail,
            patient_id or "",
            user.get("id", ""),
            user.get("name", ""),
            normalize_role(user.get("role", "")),
            # La hora del consultorio. Dejarsela a la base la ponia en UTC, y el
            # registro decia que todo habia pasado cinco horas mas tarde.
            now_lima().strftime("%Y-%m-%d %H:%M:%S"),
        ),
    )


# Como se llama cada cosa de Configuracion en el registro de actividad: sirve
# para poder leer "cambio la lista de tratamientos" en vez de "services".
ETIQUETAS_DE_CONFIG = {
    "clinicName": "nombre del consultorio",
    "issuerRuc": "RUC",
    "issuerAddress": "direccion",
    "issuerDistrict": "distrito",
    "start": "hora de inicio",
    "end": "hora de cierre",
    "interval": "duracion de la cita",
    "inactiveDays": "dias sin atender",
    "lockAfterMinutes": "bloqueo por inactividad",
    "lockElegido": "bloqueo elegido",
    "enableAgendaPayments": "cobro desde la agenda",
    "whatsapp": "WhatsApp",
    "doctors": "doctores",
    "units": "consultorios",
    "services": "lista de tratamientos",
    "servicesCustomized": "lista propia de tratamientos",
    "listaDePrecios": "lista de precios",
    "preciosElegidos": "servicio elegido en el plan",
    "commissions": "comisiones por doctor",
    "generalCashOpening": "saldo inicial de caja",
    "generalBankOpening": "saldo inicial del banco",
    "generalUtilityOpening": "utilidad inicial",
    "monthlyOpenings": "saldos del mes",
    "fichaOdontogramaColegio": "ficha del colegio",
}


def nombre_de_paciente(patient_id):
    """El nombre, para que el registro diga "la nota de Maria Quispe" y no un
    codigo que no le dice nada a nadie."""
    pid = str(patient_id or "").strip()
    if not pid:
        return "un paciente"
    try:
        with db() as conn:
            fila = conn.execute("SELECT name FROM patients WHERE id = ?", (pid,)).fetchone()
        return (row_to_dict(fila).get("name") if fila else "") or "un paciente"
    except Exception:  # noqa: BLE001
        return "un paciente"


def anotar(user, action, detail, patient_id=""):
    """Anota un movimiento en el registro de actividad.

    Abre su propia conexion para poder llamarse desde cualquier ruta sin
    arrastrar la del bloque, y se trga sus propios errores a proposito: que no
    se pueda anotar no es razon para que al doctor le falle el guardado.
    """
    if not user:
        return
    try:
        with db() as conn:
            add_audit_event(conn, user, action, detail, patient_id)
    except Exception as error:  # noqa: BLE001
        print(f"[Dental] No se pudo anotar la actividad: {error}")


def appointment_audit_event(data, existing_appointment, patient_name):
    status = str(data.get("status") or "").strip().upper()
    date_value = data.get("date", "")
    time_value = data.get("time", "")
    notes = str(data.get("notes") or "").strip().lower()
    patient_label = patient_name or "Paciente"
    if not existing_appointment:
        if status not in {"CANCELADA", "REPROGRAMADA", "NO_ASISTIO"} and not notes.startswith("reprogramada desde"):
            return ("APPOINTMENT_CREATED", f"Agendo cita: {patient_label} {date_value} {time_value}")
        return None
    previous_status = str(existing_appointment["status"] or "").strip().upper()
    if status != previous_status:
        status_events = {
            "NO_ASISTIO": ("APPOINTMENT_NO_SHOW", "Marco no asistio"),
            "CANCELADA": ("APPOINTMENT_CANCELLED", "Cancelo cita"),
            "REPROGRAMADA": ("APPOINTMENT_RESCHEDULED", "Reprogramo cita"),
        }
        if status in status_events:
            action, label = status_events[status]
            return (action, f"{label}: {patient_label} {date_value} {time_value}")
    if (
        status not in {"CANCELADA", "REPROGRAMADA", "NO_ASISTIO"}
        and (existing_appointment["date"] != date_value or existing_appointment["time"] != time_value)
    ):
        return ("APPOINTMENT_RESCHEDULED", f"Reprogramo cita: {patient_label} {date_value} {time_value}")
    return None


NUMERO_DE_COMPROBANTE = re.compile(r"^[A-Z]{1,2}[A-Z0-9]{2,3}-\d+$")


def mudar_numeros_de_comprobante(conn):
    """Los pagos que ya tienen el numero escrito en la nota se corrigen.

    Se hace en Python y no en SQL porque la expresion regular se escribe
    distinto en SQLite y en Postgres, y esto corre en los dos. Solo toca las
    filas donde la nota es exactamente un numero de comprobante y la columna
    nueva sigue vacia, asi que volver a correrlo no cambia nada. La nota que
    tenian antes no se puede recuperar: se sobrescribio en su momento.
    """
    filas = conn.execute(
        "SELECT id, receipt FROM payments WHERE receipt IS NOT NULL AND receipt <> '' "
        "AND (comprobante IS NULL OR comprobante = '')"
    ).fetchall()
    for fila in filas:
        texto = str(fila["receipt"] or "").strip()
        if not NUMERO_DE_COMPROBANTE.match(texto):
            continue
        conn.execute(
            "UPDATE payments SET comprobante = ?, receipt = '' WHERE id = ?",
            (texto, fila["id"]),
        )


def init_db():
    with db() as conn:
        conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
        migrate_db(conn)
        admin = conn.execute("SELECT id FROM users WHERE username = ?", ("admin",)).fetchone()
        if not admin:
            admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
            conn.execute(
                """
                INSERT INTO users (id, name, username, password_hash, role, active)
                VALUES (?, ?, ?, ?, ?, 1)
                """,
                ("u-admin", "Administrador principal", "admin", hash_password(admin_password), "ADMIN"),
            )
        for key, value in {
            "clinicName": "CM Odontologia Estetica",
            "generalCashOpening": "0",
            "generalBankOpening": "0",
            "generalUtilityOpening": "0",
            "enableAgendaPayments": "true",
        }.items():
            conn.execute(
                "INSERT INTO app_config (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING",
                (key, value),
            )
        bank_opening = conn.execute("SELECT value FROM app_config WHERE key = ?", ("generalBankOpening",)).fetchone()
        try:
            if bank_opening and abs(float(bank_opening["value"]) - 175.5) < 0.01:
                conn.execute(
                    "UPDATE app_config SET value = ? WHERE key = ?",
                    ("453.5", "generalBankOpening"),
                )
        except (TypeError, ValueError):
            pass
    # Va en su propia conexion: si fallara, se deshace solo esto y el sistema
    # arranca igual. Lo unico que no andaria es guardar los roles nuevos.
    try:
        with db() as conn:
            ampliar_roles_de_usuarios(conn)
    except Exception as error:
        print(f"No se pudo ampliar los roles de usuarios: {error}", flush=True)


def read_json(handler):
    length = int(handler.headers.get("Content-Length", "0") or 0)
    if not length:
        return {}
    return json.loads(handler.rfile.read(length).decode("utf-8"))


def send_json(handler, payload, status=200):
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def auth_user(handler):
    token = handler.headers.get("Authorization", "").replace("Bearer ", "").strip()
    user_id = read_token(token)
    if not user_id:
        session = sessions.get(token)
        if not session or session["expires"] < time.time():
            return None
        user_id = session["user_id"]
    with db() as conn:
      user = conn.execute("SELECT id, name, username, role, active FROM users WHERE id = ? AND active = 1", (user_id,)).fetchone()
      data = row_to_dict(user) if user else None
      if data:
          data["role"] = normalize_role(data["role"])
      return data


def vuelta_de_drive(handler):
    """La direccion a la que Google devuelve al dueño despues de conectar. Tiene
    que ser identica a la cargada en el cliente de Google."""
    fija = os.environ.get("DRIVE_VUELTA", "").strip()
    if fija:
        return fija
    host = handler.headers.get("Host", "")
    local = host.startswith("localhost") or host.startswith("127.0.0.1")
    esquema = handler.headers.get("X-Forwarded-Proto") or ("http" if local else "https")
    return f"{esquema}://{host}/api/drive/vuelta"


def require_auth(handler):
    user = auth_user(handler)
    if not user:
        send_json(handler, {"error": "No autorizado"}, 401)
        return None
    return user


def require_role(handler, roles):
    user = require_auth(handler)
    if not user:
        return None
    if normalize_role(user["role"]) not in {normalize_role(role) for role in roles}:
        send_json(handler, {"error": "No tienes permiso para esta accion"}, 403)
        return None
    return user


def first_value(data, keys):
    """El primer texto que haya bajo esas claves.

    Un bloque (CODART trae "domicilio" y "nacimiento" como objetos) no es un
    dato; y "Data in credit" o "*" son lo que CODART pone a lo que no se pago.
    """
    if not isinstance(data, dict):
        return ""
    for key in keys:
        value = data.get(key)
        if value in (None, "") or isinstance(value, (dict, list)):
            continue
        texto = str(value).strip()
        if texto and texto != "*" and texto.lower() != "data in credit":
            return texto
    return ""


def documento_url(template, number):
    """Arma la direccion final metiendo el numero donde diga la plantilla.

    Se aceptan las tres formas de marcar el hueco -{numero}, {number} y {doc}-
    porque la misma direccion del proveedor se copia entre sistemas y cada uno
    la escribio a su manera. Si no hay hueco, el numero va como parametro.
    """
    safe_number = quote(str(number), safe="")
    for hueco in ("{numero}", "{number}", "{doc}"):
        if hueco in template:
            return template.replace(hueco, safe_number)
    separator = "&" if "?" in template else "?"
    return f"{template}{separator}numero={safe_number}"


def documento_candidatos(kind):
    """Direcciones a probar, en orden.

    Antes se tanteaban siete rutas del proveedor viejo por si acertaba alguna.
    Ese proveedor quedo atras y su respuesta de "clave vencida" tapaba el error
    de verdad del nuevo, que es lo unico que ayuda a arreglarlo. Solo se prueba
    lo que el consultorio configuro; las rutas a tanteo vuelven solo si alguien
    pone DOC_LOOKUP_BASE_URL a mano.
    """
    directo = DOC_LOOKUP_DNI_URL if kind == "dni" else DOC_LOOKUP_RUC_URL
    templates = [directo]
    if DOC_LOOKUP_BASE_URL:
        parte = "dni" if kind == "dni" else "ruc"
        templates += [
            f"{DOC_LOOKUP_BASE_URL}/{parte}/{{numero}}",
            f"{DOC_LOOKUP_BASE_URL}/{parte}?numero={{numero}}",
            f"{DOC_LOOKUP_BASE_URL}/consulta/{parte}/{{numero}}",
            f"{DOC_LOOKUP_BASE_URL}/consultar/{parte}/{{numero}}",
        ]

    seen = set()
    for template in templates:
        if not template or template in seen:
            continue
        seen.add(template)
        yield template


def documento_raices(payload):
    roots = []
    if isinstance(payload, dict):
        roots.append(payload)
        for key in ("result", "data", "response"):
            value = payload.get(key)
            if isinstance(value, dict):
                roots.append(value)
    return roots


def documento_bloque(data_roots, clave):
    """El objeto que viva bajo esa clave en alguna de las raices, o None."""
    for data in data_roots:
        valor = data.get(clave) if isinstance(data, dict) else None
        if isinstance(valor, dict):
            return valor
    return None


def documento_lugar(data):
    """ "MOYOBAMBA, SAN MARTIN": distrito, provincia y departamento sin repetir."""
    partes = [part.upper() for part in (
        first_value(data, ["district", "distrito"]),
        first_value(data, ["province", "provincia"]),
        first_value(data, ["department", "departamento"]),
    ) if part]
    return ", ".join(dict.fromkeys(partes))


def documento_fecha(valor):
    """La fecha como la entiende el formulario (AAAA-MM-DD), o nada."""
    texto = str(valor or "").strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}$", texto):
        return texto
    partes = re.match(r"^(\d{2})[/-](\d{2})[/-](\d{4})$", texto)
    return f"{partes.group(3)}-{partes.group(2)}-{partes.group(1)}" if partes else ""


def normalizar_respuesta_documento(kind, number, payload):
    data_roots = documento_raices(payload)
    if kind == "dni":
        full_name = ""
        for data in data_roots:
            full_name = first_value(data, [
                "nombre_completo",
                "nombreCompleto",
                # el proveedor actual responde en ingles
                "full_name",
                "nombres_apellidos",
                "nombresApellidos",
                "razonSocial",
                "razon_social",
                "legal_name",
                "nombre",
                "name",
            ])
            if full_name:
                break
        if not full_name:
            for data in data_roots:
                names = " ".join(filter(None, [
                    first_value(data, ["nombres", "names", "first_name"]),
                    first_value(data, ["apellido_paterno", "apellidoPaterno", "last_name_paternal", "apePaterno", "paterno", "apellidos"]),
                    first_value(data, ["apellido_materno", "apellidoMaterno", "last_name_maternal", "apeMaterno", "materno"]),
                ]))
                if names.strip():
                    full_name = names.strip()
                    break
        # DevEx manda la calle en "address" y aparte distrito, provincia y
        # departamento: la calle va al domicilio y el resto a la procedencia.
        # CODART ("DNI Full") trae dos lugares con las mismas claves -donde
        # nacio y donde vive-, asi que cada uno se lee dentro de su bloque.
        domicilio = documento_bloque(data_roots, "domicilio")
        nacimiento = documento_bloque(data_roots, "nacimiento")
        general = documento_bloque(data_roots, "informacion_general")
        lugares = [domicilio] if domicilio else data_roots
        address = ""
        origin = ""
        for data in lugares:
            address = address or first_value(data, ["direccion_completa", "full_address", "direccion", "domicilio", "address"])
            origin = origin or documento_lugar(data)
        birth_date = documento_fecha(first_value(nacimiento, ["fecha"])) if nacimiento else ""
        for data in data_roots:
            birth_date = birth_date or documento_fecha(first_value(data, ["fecha_nacimiento", "fechaNacimiento", "birth_date"]))
        # "sex" y "marital_status" son de DevEx en su plan Premium, que los
        # manda sueltos en la raiz; CODART los llama "genero" y "estado_civil"
        # y los guarda dentro de informacion_general. Se buscan los dos juegos
        # de nombres: cada proveedor trae los suyos y los del otro no aparecen.
        sexo = ""
        for data in data_roots:
            letra = first_value(data, ["genero", "gender", "sexo", "sex"]).upper()[:1]
            if letra in ("M", "F"):
                sexo = letra
                break
        estado_civil = first_value(general or {}, ["estado_civil", "marital_status"]).upper()
        if not estado_civil:
            for data in data_roots:
                estado_civil = first_value(data, ["marital_status", "estado_civil"]).upper()
                if estado_civil:
                    break
        civiles = {"SOLTER": "Soltero(a)", "CASAD": "Casado(a)", "CONVIVIENTE": "Conviviente", "DIVORCIAD": "Divorciado(a)", "VIUD": "Viudo(a)"}
        marital = next((valor for clave, valor in civiles.items() if estado_civil.startswith(clave)), "")
        # la foto del DNI: CODART la manda como la primera de "images"
        foto = ""
        sin_imagenes = payload
        for data in data_roots:
            imagenes = data.get("images") if isinstance(data, dict) else None
            if isinstance(imagenes, list) and imagenes:
                primera = imagenes[0].get("data_uri") if isinstance(imagenes[0], dict) else ""
                if isinstance(primera, str) and re.match(r"^data:image/[a-z]+;base64,.", primera, re.I):
                    foto = primera
                break
        if foto and isinstance(payload, dict):
            # la foto ya va aparte: no se manda dos veces
            sin_imagenes = json.loads(json.dumps(payload))
            for data in documento_raices(sin_imagenes):
                data.pop("images", None)
        return {
            "success": bool(full_name),
            "dni": str(number),
            "name": full_name.upper(),
            "address": address.upper(),
            "origin": origin,
            "birthPlace": documento_lugar(nacimiento) if nacimiento else "",
            "birthDate": birth_date,
            "sexo": sexo,
            "maritalStatus": marital,
            # El RUC de persona natural del titular del DNI, que manda DevEx en
            # su plan Premium. Sirve para la factura: el paciente da su DNI y
            # el sistema ya sabe a que RUC emitirsela. CODART no lo trae.
            "ruc": next(
                (r for r in (first_value(d, ["ruc"]) for d in data_roots)
                 if re.match(r"^\d{11}$", r or "")),
                "",
            ),
            "education": first_value(general or {}, ["nivel_educativo"]),
            "foto": foto,
            "raw": sin_imagenes,
        }

    legal_name = ""
    address = ""
    for data in data_roots:
        legal_name = first_value(data, [
            "razon_social",
            "razonSocial",
            "legal_name",
            "nombre_o_razon_social",
            "nombreORazonSocial",
            "nombre",
            "name",
        ])
        address = first_value(data, [
            "direccion_completa",
            "full_address",
            "direccion",
            "direccion_fiscal",
            "direccionFiscal",
            "domicilio_fiscal",
            "domicilioFiscal",
            "direccionCompleta",
        ])
        if legal_name:
            break
    return {
        "success": bool(legal_name),
        "ruc": str(number),
        "razonSocial": legal_name.upper(),
        "direccionFiscal": address.upper(),
        "raw": payload,
    }


def consultar_documento(kind, number):
    if not DOC_LOOKUP_KEY:
        return {"error": "La consulta de documentos no esta configurada. Agrega DOC_LOOKUP_KEY y DOC_LOOKUP_DNI_URL en Render."}, 503

    candidatos = list(documento_candidatos(kind))
    respaldo = respaldo_de_documento(kind, number, candidatos)
    # habiendo a quien mas preguntar no tiene sentido tener a recepcion esperando
    espera = 8 if respaldo else 12

    falla = None
    last_404 = ""
    for template in candidatos:
        try:
            estado, texto = pedir_documento(documento_url(template, number), DOC_LOOKUP_KEY, espera)
        except Exception as exc:
            falla = falla_de_red(exc)
            break
        if estado == 404:
            last_404 = texto[:300]
            continue
        if estado >= 400:
            falla = ({"error": f"El proveedor respondio con error {estado}.", "detail": texto[:300]}, 502)
            # Al respaldo solo se va si el proveedor fallo (5xx), pide esperar
            # entre consultas (429) o se quedo sin cupo o sin saldo (422, 402).
            # Una clave rechazada o una consulta mal armada hay que verlas.
            if estado >= 500 or estado in (429, 422, 402):
                break
            return falla
        try:
            payload = json.loads(texto) if texto else {}
        except json.JSONDecodeError:
            falla = ({"error": "El proveedor devolvio una respuesta no valida."}, 502)
            break
        return normalizar_respuesta_documento(kind, number, payload), 200
    else:
        return {
            "error": f"No se pudo consultar el {kind.upper()}. Completa los datos manualmente.",
            "detail": last_404,
        }, 502

    if respaldo:
        try:
            estado, texto = pedir_documento(respaldo, DOC_LOOKUP_RESPALDO_KEY, 10)
            if 200 <= estado < 300:
                return normalizar_respuesta_documento(kind, number, json.loads(texto) if texto else {}), 200
        except Exception:
            pass  # si el respaldo tampoco contesta, se explica la falla del propio
    return falla


def pedir_documento(url, key, espera):
    """Una consulta al proveedor. Devuelve (estado, texto) tambien cuando el
    proveedor responde con error; los problemas de red salen como excepcion."""
    request = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "CM-Odontologia/1.0",
            # Cada proveedor pide la clave a su manera y ninguno se queja de
            # que venga tambien de la otra. Mandar las dos evita tener que
            # tocar el codigo cuando se cambia de proveedor.
            "x-api-key": key,
            "Authorization": f"Bearer {key}",
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(request, timeout=espera) as response:
            return response.status, response.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        try:
            error_text = exc.read().decode("utf-8")
        except Exception:
            error_text = ""
        return exc.code, error_text


def respaldo_de_documento(kind, number, candidatos):
    """La direccion del proveedor de respaldo, o "" si no hay o si es el mismo
    proveedor que ya se usa: el que consulta con el no tiene a quien mas ir."""
    if not DOC_LOOKUP_RESPALDO_KEY:
        return ""
    url = documento_url(DOC_LOOKUP_RESPALDO_DNI_URL if kind == "dni" else DOC_LOOKUP_RESPALDO_RUC_URL, number)
    anfitrion = urlparse(url).hostname or ""
    if any((urlparse(documento_url(template, number)).hostname or "") == anfitrion for template in candidatos):
        return ""
    return url


def falla_de_red(exc):
    """Lo que se le dice a recepcion cuando no hubo respuesta. Antes todo salia
    como "No se pudo contactar", tambien cuando el proveedor solo estaba lento,
    y no habia forma de saber cual de las dos cosas pasaba."""
    motivo = getattr(exc, "reason", exc)
    texto = f"{type(motivo).__name__}: {motivo}"[:200]
    if isinstance(motivo, TimeoutError) or "timed out" in texto.lower():
        return {
            "error": "El proveedor no respondio a tiempo: su servicio esta lento. Escribe los datos a mano y prueba otra vez en unos minutos.",
            "detail": texto,
        }, 502
    return {"error": "No se pudo contactar al proveedor de consulta de documentos.", "detail": texto}, 502


CAMPOS_DE_FIRMA = ("firma", "firmaFecha", "firmaPor", "firmaDoctor", "firmaDoctorFecha", "firmaDoctorPor")


def firmas_de_la_proforma(data):
    """Las firmas dibujadas en pantalla, juntas en un JSON; vacio si no hay."""
    firmas = {campo: data[campo] for campo in CAMPOS_DE_FIRMA if data.get(campo)}
    return json.dumps(firmas, ensure_ascii=False) if firmas else ""


def list_table(table, order="created_at DESC"):
    with db() as conn:
        return [row_to_dict(row) for row in conn.execute(f"SELECT * FROM {table} ORDER BY {order}").fetchall()]


# El XML firmado y el CDR pesan cientos de kilobytes cada uno y no se muestran
# en pantalla: se quedan guardados y al navegador solo viaja lo que la lista
# necesita, para no gastar datos del consultorio en cada carga.
COLUMNAS_COMPROBANTE = (
    "id, payment_id, patient_id, type, series, number, issue_date, "
    "customer_doc_type, customer_doc, customer_name, customer_address, description, "
    "quantity, unit_value, total, tax_condition, igv, status, notes, created_at, "
    "updated_at, sunat_estado, sunat_codigo, sunat_descripcion, sunat_ticket, "
    "sunat_nombre, sunat_notas, sunat_enviado_at"
)


def list_electronic_receipts():
    with db() as conn:
        filas = conn.execute(
            f"SELECT {COLUMNAS_COMPROBANTE} FROM electronic_receipts "
            "ORDER BY issue_date DESC, created_at DESC"
        ).fetchall()
    return [row_to_dict(fila) for fila in filas]


def valid_iso_date(value):
    return bool(isinstance(value, str) and re.match(r"^\d{4}-\d{2}-\d{2}$", value))


def list_table_by_date(table, order="date DESC, created_at DESC", date_column="date", params=None):
    params = params or {}
    single_date = (params.get("date") or [""])[0]
    date_from = (params.get("from") or [""])[0]
    date_to = (params.get("to") or [""])[0]
    values = []
    where = ""
    if valid_iso_date(single_date):
        where = f"WHERE {date_column} = ?"
        values.append(single_date)
    elif valid_iso_date(date_from) and valid_iso_date(date_to):
        where = f"WHERE {date_column} BETWEEN ? AND ?"
        values.extend([date_from, date_to])
    with db() as conn:
        return [
            row_to_dict(row)
            for row in conn.execute(f"SELECT * FROM {table} {where} ORDER BY {order}", values).fetchall()
        ]


def list_appointments(params=None):
    params = params or {}
    single_date = (params.get("date") or [""])[0]
    date_from = (params.get("from") or [""])[0]
    date_to = (params.get("to") or [""])[0]
    patient_id = str((params.get("patientId") or params.get("patient_id") or [""])[0]).strip()
    clauses = []
    values = []
    if valid_iso_date(single_date):
        clauses.append("date = ?")
        values.append(single_date)
    elif valid_iso_date(date_from) and valid_iso_date(date_to):
        clauses.append("date BETWEEN ? AND ?")
        values.extend([date_from, date_to])
    if patient_id:
        clauses.append("patient_id = ?")
        values.append(patient_id)
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    with db() as conn:
        return [
            row_to_dict(row)
            for row in conn.execute(f"SELECT * FROM appointments {where} ORDER BY date DESC, time DESC", values).fetchall()
        ]


# Tratamientos que necesitan control periodico. Un paciente de ortodoncia sin
# cita se nota mucho antes que uno de una limpieza anual.
CONTROL_PERIODICO = [
    # La ortodoncia es de control mensual, asi que a los 25 dias ya deberia
    # estar agendada la siguiente. Se avisa antes de que se cumpla el mes,
    # porque pasado el mes el paciente ya cuenta como inactivo.
    ("ORTODONCIA", 25),
    ("BRACKETS", 25),
    ("RETENEDOR", 60),
    ("PERIODONCIA", 120),
    ("IMPLANTE", 120),
    ("PROTESIS", 180),
]


def dias_de_control(tratamiento):
    texto = str(tratamiento or "").upper()
    for clave, dias in CONTROL_PERIODICO:
        if clave in texto:
            return dias
    return None


def doctor_assignments():
    """Que tiene cada doctor a su nombre: pacientes asignados y citas pendientes.

    Sale todo nombre que figure como doctor, tenga o no usuario activo: el que
    ya no trabaja aqui es justamente de quien se quieren pasar los pacientes."""
    hoy = today_lima()
    cuenta = {}
    with db() as conn:
        for fila in conn.execute(
            "SELECT TRIM(doctor) AS doctor, COUNT(*) AS total FROM patients "
            "WHERE id <> 'mostrador' AND status <> 'ELIMINADO' AND doctor IS NOT NULL AND TRIM(doctor) <> '' "
            "GROUP BY TRIM(doctor)"
        ).fetchall():
            cuenta.setdefault(fila["doctor"], {"pacientes": 0, "citas": 0})["pacientes"] = int(fila["total"] or 0)
        for fila in conn.execute(
            "SELECT TRIM(doctor) AS doctor, COUNT(*) AS total FROM appointments "
            "WHERE date >= ? AND status IN ('RESERVADA', 'CONFIRMADA') AND TRIM(doctor) <> '' "
            "GROUP BY TRIM(doctor)",
            (hoy,),
        ).fetchall():
            cuenta.setdefault(fila["doctor"], {"pacientes": 0, "citas": 0})["citas"] = int(fila["total"] or 0)
    return [{"doctor": nombre, **tiene} for nombre, tiene in sorted(cuenta.items())]


def list_deleted_patients():
    """Pacientes eliminados que tenian pagos: solo el nombre y el DNI.

    El paciente ya no sale en ninguna lista, pero sus cobros se quedan en caja
    y tienen que seguir diciendo de quien fueron."""
    with db() as conn:
        filas = conn.execute(
            "SELECT id, name, dni FROM patients WHERE status = 'ELIMINADO' ORDER BY name ASC"
        ).fetchall()
    return [{"id": fila["id"], "name": fila["name"], "dni": fila["dni"]} for fila in filas]


def paciente_inactivo(conn, patient_id):
    """Sin cita por venir y sin atenderse ni pagar desde hace mas del limite."""
    hoy = today_lima()
    por_venir = conn.execute(
        "SELECT COUNT(*) AS total FROM appointments WHERE patient_id = ? AND date >= ? "
        "AND status IN ('RESERVADA', 'CONFIRMADA', 'EN_ATENCION', 'REPROGRAMADA')",
        (patient_id, hoy),
    ).fetchone()
    if int(por_venir["total"] or 0) > 0:
        return False
    atendida = conn.execute(
        "SELECT MAX(date) AS ultima FROM appointments WHERE patient_id = ? AND status = 'ATENDIDA'", (patient_id,)
    ).fetchone()["ultima"]
    pago = conn.execute(
        "SELECT MAX(date) AS ultima FROM payments WHERE patient_id = ?", (patient_id,)
    ).fetchone()["ultima"]
    fechas = [str(valor)[:10] for valor in (atendida, pago) if valor]
    if not fechas:
        return True
    try:
        limite = int(str(app_config().get("inactiveDays", "30")).strip('" '))
    except (TypeError, ValueError):
        limite = 30
    try:
        return (date.fromisoformat(hoy) - date.fromisoformat(max(fechas))).days > limite
    except ValueError:
        return False


def list_patients():
    """Pacientes con su ultima atencion y su proxima cita ya calculadas.

    El navegador solo recibe las citas de los proximos dias, asi que no puede
    deducir el estado por su cuenta: un paciente con cita para dentro de dos
    semanas figuraba como INACTIVO en la lista, y solo se corregia al abrir sus
    citas, que es cuando el frontend las descarga.
    """
    hoy = today_lima()
    activos = "('RESERVADA', 'CONFIRMADA', 'EN_ATENCION', 'REPROGRAMADA')"
    with db() as conn:
        filas = conn.execute(
            f"""
            SELECT p.*,
                   (SELECT MAX(a.date) FROM appointments a
                     WHERE a.patient_id = p.id AND a.status = 'ATENDIDA') AS last_attended,
                   (SELECT a.service FROM appointments a
                     WHERE a.patient_id = p.id AND a.status = 'ATENDIDA'
                     ORDER BY a.date DESC, a.time DESC LIMIT 1) AS last_service,
                   (SELECT MIN(a.date) FROM appointments a
                     WHERE a.patient_id = p.id AND a.date >= ?
                       AND a.status IN {activos}) AS next_appointment,
                   (SELECT COUNT(*) FROM appointments a
                     WHERE a.patient_id = p.id) AS total_appointments
              FROM patients p
             WHERE p.id <> 'mostrador' AND p.status <> 'ELIMINADO'
             ORDER BY p.name ASC
            """,
            (hoy,),
        ).fetchall()

    try:
        limite = int(str(app_config().get("inactiveDays", "30")).strip('" '))
    except (TypeError, ValueError):
        limite = 30

    salida = []
    for fila in filas:
        row = row_to_dict(fila)
        row["estado"] = estado_de_paciente(row, hoy, limite)
        salida.append(row)
    return salida


def estado_de_paciente(row, hoy, limite):
    """Estado que ve recepcion en el registro.

    SIN CITA y CONTROL VENCIDO existen porque un paciente atendido la semana
    pasada al que nadie le dejo la siguiente cita salia igual que uno que si la
    tiene, y en el registro no habia forma de notarlo. El caso tipico es el
    control de ortodoncia que se olvida agendar al dar de alta la consulta.
    """
    if str(row.get("next_appointment") or ""):
        return "ACTIVO"

    atencion = str(row.get("last_attended") or "")[:10]
    if not atencion:
        desde_registro = days_between(str(row.get("created_at") or "")[:10], hoy)
        if desde_registro is not None and desde_registro > limite:
            return "INACTIVO"
        return str(row.get("status") or "NUEVO").upper() or "NUEVO"

    dias = days_between(atencion, hoy)
    if dias is None:
        return "ACTIVO"

    # El limite de inactivo manda para todos, tambien para los tratamientos con
    # control periodico: asi la clinica decidio leer su registro. CONTROL
    # VENCIDO queda para el tramo anterior, cuando ya paso la fecha del control
    # pero todavia no se cumple el mes.
    if dias > limite:
        return "INACTIVO"
    # Solo avisa si el control cae antes del limite de inactivo; los
    # tratamientos de control espaciado ya quedan cubiertos por INACTIVO.
    control = dias_de_control(row.get("main_treatment"))
    if control and control <= limite and dias >= control:
        return "CONTROL VENCIDO"
    return "SIN CITA"


def seguimiento_de_pacientes():
    """Dos listas: a quien llamar y a quien reactivar con una promocion.

    Se calcula aqui y no en el navegador porque el navegador solo recibe las
    citas de los proximos dias: sin el historial completo, un paciente atendido
    hace tres meses parecia no haber venido nunca.
    """
    hoy = today_lima()
    activos = "('RESERVADA', 'CONFIRMADA', 'EN_ATENCION', 'REPROGRAMADA')"
    with db() as conn:
        filas = conn.execute(
            f"""
            SELECT p.id, p.name, p.dni, p.phone, p.doctor, p.main_treatment, p.notes,
                   p.created_at, p.contact_date, p.contact_result, p.contact_note,
                   p.contact_snooze, p.contact_by,
                   (SELECT MAX(a.date) FROM appointments a
                     WHERE a.patient_id = p.id AND a.status = 'ATENDIDA') AS ultima_atencion,
                   (SELECT MAX(a.date) FROM appointments a
                     WHERE a.patient_id = p.id) AS ultimo_contacto,
                   (SELECT COUNT(*) FROM appointments a
                     WHERE a.patient_id = p.id AND a.date >= ?
                       AND a.status IN {activos}) AS citas_futuras,
                   (SELECT COUNT(*) FROM appointments a
                     WHERE a.patient_id = p.id) AS total_citas,
                   (SELECT MAX(a.date) FROM appointments a
                     WHERE a.patient_id = p.id AND a.date < ?
                       AND a.status IN ('REPROGRAMADA', 'CANCELADA', 'NO_ASISTIO')) AS ultima_fallida
              FROM patients p
             WHERE p.id <> 'mostrador' AND p.status <> 'ELIMINADO'
             ORDER BY p.name ASC
            """,
            (hoy, hoy),
        ).fetchall()

    try:
        limite = int(str(app_config().get("inactiveDays", "30")).strip('" '))
    except (TypeError, ValueError):
        limite = 30
    salida = []
    promociones = []
    for fila in filas:
        row = row_to_dict(fila)
        if int(row.get("citas_futuras") or 0) > 0:
            continue

        # --- inactivos para promociones ---
        # Se mide desde el ultimo contacto y no desde la ultima atencion: quien
        # reprogramo el mes pasado no esta frio, aunque nunca llegara a venir.
        contacto = str(row.get("ultimo_contacto") or "")[:10]
        referencia = contacto or str(row.get("created_at") or "")[:10]
        dias_frio = days_between(referencia, hoy)
        control_promo = dias_de_control(row.get("main_treatment"))
        if dias_frio is not None and dias_frio > limite and not (control_promo and dias_frio <= 90):
            if not contacto:
                segmento = "NUNCA VINO"
            elif dias_frio <= 90:
                segmento = "1 A 3 MESES"
            elif dias_frio <= 180:
                segmento = "3 A 6 MESES"
            else:
                segmento = "MAS DE 6 MESES"
            promociones.append({
                "id": row["id"], "name": row["name"], "dni": row["dni"],
                "phone": row["phone"], "doctor": row["doctor"],
                "mainTreatment": row["main_treatment"],
                "segmento": segmento, "dias": dias_frio, "meses": dias_frio // 30,
                "ultimaAtencion": str(row.get("ultima_atencion") or "")[:10],
            })

        # --- a quien llamar ---
        # ya se le llamo y quedo en algo: no reaparece hasta esa fecha
        snooze = str(row.get("contact_snooze") or "")[:10]
        if snooze and snooze > hoy:
            continue

        atencion = str(row.get("ultima_atencion") or "")[:10]
        fallida = str(row.get("ultima_fallida") or "")[:10]
        creado = str(row.get("created_at") or "")[:10]
        control = dias_de_control(row.get("main_treatment"))

        if not int(row.get("total_citas") or 0):
            motivo, dias, prioridad = "NUNCA VINO", days_between(creado, hoy), 3
        elif fallida and (not atencion or fallida > atencion):
            motivo, dias, prioridad = "NO VINO Y NO REPROGRAMO", days_between(fallida, hoy), 1
        elif atencion:
            dias = days_between(atencion, hoy)
            if control and dias is not None and dias >= control:
                motivo, prioridad = "CONTROL VENCIDO", 0
            elif dias is not None and dias > limite:
                motivo, prioridad = "SIN PROXIMA CITA", 2
            else:
                continue
        else:
            continue
        if dias is None:
            continue

        salida.append({
            "id": row["id"],
            "name": row["name"],
            "dni": row["dni"],
            "phone": row["phone"],
            "doctor": row["doctor"],
            "mainTreatment": row["main_treatment"],
            "notes": row["notes"],
            "motivo": motivo,
            "dias": dias,
            "prioridad": prioridad,
            "ultimaAtencion": atencion,
            "ultimoContacto": str(row.get("ultimo_contacto") or "")[:10],
            "contactDate": str(row.get("contact_date") or "")[:10],
            "contactResult": row.get("contact_result") or "",
            "contactNote": row.get("contact_note") or "",
            "contactBy": row.get("contact_by") or "",
        })

    salida.sort(key=lambda x: (x["prioridad"], -x["dias"]))
    promociones.sort(key=lambda x: x["dias"])
    return {"porLlamar": salida, "promociones": promociones}


def days_between(desde, hasta):
    if not valid_iso_date(str(desde)[:10]) or not valid_iso_date(str(hasta)[:10]):
        return None
    return (date.fromisoformat(hasta[:10]) - date.fromisoformat(desde[:10])).days


def list_bootstrap_appointments():
    today = today_lima()
    next_days = add_days_iso(today, 2)
    with db() as conn:
        return [
            row_to_dict(row)
            for row in conn.execute(
                """
                WITH seguimiento_abierto AS (
                    -- Una falta deja de importar en cuanto el paciente vuelve a
                    -- atenderse. Si no se descuenta aqui, quien falto en junio y
                    -- siguio viniendo cada mes se queda en la lista para siempre.
                    SELECT a.id, a.patient_id
                    FROM appointments a
                    WHERE a.status IN ('CANCELADA', 'REPROGRAMADA', 'NO_ASISTIO')
                      AND COALESCE(a.follow_up_status, '') <> 'CERRADO'
                      AND NOT EXISTS (
                          SELECT 1 FROM appointments b
                          WHERE b.patient_id = a.patient_id
                            AND b.status = 'ATENDIDA'
                            AND (b.date > a.date OR (b.date = a.date AND b.time > a.time))
                      )
                )
                SELECT * FROM appointments
                WHERE (date BETWEEN ? AND ?)
                   OR id IN (SELECT id FROM seguimiento_abierto)
                   OR id IN (
                        -- La cita a la que se paso cada una al reprogramarla, sea
                        -- de la fecha que sea y este como este. Si la cancelaron y
                        -- la cerraron a mano no entra por ningun otro lado, y sin
                        -- ella el navegador no sabe en que termino la cadena: dejaba
                        -- la reprogramada en la lista para siempre.
                        SELECT a.new_appointment_id FROM appointments a
                        WHERE a.id IN (SELECT id FROM seguimiento_abierto)
                          AND COALESCE(a.new_appointment_id, '') <> ''
                   )
                   OR (
                        -- Las citas futuras de quien esta en seguimiento: sin ellas
                        -- el navegador no puede saber que ya se reprogramo y lo deja
                        -- marcado en rojo aunque tenga fecha nueva.
                        date >= ?
                        AND patient_id IN (SELECT patient_id FROM seguimiento_abierto)
                   )
                ORDER BY date DESC, time DESC
                """,
                (today, next_days, today),
            ).fetchall()
        ]


def list_users():
    with db() as conn:
        return [
            row_to_dict(row)
            for row in conn.execute(
                "SELECT id, name, username, role, active, cop, sello, created_at, updated_at FROM users ORDER BY name ASC"
            ).fetchall()
        ]


def list_signers():
    """Quien puede firmar una hoja, con lo que sale impreso bajo su firma: su
    nombre, su colegiatura y su sello. No es la lista de usuarios -no lleva
    usuario ni nada de la cuenta- y la ve cualquiera, porque la doctora que
    imprime su propia historia necesita su COP ahi."""
    with db() as conn:
        return [
            row_to_dict(row)
            for row in conn.execute(
                """
                SELECT id, name, role, cop, sello FROM users
                WHERE active = 1 AND role IN ('ADMIN', 'DOCTOR', 'DOCTOR_ATENCION', 'DOCTOR_TRABAJADOR')
                ORDER BY name ASC
                """
            ).fetchall()
        ]


def list_audit_events(fecha=None):
    """La actividad de un dia. Sin fecha, la de hoy, que es lo que pide el
    arranque del sistema."""
    dias = dias_de_bitacora()
    dia = fecha if fecha in dias else dias[0]
    with db() as conn:
        purge_old_audit_events(conn)
        return [
            row_to_dict(row)
            for row in conn.execute(
                "SELECT * FROM audit_events WHERE event_date = ? ORDER BY created_at DESC",
                (dia,),
            ).fetchall()
        ]


def resumen_de_bitacora():
    """Cuantos movimientos tiene cada uno de los dias guardados, para que la
    pantalla pueda ofrecer los dias y decir cuales estan vacios."""
    with db() as conn:
        purge_old_audit_events(conn)
        filas = conn.execute(
            "SELECT event_date, COUNT(*) AS total FROM audit_events GROUP BY event_date"
        ).fetchall()
    totales = {}
    for fila in filas:
        datos = row_to_dict(fila)
        totales[str(datos.get("event_date"))] = int(datos.get("total") or 0)
    return [{"fecha": dia, "total": totales.get(dia, 0)} for dia in dias_de_bitacora()]


def inventory_snapshot(conn):
    return {
        "inventoryProducts": [row_to_dict(row) for row in conn.execute("SELECT * FROM inventory_products ORDER BY name ASC").fetchall()],
        "inventoryMovements": [
            row_to_dict(row)
            for row in conn.execute("SELECT * FROM inventory_movements ORDER BY date DESC, created_at DESC").fetchall()
        ],
    }


def reverse_payment_inventory(conn, payment_id):
    rows = conn.execute(
        "SELECT product_id, quantity FROM inventory_movements WHERE payment_id = ? AND type = 'VENTA'",
        (payment_id,),
    ).fetchall()
    for row in rows:
        conn.execute(
            "UPDATE inventory_products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            (float(row["quantity"] or 0), row["product_id"]),
        )
    conn.execute("DELETE FROM inventory_movements WHERE payment_id = ? AND type = 'VENTA'", (payment_id,))


def apply_payment_inventory(conn, payment_id, payment_date, product_items):
    reverse_payment_inventory(conn, payment_id)
    for item in product_items or []:
        product_id = str(item.get("productId") or item.get("product_id") or "").strip()
        quantity = float(item.get("quantity") or 0)
        if not product_id or quantity <= 0:
            continue
        product = conn.execute("SELECT * FROM inventory_products WHERE id = ? AND active = 1", (product_id,)).fetchone()
        if not product:
            raise ValueError("Producto de inventario no encontrado.")
        if float(product["stock"] or 0) < quantity:
            raise ValueError(f"Stock insuficiente para {product['name']}.")
        unit_price = float(item.get("price") or item.get("unitPrice") or product["price"] or 0)
        total = quantity * unit_price
        conn.execute(
            "UPDATE inventory_products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            (quantity, product_id),
        )
        conn.execute(
            """
            INSERT INTO inventory_movements (id, product_id, date, type, quantity, unit_price, total, detail, payment_id)
            VALUES (?, ?, ?, 'VENTA', ?, ?, ?, ?, ?)
            """,
            (
                now_id("mov"),
                product_id,
                payment_date,
                quantity,
                unit_price,
                total,
                f"Venta en pago {payment_id}",
                payment_id,
            ),
        )


def open_cash_date(conn):
    row = conn.execute(
        "SELECT date FROM cash_sessions WHERE closed_at IS NULL ORDER BY opened_at ASC LIMIT 1"
    ).fetchone()
    return row["date"] if row else None


def app_config():
    with db() as conn:
        return {row["key"]: row["value"] for row in conn.execute("SELECT key, value FROM app_config").fetchall()}


def set_config(values):
    with db() as conn:
        for key, value in values.items():
            if isinstance(value, (list, dict)):
                value = json.dumps(value, ensure_ascii=False)
            conn.execute(
                "INSERT INTO app_config (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                (key, str(value)),
            )


class DentalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        print(f"[Dental] {self.address_string()} - {fmt % args}")

    def end_headers(self):
        parsed = urlparse(self.path)
        no_cache_paths = {
            "/",
            "/index.html",
            "/app.js",
            "/styles.css",
            "/service-worker.js",
            "/manifest.webmanifest",
        }
        if parsed.path in no_cache_paths:
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        super().end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)
        if not parsed.path.startswith("/api/"):
            return super().do_GET()

        if parsed.path == "/api/health":
            database = "postgresql" if USE_POSTGRES else str(DB_PATH)
            return send_json(self, {"ok": True, "database": database})

        # Google vuelve aqui sin la sesion del sistema: lo que vale es el
        # «state» firmado que se armo al tocar «Conectar Google Drive».
        if parsed.path == "/api/drive/vuelta":
            destino = google_drive.vuelta_de_google(db, params, vuelta_de_drive(self))
            self.send_response(302)
            self.send_header("Location", destino)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        # El servicio de recordatorios por WhatsApp pide las citas de mañana.
        # No trae sesion: lo que vale es la clave compartida. Sin esa clave
        # cargada en Render la direccion no existe.
        if parsed.path == "/api/whatsapp/citas":
            if not recordatorios.configurado():
                return send_json(self, {"error": "No disponible."}, 404)
            if not recordatorios.clave_valida(self.headers.get("x-recordatorios-clave")):
                return send_json(self, {"error": "Clave no valida."}, 401)
            hoy = today_lima()
            fecha = (params.get("fecha") or [""])[0]
            # solo hoy, mañana o pasado: nadie necesita la agenda entera
            if not valid_iso_date(fecha) or not (hoy <= fecha <= (date.fromisoformat(hoy) + timedelta(days=2)).isoformat()):
                return send_json(self, {"error": "Fecha no valida."}, 400)
            return send_json(self, recordatorios.citas_del_dia(db, fecha, hoy, app_config()))

        user = require_auth(self)
        if not user:
            return

        if parsed.path == "/api/me":
            return send_json(self, {"user": user})
        if parsed.path == "/api/external/dni":
            number = re.sub(r"\D", "", (params.get("numero") or [""])[0])
            if not re.match(r"^\d{8}$", number):
                return send_json(self, {"error": "El DNI debe tener 8 dígitos."}, 400)
            payload, status = consultar_documento("dni", number)
            return send_json(self, payload, status)
        if parsed.path == "/api/external/ruc":
            number = re.sub(r"\D", "", (params.get("numero") or [""])[0])
            if not re.match(r"^\d{11}$", number):
                return send_json(self, {"error": "El RUC debe tener 11 dígitos."}, 400)
            payload, status = consultar_documento("ruc", number)
            return send_json(self, payload, status)
        if parsed.path == "/api/patient-photo":
            patient_id = (params.get("id") or [""])[0]
            with db() as conn:
                row = conn.execute("SELECT foto FROM patient_photos WHERE patient_id = ?", (patient_id,)).fetchone()
            return send_json(self, {"foto": row["foto"] if row else ""})
        if parsed.path == "/api/bootstrap":
            return send_json(self, {
                "user": user,
                "patients": list_patients(),
                "deletedPatients": list_deleted_patients(),
                "appointments": list_bootstrap_appointments(),
                "clinicalHistory": list_table("clinical_history", "date DESC"),
                "treatments": list_table("treatments", "created_at DESC"),
                "odontogram": list_table("odontogram", "patient_id ASC, tooth ASC"),
                # Copias fechadas del odontograma. La tabla odontogram guarda el
                # estado actual y se sobrescribe pieza por pieza: al marcar un
                # diente, lo que decia antes deja de existir. En odontogram_snapshots
                # queda la ficha entera de un dia, con quien la guardo y una nota,
                # para poder mirar atras o volver a ese estado.
                "odontogramSnapshots": list_table("odontogram_snapshots", "saved_at DESC"),
                # Los presupuestos entregados: se guardan congelados, con su
                # numero y la fecha en que se dieron.
                "proformas": list_table("proformas", "numero DESC"),
                "consentimientos": list_table("consentimientos", "fecha DESC"),
                "payments": list_table("payments", "date DESC, created_at DESC"),
                "electronicReceipts": list_electronic_receipts(),
                "expenses": list_table("expenses", "date DESC, created_at DESC"),
                "inventoryProducts": list_table("inventory_products", "name ASC"),
                "inventoryMovements": list_table("inventory_movements", "date DESC, created_at DESC"),
                "cashSessions": list_table("cash_sessions", "date DESC"),
                "pettyCashAllocations": list_table("petty_cash_allocations", "date DESC"),
                "auditEvents": list_audit_events(),
                # el administrador y el dueno manejan las cuentas (2026-10-31)
                "users": list_users() if normalize_role(user["role"]) in ("ADMIN", "DOCTOR") else [],
                # quien puede firmar una hoja, para que su COP y su sello salgan
                # impresos aunque quien mire no sea el administrador
                "profesionales": list_signers(),
                "config": app_config(),
            })
        if parsed.path == "/api/export-completo":
            # El respaldo completo, para guardarlo o para mudar el consultorio a
            # otro sistema. El arranque le da al navegador solo lo que necesita
            # para trabajar -las citas de hoy y dos dias mas, la actividad del
            # dia- y por eso «Exportar respaldo» sacaba un archivo al que le
            # faltaba casi todo el historial de citas. Aqui sale la base entera:
            # todas las citas, toda la actividad guardada y las fotos del DNI.
            # Las contrasenas no salen: estan cifradas y no sirven fuera de aqui.
            if normalize_role(user["role"]) != "ADMIN":
                return send_json(self, {"error": "Solo el administrador puede exportar el respaldo completo."}, 403)
            return send_json(self, {
                "patients": list_patients(),
                "deletedPatients": list_deleted_patients(),
                "appointments": list_table("appointments", "date DESC, time DESC"),
                "clinicalHistory": list_table("clinical_history", "date DESC"),
                "treatments": list_table("treatments", "created_at DESC"),
                "odontogram": list_table("odontogram", "patient_id ASC, tooth ASC"),
                "odontogramSnapshots": list_table("odontogram_snapshots", "saved_at DESC"),
                "proformas": list_table("proformas", "numero DESC"),
                "consentimientos": list_table("consentimientos", "fecha DESC"),
                "payments": list_table("payments", "date DESC, created_at DESC"),
                "electronicReceipts": list_electronic_receipts(),
                "expenses": list_table("expenses", "date DESC, created_at DESC"),
                "inventoryProducts": list_table("inventory_products", "name ASC"),
                "inventoryMovements": list_table("inventory_movements", "date DESC, created_at DESC"),
                "cashSessions": list_table("cash_sessions", "date DESC"),
                "pettyCashAllocations": list_table("petty_cash_allocations", "date DESC"),
                "auditEvents": list_table("audit_events", "created_at DESC"),
                "users": list_users(),
                "profesionales": list_signers(),
                "config": app_config(),
                "fotos": list_table("patient_photos", "patient_id ASC"),
            })
        if parsed.path == "/api/cash-state":
            return send_json(self, {
                "cashSessions": list_table("cash_sessions", "date DESC"),
                "pettyCashAllocations": list_table("petty_cash_allocations", "date DESC"),
                "config": app_config(),
            })
        if parsed.path == "/api/patients":
            return send_json(self, {"patients": list_patients(), "deletedPatients": list_deleted_patients()})
        if parsed.path == "/api/appointments":
            # Cada equipo pide la agenda cada pocos segundos: de paso, si ya
            # toca, se le pregunta al servicio de recordatorios que contestaron
            # los pacientes. No hace esperar a esta respuesta.
            recordatorios.revisar(db, today_lima())
            return send_json(self, {"appointments": list_appointments(params), "whatsappAuto": recordatorios.servicio()})
        if parsed.path == "/api/clinical-history":
            return send_json(self, {"clinicalHistory": list_table("clinical_history", "date DESC, created_at DESC")})
        if parsed.path == "/api/treatments":
            return send_json(self, {"treatments": list_table("treatments", "created_at DESC")})
        if parsed.path == "/api/odontogram":
            return send_json(self, {"odontogram": list_table("odontogram", "patient_id ASC, tooth ASC")})
        if parsed.path == "/api/odontogram-snapshots":
            return send_json(self, {"odontogramSnapshots": list_table("odontogram_snapshots", "saved_at DESC")})
        if parsed.path == "/api/payments":
            return send_json(self, {"payments": list_table_by_date("payments", "date DESC, created_at DESC", "date", params)})
        if parsed.path == "/api/electronic-receipts":
            return send_json(self, {"electronicReceipts": list_electronic_receipts()})
        if parsed.path == "/api/expenses":
            return send_json(self, {"expenses": list_table_by_date("expenses", "date DESC, created_at DESC", "date", params)})
        if parsed.path == "/api/inventory-products":
            return send_json(self, {"inventoryProducts": list_table("inventory_products", "name ASC")})
        if parsed.path == "/api/inventory-movements":
            return send_json(self, {"inventoryMovements": list_table("inventory_movements", "date DESC, created_at DESC")})
        if parsed.path == "/api/cash-sessions":
            return send_json(self, {"cashSessions": list_table("cash_sessions", "date DESC")})
        if parsed.path == "/api/doctor-assignments":
            if not require_role(self, {"ADMIN", "DOCTOR"}):
                return
            return send_json(self, {"assignments": doctor_assignments()})
        if parsed.path == "/api/users":
            if not require_role(self, {"ADMIN", "DOCTOR"}):
                return
            return send_json(self, {"users": list_users()})
        if parsed.path == "/api/patients-to-call":
            if not require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"}):
                return
            listas = seguimiento_de_pacientes()
            return send_json(self, {
                "patientsToCall": listas["porLlamar"],
                "promotions": listas["promociones"],
            })

        if parsed.path == "/api/audit-events":
            if not require_role(self, {"ADMIN"}):
                return
            # ?date=YYYY-MM-DD para mirar un dia anterior; sin fecha, hoy
            pedido = (parse_qs(parsed.query).get("date") or [""])[0].strip()
            return send_json(self, {
                "auditEvents": list_audit_events(pedido),
                "dias": resumen_de_bitacora(),
            })

        if parsed.path == "/api/sunat/estado":
            # solo dice si esta lista y con que serie emite; nada secreto
            if not require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"}):
                return
            estado = sunat_config.resumen_configuracion()
            with db() as conn:
                pendientes = conn.execute(
                    "SELECT COUNT(*) AS total FROM electronic_receipts WHERE sunat_estado = 'PENDIENTE'"
                ).fetchone()
                sin_respuesta = conn.execute(
                    "SELECT COUNT(*) AS total FROM sunat_resumenes WHERE estado = 'ENVIADO'"
                ).fetchone()
            estado["boletasPendientes"] = int(pendientes["total"] if pendientes else 0)
            estado["resumenesSinRespuesta"] = int(sin_respuesta["total"] if sin_respuesta else 0)
            return send_json(self, estado)

        send_json(self, {"error": "Ruta no encontrada"}, 404)

    def do_POST(self):
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return send_json(self, {"error": "Ruta no encontrada"}, 404)

        if parsed.path == "/api/login":
            data = read_json(self)
            username = str(data.get("username", "")).strip()
            password = str(data.get("password", ""))
            with db() as conn:
                row = conn.execute("SELECT * FROM users WHERE lower(username) = lower(?) AND active = 1", (username,)).fetchone()
            if not row or not verify_password(password, row["password_hash"]):
                return send_json(self, {"error": "Usuario o contraseña incorrectos"}, 401)
            session_seconds = session_seconds_for_role(row["role"], bool(data.get("rememberDevice")))
            expires_at = int(time.time() + session_seconds)
            token = make_token(row["id"], expires_at)
            sessions[token] = {"user_id": row["id"], "expires": expires_at}
            anotar(row_to_dict(row), "INGRESO", "Entro al sistema")
            return send_json(self, {
                "token": token,
                "expiresAt": expires_at * 1000,
                "user": {"id": row["id"], "name": row["name"], "username": row["username"], "role": normalize_role(row["role"]), "active": row["active"]},
            })

        if parsed.path == "/api/activity":
            """Lo que la pantalla quiere dejar anotado y el servidor no ve.

            Abrir la historia de un paciente, entrar a una pantalla, imprimir
            una hoja: no cambian nada, asi que no pasan por ninguna otra ruta,
            pero son justo lo que hay que poder mirar despues. El detalle se
            corta para que nadie llene el registro desde afuera."""
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            accion = re.sub(r"[^A-Z_]", "", str(data.get("action") or "").upper())[:40]
            detalle = str(data.get("detail") or "").strip()[:300]
            if not accion or not detalle:
                return send_json(self, {"error": "Actividad incompleta."}, 400)
            # Estas ya las anota el servidor al guardar el paciente o la cita:
            # si ademas entran por aqui, cada una sale dos veces en el registro.
            if accion in {"PATIENT_CREATED", "PATIENT_UPDATED", "APPOINTMENT_CREATED"}:
                return send_json(self, {"ok": True})
            anotar(user, accion, detalle, str(data.get("patientId") or ""))
            return send_json(self, {"ok": True})

        if parsed.path == "/api/drive":
            # Fotos y radiografias en el Google Drive del consultorio. Conectar,
            # desconectar y borrar: el dueño y el administrador. Subir y editar:
            # quien maneja lo clinico. Mirar: cualquiera que haya entrado.
            # El respaldo del consultorio en ese mismo Drive: solo el
            # administrador, igual que «Exportar respaldo».
            user = require_auth(self)
            if not user:
                return
            data = read_json(self)
            accion = str(data.get("accion") or "")
            rol = normalize_role(user["role"])
            if accion in ("conectar", "desconectar", "borrar") and rol not in ("ADMIN", "DOCTOR"):
                return send_json(self, {"error": "Solo el dueño o el administrador puede hacer esto."}, 403)
            if accion.startswith("respaldo-") and rol != "ADMIN":
                return send_json(self, {"error": "Solo el administrador puede manejar el respaldo."}, 403)
            if accion in ("subir", "editar") and rol not in ("ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"):
                return send_json(self, {"error": "No tienes permiso para esta accion"}, 403)
            try:
                respuesta, estado = google_drive.atender(db, accion, data, user, vuelta_de_drive(self))
            except Exception as error:
                print(f"Fotos en Drive: {error}", flush=True)
                return send_json(self, {"error": "No se pudo completar con Google Drive."}, 424)
            if estado == "binario":
                cuerpo, tipo = respuesta
                self.send_response(200)
                self.send_header("Content-Type", tipo)
                self.send_header("Content-Length", str(len(cuerpo)))
                self.send_header("Cache-Control", "private, no-store")
                self.send_header("X-Content-Type-Options", "nosniff")
                self.end_headers()
                self.wfile.write(cuerpo)
                return
            if accion in ("subir", "borrar", "conectar", "desconectar") and estado == 200:
                anotar(user, {"subir": "FOTO_SUBIDA", "borrar": "FOTO_BORRADA", "conectar": "DRIVE_CONECTAR", "desconectar": "DRIVE_DESCONECTADO"}[accion],
                       {"subir": "Subió una foto del paciente", "borrar": "Mandó una foto a la papelera del Drive", "conectar": "Abrió la conexión con Google Drive", "desconectar": "Desconectó el Google Drive del consultorio"}[accion],
                       str(((data.get("meta") or {}).get("paciente")) or ""))
            if accion == "respaldo-guardar" and estado == 200:
                anotar(user, "RESPALDO_DRIVE", "Guardó un respaldo del consultorio en Google Drive")
            return send_json(self, respuesta, estado)

        if parsed.path == "/api/logout":
            token = self.headers.get("Authorization", "").replace("Bearer ", "").strip()
            anotar(auth_user(self), "SALIDA", "Salio del sistema")
            sessions.pop(token, None)
            return send_json(self, {"ok": True})

        if parsed.path == "/api/doctor-assignments":
            # Pasar los pacientes de un doctor a otro (2026-12-02). Cuando un
            # doctor deja el consultorio, sus pacientes seguian con el como
            # doctor asignado y las citas nuevas salian a su nombre. Renombrar
            # su usuario no cambia lo registrado, ni debe: lo que atendio, cobro
            # y firmo es suyo. Aqui cambia solo lo que viene: el doctor asignado
            # del paciente y las citas reservadas o confirmadas de hoy en adelante.
            quien = require_role(self, {"ADMIN", "DOCTOR"})
            if not quien:
                return
            data = read_json(self)
            desde = str(data.get("from") or "").strip()
            hacia = str(data.get("to") or "").strip()
            if not desde or not hacia:
                return send_json(self, {"error": "Elige de que doctor salen los pacientes y a cual pasan."}, 400)
            if desde == hacia:
                return send_json(self, {"error": "Elige dos doctores distintos."}, 400)
            hoy = today_lima()
            with db() as conn:
                # Quien recibe tiene que ser un doctor del consultorio: de la
                # lista de Configuracion o con usuario activo. Si la lista nunca
                # se guardo (rige la de fabrica del navegador), no hay con que
                # comparar y se acepta lo que el navegador ofrecio.
                try:
                    de_la_lista = json.loads(app_config().get("doctors") or "[]")
                except (TypeError, ValueError):
                    de_la_lista = []
                de_la_lista = [str(nombre).strip() for nombre in de_la_lista if str(nombre).strip()] if isinstance(de_la_lista, list) else []
                con_usuario = conn.execute(
                    "SELECT id FROM users WHERE TRIM(name) = ? AND active = 1 "
                    "AND role IN ('DOCTOR', 'DOCTOR_ATENCION', 'DOCTOR_TRABAJADOR')",
                    (hacia,),
                ).fetchone()
                if de_la_lista and hacia not in de_la_lista and not con_usuario:
                    return send_json(self, {"error": "El doctor que recibe a los pacientes tiene que estar en la lista de doctores del consultorio."}, 400)
                pacientes = int(conn.execute(
                    "SELECT COUNT(*) AS total FROM patients WHERE TRIM(doctor) = ? AND id <> 'mostrador' AND status <> 'ELIMINADO'",
                    (desde,),
                ).fetchone()["total"] or 0)
                citas = int(conn.execute(
                    "SELECT COUNT(*) AS total FROM appointments WHERE TRIM(doctor) = ? AND date >= ? "
                    "AND status IN ('RESERVADA', 'CONFIRMADA')",
                    (desde, hoy),
                ).fetchone()["total"] or 0)
                if not pacientes and not citas:
                    return send_json(self, {"error": f"{desde} no tiene pacientes asignados ni citas pendientes."}, 400)
                conn.execute(
                    "UPDATE patients SET doctor = ? WHERE TRIM(doctor) = ? AND id <> 'mostrador' AND status <> 'ELIMINADO'",
                    (hacia, desde),
                )
                conn.execute(
                    "UPDATE appointments SET doctor = ? WHERE TRIM(doctor) = ? AND date >= ? "
                    "AND status IN ('RESERVADA', 'CONFIRMADA')",
                    (hacia, desde, hoy),
                )
            anotar(
                quien,
                "DOCTOR_REASIGNADO",
                f"Paso {pacientes} paciente{'s' if pacientes != 1 else ''} y {citas} cita{'s' if citas != 1 else ''} "
                f"pendiente{'s' if citas != 1 else ''} de {desde} a {hacia}",
            )
            return send_json(self, {"ok": True, "pacientes": pacientes, "citas": citas, "assignments": doctor_assignments()})

        if parsed.path == "/api/users":
            # el dueno tambien crea y maneja usuarios; las cuentas de
            # administrador solo las toca el administrador (2026-10-31)
            quien = require_role(self, {"ADMIN", "DOCTOR"})
            if not quien:
                return
            data = read_json(self)
            es_admin = normalize_role(quien["role"]) == "ADMIN"
            if not es_admin:
                objetivo_id = data.get("id")
                with db() as conn:
                    objetivo = conn.execute("SELECT role FROM users WHERE id = ?", (objetivo_id,)).fetchone() if objetivo_id else None
                if (objetivo and normalize_role(objetivo["role"]) == "ADMIN") or normalize_role(data.get("role") or "") == "ADMIN":
                    return send_json(self, {"error": "Solo el administrador puede crear o cambiar cuentas de administrador."}, 403)
            # Borrar la cuenta: se va la llave para entrar, no lo que la persona
            # atendio. El administrador principal no se borra, ni uno a si mismo.
            if data.get("delete"):
                item_id = data.get("id")
                if not item_id:
                    return send_json(self, {"error": "Usuario no indicado."}, 400)
                if item_id == "u-admin":
                    return send_json(self, {"error": "El administrador principal no se puede eliminar."}, 400)
                if quien["id"] == item_id:
                    return send_json(self, {"error": "No puedes eliminar tu propia cuenta."}, 400)
                with db() as conn:
                    fila = conn.execute("SELECT id, name FROM users WHERE id = ?", (item_id,)).fetchone()
                    if not fila:
                        return send_json(self, {"error": "Usuario no encontrado."}, 404)
                    conn.execute("DELETE FROM users WHERE id = ?", (item_id,))
                    add_audit_event(conn, quien, "USUARIO_ELIMINADO", f"Elimino la cuenta de {fila['name']}", item_id)
                # las sesiones abiertas de esa cuenta dejan de valer al momento
                for token, sesion in list(sessions.items()):
                    if sesion.get("user_id") == item_id:
                        sessions.pop(token, None)
                return send_json(self, {"ok": True, "id": item_id})
            item_id = data.get("id") or now_id("user")
            password = str(data.get("password") or "")
            with db() as conn:
                existing = conn.execute("SELECT id, password_hash FROM users WHERE id = ?", (item_id,)).fetchone()
                if not existing and not password:
                    return send_json(self, {"error": "Ingresa una contrasena para crear el usuario."}, 400)
                password_hash = hash_password(password) if password else existing["password_hash"]
                try:
                    conn.execute(
                        """
                        INSERT INTO users (id, name, username, password_hash, role, active, cop, sello)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(id) DO UPDATE SET
                          name=excluded.name, username=excluded.username,
                          password_hash=excluded.password_hash, role=excluded.role,
                          active=excluded.active, cop=excluded.cop, sello=excluded.sello,
                          updated_at=CURRENT_TIMESTAMP
                        """,
                        (
                            item_id,
                            data["name"].strip(),
                            data["username"].strip(),
                            password_hash,
                            normalize_role(data["role"]),
                            1 if data.get("active", True) else 0,
                            str(data.get("cop", "") or "").strip(),
                            str(data.get("sello", "") or "").strip(),
                        ),
                    )
                except sqlite3.IntegrityError:
                    return send_json(self, {"error": "Ese nombre de usuario ya existe."}, 409)
            return send_json(self, {"ok": True, "id": item_id})

        user = require_auth(self)
        if not user:
            return

        if parsed.path == "/api/patients":
            if not require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"}):
                return
            data = read_json(self)
            if data.get("hideReceptionNew"):
                if not require_role(self, {"ADMIN"}):
                    return
                item_id = data.get("id")
                if not item_id:
                    return send_json(self, {"error": "Paciente no indicado."}, 400)
                with db() as conn:
                    patient = conn.execute("SELECT id, name, dni FROM patients WHERE id = ?", (item_id,)).fetchone()
                    if not patient:
                        return send_json(self, {"error": "Paciente no encontrado."}, 404)
                    conn.execute(
                        "UPDATE patients SET hide_from_reception_new = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                        (item_id,),
                    )
                    add_audit_event(
                        conn,
                        user,
                        "PATIENT_RECEPTION_NEW_HIDDEN",
                        f"Oculto de nuevos recepcion: {patient['name']} ({patient['dni']})",
                        item_id,
                    )
                return send_json(self, {"ok": True, "id": item_id})
            if data.get("asignarHistoria"):
                # Numero de historia clinica: se da la primera vez que se imprime la
                # historia del paciente. Lo calcula el servidor para que dos equipos
                # no entreguen el mismo numero; si ya tenia uno, se devuelve ese.
                item_id = data.get("id")
                if not item_id:
                    return send_json(self, {"error": "Paciente no indicado."}, 400)
                with db() as conn:
                    fila = conn.execute(
                        "SELECT id, name, historia_numero, historia_desde, historia_hora FROM patients WHERE id = ?",
                        (item_id,),
                    ).fetchone()
                    if not fila:
                        return send_json(self, {"error": "Paciente no encontrado."}, 404)
                    if fila["historia_numero"]:
                        return send_json(self, {
                            "ok": True,
                            "historiaNumero": int(fila["historia_numero"]),
                            "historiaDesde": fila["historia_desde"] or "",
                            "historiaHora": fila["historia_hora"] or "",
                        })
                    ultimo = conn.execute("SELECT COALESCE(MAX(historia_numero), 0) AS n FROM patients").fetchone()["n"]
                    siguiente = int(ultimo or 0) + 1
                    desde = today_lima()
                    # la hoja pide fecha y hora de apertura, y son las de ahora
                    hora = now_lima().strftime("%H:%M")
                    conn.execute(
                        "UPDATE patients SET historia_numero = ?, historia_desde = ?, historia_hora = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                        (siguiente, desde, hora, item_id),
                    )
                    add_audit_event(
                        conn,
                        user,
                        "HISTORIA_CLINICA_NUMERO",
                        f"Abrio la historia clinica N.{siguiente:04d} de {fila['name']}",
                        item_id,
                    )
                return send_json(self, {"ok": True, "historiaNumero": siguiente, "historiaDesde": desde, "historiaHora": hora})
            if data.get("delete"):
                if not require_role(self, {"ADMIN", "DOCTOR"}):
                    return
                item_id = data.get("id")
                if not item_id:
                    return send_json(self, {"error": "Paciente no indicado."}, 400)
                with db() as conn:
                    row = conn.execute("SELECT id, name, dni FROM patients WHERE id = ?", (item_id,)).fetchone()
                    if not row:
                        return send_json(self, {"error": "Paciente no encontrado."}, 404)
                    # Borrar la fila del paciente se lleva en cadena sus pagos: ese
                    # dinero desapareceria de la caja y los cierres dejarian de
                    # cuadrar. Por eso, con pagos, el paciente no se borra: se
                    # marca ELIMINADO -deja de salir en todas las listas- y se
                    # quitan sus citas, su historia y su odontograma. Los pagos y
                    # los comprobantes no se tocan. Y solo si ya esta inactivo
                    # (pedido 2026-11-25): al que sigue viniendo no se le elimina.
                    pagos = conn.execute(
                        "SELECT COUNT(*) AS total, COALESCE(SUM(amount), 0) AS suma FROM payments WHERE patient_id = ?",
                        (item_id,),
                    ).fetchone()
                    if int(pagos["total"] or 0) > 0:
                        cuantos = int(pagos["total"])
                        if not paciente_inactivo(conn, item_id):
                            return send_json(self, {"error": (
                                f"No se puede eliminar todavia: este paciente tiene {cuantos} pago{'s' if cuantos != 1 else ''} "
                                f"por S/ {float(pagos['suma'] or 0):.2f} en caja y sigue activo.\n\n"
                                "Un paciente con pagos se puede eliminar cuando pase a INACTIVO; sus pagos se quedan en caja.\n\n"
                                "Si el problema es que el nombre esta mal escrito, editalo con el boton Editar."
                            )}, 409)
                        citas = conn.execute(
                            "SELECT COUNT(*) AS total FROM appointments WHERE patient_id = ?", (item_id,)
                        ).fetchone()
                        for tabla in ("appointments", "clinical_history", "odontogram", "odontogram_snapshots",
                                      "proformas", "consentimientos", "patient_photos"):
                            conn.execute(f"DELETE FROM {tabla} WHERE patient_id = ?", (item_id,))
                        conn.execute(
                            "UPDATE patients SET status = 'ELIMINADO', phone = '', notes = '' WHERE id = ?", (item_id,)
                        )
                        n_citas = int(citas["total"] or 0)
                        add_audit_event(
                            conn,
                            user,
                            "PATIENT_DELETED",
                            f"Elimino paciente: {row['name']} ({row['dni'] or 'sin DNI'})"
                            + (f" con {n_citas} cita{'s' if n_citas != 1 else ''}" if n_citas else "")
                            + ("; su pago se queda en caja" if cuantos == 1 else f"; sus {cuantos} pagos se quedan en caja"),
                            "",
                        )
                        return send_json(self, {"ok": True, "id": item_id, "conservaPagos": True})
                    citas = conn.execute(
                        "SELECT COUNT(*) AS total FROM appointments WHERE patient_id = ?", (item_id,)
                    ).fetchone()
                    conn.execute("DELETE FROM patients WHERE id = ?", (item_id,))
                    # Queda anotado quien lo elimino: antes no dejaba ninguna linea.
                    n_citas = int(citas["total"] or 0)
                    add_audit_event(
                        conn,
                        user,
                        "PATIENT_DELETED",
                        f"Elimino paciente: {row['name']} ({row['dni'] or 'sin DNI'})"
                        + (f" con {n_citas} cita{'s' if n_citas != 1 else ''}" if n_citas else ""),
                        "",
                    )
                return send_json(self, {"ok": True, "id": item_id})
            item_id = data.get("id") or now_id("p")
            validation_errors, patient_values = validate_patient_payload(data)
            if validation_errors:
                return send_json(self, {"error": "\n".join(validation_errors)}, 400)
            with db() as conn:
                existing_patient = conn.execute("SELECT id, name, hide_from_reception_new FROM patients WHERE id = ?", (item_id,)).fetchone()
                duplicate_dni = conn.execute(
                    "SELECT id FROM patients WHERE dni = ? AND id <> ? AND status <> 'ELIMINADO'",
                    (patient_values["dni"], item_id),
                ).fetchone()
                if duplicate_dni:
                    return send_json(self, {"error": "Ya existe otro paciente registrado con ese DNI."}, 409)
                hidden_from_reception_new = (
                    1
                    if data.get("hideFromReceptionNew") or data.get("hide_from_reception_new")
                    else int(existing_patient["hide_from_reception_new"] or 0) if existing_patient else 0
                )
                conn.execute(
                    """
                    INSERT INTO patients (
                      id, dni, name, phone, birth_date, doctor, main_treatment, status, notes,
                      created_by_id, created_by_name, created_by_role, hide_from_reception_new,
                      presupuesto,
                      historia_hora,
                      address,
                      sexo,
                      birth_place,
                      origin,
                      education,
                      marital_status,
                      occupation,
                      travels,
                      emergency_contact,
                      chief_complaint,
                      companion,
                      allergies,
                      medications,
                      personal_history,
                      family_history,
                      current_illness,
                      illness_time,
                      symptoms,
                      anamnesis,
                      biological_functions,
                      guardian_name,
                      guardian_dni,
                      guardian_relation,
                      guardian_phone,
                      guardian_address
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      dni=excluded.dni, name=excluded.name, phone=excluded.phone,
                      birth_date=excluded.birth_date,
                      doctor=excluded.doctor, main_treatment=excluded.main_treatment,
                      status=excluded.status, notes=excluded.notes,
                      hide_from_reception_new=excluded.hide_from_reception_new,
                      presupuesto=excluded.presupuesto,
                      historia_hora=excluded.historia_hora,
                      address=excluded.address,
                      sexo=excluded.sexo,
                      birth_place=excluded.birth_place,
                      origin=excluded.origin,
                      education=excluded.education,
                      marital_status=excluded.marital_status,
                      occupation=excluded.occupation,
                      travels=excluded.travels,
                      emergency_contact=excluded.emergency_contact,
                      chief_complaint=excluded.chief_complaint,
                      companion=excluded.companion,
                      allergies=excluded.allergies,
                      medications=excluded.medications,
                      personal_history=excluded.personal_history,
                      family_history=excluded.family_history,
                      current_illness=excluded.current_illness,
                      illness_time=excluded.illness_time,
                      symptoms=excluded.symptoms,
                      anamnesis=excluded.anamnesis,
                      biological_functions=excluded.biological_functions,
                      guardian_name=excluded.guardian_name,
                      guardian_dni=excluded.guardian_dni,
                      guardian_relation=excluded.guardian_relation,
                      guardian_phone=excluded.guardian_phone,
                      guardian_address=excluded.guardian_address,
                      updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        patient_values["dni"],
                        patient_values["name"],
                        patient_values["phone"],
                        patient_values["birthDate"],
                        data.get("doctor", ""),
                        data.get("mainTreatment", ""),
                        data.get("status", "NUEVO"),
                        data.get("notes", ""),
                        user["id"],
                        user["name"],
                        normalize_role(user["role"]),
                        hidden_from_reception_new,
                        json.dumps(data.get("presupuesto"), ensure_ascii=False) if data.get("presupuesto") else None,
                        str(data.get("historiaHora", "") or "").strip(),
                        str(data.get("address", "") or "").strip(),
                        str(data.get("sexo", "") or "").strip(),
                        str(data.get("birthPlace", "") or "").strip(),
                        str(data.get("origin", "") or "").strip(),
                        str(data.get("education", "") or "").strip(),
                        str(data.get("maritalStatus", "") or "").strip(),
                        str(data.get("occupation", "") or "").strip(),
                        str(data.get("travels", "") or "").strip(),
                        str(data.get("emergencyContact", "") or "").strip(),
                        str(data.get("chiefComplaint", "") or "").strip(),
                        str(data.get("companion", "") or "").strip(),
                        str(data.get("allergies", "") or "").strip(),
                        str(data.get("medications", "") or "").strip(),
                        str(data.get("personalHistory", "") or "").strip(),
                        str(data.get("familyHistory", "") or "").strip(),
                        str(data.get("currentIllness", "") or "").strip(),
                        str(data.get("illnessTime", "") or "").strip(),
                        str(data.get("symptoms", "") or "").strip(),
                        str(data.get("anamnesis", "") or "").strip(),
                        str(data.get("biologicalFunctions", "") or "").strip(),
                        str(data.get("guardianName", "") or "").strip(),
                        str(data.get("guardianDni", "") or "").strip(),
                        str(data.get("guardianRelation", "") or "").strip(),
                        str(data.get("guardianPhone", "") or "").strip(),
                        str(data.get("guardianAddress", "") or "").strip(),
                    ),
                )
                if isinstance(data.get("hojas"), dict):
                    conn.execute(
                        "UPDATE patients SET hojas = ? WHERE id = ?",
                        (json.dumps(data["hojas"], ensure_ascii=False), item_id),
                    )
                action = "PATIENT_CREATED" if not existing_patient else "PATIENT_UPDATED"
                label = "Ingreso paciente" if not existing_patient else "Edito paciente"
                add_audit_event(conn, user, action, f"{label}: {patient_values['name']} ({patient_values['dni']})", item_id)
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/patient-contact":
            # Resultado de una llamada de seguimiento. Cada resultado decide
            # cuando vuelve el paciente a la lista, para no llamarlo dos veces
            # por lo mismo ni perderlo si quedo en algo.
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            patient_id = str(data.get("patientId") or "").strip()
            result = str(data.get("result") or "").strip().upper()
            espera = {
                "VOLVERA": None,          # la fecha la indica quien llama
                "NO_CONTESTO": 3,
                "NUMERO_ERRADO": 365,
                "NO_INTERESA": 180,
                "SIN_RESULTADO": 7,
            }
            if result not in espera:
                return send_json(self, {"error": "Resultado de llamada no valido."}, 400)
            if not patient_id:
                return send_json(self, {"error": "Paciente no indicado."}, 400)

            hoy = today_lima()
            if result == "VOLVERA":
                snooze = str(data.get("snoozeUntil") or "").strip()[:10]
                if not valid_iso_date(snooze) or snooze <= hoy:
                    return send_json(self, {"error": "Indica para cuando quedo el paciente."}, 400)
            else:
                # add_days_iso y no date.fromisoformat: mas abajo do_POST asigna
                # una variable local llamada date, que tapa el import en toda la
                # funcion y hace fallar cualquier uso previo
                snooze = add_days_iso(hoy, espera[result])

            with db() as conn:
                existe = conn.execute("SELECT name FROM patients WHERE id = ?", (patient_id,)).fetchone()
                if not existe:
                    return send_json(self, {"error": "Paciente no encontrado."}, 404)
                conn.execute(
                    """
                    UPDATE patients
                    SET contact_date = ?, contact_result = ?, contact_note = ?,
                        contact_snooze = ?, contact_by = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                    """,
                    (hoy, result, str(data.get("note") or "")[:400], snooze,
                     user["name"], patient_id),
                )
                add_audit_event(conn, user, "PATIENT_CONTACT",
                                f"Llamada a {existe['name']}: {result}", patient_id)
            return send_json(self, {"ok": True, "id": patient_id, "snoozeUntil": snooze})

        if parsed.path == "/api/appointments":
            if not require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"}):
                return
            data = read_json(self)
            if data.get("delete"):
                item_id = data.get("id")
                if not item_id:
                    return send_json(self, {"error": "Cita no indicada."}, 400)
                with db() as conn:
                    conn.execute("DELETE FROM appointments WHERE id = ?", (item_id,))
                return send_json(self, {"ok": True, "id": item_id})
            item_id = data.get("id") or now_id("appt")
            follow_up_status = data.get("followUpStatus") or data.get("follow_up_status") or ""
            follow_up_comment = data.get("followUpComment") or data.get("follow_up_comment") or ""
            new_appointment_id = data.get("newAppointmentId") or data.get("new_appointment_id") or ""
            reminder_sent_at = data.get("reminderSentAt") if "reminderSentAt" in data else data.get("reminder_sent_at")
            reminder_sent_by = data.get("reminderSentBy") if "reminderSentBy" in data else data.get("reminder_sent_by")
            free_statuses = {"CANCELADA", "REPROGRAMADA", "NO_ASISTIO"}
            with db() as conn:
                existing_appointment = conn.execute(
                    "SELECT id, status, patient_id, date, time, reminder_sent_at, reminder_sent_by FROM appointments WHERE id = ?",
                    (item_id,),
                ).fetchone()
                if reminder_sent_at is None and existing_appointment:
                    reminder_sent_at = existing_appointment["reminder_sent_at"] or ""
                if reminder_sent_by is None and existing_appointment:
                    reminder_sent_by = existing_appointment["reminder_sent_by"] or ""
                # La cita cambio de dia: el recordatorio que tenia hablaba de la
                # fecha vieja. Con la marca puesta, el servicio de WhatsApp la
                # daba por avisada y el paciente no recibia nada para la fecha
                # nueva. Se compara contra lo guardado y no contra lo que manda
                # el navegador, que puede traer una copia atrasada.
                if existing_appointment and str(existing_appointment["date"] or "")[:10] != str(data.get("date") or "")[:10]:
                    reminder_sent_at = ""
                    reminder_sent_by = ""
                if data.get("status") not in free_statuses:
                    duplicate_patient = conn.execute(
                        """
                        SELECT appointments.time
                        FROM appointments
                        LEFT JOIN patients existing_patient ON existing_patient.id = appointments.patient_id
                        LEFT JOIN patients candidate_patient ON candidate_patient.id = ?
                        WHERE appointments.date = ?
                          AND appointments.id <> ?
                          AND appointments.status NOT IN ('CANCELADA', 'REPROGRAMADA', 'NO_ASISTIO')
                          AND (
                            appointments.patient_id = ?
                            OR UPPER(TRIM(COALESCE(existing_patient.name, ''))) = UPPER(TRIM(COALESCE(candidate_patient.name, '')))
                          )
                        LIMIT 1
                        """,
                        (data["patientId"], data["date"], item_id, data["patientId"]),
                    ).fetchone()
                    if duplicate_patient:
                        return send_json(self, {"error": f"Este paciente ya tiene una cita activa ese dia a las {duplicate_patient['time']}."}, 409)
                    conflict_unit = conn.execute(
                        "SELECT id FROM appointments WHERE date=? AND time=? AND unit=? AND id<>? AND status NOT IN ('CANCELADA', 'REPROGRAMADA', 'NO_ASISTIO')",
                        (data["date"], data["time"], data["unit"], item_id),
                    ).fetchone()
                    conflict_doctor = conn.execute(
                        "SELECT id FROM appointments WHERE date=? AND time=? AND doctor=? AND id<>? AND status NOT IN ('CANCELADA', 'REPROGRAMADA', 'NO_ASISTIO')",
                        (data["date"], data["time"], data["doctor"], item_id),
                    ).fetchone()
                    if conflict_unit:
                        return send_json(self, {"error": "La unidad ya esta ocupada en esa hora."}, 409)
                    if conflict_doctor:
                        return send_json(self, {"error": "El doctor ya tiene una cita en esa hora."}, 409)
                conn.execute(
                    """
                    INSERT INTO appointments (
                      id, date, time, unit, doctor, patient_id, service, duration, status, notes,
                      follow_up_status, follow_up_comment, new_appointment_id, reminder_sent_at, reminder_sent_by,
                      confirmada
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      date=excluded.date, time=excluded.time, unit=excluded.unit,
                      doctor=excluded.doctor, patient_id=excluded.patient_id,
                      service=excluded.service, duration=excluded.duration,
                      status=excluded.status, notes=excluded.notes,
                      follow_up_status=excluded.follow_up_status,
                      follow_up_comment=excluded.follow_up_comment,
                      new_appointment_id=excluded.new_appointment_id,
                      reminder_sent_at=excluded.reminder_sent_at,
                      reminder_sent_by=excluded.reminder_sent_by,
                      confirmada=excluded.confirmada,
                      updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        data["date"],
                        data["time"],
                        data["unit"],
                        data["doctor"],
                        data["patientId"],
                        data["service"],
                        data.get("duration"),
                        data["status"],
                        data.get("notes", ""),
                        follow_up_status,
                        follow_up_comment,
                        new_appointment_id,
                        reminder_sent_at or "",
                        reminder_sent_by or "",
                        1 if data.get("confirmada") else 0,
                    ),
                )
                # «Atendido» en Seguimiento de citas: ya se hablo con el paciente
                # que pidio reprogramar por WhatsApp.
                if data.get("whatsappAtendidoAt"):
                    recordatorios.marcar_atendido(conn, item_id, data.get("whatsappAtendidoAt"))
                patient = conn.execute("SELECT name FROM patients WHERE id = ?", (data["patientId"],)).fetchone()
                audit_event = appointment_audit_event(data, existing_appointment, patient["name"] if patient else "")
                if audit_event:
                    action, detail = audit_event
                    add_audit_event(conn, user, action, detail, data["patientId"])
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/patient-photo":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})  # recepcion escribe en la historia desde 2026-11-03
            if not user:
                return
            data = read_json(self)
            patient_id = str(data.get("id") or "").strip()
            if not patient_id:
                return send_json(self, {"error": "Falta el paciente."}, 400)
            with db() as conn:
                if data.get("delete"):
                    conn.execute("DELETE FROM patient_photos WHERE patient_id = ?", (patient_id,))
                else:
                    foto = str(data.get("foto") or "")
                    if not foto.startswith("data:image/") or len(foto) > 200000:
                        return send_json(self, {"error": "La foto no es valida o pesa demasiado."}, 400)
                    conn.execute("DELETE FROM patient_photos WHERE patient_id = ?", (patient_id,))
                    conn.execute(
                        "INSERT INTO patient_photos (patient_id, foto, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
                        (patient_id, foto),
                    )
            accion = "Quito" if data.get("delete") else "Guardo"
            anotar(user, "FOTO_PACIENTE", f"{accion} la foto de {nombre_de_paciente(patient_id)}", patient_id)
            return send_json(self, {"ok": True})

        if parsed.path == "/api/clinical-history":
            # Recepcion escribe la nota: toma los datos mientras el paciente
            # espera y el doctor dicta. Lo que no puede tocar -odontograma,
            # presupuesto, proformas y firmas- se cierra en la pantalla, no
            # aqui, porque viajan por otras rutas.
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id") or now_id("hist")
            with db() as conn:
                conn.execute(
                    """
                    INSERT INTO clinical_history (
                      id, patient_id, date, attended_by, attended, reason, anamnesis,
                      exam, diagnosis, plan, procedure_done, instructions, agreed_price,
                      credit_pending, credit_amount, credit_due_date, credit_note, plan_budget,
                      current_illness,
                      illness_time,
                      symptoms,
                      biological_functions,
                      family_history,
                      personal_history,
                      blood_pressure,
                      pulse,
                      temperature,
                      heart_rate,
                      resp_rate,
                      oral_exam,
                      final_diagnosis,
                      work_plan,
                      prognosis,
                      recommendations,
                      follow_up,
                      professional,
                      firma,
                      firmada_por,
                      firmada_el,
                      discharged
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      patient_id=excluded.patient_id, date=excluded.date,
                      attended_by=excluded.attended_by, attended=excluded.attended,
                      reason=excluded.reason, anamnesis=excluded.anamnesis,
                      exam=excluded.exam, diagnosis=excluded.diagnosis,
                      plan=excluded.plan, procedure_done=excluded.procedure_done,
                      instructions=excluded.instructions, agreed_price=excluded.agreed_price,
                      credit_pending=excluded.credit_pending, credit_amount=excluded.credit_amount,
                      credit_due_date=excluded.credit_due_date, credit_note=excluded.credit_note,
                      plan_budget=excluded.plan_budget,
                      current_illness=excluded.current_illness,
                      illness_time=excluded.illness_time,
                      symptoms=excluded.symptoms,
                      biological_functions=excluded.biological_functions,
                      family_history=excluded.family_history,
                      personal_history=excluded.personal_history,
                      blood_pressure=excluded.blood_pressure,
                      pulse=excluded.pulse,
                      temperature=excluded.temperature,
                      heart_rate=excluded.heart_rate,
                      resp_rate=excluded.resp_rate,
                      oral_exam=excluded.oral_exam,
                      final_diagnosis=excluded.final_diagnosis,
                      work_plan=excluded.work_plan,
                      prognosis=excluded.prognosis,
                      recommendations=excluded.recommendations,
                      follow_up=excluded.follow_up,
                      professional=excluded.professional,
                      firma=excluded.firma,
                      firmada_por=excluded.firmada_por,
                      firmada_el=excluded.firmada_el,
                      discharged=excluded.discharged,
                      updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        data["patientId"],
                        data["date"],
                        data["attendedBy"],
                        1 if data.get("attended", True) else 0,
                        data.get("reason", ""),
                        data.get("anamnesis", ""),
                        data.get("exam", ""),
                        data.get("diagnosis", ""),
                        data.get("plan", ""),
                        data.get("procedure", ""),
                        data.get("instructions", ""),
                        float(data.get("agreedPrice") or 0),
                        1 if data.get("creditPending") else 0,
                        float(data.get("creditAmount") or data.get("agreedPrice") or 0),
                        data.get("creditDueDate", ""),
                        data.get("creditNote", ""),
                        float(data.get("planBudget") or 0),
                        str(data.get("currentIllness", "") or ""),
                        str(data.get("illnessTime", "") or ""),
                        str(data.get("symptoms", "") or ""),
                        str(data.get("biologicalFunctions", "") or ""),
                        str(data.get("familyHistory", "") or ""),
                        str(data.get("personalHistory", "") or ""),
                        str(data.get("bloodPressure", "") or ""),
                        str(data.get("pulse", "") or ""),
                        str(data.get("temperature", "") or ""),
                        str(data.get("heartRate", "") or ""),
                        str(data.get("respRate", "") or ""),
                        str(data.get("oralExam", "") or ""),
                        str(data.get("finalDiagnosis", "") or ""),
                        str(data.get("workPlan", "") or ""),
                        str(data.get("prognosis", "") or ""),
                        str(data.get("recommendations", "") or ""),
                        str(data.get("followUp", "") or ""),
                        str(data.get("professional", "") or ""),
                        str(data.get("firma", "") or ""),
                        str(data.get("firmadaPor", "") or ""),
                        str(data.get("firmadaEl", "") or ""),
                        1 if data.get("discharged") else 0,
                    ),
                )
                for clave, columna in (("evolucion", "evolucion"), ("cie10", "cie10"), ("hora", "hora"), ("altaPaciente", "alta_paciente")):
                    if clave in data and data[clave] is not None:
                        conn.execute(
                            f"UPDATE clinical_history SET {columna} = ? WHERE id = ?",
                            (str(data[clave] or ""), item_id),
                        )
                if "fueraDeEvolucion" in data and data["fueraDeEvolucion"] is not None:
                    conn.execute(
                        "UPDATE clinical_history SET fuera_de_evolucion = ? WHERE id = ?",
                        ("1" if data["fueraDeEvolucion"] else "", item_id),
                    )
                if data.get("attended", True):
                    conn.execute(
                        """
                        UPDATE patients
                        SET status = 'ACTIVO', updated_at = CURRENT_TIMESTAMP
                        WHERE id = ?
                        """,
                        (data["patientId"],),
                    )
                    if "appointmentId" in data:
                        # El navegador elige la cita que corresponde a esta nota. Antes se
                        # marcaban todas las del paciente ese dia: una cancelada volvia como
                        # atendida, y con dos citas el mismo dia se marcaban las dos.
                        cita = str(data.get("appointmentId") or "").strip()
                        if cita:
                            conn.execute(
                                """
                                UPDATE appointments
                                SET status = 'ATENDIDA', updated_at = CURRENT_TIMESTAMP
                                WHERE id = ? AND patient_id = ?
                                """,
                                (cita, data["patientId"]),
                            )
                            conn.execute(
                                """
                                UPDATE appointments
                                SET follow_up_status = 'CERRADO', updated_at = CURRENT_TIMESTAMP
                                WHERE new_appointment_id = ?
                                """,
                                (cita,),
                            )
                    else:
                        # una pantalla que todavia no se recargo no manda la cita: se
                        # mantiene lo de antes para no dejar su nota sin marcar
                        conn.execute(
                            """
                            UPDATE appointments
                            SET status = 'ATENDIDA', updated_at = CURRENT_TIMESTAMP
                            WHERE patient_id = ? AND date = ?
                            """,
                            (data["patientId"], data["date"]),
                        )
                        conn.execute(
                            """
                            UPDATE appointments
                            SET follow_up_status = 'CERRADO', updated_at = CURRENT_TIMESTAMP
                            WHERE new_appointment_id IN (
                              SELECT id FROM appointments WHERE patient_id = ? AND date = ?
                            )
                            """,
                            (data["patientId"], data["date"]),
                        )
            pid = str(data.get("patientId") or "")
            anotar(user, "NOTA_CLINICA", f"Guardo la nota clinica de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/receivables":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            if data.get("delete"):
                # Anular una deuda anotada por error la borra de verdad. Antes
                # solo se le apagaba la marca de pendiente y el monto seguia en
                # pie, asi que el paciente la seguia debiendo y la deuda
                # reaparecia en Caja como atencion pendiente.
                # Solo el doctor y el administrador, y solo si no hay ningun
                # cobro colgando: borrarla con pagos dejaria ese dinero sin a
                # que atencion pertenece.
                if normalize_role(user["role"]) not in {"ADMIN", "DOCTOR"}:
                    return send_json(self, {"error": "Solo doctores y administrador pueden anular una deuda."}, 403)
                item_id = data.get("id")
                if not item_id:
                    return send_json(self, {"error": "Deuda no indicada."}, 400)
                with db() as conn:
                    cobros = conn.execute(
                        "SELECT COUNT(*) AS total FROM payments WHERE history_id = ?",
                        (item_id,),
                    ).fetchone()
                    if cobros and cobros["total"]:
                        return send_json(self, {"error": "Esa deuda ya tiene cobros: no se puede borrar."}, 400)
                    conn.execute("DELETE FROM clinical_history WHERE id = ?", (item_id,))
                pid = str(data.get("patientId") or "")
                anotar(user, "DEUDA_ANULADA", f"Anulo una deuda de {nombre_de_paciente(pid)}", pid)
                return send_json(self, {"ok": True, "id": item_id, "deleted": True})
            item_id = data.get("id") or now_id("hist")
            edit_amount = bool(data.get("editAmount"))
            with db() as conn:
                existing = conn.execute("SELECT id FROM clinical_history WHERE id = ?", (item_id,)).fetchone()
                if existing and (edit_amount or normalize_role(user["role"]) == "RECEPCION"):
                    if normalize_role(user["role"]) not in {"ADMIN", "DOCTOR"}:
                        return send_json(self, {"error": "Solo doctores y administrador pueden editar el monto."}, 403)
                conn.execute(
                    """
                    INSERT INTO clinical_history (
                      id, patient_id, date, attended_by, attended, reason, anamnesis,
                      exam, diagnosis, plan, procedure_done, instructions, agreed_price,
                      credit_pending, credit_amount, credit_due_date, credit_note
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      agreed_price=excluded.agreed_price,
                      credit_pending=excluded.credit_pending,
                      credit_amount=excluded.credit_amount,
                      credit_due_date=excluded.credit_due_date,
                      credit_note=excluded.credit_note,
                      updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        data["patientId"],
                        data.get("date") or date.today().isoformat(),
                        data.get("attendedBy", ""),
                        1,
                        data.get("reason", "Cuenta por cobrar"),
                        data.get("anamnesis", ""),
                        data.get("exam", ""),
                        data.get("diagnosis", ""),
                        data.get("plan", ""),
                        data.get("procedure", ""),
                        data.get("instructions", ""),
                        float(data.get("agreedPrice") or data.get("creditAmount") or 0),
                        # Anular la deuda la deja de pendiente. Solo un false
                        # expreso la anula: si el dato no viene, sigue pendiente
                        # como siempre, y una deuda anulada guarda monto 0.
                        0 if data.get("creditPending") is False else 1,
                        0.0 if data.get("creditPending") is False else float(data.get("creditAmount") or data.get("agreedPrice") or 0),
                        data.get("creditDueDate", ""),
                        data.get("creditNote", ""),
                    ),
                )
                # Anotar la deuda de quien se atendio pone su cita en verde, igual
                # que guardar su nota o cobrarle. El navegador elige la cita con las
                # mismas reglas del cobro; al corregir el monto no se toca.
                cita = str(data.get("appointmentId") or "").strip()
                if cita and not existing:
                    conn.execute(
                        "UPDATE appointments SET status = 'ATENDIDA', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND patient_id = ?",
                        (cita, data["patientId"]),
                    )
            pid = str(data.get("patientId") or "")
            anotar(user, "DEUDA", f"Anoto una deuda de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/treatments":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})  # recepcion escribe en la historia desde 2026-11-03
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id") or now_id("t")
            with db() as conn:
                conn.execute(
                    """
                    INSERT INTO treatments (id, patient_id, service, teeth, budget, status, notes)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      patient_id=excluded.patient_id, service=excluded.service,
                      teeth=excluded.teeth, budget=excluded.budget,
                      status=excluded.status, notes=excluded.notes,
                      updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        data["patientId"],
                        data["service"],
                        data.get("teeth", ""),
                        float(data.get("budget") or 0),
                        data["status"],
                        data.get("notes", ""),
                    ),
                )
            pid = str(data.get("patientId") or "")
            servicio = str(data.get("service") or "tratamiento")
            anotar(user, "PLAN_TRATAMIENTO", f"Guardo {servicio} en el plan de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/odontogram":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})  # recepcion escribe en la historia desde 2026-11-03
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id") or now_id("odo")
            with db() as conn:
                conn.execute(
                    """
                    INSERT INTO odontogram (id, patient_id, tooth, condition, note, findings)
                    VALUES (?, ?, ?, ?, ?, ?)
                    ON CONFLICT(patient_id, tooth) DO UPDATE SET
                      condition=excluded.condition, note=excluded.note,
                      findings=excluded.findings,
                      updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        data["patientId"],
                        data["tooth"],
                        data["condition"],
                        data.get("note", ""),
                        data.get("findings", ""),
                    ),
                )
                row = conn.execute(
                    "SELECT id FROM odontogram WHERE patient_id=? AND tooth=?",
                    (data["patientId"], data["tooth"]),
                ).fetchone()
            pid = str(data.get("patientId") or "")
            anotar(user, "ODONTOGRAMA", f"Marco el diente {data.get('tooth')} de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": row["id"] if row else item_id})

        if parsed.path == "/api/odontogram-snapshots":
            # Una copia por paciente, hoja y dia: guardar otra vez el mismo dia
            # reemplaza la copia de ese dia con lo ultimo. Antes cada guardado
            # sumaba una fila y el historial se llenaba de copias iguales. Las
            # repetidas que ya estaban no se borran: la pantalla muestra la ultima.
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})  # recepcion escribe en la historia desde 2026-11-03
            if not user:
                return
            data = read_json(self)
            ficha = str(data.get("ficha") or "").strip()
            if not data.get("patientId") or not ficha:
                return send_json(self, {"error": "Falta el paciente o la ficha."}, 400)
            item_id = data.get("id") or now_id("odocopia")
            hoja = "evolucion" if data.get("sheet") == "evolucion" else "inicial"
            fecha = data.get("date") or today_lima()
            guardada = data.get("savedAt") or datetime.now().isoformat()
            nota = str(data.get("note") or "").strip()
            with db() as conn:
                previa = conn.execute(
                    "SELECT id, note FROM odontogram_snapshots "
                    "WHERE patient_id = ? AND sheet = ? AND date = ? "
                    "ORDER BY saved_at DESC LIMIT 1",
                    (data["patientId"], hoja, fecha),
                ).fetchone()
                if previa:
                    # la nota nueva manda; si viene vacia se conserva la que tenia
                    conn.execute(
                        "UPDATE odontogram_snapshots SET saved_at = ?, doctor = ?, note = ?, ficha = ? WHERE id = ?",
                        (guardada, data.get("doctor", ""), nota or (previa["note"] or ""), ficha, previa["id"]),
                    )
                    item_id = previa["id"]
                else:
                    conn.execute(
                        """
                        INSERT INTO odontogram_snapshots
                          (id, patient_id, sheet, date, saved_at, doctor, note, ficha)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            item_id,
                            data["patientId"],
                            hoja,
                            fecha,
                            guardada,
                            data.get("doctor", ""),
                            nota,
                            ficha,
                        ),
                    )
            pid = str(data.get("patientId") or "")
            anotar(user, "ODONTOGRAMA_COPIA", f"Guardo una copia del odontograma ({ficha}) de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/inventory-products":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id") or now_id("prod")
            name = re.sub(r"\s+", " ", str(data.get("name") or "").strip()).upper()
            if not name:
                return send_json(self, {"error": "Ingresa el nombre del producto."}, 400)
            price = float(data.get("price") or 0)
            stock = float(data.get("stock") or 0)
            min_stock = float(data.get("minStock") or data.get("min_stock") or 0)
            if price < 0 or stock < 0 or min_stock < 0:
                return send_json(self, {"error": "Precio y stock no pueden ser negativos."}, 400)
            with db() as conn:
                conn.execute(
                    """
                    INSERT INTO inventory_products (id, name, unit, price, stock, min_stock, active)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      name=excluded.name, unit=excluded.unit, price=excluded.price,
                      stock=excluded.stock, min_stock=excluded.min_stock,
                      active=excluded.active, updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        name,
                        str(data.get("unit") or "Unidad").strip() or "Unidad",
                        price,
                        stock,
                        min_stock,
                        1 if data.get("active", True) else 0,
                    ),
                )
                snapshot = inventory_snapshot(conn)
            anotar(user, "INVENTARIO_PRODUCTO", f"Guardo el producto {name} del inventario")
            return send_json(self, {"ok": True, "id": item_id, **snapshot})

        if parsed.path == "/api/inventory-movements":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id") or now_id("mov")
            product_id = str(data.get("productId") or data.get("product_id") or "").strip()
            movement_type = str(data.get("type") or "").strip().upper()
            quantity = float(data.get("quantity") or 0)
            if movement_type not in {"ENTRADA", "SALIDA", "AJUSTE"}:
                return send_json(self, {"error": "Movimiento de inventario no valido."}, 400)
            if quantity <= 0:
                return send_json(self, {"error": "La cantidad debe ser mayor a cero."}, 400)
            with db() as conn:
                product = conn.execute("SELECT * FROM inventory_products WHERE id = ? AND active = 1", (product_id,)).fetchone()
                if not product:
                    return send_json(self, {"error": "Producto no encontrado."}, 404)
                signed_qty = quantity if movement_type == "ENTRADA" else -quantity
                if movement_type in {"SALIDA", "AJUSTE"} and float(product["stock"] or 0) < quantity:
                    return send_json(self, {"error": "No hay stock suficiente."}, 400)
                unit_price = float(data.get("unitPrice") or data.get("unit_price") or product["price"] or 0)
                conn.execute(
                    "UPDATE inventory_products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    (signed_qty, product_id),
                )
                conn.execute(
                    """
                    INSERT INTO inventory_movements (id, product_id, date, type, quantity, unit_price, total, detail, payment_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item_id,
                        product_id,
                        data.get("date") or today_lima(),
                        movement_type,
                        quantity,
                        unit_price,
                        quantity * unit_price,
                        str(data.get("detail") or "").strip(),
                        data.get("paymentId") or None,
                    ),
                )
                snapshot = inventory_snapshot(conn)
            anotar(user, "INVENTARIO_MOVIMIENTO", f"{movement_type.capitalize()} de {quantity:g} en el inventario")
            return send_json(self, {"ok": True, "id": item_id, **snapshot})

        if parsed.path == "/api/payments":
            quien_cobra = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not quien_cobra:
                return
            try:
                data = read_json(self)
                if data.get("soloAtendio"):
                    # Corregir quien atendio sin volver a guardar el cobro
                    # entero: reescribirlo completo arriesga perder campos que
                    # el navegador no tenga a mano, y aqui lo unico que esta
                    # mal es el nombre.
                    if not require_role(self, {"ADMIN", "DOCTOR"}):
                        return
                    item_id = data.get("id")
                    nuevo_doctor = str(data.get("attendedBy") or "").strip()
                    if not item_id or not nuevo_doctor:
                        return send_json(self, {"error": "Falta el cobro o el doctor."}, 400)
                    with db() as conn:
                        fila = conn.execute("SELECT id, patient_id, attended_by FROM payments WHERE id = ?", (item_id,)).fetchone()
                        if not fila:
                            return send_json(self, {"error": "Pago no encontrado."}, 404)
                        antes = str(fila["attended_by"] or "")
                        pid = str(fila["patient_id"] or "")
                        conn.execute("UPDATE payments SET attended_by = ? WHERE id = ?", (nuevo_doctor, item_id))
                    anotar(quien_cobra, "COBRO_ATENDIO",
                           f"Corrigio quien atendio el cobro de {nombre_de_paciente(pid)}: {antes or 'sin nombre'} -> {nuevo_doctor}", pid)
                    return send_json(self, {"ok": True, "id": item_id, "antes": antes, "ahora": nuevo_doctor})
                if data.get("delete"):
                    if not require_role(self, {"ADMIN", "DOCTOR"}):
                        return
                    item_id = data.get("id")
                    if not item_id:
                        return send_json(self, {"error": "Pago no indicado."}, 400)
                    with db() as conn:
                        row = conn.execute("SELECT id, patient_id, amount FROM payments WHERE id = ?", (item_id,)).fetchone()
                        if not row:
                            return send_json(self, {"error": "Pago no encontrado."}, 404)
                        borrado = row_to_dict(row)
                        reverse_payment_inventory(conn, item_id)
                        conn.execute("DELETE FROM payments WHERE id = ?", (item_id,))
                        snapshot = inventory_snapshot(conn)
                    pid = str(borrado.get("patient_id") or "")
                    anotar(quien_cobra, "COBRO_ELIMINADO",
                           f"Elimino un cobro de S/ {float(borrado.get('amount') or 0):.2f} de {nombre_de_paciente(pid)}", pid)
                    return send_json(self, {"ok": True, "id": item_id, **snapshot})
                item_id = data.get("id") or now_id("pay")
                amount = float(data.get("amount") or 0)
                method = str(data.get("method") or "").upper()
                product_items = data.get("productItems") if isinstance(data.get("productItems"), list) else []
                # Tratamiento con costo total: los cobros llevan treatment_id y entran a
                # caja. El descuento de cada control (DESCUENTO_TRATAMIENTO) no es un
                # cobro: va en S/ 0, sin metodo de dinero, y lleva aparte lo descontado.
                treatment_id = str(data.get("treatmentId") or "").strip()
                es_descuento = str(data.get("tipo") or "").strip().upper() == "DESCUENTO_TRATAMIENTO"
                descontado = round(float(data.get("descontado") or 0), 2) if es_descuento else 0.0
                if es_descuento:
                    amount = 0.0
                    method = "TRATAMIENTO"
                    product_items = []
                products_total = sum(float(item.get("quantity") or 0) * float(item.get("price") or item.get("unitPrice") or 0) for item in product_items)
                servicios_extra = []
                for item in (data.get("serviciosExtra") if isinstance(data.get("serviciosExtra"), list) else []):
                    texto = " ".join(str((item or {}).get("texto") or "").split())[:80]
                    monto = round(float((item or {}).get("monto") or 0), 2)
                    if not texto and monto <= 0:
                        continue
                    if not texto or monto <= 0:
                        return send_json(self, {"error": "A cada servicio agregado ponle su nombre y su precio, o quitalo."}, 400)
                    servicios_extra.append({"texto": texto, "monto": monto})
                if es_descuento:
                    servicios_extra = []
                extras_total = round(sum(item["monto"] for item in servicios_extra), 2)
                if not es_descuento and round(amount, 2) < round(products_total + extras_total, 2):
                    return send_json(self, {"error": "El monto que paga no cubre los servicios y productos agregados."}, 400)
                split = {
                    "cash_amount": float(data.get("cashAmount") or 0),
                    "yape_amount": float(data.get("yapeAmount") or 0),
                    "plin_amount": float(data.get("plinAmount") or 0),
                    "card_amount": float(data.get("cardAmount") or 0),
                    "transfer_amount": float(data.get("transferAmount") or 0),
                }
                if method == "MIXTO":
                    if round(sum(split.values()), 2) != round(amount, 2):
                        return send_json(self, {"error": "La suma del pago mixto debe coincidir con el monto que paga."}, 400)
                else:
                    split = {key: 0.0 for key in split}
                    method_map = {
                        "EFECTIVO": "cash_amount",
                        "YAPE": "yape_amount",
                        "PLIN": "plin_amount",
                        "TARJETA": "card_amount",
                        "TRANSFERENCIA": "transfer_amount",
                    }
                    if method in method_map:
                        split[method_map[method]] = amount
                cash_portion = float(split["cash_amount"] or 0)
                cash_received = float(data.get("cashReceived") or cash_portion or 0) if cash_portion > 0 else 0.0
                with db() as conn:
                    payment_date = data.get("date") or open_cash_date(conn) or today_lima()
                    # Venta de mostrador (2026-11-08): productos vendidos a quien entra
                    # de la calle, sin paciente. Solo vale con productos y sin atencion.
                    # Todo pago apunta a un paciente (clave foranea), asi que la venta va a
                    # un paciente de sistema que se crea aqui la primera vez y que
                    # list_patients nunca devuelve.
                    venta_de_mostrador = str(data.get("patientId") or "").strip() == PACIENTE_MOSTRADOR
                    if venta_de_mostrador:
                        if not product_items:
                            return send_json(self, {"error": "Agrega lo que se vende con + Producto."}, 400)
                        if str(data.get("historyId") or "").strip() or data.get("appointmentId") or treatment_id:
                            return send_json(self, {"error": "La venta de mostrador no lleva atencion ni cita."}, 400)
                        data["patientId"] = PACIENTE_MOSTRADOR
                        conn.execute(
                            """
                            INSERT INTO patients (id, dni, name, phone, birth_date, status)
                            VALUES (?, ?, ?, ?, ?, 'INACTIVO')
                            ON CONFLICT(id) DO NOTHING
                            """,
                            (PACIENTE_MOSTRADOR, "MOSTRADOR", "VENTA DE MOSTRADOR", "", ""),
                        )
                    if not venta_de_mostrador:
                        patient = conn.execute(
                            "SELECT name, dni, phone, birth_date FROM patients WHERE id = ?",
                            (data.get("patientId"),),
                        ).fetchone()
                        if not patient:
                            return send_json(self, {"error": "Paciente no encontrado."}, 404)
                        missing_patient_fields = []
                        if not str(patient["name"] or "").strip():
                            missing_patient_fields.append("nombre completo")
                        if not str(patient["dni"] or "").strip():
                            missing_patient_fields.append("DNI")
                        if not str(patient["phone"] or "").strip():
                            missing_patient_fields.append("numero de celular")
                        if not str(patient["birth_date"] or "").strip():
                            missing_patient_fields.append("fecha de nacimiento")
                        if missing_patient_fields:
                            return send_json(
                                self,
                                {"error": "Antes de registrar el pago, completa los datos del paciente: " + ", ".join(missing_patient_fields) + "."},
                                400,
                            )
                    history_id = str(data.get("historyId") or "").strip()
                    if treatment_id:
                        tratamiento = conn.execute(
                            "SELECT patient_id, plan_budget FROM clinical_history WHERE id = ?",
                            (treatment_id,),
                        ).fetchone()
                        if not tratamiento or float(tratamiento["plan_budget"] or 0) <= 0 or tratamiento["patient_id"] != data.get("patientId"):
                            return send_json(self, {"error": "El tratamiento no existe o no es de este paciente."}, 400)
                        pagado = float(conn.execute(
                            "SELECT COALESCE(SUM(amount - COALESCE(product_total, 0) - COALESCE(extras_total, 0)), 0) AS total FROM payments "
                            "WHERE treatment_id = ? AND COALESCE(tipo, '') <> 'DESCUENTO_TRATAMIENTO' AND id <> ?",
                            (treatment_id, item_id),
                        ).fetchone()["total"] or 0)
                        if es_descuento:
                            usado = float(conn.execute(
                                "SELECT COALESCE(SUM(descontado), 0) AS total FROM payments "
                                "WHERE treatment_id = ? AND tipo = 'DESCUENTO_TRATAMIENTO' AND id <> ?",
                                (treatment_id, item_id),
                            ).fetchone()["total"] or 0)
                            disponible = round(pagado - usado, 2)
                            if descontado <= 0 or descontado > disponible:
                                return send_json(self, {"error": f"El descuento debe ser mayor a cero y no pasar de lo disponible (S/ {disponible:.2f})."}, 400)
                        else:
                            por_pagar = round(float(tratamiento["plan_budget"] or 0) - pagado, 2)
                            cobro = round(amount - products_total - extras_total, 2)
                            if cobro <= 0 or cobro > por_pagar:
                                return send_json(self, {"error": f"El cobro del tratamiento debe ser mayor a cero y no pasar de lo que falta pagar (S/ {por_pagar:.2f})."}, 400)
                    elif es_descuento:
                        return send_json(self, {"error": "Indica de que tratamiento se descuenta."}, 400)
                    if history_id:
                        history = conn.execute("SELECT agreed_price FROM clinical_history WHERE id = ?", (history_id,)).fetchone()
                        if not history:
                            return send_json(self, {"error": "Selecciona una atencion pendiente valida."}, 400)
                        # lo descontado del tratamiento tambien cubre la atencion
                        paid = conn.execute(
                            "SELECT COALESCE(SUM(amount - COALESCE(product_total, 0) - COALESCE(extras_total, 0) + COALESCE(descontado, 0)), 0) AS total FROM payments WHERE history_id = ? AND id <> ?",
                            (history_id, item_id),
                        ).fetchone()["total"]
                        due = max(0, float(history["agreed_price"] or 0) - float(paid or 0))
                        care_amount = descontado if es_descuento else amount - products_total - extras_total
                        if (amount <= 0 and not es_descuento) or care_amount <= 0 or care_amount > due:
                            return send_json(self, {"error": "El monto debe ser mayor a cero y no puede superar el saldo pendiente."}, 400)
                    elif data.get("appointmentId"):
                        appointment = conn.execute(
                            "SELECT id, patient_id, date, status FROM appointments WHERE id = ?",
                            (data.get("appointmentId"),),
                        ).fetchone()
                        if not appointment or appointment["patient_id"] != data["patientId"] or appointment["date"] != payment_date:
                            return send_json(self, {"error": "Selecciona una cita valida del dia para registrar el pago."}, 400)
                        if str(appointment["status"] or "").upper() in {"CANCELADA", "NO_ASISTIO", "REPROGRAMADA"}:
                            return send_json(self, {"error": "No se puede cobrar una cita cancelada, no asistida o reprogramada."}, 400)
                        if amount <= 0 and not es_descuento:
                            return send_json(self, {"error": "El monto debe ser mayor a cero."}, 400)
                    elif product_items:
                        if amount <= 0:
                            return send_json(self, {"error": "El monto debe ser mayor a cero."}, 400)
                    elif treatment_id:
                        pass  # el cobro o el descuento del tratamiento ya se valido arriba
                    else:
                        return send_json(self, {"error": "Selecciona una atencion pendiente, una cita del dia o un producto."}, 400)
                    receipt_value = data.get("receipt", "")
                    if data.get("appointmentId") and not str(receipt_value or "").strip():
                        appointment_service = conn.execute(
                            "SELECT service FROM appointments WHERE id = ?",
                            (data.get("appointmentId"),),
                        ).fetchone()
                        receipt_value = "Cita del dia: " + str(appointment_service["service"] if appointment_service else "Servicio")
                    if product_items and "Productos:" not in str(receipt_value or ""):
                        product_labels = []
                        for item in product_items:
                            product = conn.execute(
                                "SELECT name FROM inventory_products WHERE id = ?",
                                (str(item.get("productId") or item.get("product_id") or ""),),
                            ).fetchone()
                            if product:
                                product_labels.append(f"{float(item.get('quantity') or 0):g} {product['name']}")
                        if product_labels:
                            receipt_value = (str(receipt_value or "").strip() + " | " if str(receipt_value or "").strip() else "") + "Productos: " + ", ".join(product_labels)
                    if servicios_extra and "Servicios:" not in str(receipt_value or ""):
                        lista = ", ".join(f"{item['texto']} S/ {item['monto']:,.2f}" for item in servicios_extra)
                        receipt_value = (str(receipt_value or "").strip() + " | " if str(receipt_value or "").strip() else "") + "Servicios: " + lista
                    conn.execute(
                        """
                        INSERT INTO payments (
                          id, patient_id, history_id, appointment_id, date, amount, product_total, cash_received,
                          change_amount, cash_amount, yape_amount, plin_amount,
                          card_amount, transfer_amount, method, receipt, comprobante,
                          registered_by, attended_by, closed, treatment_id, tipo, descontado,
                          servicios_extra, extras_total
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(id) DO UPDATE SET
                          patient_id=excluded.patient_id, history_id=excluded.history_id,
                          appointment_id=excluded.appointment_id,
                          date=excluded.date, amount=excluded.amount,
                          product_total=excluded.product_total,
                          cash_received=excluded.cash_received,
                          change_amount=excluded.change_amount,
                          cash_amount=excluded.cash_amount,
                          yape_amount=excluded.yape_amount,
                          plin_amount=excluded.plin_amount,
                          card_amount=excluded.card_amount,
                          transfer_amount=excluded.transfer_amount,
                          method=excluded.method, receipt=excluded.receipt,
                          comprobante=excluded.comprobante,
                          -- quien cobro se anota una sola vez: corregir el pago
                          -- despues no debe cambiar de quien era el cobro
                          registered_by=COALESCE(payments.registered_by, excluded.registered_by),
                          -- a quien se le acredita si se corrige el cobro: esto
                          -- si se actualiza, porque corregir quien atendio es
                          -- justamente para lo que existe el campo
                          attended_by=excluded.attended_by,
                          closed=excluded.closed,
                          treatment_id=excluded.treatment_id,
                          tipo=excluded.tipo,
                          descontado=excluded.descontado,
                          servicios_extra=excluded.servicios_extra,
                          extras_total=excluded.extras_total
                        """,
                        (
                            item_id,
                            data["patientId"],
                            history_id or None,
                            data.get("appointmentId") or None,
                            payment_date,
                            amount,
                            products_total,
                            cash_received,
                            max(0, cash_received - cash_portion),
                            split["cash_amount"],
                            split["yape_amount"],
                            split["plin_amount"],
                            split["card_amount"],
                            split["transfer_amount"],
                            method,
                            receipt_value,
                            str(data.get("comprobante") or "").strip(),
                            quien_cobra["name"] or None,
                            str(data.get("attendedBy") or "").strip() or None,
                            1 if data.get("closed") else 0,
                            treatment_id or None,
                            "DESCUENTO_TRATAMIENTO" if es_descuento else None,
                            descontado,
                            json.dumps(servicios_extra, ensure_ascii=False) if servicios_extra else None,
                            extras_total,
                        ),
                    )
                    # un descuento que no cubre toda la cita la deja abierta para
                    # cobrar el resto como pago normal
                    if data.get("appointmentId") and (not es_descuento or data.get("marcarCita")):
                        conn.execute(
                            "UPDATE appointments SET status = 'ATENDIDA' WHERE id = ?",
                            (data.get("appointmentId"),),
                        )
                    apply_payment_inventory(conn, item_id, payment_date, product_items)
                    snapshot = inventory_snapshot(conn)
                pid = str(data.get("patientId") or "")
                anotar(quien_cobra, "COBRO", f"Cobro S/ {amount:.2f} en {method or 'efectivo'} a {'venta de mostrador' if pid == PACIENTE_MOSTRADOR else nombre_de_paciente(pid)}", pid)
                return send_json(self, {"ok": True, "id": item_id, **snapshot})
            except Exception as exc:
                return send_json(self, {"error": f"No se pudo guardar el pago: {exc}"}, 500)

        if parsed.path == "/api/electronic-receipts":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id") or now_id("cpe")
            receipt_type = str(data.get("type") or "").upper()
            if receipt_type not in {"BOLETA", "FACTURA"}:
                return send_json(self, {"error": "Selecciona boleta o factura."}, 400)
            # Con la facturacion electronica encendida la serie y el correlativo
            # los pone la base de datos, no el navegador: dos personas cobrando a
            # la vez no pueden tomar el mismo numero, y SUNAT no perdona duplicados.
            emite_a_sunat = sunat_config.configurado()
            if emite_a_sunat:
                series = sunat_config.serie_de(receipt_type).upper()
                number = 0
            else:
                series = str(data.get("series") or "").strip().upper()
                number = int(data.get("number") or 0)
            customer_doc = str(data.get("customerDoc") or "").strip()
            customer_doc_type = str(data.get("customerDocType") or ("RUC" if receipt_type == "FACTURA" else "DNI")).strip().upper()
            customer_name = str(data.get("customerName") or "").strip()
            if receipt_type == "FACTURA" and (customer_doc_type != "RUC" or len(customer_doc) != 11):
                return send_json(self, {"error": "La factura requiere RUC de 11 digitos."}, 400)
            if receipt_type == "BOLETA" and not customer_doc:
                return send_json(self, {"error": "La boleta requiere documento del paciente."}, 400)
            if not emite_a_sunat and (not series or number <= 0):
                return send_json(self, {"error": "Serie y correlativo obligatorios."}, 400)
            if not customer_name:
                return send_json(self, {"error": "Nombre o razon social obligatoria."}, 400)
            with db() as conn:
                patient = conn.execute("SELECT id FROM patients WHERE id = ?", (data.get("patientId"),)).fetchone()
                if not patient:
                    return send_json(self, {"error": "Paciente no encontrado."}, 404)
                if emite_a_sunat:
                    # si el comprobante ya tenia numero se respeta: reservar otro
                    # dejaria un hueco en la serie que SUNAT despues reclama
                    previo = conn.execute(
                        "SELECT series, number FROM electronic_receipts WHERE id = ?",
                        (item_id,),
                    ).fetchone()
                    if previo and int(previo["number"] or 0) > 0:
                        series = str(previo["series"] or series).upper()
                        number = int(previo["number"])
                    else:
                        number = sunat_emision.reservar_numero(conn, series)
                try:
                    conn.execute(
                        """
                        INSERT INTO electronic_receipts (
                          id, payment_id, patient_id, type, series, number, issue_date,
                          customer_doc_type, customer_doc, customer_name, customer_address, description,
                          quantity, unit_value, total, tax_condition, igv, status, notes
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(id) DO UPDATE SET
                          payment_id=excluded.payment_id,
                          patient_id=excluded.patient_id,
                          type=excluded.type,
                          series=excluded.series,
                          number=excluded.number,
                          issue_date=excluded.issue_date,
                          customer_doc_type=excluded.customer_doc_type,
                          customer_doc=excluded.customer_doc,
                          customer_name=excluded.customer_name,
                          customer_address=excluded.customer_address,
                          description=excluded.description,
                          quantity=excluded.quantity,
                          unit_value=excluded.unit_value,
                          total=excluded.total,
                          tax_condition=excluded.tax_condition,
                          igv=excluded.igv,
                          status=excluded.status,
                          notes=excluded.notes,
                          updated_at=CURRENT_TIMESTAMP
                        """,
                        (
                            item_id,
                            # cadena vacia rompe la clave foranea: sin pago va nulo
                            data.get("paymentId") or None,
                            data.get("patientId"),
                            receipt_type,
                            series,
                            number,
                            data.get("issueDate") or today_lima(),
                            customer_doc_type,
                            customer_doc,
                            customer_name,
                            data.get("customerAddress", ""),
                            data.get("description", "Servicio odontologico"),
                            float(data.get("quantity") or 1),
                            float(data.get("unitValue") or data.get("total") or 0),
                            float(data.get("total") or 0),
                            "EXONERADO",
                            0,
                            data.get("status") or "BORRADOR",
                            data.get("notes", ""),
                        ),
                    )
                except Exception as exc:
                    if "unique" in str(exc).lower() or "duplicate" in str(exc).lower():
                        return send_json(self, {"error": "Ese numero de comprobante ya existe."}, 400)
                    raise
            pid = str(data.get("patientId") or "")
            anotar(user, "COMPROBANTE",
                   f"Emitio {receipt_type.lower()} {series}-{number} de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": item_id, "series": series, "number": number})

        # ---------- Facturacion electronica ante SUNAT ----------
        if parsed.path == "/api/sunat/emitir":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            comprobante_id = str(data.get("id") or "").strip()
            if not comprobante_id:
                return send_json(self, {"error": "Comprobante no indicado."}, 400)
            try:
                with db() as conn:
                    resultado = sunat_emision.emitir(conn, comprobante_id)
            except Exception as error:
                return send_json(self, {"error": str(error)}, 400)
            anotar(user, "SUNAT_ENVIO", f"Envio a SUNAT el comprobante {comprobante_id}")
            return send_json(self, {"ok": True, **resultado})

        if parsed.path == "/api/sunat/resumen":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            # por defecto el dia anterior, que es lo que toca informar
            fecha = str(data.get("fecha") or "").strip()
            if not fecha:
                ayer = date.fromisoformat(today_lima()) - timedelta(days=1)
                fecha = ayer.isoformat()
            try:
                with db() as conn:
                    resultado = sunat_emision.enviar_resumen_diario(conn, fecha)
            except Exception as error:
                return send_json(self, {"error": str(error)}, 400)
            anotar(user, "SUNAT_RESUMEN", f"Envio a SUNAT el resumen de boletas del {fecha}")
            return send_json(self, {"ok": True, "fecha": fecha, **resultado})

        if parsed.path == "/api/sunat/revisar":
            if not require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"}):
                return
            data = read_json(self)
            ticket = str(data.get("ticket") or "").strip()
            try:
                with db() as conn:
                    if ticket:
                        return send_json(self, {"ok": True, **sunat_emision.revisar_resumen(conn, ticket)})
                    revisados = []
                    for fila in sunat_emision.resumenes_sin_respuesta(conn):
                        try:
                            revisados.append({
                                "ticket": fila["ticket"],
                                **sunat_emision.revisar_resumen(conn, fila["ticket"]),
                            })
                        except Exception as error:
                            revisados.append({"ticket": fila["ticket"], "error": str(error)[:200]})
                    return send_json(self, {"ok": True, "revisados": revisados})
            except Exception as error:
                return send_json(self, {"error": str(error)}, 400)

        if parsed.path == "/api/sunat/correlativo":
            user = require_role(self, {"ADMIN"})
            if not user:
                return
            data = read_json(self)
            serie = str(data.get("serie") or "").strip().upper()
            siguiente = int(data.get("siguiente") or 0)
            if not serie or siguiente <= 0:
                return send_json(self, {"error": "Indica la serie y el siguiente numero."}, 400)
            with db() as conn:
                sunat_emision.fijar_correlativo(conn, serie, siguiente)
            anotar(user, "SUNAT_CORRELATIVO", f"Puso el correlativo de {serie} en {siguiente}")
            return send_json(self, {"ok": True, "serie": serie, "siguiente": siguiente})

        if parsed.path == "/api/expenses":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            if data.get("delete"):
                if not require_role(self, {"ADMIN"}):
                    return
                item_id = data.get("id")
                if not item_id:
                    return send_json(self, {"error": "Egreso no indicado."}, 400)
                with db() as conn:
                    row = conn.execute("SELECT id FROM expenses WHERE id = ?", (item_id,)).fetchone()
                    if not row:
                        return send_json(self, {"error": "Egreso no encontrado."}, 404)
                    conn.execute("DELETE FROM expenses WHERE id = ?", (item_id,))
                anotar(user, "EGRESO_ELIMINADO", "Elimino un egreso de la caja")
                return send_json(self, {"ok": True, "id": item_id})
            if data.get("clasificar"):
                # Solo cambia la etiqueta «¿En que se fue?» de un egreso ya
                # anotado. No toca monto, fecha ni caja, asi que no importa si
                # el dia ya cerro ni cuantos dias tiene el egreso.
                item_id = data.get("id")
                tipo = tipo_de_gasto_valido(data.get("tipo"))
                if not item_id or not tipo:
                    return send_json(self, {"error": "Indica el egreso y en que se fue."}, 400)
                with db() as conn:
                    fila = conn.execute(
                        "SELECT detail, amount FROM expenses WHERE id = ?", (item_id,)
                    ).fetchone()
                    if not fila:
                        return send_json(self, {"error": "Egreso no encontrado."}, 404)
                    conn.execute("UPDATE expenses SET tipo = ? WHERE id = ?", (tipo, item_id))
                anotar(user, "EGRESO_CLASIFICADO",
                       f"Clasifico el egreso \"{fila['detail'] or 'sin detalle'}\" de S/ {float(fila['amount'] or 0):.2f} como {tipo}")
                return send_json(self, {"ok": True, "id": item_id, "tipo": tipo})
            item_id = data.get("id") or now_id("exp")
            with db() as conn:
                # La ventana para corregir se comprueba tambien aqui: el boton
                # desaparece de la pantalla, pero sin esto bastaria con llamar a
                # la direccion a mano para reescribir la caja de un mes cerrado.
                # El administrador no tiene limite.
                previo = conn.execute(
                    "SELECT created_at FROM expenses WHERE id = ?", (item_id,)
                ).fetchone()
                if previo is not None and normalize_role(user["role"]) != "ADMIN":
                    dias = dias_desde(previo["created_at"] or "")
                    if dias is not None:
                        if dias >= DIAS_PARA_EDITAR_PAGO:
                            return send_json(self, {
                                "error": (
                                    f"Ese pago ya tiene mas de {DIAS_PARA_EDITAR_PAGO} dias registrado "
                                    "y solo el administrador puede corregirlo."
                                )
                            }, 403)
                expense_date = data.get("date") or open_cash_date(conn) or today_lima()
                conn.execute(
                    """
                    INSERT INTO expenses (
                      id, date, detail, amount, method, source, receipt,
                      category, person, type, closed, tipo
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      date=excluded.date, detail=excluded.detail, amount=excluded.amount,
                      method=excluded.method, source=excluded.source, receipt=excluded.receipt,
                      category=excluded.category, person=excluded.person, type=excluded.type,
                      closed=excluded.closed,
                      tipo=COALESCE(excluded.tipo, expenses.tipo)
                    """,
                    (
                        item_id,
                        expense_date,
                        data["detail"],
                        float(data.get("amount") or 0),
                        data["method"],
                        data["source"],
                        data.get("receipt", ""),
                        data.get("category", ""),
                        data.get("person", ""),
                        data.get("type", ""),
                        1 if data.get("closed") else 0,
                        # Si el pedido no trae un tipo valido (una pantalla abierta
                        # con la version anterior, o la edicion de un pago), se
                        # conserva el que ya tenia en vez de borrarlo.
                        tipo_de_gasto_valido(data.get("tipo")) or None,
                    ),
                )
            anotar(user, "EGRESO",
                   f"Anoto un egreso de S/ {float(data.get('amount') or 0):.2f}: {data.get('detail') or 'sin detalle'}")
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/petty-cash":
            user = require_role(self, {"ADMIN", "DOCTOR"})
            if not user:
                return
            data = read_json(self)
            amount = float(data.get("amount") or 0)
            date = data.get("date")
            with db() as conn:
                conn.execute(
                    """
                    INSERT INTO petty_cash_allocations (id, date, amount)
                    VALUES (?, ?, ?)
                    ON CONFLICT(date) DO UPDATE SET amount=excluded.amount, updated_at=CURRENT_TIMESTAMP
                    """,
                    (data.get("id") or now_id("petty"), date, amount),
                )
                session = conn.execute("SELECT id FROM cash_sessions WHERE date=? AND closed_at IS NULL", (date,)).fetchone()
                if session:
                    conn.execute("UPDATE cash_sessions SET opening_cash=? WHERE id=?", (amount, session["id"]))
            anotar(user, "CAJA_CHICA", f"Dejo S/ {amount:.2f} de caja chica del {date}")
            return send_json(self, {"ok": True})

        if parsed.path == "/api/proformas":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})  # recepcion escribe en la historia desde 2026-11-03
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id")
            if not item_id or not data.get("patientId"):
                return send_json(self, {"error": "Proforma incompleta."}, 400)
            if data.get("borrar"):
                with db() as conn:
                    conn.execute("DELETE FROM proformas WHERE id = ?", (item_id,))
                pid = str(data.get("patientId") or "")
                anotar(user, "PROFORMA_ELIMINADA", f"Elimino la proforma de {nombre_de_paciente(pid)}", pid)
                return send_json(self, {"ok": True, "id": item_id})
            with db() as conn:
                conn.execute(
                    """
                    INSERT INTO proformas (
                      id, patient_id, patient_name, numero, date, lineas, descuento,
                      doctor, cop, aceptada_el, tratamiento_id, ficha, firmas
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                      patient_name=excluded.patient_name, numero=excluded.numero,
                      date=excluded.date, lineas=excluded.lineas,
                      descuento=excluded.descuento, doctor=excluded.doctor, cop=excluded.cop,
                      aceptada_el=excluded.aceptada_el, tratamiento_id=excluded.tratamiento_id,
                      /* la copia del odontograma no se pisa con vacio: al
                         aceptar la proforma se vuelve a guardar sin ella */
                      ficha=COALESCE(NULLIF(excluded.ficha, ''), proformas.ficha),
                      firmas=COALESCE(NULLIF(excluded.firmas, ''), proformas.firmas),
                      updated_at=CURRENT_TIMESTAMP
                    """,
                    (
                        item_id,
                        data.get("patientId"),
                        data.get("patientName", ""),
                        int(data.get("numero") or 0),
                        data.get("date", ""),
                        json.dumps(data.get("lineas") or [], ensure_ascii=False),
                        float(data.get("descuento") or 0),
                        data.get("doctor", ""),
                        data.get("cop", ""),
                        data.get("aceptadaEl", "") or None,
                        data.get("tratamientoId", "") or None,
                        data.get("ficha", "") or "",
                        firmas_de_la_proforma(data),
                    ),
                )
            pid = str(data.get("patientId") or "")
            anotar(user, "PROFORMA", f"Guardo la proforma de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/consentimientos":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})  # recepcion escribe en la historia desde 2026-11-03
            if not user:
                return
            data = read_json(self)
            item_id = data.get("id")
            if not item_id or not data.get("patientId") or not data.get("tipo"):
                return send_json(self, {"error": "Consentimiento incompleto."}, 400)
            # Un consentimiento firmado no se corrige: si hubo un error se firma
            # otro. Por eso aqui no hay UPDATE, solo se ignora el repetido.
            with db() as conn:
                conn.execute(
                    """
                    INSERT INTO consentimientos (
                      id, patient_id, tipo, fecha, firma, firmante, doctor, registrado_por
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO NOTHING
                    """,
                    (
                        item_id,
                        data.get("patientId"),
                        data.get("tipo"),
                        data.get("fecha", ""),
                        data.get("firma", ""),
                        data.get("firmante", ""),
                        data.get("doctor", ""),
                        data.get("registradoPor", ""),
                    ),
                )
                # La firma del dentista llega despues, sobre el mismo documento:
                # se pone una sola vez y no se reemplaza.
                if data.get("firmaDoctor"):
                    conn.execute(
                        """
                        UPDATE consentimientos
                        SET firma_doctor = ?, fecha_doctor = ?, doctor_firmante = ?
                        WHERE id = ? AND COALESCE(firma_doctor, '') = ''
                        """,
                        (data.get("firmaDoctor"), data.get("fechaDoctor", ""), data.get("doctorFirmante", ""), item_id),
                    )
            pid = str(data.get("patientId") or "")
            anotar(user, "CONSENTIMIENTO",
                   f"Firmo el consentimiento de {data.get('tipo')} de {nombre_de_paciente(pid)}", pid)
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/config":
            # Los trabajadores (doctor trabajador, caja, recepcion) entran
            # solo a actualizar la lista de tratamientos y sus precios
            # (2026-12-16): de lo que manden se toma eso y nada mas.
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_ATENCION", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            if normalize_role(user["role"]) not in {"ADMIN", "DOCTOR"}:
                data = {clave: data[clave] for clave in ("services", "servicesCustomized") if clave in data}
                if "services" not in data:
                    return send_json(self, {"error": "No tienes permiso para esta accion"}, 403)
            values = {}
            if "generalCashOpening" in data:
                values["generalCashOpening"] = data["generalCashOpening"]
            if "generalBankOpening" in data:
                values["generalBankOpening"] = data["generalBankOpening"]
            if "generalUtilityOpening" in data:
                values["generalUtilityOpening"] = data["generalUtilityOpening"]
            if "monthlyOpenings" in data:
                values["monthlyOpenings"] = data["monthlyOpenings"]
            if "clinicName" in data:
                values["clinicName"] = data["clinicName"]
            # La direccion y la ciudad del consultorio: salen en el membrete de
            # las hojas que se entregan y en el cierre del consentimiento.
            for key in ["issuerRuc", "fichaOdontogramaColegio", "issuerAddress", "issuerDistrict", "start", "end", "interval", "inactiveDays", "lockAfterMinutes", "lockElegido", "enableAgendaPayments", "whatsapp", "doctors", "units"]:
                if key in data:
                    values[key] = data[key]
            if "services" in data:
                values["services"] = data["services"]
            if "servicesCustomized" in data:
                values["servicesCustomized"] = data["servicesCustomized"]
            # La lista de precios que el consultorio escribe a mano en la
            # ventana de Precios: tratamiento y cuanto cobra por el.
            if "listaDePrecios" in data:
                values["listaDePrecios"] = data["listaDePrecios"]
            # Que servicio de la lista eligio el consultorio para cada trabajo
            # del odontograma (la corona que cobran casi siempre): asi la
            # proxima vez la linea del plan baja sola con ese.
            if isinstance(data.get("preciosElegidos"), dict):
                values["preciosElegidos"] = {
                    str(trabajo)[:60]: str(servicio)[:200]
                    for trabajo, servicio in list(data["preciosElegidos"].items())[:80]
                }
            # El % de comision de cada doctor, para el Resumen por doctor.
            if isinstance(data.get("commissions"), dict):
                values["commissions"] = {
                    str(doctor): float(valor)
                    for doctor, valor in data["commissions"].items()
                    if isinstance(valor, (int, float)) and 0 <= valor <= 100
                }
            set_config(values)
            # Elegir una corona en el plan no es tocar la Configuracion: no se
            # anota, o el registro de actividad se llenaria con cada eleccion.
            if set(values) != {"preciosElegidos"}:
                cambiado = [ETIQUETAS_DE_CONFIG.get(clave, clave) for clave in values]
                anotar(user, "CONFIGURACION",
                       f"Cambio en Configuracion: {', '.join(cambiado) if cambiado else 'nada'}")
            return send_json(self, {"ok": True})

        if parsed.path == "/api/reset-operational":
            user = require_role(self, {"ADMIN"})
            if not user:
                return
            with db() as conn:
                for table in [
                    "electronic_receipts",
                    "payments",
                    "expenses",
                    "cash_sessions",
                    "petty_cash_allocations",
                    "odontogram",
                    "treatments",
                    "clinical_history",
                    "appointments",
                    "patients",
                ]:
                    conn.execute(f"DELETE FROM {table}")
                conn.execute(
                    "INSERT INTO app_config (key, value) VALUES ('generalCashOpening', '0') ON CONFLICT(key) DO UPDATE SET value='0'"
                )
                conn.execute(
                    "INSERT INTO app_config (key, value) VALUES ('generalBankOpening', '0') ON CONFLICT(key) DO UPDATE SET value='0'"
                )
                conn.execute(
                    "INSERT INTO app_config (key, value) VALUES ('generalUtilityOpening', '0') ON CONFLICT(key) DO UPDATE SET value='0'"
                )
            anotar(user, "DATOS_BORRADOS", "Borro los datos operativos del sistema")
            return send_json(self, {"ok": True})

        if parsed.path == "/api/cash/open":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            date = data.get("date")
            opening_cash = float(data.get("openingCash") or 0)
            with db() as conn:
                existing = conn.execute(
                    "SELECT date FROM cash_sessions WHERE closed_at IS NULL ORDER BY opened_at ASC LIMIT 1"
                ).fetchone()
                if existing:
                    return send_json(
                        self,
                        {"error": f"La caja de {existing['date']} sigue abierta. Primero debes cerrar esa caja antes de abrir otra."},
                        409,
                    )
                existing_for_date = conn.execute(
                    "SELECT date FROM cash_sessions WHERE date=? LIMIT 1",
                    (date,),
                ).fetchone()
                if existing_for_date:
                    return send_json(
                        self,
                        {"error": f"La caja de {date} ya fue registrada. Selecciona esa fecha para revisar sus pagos."},
                        409,
                    )
                item_id = data.get("id") or now_id("cash")
                conn.execute(
                    """
                    INSERT INTO cash_sessions (id, date, opening_cash, opened_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (item_id, date, opening_cash, data.get("openedAt") or time.strftime("%Y-%m-%dT%H:%M:%S")),
                )
            anotar(user, "CAJA_APERTURA", f"Abrio la caja del {date} con S/ {opening_cash:.2f}")
            return send_json(self, {"ok": True, "id": item_id})

        if parsed.path == "/api/cash/close":
            user = require_role(self, {"ADMIN", "DOCTOR", "DOCTOR_TRABAJADOR", "RECEPCION"})
            if not user:
                return
            data = read_json(self)
            date = data.get("date")
            included_dates = data.get("includedDates") or [date]
            included_dates = [str(item) for item in included_dates if item]
            if date and date not in included_dates:
                included_dates.append(date)
            closing_cash = float(data.get("closingCash") or 0)
            with db() as conn:
                session = conn.execute("SELECT * FROM cash_sessions WHERE date=? AND closed_at IS NULL", (date,)).fetchone()
                if not session:
                    return send_json(self, {"error": "Primero abre la caja del dia."}, 400)
                placeholders = ",".join(["?"] * len(included_dates))
                income = conn.execute(
                    f"SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE date IN ({placeholders}) AND closed=0",
                    included_dates,
                ).fetchone()["total"]
                # Lo que sale de caja general y lo que se compra con la utilidad
                # no toca el dinero del dia: ya se descontaron de su propia bolsa.
                # Volver a restarlos aqui pedia contar de menos justo esa cantidad
                # y la caja no cerraba nunca. Es la misma regla que aplica la
                # pantalla en expenseAffectsDaily; si una cambia, cambian las dos.
                expenses = conn.execute(
                    f"SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE date IN ({placeholders}) AND closed=0 AND source NOT IN ('CAJA_GENERAL', 'UTILIDAD')",
                    included_dates,
                ).fetchone()["total"]
                expected = float(session["opening_cash"] or 0) + float(income or 0) - float(expenses or 0)
                difference = closing_cash - expected
                if abs(difference) > 0.009:
                    return send_json(
                        self,
                        {
                            "error": (
                                f"No puedes cerrar caja con diferencia. Esperado S/ {expected:.2f}, "
                                f"contado S/ {closing_cash:.2f}, diferencia S/ {difference:.2f}."
                            )
                        },
                        400,
                    )
                conn.execute(
                    """
                    UPDATE cash_sessions
                    SET closing_cash=?, difference=?, income_total=?, expense_total=?, closed_at=?
                    WHERE id=?
                    """,
                    (closing_cash, difference, income, expenses, data.get("closedAt") or time.strftime("%Y-%m-%dT%H:%M:%S"), session["id"]),
                )
                extra_open_dates = [item for item in included_dates if item != date]
                if extra_open_dates:
                    extra_placeholders = ",".join(["?"] * len(extra_open_dates))
                    conn.execute(
                        f"DELETE FROM cash_sessions WHERE date IN ({extra_placeholders}) AND closed_at IS NULL",
                        extra_open_dates,
                    )
                conn.execute(f"UPDATE payments SET closed=1 WHERE date IN ({placeholders})", included_dates)
                conn.execute(f"UPDATE expenses SET closed=1 WHERE date IN ({placeholders})", included_dates)
                conn.execute(
                    """
                    INSERT INTO petty_cash_allocations (id, date, amount)
                    VALUES (?, ?, 0)
                    ON CONFLICT(date) DO UPDATE SET amount=0, updated_at=CURRENT_TIMESTAMP
                    """,
                    (now_id("petty"), date),
                )
            anotar(user, "CAJA_CIERRE", f"Cerro la caja del {date}")
            return send_json(self, {"ok": True, "difference": difference})

        # Reabrir la caja (2026-12-14). Se deshace el cierre de la ultima caja
        # cerrada, sea de hoy o del dia anterior, mientras no se haya abierto
        # la siguiente: la misma caja vuelve a quedar abierta con todos sus
        # pagos, se anota lo que falto y se cierra y cuadra otra vez. Solo
        # cambian tres cosas: la caja deja de tener hora de cierre, sus pagos
        # y egresos dejan de estar marcados como cerrados y la caja chica
        # vuelve a figurar entregada. Ningun monto se toca. Le toca al
        # administrador o al doctor; recepcion, una vez cerrada, no reabre.
        if parsed.path == "/api/cash/reopen":
            user = require_role(self, {"ADMIN", "DOCTOR"})
            if not user:
                return
            data = read_json(self)
            with db() as conn:
                abierta = conn.execute(
                    "SELECT date FROM cash_sessions WHERE closed_at IS NULL ORDER BY opened_at ASC LIMIT 1"
                ).fetchone()
                if abierta:
                    return send_json(
                        self,
                        {"error": f"La caja de {abierta['date']} esta abierta. Cierrala antes de reabrir otra."},
                        409,
                    )
                ultima = conn.execute(
                    "SELECT * FROM cash_sessions ORDER BY date DESC, opened_at DESC LIMIT 1"
                ).fetchone()
                if not ultima:
                    return send_json(self, {"error": "No hay una caja cerrada para reabrir."}, 400)
                if data.get("id") and data.get("id") != ultima["id"]:
                    return send_json(
                        self,
                        {"error": "Solo se puede reabrir la ultima caja cerrada. Actualiza la pantalla y revisa."},
                        409,
                    )
                date = ultima["date"]
                contado_antes = float(ultima["closing_cash"] or 0)
                opening_cash = float(ultima["opening_cash"] or 0)
                conn.execute(
                    """
                    UPDATE cash_sessions
                    SET closed_at=NULL, closing_cash=0, difference=0, income_total=0, expense_total=0
                    WHERE id=?
                    """,
                    (ultima["id"],),
                )
                conn.execute("UPDATE payments SET closed=0 WHERE date=?", (date,))
                conn.execute("UPDATE expenses SET closed=0 WHERE date=?", (date,))
                conn.execute(
                    """
                    INSERT INTO petty_cash_allocations (id, date, amount)
                    VALUES (?, ?, ?)
                    ON CONFLICT(date) DO UPDATE SET amount=excluded.amount, updated_at=CURRENT_TIMESTAMP
                    """,
                    (now_id("petty"), date, opening_cash),
                )
            anotar(user, "CAJA_REABIERTA", f"Reabrio la caja del {date} (estaba cerrada con S/ {contado_antes:.2f} contados)")
            return send_json(self, {"ok": True, "id": ultima["id"], "date": date})

        send_json(self, {"error": "Ruta no encontrada"}, 404)


def main():
    init_db()
    port = int(os.environ.get("PORT", "8787"))
    host = os.environ.get("HOST") or ("0.0.0.0" if os.environ.get("RENDER") or os.environ.get("RAILWAY_ENVIRONMENT") else "127.0.0.1")
    server = ThreadingHTTPServer((host, port), DentalHandler)
    print(f"Sistema dental con base de datos: http://127.0.0.1:{port}/index.html")
    if host in {"0.0.0.0", ""}:
        print(f"Acceso desde otras laptops: http://{local_ip()}:{port}/index.html")
    print(f"Base de datos: {DB_PATH}")
    server.serve_forever()


def local_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("8.8.8.8", 80))
            return sock.getsockname()[0]
    except OSError:
        return socket.gethostbyname(socket.gethostname())


if __name__ == "__main__":
    main()
