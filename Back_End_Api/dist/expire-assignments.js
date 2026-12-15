"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("./src/database");
const course_assignment_service_1 = __importDefault(require("./src/api/course-assignment/course-assignment.service"));
// Task 9: controllo delle scadenze delle assegnazioni.
// Pensato per essere eseguito periodicamente dall'ambiente di hosting
// (es. Render Cron Job o cron di sistema), indipendentemente dal server web.
// Uso: npm run assignments:expire (oppure, dopo la build, npm run assignments:expire:prod)
course_assignment_service_1.default.expireOverdue()
    .then(updated => console.log(`assegnazioni scadute aggiornate: ${updated}`))
    .then(() => database_1.pool.end())
    .then(() => process.exit(0))
    .catch((err) => __awaiter(void 0, void 0, void 0, function* () {
    console.error(err);
    yield database_1.pool.end();
    process.exit(1);
}));
