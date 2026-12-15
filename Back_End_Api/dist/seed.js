"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const node_crypto_1 = require("node:crypto");
const bcrypt = __importStar(require("bcrypt"));
const database_1 = require("./src/database");
const schema_1 = require("./src/schema");
const config_1 = require("./src/config");
// UUID deterministici per i dati creati dal seed: rendono il seed idempotente
// senza modificare lo schema e senza dipendenze aggiuntive.
function deterministicUuid(key) {
    const hash = (0, node_crypto_1.createHash)('sha1').update(`academy-seed:${key}`).digest();
    hash[6] = (hash[6] & 0x0f) | 0x50;
    hash[8] = (hash[8] & 0x3f) | 0x80;
    const hex = hash.subarray(0, 16).toString('hex');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}
// Il seed e' consentito solo su database locali o chiaramente di test/sviluppo.
// In ambienti diversi (es. produzione) richiede un consenso esplicito tramite
// SEED_ALLOW=true, ma resta comunque bloccato quando NODE_ENV=production.
function assertSeedEnvironment() {
    const nodeEnv = (process.env.NODE_ENV || '').toLowerCase();
    if (nodeEnv === 'production') {
        throw new Error('Seed bloccato: NODE_ENV=production non e\' consentito.');
    }
    let hostname = '';
    let databaseName = '';
    try {
        const parsed = new URL(config_1.databaseUrl);
        hostname = parsed.hostname.toLowerCase();
        databaseName = parsed.pathname.replace(/^\//, '');
    }
    catch (_a) {
        throw new Error('Seed bloccato: impossibile determinare il database configurato.');
    }
    const isLocal = ['localhost', '127.0.0.1', '::1'].includes(hostname);
    const isTestDatabase = /(test|dev|sviluppo|seed|demo|simulazione|academy)/i.test(databaseName)
        || /(test|dev)/i.test(hostname);
    const allowOverride = process.env.SEED_ALLOW === 'true';
    if (!isLocal && !isTestDatabase && !allowOverride) {
        throw new Error('Seed bloccato: il database configurato non e\' riconducibile a un ambiente di test/sviluppo. ' +
            'Imposta SEED_ALLOW=true solo se sei certo di operare su un database di test.');
    }
}
const seedUsers = [
    {
        email: 'admin@academy.test',
        firstName: 'Admin',
        lastName: 'Academy',
        picture: 'https://i.pravatar.cc/150?img=12',
        role: 'admin',
        password: 'Admin123!'
    },
    {
        email: 'dipendente@academy.test',
        firstName: 'Giulia',
        lastName: 'Bianchi',
        picture: 'https://i.pravatar.cc/150?img=32',
        role: 'user',
        password: 'Dipendente123!'
    },
    {
        email: 'luca.verdi@academy.test',
        firstName: 'Luca',
        lastName: 'Verdi',
        picture: 'https://i.pravatar.cc/150?img=33',
        role: 'user',
        password: 'Dipendente123!'
    },
    {
        email: 'anna.neri@academy.test',
        firstName: 'Anna',
        lastName: 'Neri',
        picture: 'https://i.pravatar.cc/150?img=44',
        role: 'user',
        password: 'Dipendente123!'
    },
    {
        email: 'marco.romano@academy.test',
        firstName: 'Marco',
        lastName: 'Romano',
        picture: 'https://i.pravatar.cc/150?img=53',
        role: 'user',
        password: 'Dipendente123!'
    },
    {
        email: 'sara.colombo@academy.test',
        firstName: 'Sara',
        lastName: 'Colombo',
        picture: 'https://i.pravatar.cc/150?img=47',
        role: 'user',
        password: 'Dipendente123!'
    }
];
const seedCourses = [
    {
        id: deterministicUuid('course:sicurezza-informatica-base'),
        title: 'Sicurezza informatica di base',
        description: 'Principi di sicurezza informatica, gestione delle password e buone pratiche quotidiane.',
        category: 'Sicurezza',
        durationHours: 4,
        mandatory: true,
        active: true
    },
    {
        id: deterministicUuid('course:protezione-dati-gdpr'),
        title: 'Protezione dei dati personali (GDPR)',
        description: 'Obblighi e responsabilita nella gestione dei dati personali secondo il GDPR.',
        category: 'Privacy',
        durationHours: 3,
        mandatory: true,
        active: true
    },
    {
        id: deterministicUuid('course:phishing-ingegneria-sociale'),
        title: 'Phishing e ingegneria sociale',
        description: 'Riconoscere tentativi di phishing, truffe via email e tecniche di ingegneria sociale.',
        category: 'Sicurezza',
        durationHours: 2,
        mandatory: true,
        active: true
    },
    {
        id: deterministicUuid('course:excel-avanzato'),
        title: 'Microsoft Excel avanzato',
        description: 'Tabelle pivot, formule avanzate e analisi dei dati con Microsoft Excel.',
        category: 'Informatica',
        durationHours: 6,
        mandatory: false,
        active: true
    },
    {
        id: deterministicUuid('course:cloud-computing'),
        title: 'Introduzione al Cloud computing',
        description: 'Concetti fondamentali del cloud, modelli di servizio e sicurezza di base.',
        category: 'Informatica',
        durationHours: 5,
        mandatory: false,
        active: true
    },
    {
        id: deterministicUuid('course:comunicazione-efficace'),
        title: 'Comunicazione efficace in azienda',
        description: 'Tecniche di comunicazione scritta e orale per migliorare la collaborazione interna.',
        category: 'Comunicazione',
        durationHours: 4,
        mandatory: false,
        active: true
    },
    {
        id: deterministicUuid('course:gestione-tempo-priorita'),
        title: 'Gestione del tempo e priorita',
        description: 'Metodi pratici per organizzare le attivita e gestire le priorita quotidiane.',
        category: 'Management',
        durationHours: 3,
        mandatory: false,
        active: true
    },
    {
        id: deterministicUuid('course:leadership-team'),
        title: 'Leadership e gestione dei team',
        description: 'Sviluppare capacita di leadership, delega e motivazione dei gruppi di lavoro.',
        category: 'Management',
        durationHours: 6,
        mandatory: false,
        active: true
    },
    {
        id: deterministicUuid('course:antiriciclaggio-compliance'),
        title: 'Antiriciclaggio e compliance',
        description: 'Normativa antiriciclaggio, controlli interni e responsabilita di compliance.',
        category: 'Amministrazione',
        durationHours: 5,
        mandatory: true,
        active: true
    },
    {
        id: deterministicUuid('course:gestione-documentale'),
        title: 'Gestione documentale e archiviazione',
        description: 'Organizzazione, conservazione e archiviazione dei documenti aziendali.',
        category: 'Amministrazione',
        durationHours: 3,
        mandatory: false,
        active: true
    },
    {
        id: deterministicUuid('course:sicurezza-lavoro'),
        title: 'Sicurezza sul lavoro',
        description: 'Prevenzione dei rischi e comportamenti sicuri negli ambienti di lavoro.',
        category: 'Sicurezza',
        durationHours: 4,
        mandatory: true,
        active: false
    },
    {
        id: deterministicUuid('course:tecniche-negociazione'),
        title: 'Tecniche di negoziazione',
        description: 'Strategie di negoziazione e gestione dei conflitti con clienti e colleghi.',
        category: 'Comunicazione',
        durationHours: 5,
        mandatory: false,
        active: false
    },
    {
        id: deterministicUuid('course:power-bi'),
        title: 'Analisi dei dati con Power BI',
        description: 'Creazione di report interattivi e dashboard per l\'analisi dei dati aziendali.',
        category: 'Informatica',
        durationHours: 8,
        mandatory: false,
        active: true
    },
    {
        id: deterministicUuid('course:privacy-risorse-umane'),
        title: 'Privacy nella gestione delle risorse umane',
        description: 'Trattamento dei dati dei dipendenti e adempimenti privacy nelle risorse umane.',
        category: 'Privacy',
        durationHours: 3,
        mandatory: false,
        active: false
    }
];
// 42 assegnazioni distribuite sugli ultimi 6 mesi (incluso il mese corrente).
const seedAssignments = [
    // Mese -5
    { key: 'a01', courseIndex: 0, employeeIndex: 0, monthOffset: -5, assignedDay: 3, durationDays: 30, status: 'Completato', completedAfterDays: 12 },
    { key: 'a02', courseIndex: 1, employeeIndex: 1, monthOffset: -5, assignedDay: 5, durationDays: 45, status: 'Completato', completedAfterDays: 20 },
    { key: 'a03', courseIndex: 2, employeeIndex: 2, monthOffset: -5, assignedDay: 8, durationDays: 20, status: 'Completato', completedAfterDays: 10 },
    { key: 'a04', courseIndex: 4, employeeIndex: 3, monthOffset: -5, assignedDay: 10, durationDays: 25, status: 'Scaduto' },
    { key: 'a05', courseIndex: 5, employeeIndex: 4, monthOffset: -5, assignedDay: 12, durationDays: 60, status: 'Annullato' },
    { key: 'a06', courseIndex: 8, employeeIndex: 0, monthOffset: -5, assignedDay: 14, durationDays: 40, status: 'Completato', completedAfterDays: 18 },
    { key: 'a07', courseIndex: 3, employeeIndex: 2, monthOffset: -5, assignedDay: 17, durationDays: 20, status: 'Scaduto' },
    { key: 'a08', courseIndex: 9, employeeIndex: 1, monthOffset: -5, assignedDay: 20, durationDays: 35, status: 'Completato', completedAfterDays: 15 },
    // Mese -4
    { key: 'a09', courseIndex: 6, employeeIndex: 0, monthOffset: -4, assignedDay: 2, durationDays: 30, status: 'Completato', completedAfterDays: 11 },
    { key: 'a10', courseIndex: 7, employeeIndex: 3, monthOffset: -4, assignedDay: 4, durationDays: 25, status: 'Scaduto' },
    { key: 'a11', courseIndex: 0, employeeIndex: 4, monthOffset: -4, assignedDay: 6, durationDays: 40, status: 'Completato', completedAfterDays: 22 },
    { key: 'a12', courseIndex: 10, employeeIndex: 2, monthOffset: -4, assignedDay: 9, durationDays: 60, status: 'Annullato' },
    { key: 'a13', courseIndex: 1, employeeIndex: 3, monthOffset: -4, assignedDay: 12, durationDays: 35, status: 'Completato', completedAfterDays: 14 },
    { key: 'a14', courseIndex: 12, employeeIndex: 1, monthOffset: -4, assignedDay: 15, durationDays: 50, status: 'Completato', completedAfterDays: 30 },
    { key: 'a15', courseIndex: 2, employeeIndex: 4, monthOffset: -4, assignedDay: 18, durationDays: 20, status: 'Scaduto' },
    // Mese -3
    { key: 'a16', courseIndex: 3, employeeIndex: 0, monthOffset: -3, assignedDay: 3, durationDays: 45, status: 'Completato', completedAfterDays: 25 },
    { key: 'a17', courseIndex: 5, employeeIndex: 2, monthOffset: -3, assignedDay: 5, durationDays: 35, status: 'Completato', completedAfterDays: 16 },
    { key: 'a18', courseIndex: 4, employeeIndex: 4, monthOffset: -3, assignedDay: 8, durationDays: 60, status: 'Annullato' },
    { key: 'a19', courseIndex: 8, employeeIndex: 1, monthOffset: -3, assignedDay: 10, durationDays: 25, status: 'Scaduto' },
    { key: 'a20', courseIndex: 13, employeeIndex: 3, monthOffset: -3, assignedDay: 12, durationDays: 40, status: 'Completato', completedAfterDays: 20 },
    { key: 'a21', courseIndex: 0, employeeIndex: 3, monthOffset: -3, assignedDay: 15, durationDays: 30, status: 'Completato', completedAfterDays: 12 },
    { key: 'a22', courseIndex: 7, employeeIndex: 4, monthOffset: -3, assignedDay: 18, durationDays: 60, status: 'Annullato' },
    // Mese -2
    { key: 'a23', courseIndex: 12, employeeIndex: 0, monthOffset: -2, assignedDay: 2, durationDays: 50, status: 'Completato', completedAfterDays: 28 },
    { key: 'a24', courseIndex: 2, employeeIndex: 2, monthOffset: -2, assignedDay: 5, durationDays: 20, status: 'Scaduto' },
    { key: 'a25', courseIndex: 6, employeeIndex: 1, monthOffset: -2, assignedDay: 7, durationDays: 35, status: 'Completato', completedAfterDays: 15 },
    { key: 'a26', courseIndex: 9, employeeIndex: 4, monthOffset: -2, assignedDay: 10, durationDays: 30, status: 'Completato', completedAfterDays: 13 },
    { key: 'a27', courseIndex: 1, employeeIndex: 2, monthOffset: -2, assignedDay: 12, durationDays: 20, status: 'Scaduto' },
    { key: 'a28', courseIndex: 11, employeeIndex: 1, monthOffset: -2, assignedDay: 15, durationDays: 60, status: 'Annullato' },
    { key: 'a29', courseIndex: 5, employeeIndex: 0, monthOffset: -2, assignedDay: 18, durationDays: 40, status: 'Completato', completedAfterDays: 19 },
    // Mese -1
    { key: 'a30', courseIndex: 8, employeeIndex: 2, monthOffset: -1, assignedDay: 2, durationDays: 45, status: 'Completato', completedAfterDays: 22 },
    { key: 'a31', courseIndex: 3, employeeIndex: 1, monthOffset: -1, assignedDay: 5, durationDays: 40, status: 'Completato', completedAfterDays: 20 },
    { key: 'a32', courseIndex: 10, employeeIndex: 4, monthOffset: -1, assignedDay: 7, durationDays: 60, status: 'Annullato' },
    { key: 'a33', courseIndex: 2, employeeIndex: 0, monthOffset: -1, assignedDay: 9, durationDays: 20, status: 'Scaduto' },
    { key: 'a34', courseIndex: 0, employeeIndex: 1, monthOffset: -1, assignedDay: 11, durationDays: 35, status: 'Completato', completedAfterDays: 17 },
    { key: 'a35', courseIndex: 6, employeeIndex: 3, monthOffset: -1, assignedDay: 14, durationDays: 90, status: 'Assegnato' },
    { key: 'a36', courseIndex: 1, employeeIndex: 4, monthOffset: -1, assignedDay: 16, durationDays: 25, status: 'Scaduto' },
    // Mese corrente
    { key: 'a37', courseIndex: 4, employeeIndex: 0, monthOffset: 0, assignedDay: 1, durationDays: 60, status: 'Assegnato' },
    { key: 'a38', courseIndex: 5, employeeIndex: 2, monthOffset: 0, assignedDay: 2, durationDays: 45, status: 'Completato', completedAfterDays: 5 },
    { key: 'a39', courseIndex: 12, employeeIndex: 4, monthOffset: 0, assignedDay: 3, durationDays: 90, status: 'Assegnato' },
    { key: 'a40', courseIndex: 7, employeeIndex: 1, monthOffset: 0, assignedDay: 4, durationDays: 60, status: 'Annullato' },
    { key: 'a41', courseIndex: 3, employeeIndex: 3, monthOffset: 0, assignedDay: 5, durationDays: 45, status: 'Completato', completedAfterDays: 6 },
    { key: 'a42', courseIndex: 8, employeeIndex: 4, monthOffset: 0, assignedDay: 6, durationDays: 60, status: 'Assegnato' }
];
function addDays(date, days) {
    const result = new Date(date.getTime());
    result.setUTCDate(result.getUTCDate() + days);
    return result;
}
function startOfMonth(date, monthOffset) {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + monthOffset, 1));
}
function formatDate(date) {
    return date.toISOString().slice(0, 10);
}
function buildAssignmentDates(spec, today) {
    var _a;
    let assignedAt = addDays(startOfMonth(today, spec.monthOffset), spec.assignedDay - 1);
    if (assignedAt.getTime() > today.getTime()) {
        assignedAt = new Date(today.getTime());
    }
    let dueDate = addDays(assignedAt, spec.durationDays);
    let completedAt = null;
    if (spec.status === 'Scaduto') {
        if (dueDate.getTime() >= today.getTime()) {
            dueDate = addDays(today, -1);
            if (assignedAt.getTime() >= dueDate.getTime()) {
                assignedAt = addDays(dueDate, -15);
            }
        }
    }
    if (spec.status === 'Completato') {
        completedAt = addDays(assignedAt, (_a = spec.completedAfterDays) !== null && _a !== void 0 ? _a : 5);
        if (completedAt.getTime() > today.getTime()) {
            completedAt = new Date(today.getTime());
        }
        if (completedAt.getTime() > dueDate.getTime()) {
            completedAt = new Date(dueDate.getTime());
        }
        if (completedAt.getTime() < assignedAt.getTime()) {
            completedAt = new Date(assignedAt.getTime());
        }
    }
    return {
        assignedAt: formatDate(assignedAt),
        dueDate: formatDate(dueDate),
        completedAt: completedAt ? formatDate(completedAt) : null
    };
}
function seed() {
    return __awaiter(this, void 0, void 0, function* () {
        assertSeedEnvironment();
        // Crea le tabelle se non esistono (idempotente).
        yield database_1.pool.query(schema_1.schemaSql);
        const client = yield database_1.pool.connect();
        const summary = {
            usersInserted: 0,
            usersSkipped: 0,
            coursesInserted: 0,
            coursesSkipped: 0,
            assignmentsInserted: 0,
            assignmentsSkipped: 0
        };
        try {
            yield client.query('BEGIN');
            // Utenti di test: non sovrascrive account/credenziali gia' esistenti.
            for (const seedUser of seedUsers) {
                const existing = yield client.query('SELECT EXISTS (SELECT 1 FROM user_identities WHERE username = $1) AS exists', [seedUser.email]);
                if (existing.rows[0].exists) {
                    summary.usersSkipped++;
                    continue;
                }
                const userId = deterministicUuid(`user:${seedUser.email}`);
                const hashedPassword = yield bcrypt.hash(seedUser.password, 10);
                yield client.query(`INSERT INTO users (id, first_name, last_name, picture, role)
         VALUES ($1, $2, $3, $4, $5)`, [userId, seedUser.firstName, seedUser.lastName, seedUser.picture, seedUser.role]);
                yield client.query(`INSERT INTO user_identities (id, user_id, provider, username, hashed_password)
         VALUES ($1, $2, $3, $4, $5)`, [
                    deterministicUuid(`identity:${seedUser.email}`),
                    userId,
                    'local',
                    seedUser.email,
                    hashedPassword
                ]);
                summary.usersInserted++;
            }
            // Corsi Academy.
            for (const course of seedCourses) {
                const result = yield client.query(`INSERT INTO courses (id, title, description, category, duration_hours, mandatory, active)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`, [
                    course.id,
                    course.title,
                    course.description,
                    course.category,
                    course.durationHours,
                    course.mandatory,
                    course.active
                ]);
                if (result.rowCount && result.rowCount > 0) {
                    summary.coursesInserted++;
                }
                else {
                    summary.coursesSkipped++;
                }
            }
            // Assegnazioni: titolo e categoria vengono copiati dal corso al momento
            // dell'inserimento tramite SELECT, come previsto dalle future API.
            const today = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
            const employeeUserIds = seedUsers
                .filter(user => user.role === 'user')
                .map(user => deterministicUuid(`user:${user.email}`));
            for (const spec of seedAssignments) {
                const assignmentId = deterministicUuid(`assignment:${spec.key}`);
                const course = seedCourses[spec.courseIndex];
                const employeeId = employeeUserIds[spec.employeeIndex];
                const dates = buildAssignmentDates(spec, today);
                const result = yield client.query(`INSERT INTO course_assignments (
           id, course_id, employee_id, assigned_at, due_date,
           status, completed_at, course_title_snapshot, course_category_snapshot
         )
         SELECT $1, c.id, $3, $4, $5, $6, $7, c.title, c.category
         FROM courses c
         WHERE c.id = $2
         ON CONFLICT (id) DO NOTHING`, [
                    assignmentId,
                    course.id,
                    employeeId,
                    dates.assignedAt,
                    dates.dueDate,
                    spec.status,
                    dates.completedAt
                ]);
                if (result.rowCount && result.rowCount > 0) {
                    summary.assignmentsInserted++;
                }
                else {
                    const assignmentExists = yield client.query('SELECT EXISTS (SELECT 1 FROM course_assignments WHERE id = $1) AS exists', [assignmentId]);
                    if (!assignmentExists.rows[0].exists) {
                        throw new Error(`Corso non trovato per l'assegnazione ${spec.key}.`);
                    }
                    summary.assignmentsSkipped++;
                }
            }
            yield client.query('COMMIT');
            console.log('Seed Academy completato:');
            console.log(`  utenti: ${summary.usersInserted} inseriti, ${summary.usersSkipped} gia' presenti`);
            console.log(`  corsi: ${summary.coursesInserted} inseriti, ${summary.coursesSkipped} gia' presenti`);
            console.log(`  assegnazioni: ${summary.assignmentsInserted} inserite, ${summary.assignmentsSkipped} gia' presenti`);
        }
        catch (err) {
            yield client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    });
}
seed()
    .then(() => database_1.pool.end())
    .then(() => process.exit(0))
    .catch((err) => __awaiter(void 0, void 0, void 0, function* () {
    console.error('Seed Academy fallito:', err instanceof Error ? err.message : err);
    yield database_1.pool.end();
    process.exit(1);
}));
