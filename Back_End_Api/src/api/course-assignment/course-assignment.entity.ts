export type CourseAssignmentStatus = 'Assegnato' | 'Completato' | 'Scaduto' | 'Annullato';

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
