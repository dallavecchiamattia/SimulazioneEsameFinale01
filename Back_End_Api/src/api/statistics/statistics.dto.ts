import { Transform } from "class-transformer";
import { IsOptional, IsString, Matches } from "class-validator";
import { toOptionalString } from "../../utils/query-params";

// Parametri di GET /api/statistiche/academy.
export class QueryAcademyStatisticsDto {
  // Mese di riferimento obbligatorio, formato YYYY-MM (mese 01-12).
  @Transform(toOptionalString)
  @Matches(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/, { message: 'mese must be a valid month in YYYY-MM format' })
  mese: string;

  // Categoria opzionale (confronto senza distinzione maiuscole/minuscole);
  // se assente il report considera tutte le categorie.
  @Transform(toOptionalString)
  @IsString()
  @IsOptional()
  categoria?: string;
}
