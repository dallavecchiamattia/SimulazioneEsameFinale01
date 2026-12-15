// Trasformazioni per i query parameters: in Express arrivano sempre come stringhe.
// Se il valore non e' convertibile viene lasciato invariato, cosi' la validazione
// (class-validator) lo rifiuta con un errore 400 invece di ignorarlo.

type TransformArgs = { value: unknown };

// '12' -> 12; '-1', '1.5', 'abc' restano stringhe e vengono rifiutati da @IsInt.
export const toInteger = ({ value }: TransformArgs) =>
  typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;

// 'true' / 'false' -> boolean; ogni altro valore viene rifiutato da @IsBoolean.
export const toBoolean = ({ value }: TransformArgs) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
};

// Stringa ripulita dagli spazi; una stringa vuota equivale a "parametro non impostato".
export const toOptionalString = ({ value }: TransformArgs) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

// Escape dei caratteri speciali di LIKE/ILIKE: la ricerca e' sempre testuale.
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

// Pattern "contiene" per ILIKE.
export function containsPattern(value: string): string {
  return `%${escapeLike(value)}%`;
}
