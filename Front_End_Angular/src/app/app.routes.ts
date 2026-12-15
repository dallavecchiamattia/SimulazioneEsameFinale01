import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { MyCoursesComponent } from './pages/my-courses/my-courses.component';
import { AssignmentDetailComponent } from './pages/assignment-detail/assignment-detail.component';
import { AssignmentsComponent } from './pages/assignments/assignments.component';
import { AssignmentFormComponent } from './pages/assignment-form/assignment-form.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { CourseFormComponent } from './pages/course-form/course-form.component';
import { EmployeesComponent } from './pages/employees/employees.component';
import { StatisticsComponent } from './pages/statistics/statistics.component';
import { authGuard, homeGuard } from './utils/auth.guard';
import { roleGuard } from './utils/role.guard';

const admin = { canActivate: [roleGuard], data: { roles: ['admin'] } };
const employee = { canActivate: [roleGuard], data: { roles: ['user'] } };

export const routes: Routes = [
  // '' -> dashboard se autenticato, altrimenti login
  { path: '', pathMatch: 'full', canActivate: [homeGuard], children: [] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },

  // Area dipendente
  { path: 'i-miei-corsi', component: MyCoursesComponent, ...employee },
  { path: 'i-miei-corsi/:id', component: AssignmentDetailComponent, ...employee },

  // Area referente Academy
  { path: 'catalogo', component: CoursesComponent, ...admin },
  { path: 'catalogo/nuovo', component: CourseFormComponent, ...admin },
  { path: 'catalogo/:id/modifica', component: CourseFormComponent, ...admin },
  { path: 'assegnazioni', component: AssignmentsComponent, ...admin },
  { path: 'assegnazioni/nuova', component: AssignmentFormComponent, ...admin },
  { path: 'assegnazioni/:id', component: AssignmentDetailComponent, ...admin },
  { path: 'assegnazioni/:id/modifica', component: AssignmentFormComponent, ...admin },
  { path: 'dipendenti', component: EmployeesComponent, ...admin },
  { path: 'statistiche', component: StatisticsComponent, ...admin },

  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: '**', component: NotFoundComponent }
];
