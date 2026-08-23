import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-history-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pagination">
      <span class="pagination__summary">PAGE {{ currentPage }} OF {{ totalPages }} &middot; {{ totalItems }} EVENTS</span>
      <div class="pagination__controls">
        <button type="button" class="pagination__btn" [disabled]="currentPage === 1" (click)="go(currentPage - 1)">&lt;</button>
        <button
          type="button"
          class="pagination__btn"
          *ngFor="let page of visiblePages"
          [class.pagination__btn--active]="page === currentPage"
          (click)="go(page)"
        >
          <span class="pagination__cursor" *ngIf="page === currentPage">&gt;</span>{{ page }}
        </button>
        <button type="button" class="pagination__btn" [disabled]="currentPage === totalPages" (click)="go(currentPage + 1)">&gt;</button>
      </div>
    </div>
  `,
  styles: [`
    .pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      padding-top: 18px;
      margin-top: 6px;
      border-top: 1px solid rgba(0, 195, 255, 0.15);
    }
    .pagination__summary {
      font-family: var(--ps-font-head);
      font-size: 0.56rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }
    .pagination__controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .pagination__btn {
      min-width: 30px;
      height: 30px;
      padding: 0 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: var(--ps-dim);
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      cursor: pointer;
      transition: border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    }
    .pagination__btn:hover:not(:disabled) {
      border-color: var(--ps-blue-dim);
      color: var(--ps-white);
    }
    .pagination__btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    .pagination__btn--active {
      border-color: var(--ps-cyan);
      color: var(--ps-white);
      background: rgba(0, 195, 255, 0.12);
      box-shadow: 0 0 10px rgba(0, 195, 255, 0.3);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .pagination__cursor {
      color: var(--ps-cyan);
    }
  `]
})
export class HistoryPaginationComponent {
  @Input() currentPage = 1;
  @Input() totalPages = 1;
  @Input() totalItems = 0;
  @Output() pageChange = new EventEmitter<number>();

  get visiblePages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, Math.min(this.currentPage - 1, this.totalPages - 4));
    const end = Math.min(this.totalPages, Math.max(this.currentPage + 3, 5));
    for (let p = Math.max(1, start); p <= end; p++) pages.push(p);
    return pages;
  }

  go(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.pageChange.emit(page);
  }
}
