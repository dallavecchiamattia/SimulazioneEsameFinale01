// Report percentuale di completamento dei corsi (GET /api/statistiche/academy).
export interface AcademyCompletionReport {
  mese: string;
  categoria: string | null;
  numeroAssegnazioni: number;
  numeroCompletamenti: number;
  percentualeCompletamento: number;
}
