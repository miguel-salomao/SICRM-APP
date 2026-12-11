import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { email, form, FormField, required } from '@angular/forms/signals';
import { AuthService } from '../../../services/auth-service';
import { LoginRequest } from '../../../interfaces/user-dtos';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [MatCardModule, MatButtonModule, MatInputModule, MatFormFieldModule, RouterLink, FormField],
  selector: 'app-page-login',
  styleUrl: './page-login.scss',
  templateUrl: './page-login.html',
})
export class PageLogin {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly loginModel = signal<LoginRequest>({
    email: '',
    password: '',
  });

  protected readonly myForm = form(this.loginModel, (schema) => {
    required(schema.email);
    email(schema.email);
    required(schema.password);
  });

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  login(): void {
    if (this.loading() || this.myForm().invalid()) {
      this.myForm.email().markAsTouched();
      this.myForm.password().markAsTouched();
      return;
    }

    const req: LoginRequest = this.myForm().value();

    const rawReturnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const returnUrl =
      rawReturnUrl && rawReturnUrl.startsWith('/') && !rawReturnUrl.startsWith('//')
        ? rawReturnUrl
        : '/';

    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService
      .login(req)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl(returnUrl),
        error: (err: unknown) => this.errorMessage.set(this.mapLoginError(err)),
      });
  }

  private mapLoginError(err: unknown): string {
    if (!(err instanceof HttpErrorResponse)) {
      return 'Não foi possível concluir o login.';
    }

    if (err.status === 0) {
      return 'Servidor indisponível no momento. Tente novamente.';
    }
    if (err.status === 401) {
      return 'E-mail ou senha inválidos.';
    }
    if (err.status === 403) {
      return 'Conta sem permissão ou bloqueada.';
    }
    if (err.status === 429) {
      return 'Muitas tentativas. Aguarde antes de tentar de novo.';
    }

    return 'Erro ao autenticar. Tente novamente.';
  }
}
