import { Component, Input } from '@angular/core';
import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';
import { HudBoxComponent } from '../../components/hud-box/hud-box';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [DashboardShellComponent, HudBoxComponent],
  template: `
    <app-dashboard-shell>
      <app-hud-box [title]="sectionTitle" deco=">>> ✦">
        <div class="placeholder-body">
          <p class="placeholder-line">&gt; MODULE STATUS: <span class="highlight">UNDER CONSTRUCTION</span></p>
          <p class="placeholder-line">&gt; {{ sectionTitle }} will be online in a future build.</p>
          <p class="placeholder-line ps-blink-line">&gt; STAND BY<span class="ps-cursor">&nbsp;</span></p>
        </div>
      </app-hud-box>
    </app-dashboard-shell>
  `,
  styles: [`
    .placeholder-body {
      font-family: var(--ps-font-mono);
      font-size: 1.1rem;
      color: var(--ps-white);
      line-height: 2;
    }
    .placeholder-line { margin: 0; }
    .highlight {
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }
  `]
})
export class PlaceholderComponent {
  @Input() sectionTitle = 'MODULE';
}
