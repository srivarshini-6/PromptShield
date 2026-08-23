import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { StatusIndicatorComponent } from '../status-indicator/status-indicator';

interface NavItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-top-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, StatusIndicatorComponent],
  templateUrl: './top-nav.html',
  styleUrl: './top-nav.css'
})
export class TopNavComponent {
  @Input() statusLabel = 'PROTECTION ACTIVE';

  readonly navItems: NavItem[] = [
    { label: 'OVERVIEW', path: '/overview' },
    { label: 'ANALYTICS', path: '/analytics' },
    { label: 'POLICY', path: '/policy' },
    { label: 'PROTECTED DOMAINS', path: '/domains' },
    { label: 'REPORTS', path: '/reports' },
    { label: 'HISTORY', path: '/history' },
    { label: 'SETTINGS', path: '/settings' }
  ];
}
