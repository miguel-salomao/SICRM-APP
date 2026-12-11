import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth-service';

const normalizeRole = (role: string) => role.replace(/^ROLE_/, '').toUpperCase();

export const menuGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.ensureSession().pipe(
    map((ok) => {
      if (!ok) {
        return router.createUrlTree(['/login']);
      }

      const requiredRoles = route.data?.['roles'] as string[] | undefined;
      if (!requiredRoles || requiredRoles.length === 0) {
        return true;
      }

      const userRoles = (auth.currentUser()?.roles ?? []).map(normalizeRole);
      const hasRole = requiredRoles
        .map(normalizeRole)
        .some((role) => userRoles.includes(role));

      return hasRole ? true : router.createUrlTree(['/notfound']);
    })
  );
};
