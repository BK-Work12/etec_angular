// src/app/app.routes.ts
import { Routes } from '@angular/router';

// الحماية
import { AuthGuard } from './core/guards';

// تسجيل الدخول
import { LoginComponent } from './pages/auth/login/login.component';

// الصفحات الرئيسية
// import { SelfEvaluatingProcessComponent }     from './pages/self-evaluating-process/self-evaluating-process.component';
// import { ExternalEvaluatingProcessComponent } from './pages/external-evaluating-process/external-evaluating-process.component';
// import { SchoolEvaluationResultsComponent }   from './pages/school-evaluation-results/school-evaluation-results.component';
// import { DomainsStandardsIndicatorsComponent } from './pages/domains-standards-indicators/domains-standards-indicators.component';
// import { StatisticalDataComponent }           from './pages/statistical-data/statistical-data.component';

// الصفحات الجديدة
import { EvaluationOperationsComponent }      from './pages/evaluation-operations/evaluation-operations.component';
import { SchoolEvaluationsResultsComponent }  from './pages/school-evaluations-results/school-evaluations-results.component';

// 👇 التوزيعات
import { DistributionsComponent }             from './pages/distributions/distributions.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },

  { path: '', redirectTo: 'evaluation-operations', pathMatch: 'full' },

  // { path: 'self-evaluating-process',      component: SelfEvaluatingProcessComponent,     canActivate: [AuthGuard] },
  // { path: 'external-evaluating-process',  component: ExternalEvaluatingProcessComponent, canActivate: [AuthGuard] },
  // { path: 'school-evaluation-results',    component: SchoolEvaluationResultsComponent,   canActivate: [AuthGuard] },
  // { path: 'domains-standards-indicators', component: DomainsStandardsIndicatorsComponent, canActivate: [AuthGuard] },
  // { path: 'statistical-data',             component: StatisticalDataComponent,           canActivate: [AuthGuard] },

  { path: 'evaluation-operations',        component: EvaluationOperationsComponent,      canActivate: [AuthGuard] },
  { path: 'school-evaluations-results',   component: SchoolEvaluationsResultsComponent,  canActivate: [AuthGuard] },

  // 👇 الراوت الجديد للتوزيعات
  { path: 'distributions',                component: DistributionsComponent,             canActivate: [AuthGuard] },
];
