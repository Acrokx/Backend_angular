import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Obtener token del localStorage
    const authToken = localStorage.getItem('auth_token');

    // Clonar la petición y agregar el header de autorización si existe el token
    let authReq = req;
    if (authToken) {
      authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${authToken}`)
      });
    }

    // Agregar headers comunes
    authReq = authReq.clone({
      headers: authReq.headers
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json')
    });

    // Manejar la petición
    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Manejar errores de autenticación
        if (error.status === 401) {
          // Token expirado o inválido
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          this.router.navigate(['/login']);
        }

        // Manejar errores de permisos
        if (error.status === 403) {
          console.error('Acceso denegado:', error.message);
        }

        // Re-lanzar el error
        return throwError(() => error);
      })
    );
  }
}