import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hud-box',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="hud-box" [class.hud-box--flush]="flush">
      <header class="hud-box__header">
        <span class="hud-box__title">
          <span class="hud-box__bracket">◈</span> {{ title }}
        </span>
        <span class="hud-box__header-right">
          <ng-content select="[hud-actions]"></ng-content>
          <span class="hud-box__deco">{{ deco }}</span>
        </span>
      </header>
      <div class="hud-box__body">
        <ng-content></ng-content>
      </div>
      <span class="hud-box__corner hud-box__corner--tl"></span>
      <span class="hud-box__corner hud-box__corner--tr"></span>
      <span class="hud-box__corner hud-box__corner--bl"></span>
      <span class="hud-box__corner hud-box__corner--br"></span>
    </section>
  `,
  styles: [`
    .hud-box {
      position: relative;
      background: linear-gradient(180deg, rgba(0, 195, 255, 0.05), rgba(0, 0, 0, 0.4)), var(--ps-bg-panel);
      border: 2px solid var(--ps-blue-dim);
      border-radius: var(--ps-radius);
      box-shadow:
        0 0 14px rgba(0, 195, 255, 0.18),
        inset 0 0 24px rgba(0, 195, 255, 0.05);
      padding: 0 0 18px 0;
      height: 100%;
    }

    .hud-box__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 20px 26px;
      border-bottom: 1px solid rgba(0, 195, 255, 0.3);
      background: rgba(0, 195, 255, 0.06);
    }

    .hud-box__title {
      font-family: var(--ps-font-head);
      font-size: 0.95rem;
      letter-spacing: 1.8px;
      color: var(--ps-white);
      text-shadow: 0 0 8px var(--ps-glow);
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .hud-box__bracket {
      color: var(--ps-cyan);
    }

    .hud-box__header-right {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-shrink: 0;
    }

    .hud-box__deco {
      font-family: var(--ps-font-head);
      font-size: 0.8rem;
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
      flex-shrink: 0;
    }

    .hud-box__body {
      padding: 28px;
    }

    .hud-box--flush .hud-box__body {
      padding: 0;
    }

    /* Pixel-corner frame accents */
    .hud-box__corner {
      position: absolute;
      width: 8px;
      height: 8px;
      border: 2px solid var(--ps-cyan);
      opacity: 0.7;
      pointer-events: none;
    }
    .hud-box__corner--tl { top: -2px; left: -2px; border-right: none; border-bottom: none; }
    .hud-box__corner--tr { top: -2px; right: -2px; border-left: none; border-bottom: none; }
    .hud-box__corner--bl { bottom: -2px; left: -2px; border-right: none; border-top: none; }
    .hud-box__corner--br { bottom: -2px; right: -2px; border-left: none; border-top: none; }

    @media (max-width: 600px) {
      .hud-box__title { font-size: 0.75rem; }
      .hud-box__deco { font-size: 0.65rem; }
      .hud-box__body { padding: 18px; }
      .hud-box__header { padding: 16px 18px; }
    }
  `]
})
export class HudBoxComponent {
  @Input() title = 'SECTION';
  @Input() deco = '>>> ✦';
  @Input() flush = false;
}
