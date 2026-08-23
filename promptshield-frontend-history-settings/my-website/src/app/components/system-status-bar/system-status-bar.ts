import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-system-status-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="sysbar">
      <span class="sysbar__corner sysbar__corner--tl"></span>
      <span class="sysbar__corner sysbar__corner--tr"></span>
      <span class="sysbar__corner sysbar__corner--bl"></span>
      <span class="sysbar__corner sysbar__corner--br"></span>
      <div class="sysbar__row">
        <span class="sysbar__path">PROMPTSHIELD / {{ section }}</span>
        <span class="sysbar__engine">ENGINE {{ engineVersion }}</span>
      </div>
      <div class="sysbar__row">
        <span class="sysbar__date">{{ dateLabel }}</span>
        <span class="sysbar__online"><span class="sysbar__dot"></span> ONLINE</span>
      </div>
    </div>
  `,
  styles: [`
    .sysbar {
      position: relative;
      border: 1px solid rgba(0, 195, 255, 0.35);
      background: rgba(0, 195, 255, 0.04);
      padding: 10px 18px;
      margin-bottom: 22px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .sysbar__corner {
      position: absolute;
      width: 6px;
      height: 6px;
      border: 1px solid var(--ps-cyan);
      opacity: 0.6;
      pointer-events: none;
    }
    .sysbar__corner--tl { top: -1px; left: -1px; border-right: none; border-bottom: none; }
    .sysbar__corner--tr { top: -1px; right: -1px; border-left: none; border-bottom: none; }
    .sysbar__corner--bl { bottom: -1px; left: -1px; border-right: none; border-top: none; }
    .sysbar__corner--br { bottom: -1px; right: -1px; border-left: none; border-top: none; }

    .sysbar__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      letter-spacing: 1px;
    }
    .sysbar__path {
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .sysbar__engine {
      color: var(--ps-dim);
    }
    .sysbar__date {
      color: var(--ps-dim);
      font-size: 0.58rem;
    }
    .sysbar__online {
      color: var(--ps-green);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .sysbar__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--ps-green);
      box-shadow: 0 0 6px var(--ps-green), 0 0 12px var(--ps-green);
      animation: ps-pulse 1.6s ease-in-out infinite;
    }
    @keyframes ps-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    @media (max-width: 600px) {
      .sysbar__row { flex-wrap: wrap; gap: 6px; }
      .sysbar__path { font-size: 0.52rem; }
      .sysbar__engine, .sysbar__date { font-size: 0.5rem; }
      .sysbar__online { font-size: 0.52rem; }
    }
  `]
})
export class SystemStatusBarComponent {
  @Input() section = 'MODULE';
  @Input() engineVersion = 'v2.1.0';
  @Input() dateLabel = 'Sat, Aug 22, 2026';
}
