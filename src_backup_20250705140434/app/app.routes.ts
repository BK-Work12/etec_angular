// app.routes.ts
import { Routes } from '@angular/router';
import { SelfEvaluatingProcessComponent } from './self-evaluating-process.component';
import { ExternalEvaluatingProcessComponent } from './external-evaluating-process.component';
import { SchoolEvaluationResultsComponent } from './school-evaluation-results.component'; 
import { DomainsStandardsIndicatorsComponent } from './domains-standards-indicators.component'; 
import { StatisticalDataComponent } from './statistical-data.component'; 


export const routes: Routes = [
  { path: '', redirectTo: 'self-evaluating-process', pathMatch: 'full' },
  { path: 'self-evaluating-process', component: SelfEvaluatingProcessComponent },
  { path: 'external-evaluating-process', component: ExternalEvaluatingProcessComponent },
  { path: 'school-evaluation-results', component: SchoolEvaluationResultsComponent },
  { path: 'domains-standards-indicators', component: DomainsStandardsIndicatorsComponent }, 
  { path: 'statistical-data', component: StatisticalDataComponent } 
];
