import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface RetroTabOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-retro-tabs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="retro-tabs" [class.retro-tabs--row]="row">
      <button
        type="button"
        class="retro-tabs__item"
        *ngFor="let opt of options"
        [class.retro-tabs__item--active]="opt.value === selected"
        (click)="select(opt.value)"
      >
        <span class="retro-tabs__cursor">{{ opt.value === selected ? '>' : '' }}</span>
        {{ opt.label }}
      </button>
    </div>
  `,
  styles: [`
    .retro-tabs {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .retro-tabs--row {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 10px;
    }
    .retro-tabs__item {
      display: flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 3px;
      padding: 10px 14px;
      cursor: pointer;
      text-align: left;
      font-family: var(--ps-font-head);
      font-size: 0.62rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
      transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
    }
    .retro-tabs__item:hover {
      border-color: var(--ps-blue-dim);
      color: var(--ps-white);
    }
    .retro-tabs__item--active {
      border-color: var(--ps-cyan);
      color: var(--ps-white);
      background: rgba(0, 195, 255, 0.1);
      box-shadow: 0 0 12px rgba(0, 195, 255, 0.25), inset 0 0 8px rgba(0, 195, 255, 0.12);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .retro-tabs__cursor {
      color: var(--ps-cyan);
      width: 9px;
      display: inline-block;
      flex-shrink: 0;
    }
    @media (max-width: 600px) {
      .retro-tabs__item { font-size: 0.56rem; padding: 9px 11px; }
    }
  `]
})
export class RetroTabsComponent {
  @Input() options: RetroTabOption[] = [];
  @Input() selected = '';
  @Input() row = false;
  @Output() selectedChange = new EventEmitter<string>();

  select(value: string): void {
    this.selected = value;
    this.selectedChange.emit(value);
  }
}
