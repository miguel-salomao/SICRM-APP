import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthService } from '../../../services/auth-service';

@Component({
  imports: [RouterLink, RouterOutlet, MatButtonModule, MatToolbarModule],
  selector: 'app-main-layout',
  styleUrl: './main-layout.scss',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  protected authService = inject(AuthService)

  protected router = inject(Router)
  // main-layout.ts
  logout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: (e) => {
        console.error('Erro no logout:', e);
        this.router.navigate(['/login']);
      }
    });
  }

}
