import { Component } from '@angular/core';
import { TopNavComponent } from '../top-nav/top-nav';

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [TopNavComponent],
  template: `
    <div class="shell">
      <div class="ps-grid-bg"></div>
      <div class="ps-scanlines"></div>
      <app-top-nav></app-top-nav>
      <main class="shell__content">
        <ng-content></ng-content>
      </main>
    </div>
  `,
  styles: [`
    .shell {
      position: relative;
      min-height: 100vh;
      background: #000000;
    }
    .shell__content {
      position: relative;
      z-index: 3;
      max-width: 1600px;
      margin: 0 auto;
      padding: 32px 28px 60px;
    }
    @media (max-width: 768px) {
      .shell__content { padding: 18px 14px 40px; }
    }
  `]
})
export class DashboardShellComponent {}
