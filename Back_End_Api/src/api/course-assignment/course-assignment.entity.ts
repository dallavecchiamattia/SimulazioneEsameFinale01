export const COURSE_ASSIGNMENT_STATUSES = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'] as const;

export type CourseAssignmentStatus = typeof COURSE_ASSIGNMENT_STATUSES[number];

export interface CourseAssignment {
    id: string;
    courseId: string | null;
    employeeId: string;
    assignedAt: string;
    dueDate: string;
    status: CourseAssignmentStatus;
    completedAt: string | null;
    courseTitleSnapshot: string;
    courseCategorySnapshot: string;
    createdAt: Date;
}

// Assegnazione arricchita per lista e dettaglio: durata dal corso (null se il
// corso non esiste piu') e nome completo del dipendente.
export interface CourseAssignmentDetail extends CourseAssignment {
    courseDurationHours: number | null;
    employeeFullName: string;
}
