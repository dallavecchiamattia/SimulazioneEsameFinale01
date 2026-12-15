export type AssignmentStatus = 'Assegnato' | 'Completato' | 'Scaduto' | 'Annullato';

export const ASSIGNMENT_STATUSES: AssignmentStatus[] = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'];

export type Pagination = {
  page: number,
  limit: number,
  totalItems: number,
  totalPages: number
}

// Risposta delle liste del backend: { data, pagination }.
export type Paginated<T> = {
  data: T[],
  pagination: Pagination
}

export type Course = {
  id: string,
  title: string,
  description: string,
  category: string,
  durationHours: number,
  mandatory: boolean,
  active: boolean,
  createdAt: string
}

export type CourseAssignment = {
  id: string,
  courseId: string | null,
  employeeId: string,
  assignedAt: string,       // YYYY-MM-DD
  dueDate: string,          // YYYY-MM-DD
  status: AssignmentStatus,
  completedAt: string | null,
  courseTitleSnapshot: string,
  courseCategorySnapshot: string,
  createdAt: string,
  courseDurationHours: number | null,
  employeeFullName: string
}

// Dipendente (utente con ruolo 'user') come restituito da GET /api/users.
export type Employee = {
  id: string,
  firstName: string,
  lastName: string,
  fullName: string,
  role: 'user' | 'admin',
  username: string | null
}

// Riga di GET /api/statistiche/academy.
export type AcademyStats = {
  mese: string,
  categoria: string | null,
  numeroAssegnazioni: number,
  numeroCompletamenti: number,
  percentualeCompletamento: number
}
