"use strict";
// Trasformazioni per i query parameters: in Express arrivano sempre come stringhe.
// Se il valore non e' convertibile viene lasciato invariato, cosi' la validazione
// (class-validator) lo rifiuta con un errore 400 invece di ignorarlo.
Object.defineProperty(exports, "__esModule", { value: true });
exports.toOptionalString = exports.toBoolean = exports.toInteger = void 0;
exports.escapeLike = escapeLike;
exports.containsPattern = containsPattern;
// '12' -> 12; '-1', '1.5', 'abc' restano stringhe e vengono rifiutati da @IsInt.
const toInteger = ({ value }) => typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
exports.toInteger = toInteger;
// 'true' / 'false' -> boolean; ogni altro valore viene rifiutato da @IsBoolean.
const toBoolean = ({ value }) => {
    if (value === 'true')
        return true;
    if (value === 'false')
        return false;
    return value;
};
exports.toBoolean = toBoolean;
// Stringa ripulita dagli spazi; una stringa vuota equivale a "parametro non impostato".
const toOptionalString = ({ value }) => {
    if (typeof value !== 'string')
        return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
};
exports.toOptionalString = toOptionalString;
// Escape dei caratteri speciali di LIKE/ILIKE: la ricerca e' sempre testuale.
function escapeLike(value) {
    return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}
// Pattern "contiene" per ILIKE.
function containsPattern(value) {
    return `%${escapeLike(value)}%`;
}
