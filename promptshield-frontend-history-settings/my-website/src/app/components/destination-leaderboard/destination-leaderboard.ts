import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface LeaderboardItem {
  rank: number;
  destination: string;
  events: number;
}

@Component({
  selector: 'app-destination-leaderboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ol class="board">
      <li class="board__row" *ngFor="let item of items" [class.board__row--top]="item.rank === 1">
        <span class="board__rank">#{{ pad(item.rank, 2) }}</span>
        <span class="board__dest">{{ item.destination }}</span>
        <span class="board__events">{{ pad(item.events, 3) }} THREAT EVENTS</span>
      </li>
    </ol>
  `,
  styles: [`
    .board {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .board__row {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 14px 16px;
      background: rgba(0, 195, 255, 0.04);
      border: 1px solid rgba(0, 195, 255, 0.25);
      flex-wrap: wrap;
    }
    .board__row--top {
      border-color: var(--ps-cyan);
      background: rgba(0, 195, 255, 0.1);
      box-shadow: 0 0 16px rgba(0, 195, 255, 0.3), inset 0 0 12px rgba(0, 195, 255, 0.12);
    }
    .board__rank {
      font-family: var(--ps-font-head);
      font-size: 1rem;
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
      min-width: 58px;
    }
    .board__row--top .board__rank {
      color: var(--ps-white);
      text-shadow: 0 0 10px var(--ps-glow), 0 0 20px var(--ps-glow);
    }
    .board__dest {
      font-family: var(--ps-font-head);
      font-size: 0.8rem;
      letter-spacing: 0.5px;
      color: var(--ps-white);
      flex: 1;
      min-width: 160px;
    }
    .board__events {
      font-family: var(--ps-font-mono);
      font-size: 0.95rem;
      color: var(--ps-orange);
      letter-spacing: 0.5px;
      white-space: nowrap;
    }
    @media (max-width: 600px) {
      .board__rank { font-size: 0.85rem; min-width: 48px; }
      .board__dest { font-size: 0.65rem; }
      .board__events { font-size: 0.8rem; }
    }
  `]
})
export class DestinationLeaderboardComponent {
  @Input() items: LeaderboardItem[] = [];

  pad(value: number, length: number): string {
    return String(value).padStart(length, '0');
  }
}
