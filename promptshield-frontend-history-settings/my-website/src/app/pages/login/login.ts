import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CyberspaceGridComponent } from '../../cyberspace-grid';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CyberspaceGridComponent],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  constructor(private router: Router) {}

  onLogin(event: Event) {
    event.preventDefault();
    // Backend auth is not wired up yet - route straight into the command center.
    this.router.navigate(['/overview']);
  }
}
