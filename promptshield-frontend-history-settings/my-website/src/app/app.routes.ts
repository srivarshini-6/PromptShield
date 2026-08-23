import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { OverviewComponent } from './pages/overview/overview';
import { AnalyticsComponent } from './pages/analytics/analytics';
import { PolicyComponent } from './pages/policy/policy';
import { DomainsComponent } from './pages/domains/domains';
import { ReportsComponent } from './pages/reports/reports';
import { HistoryComponent } from './pages/history/history';
import { SettingsComponent } from './pages/settings/settings';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'overview', component: OverviewComponent },
  { path: 'analytics', component: AnalyticsComponent },
  { path: 'policy', component: PolicyComponent },
  { path: 'domains', component: DomainsComponent },
  { path: 'reports', component: ReportsComponent },
  { path: 'history', component: HistoryComponent },
  { path: 'settings', component: SettingsComponent },
  { path: '**', redirectTo: 'login' }
];
