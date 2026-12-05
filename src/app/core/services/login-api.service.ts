import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, tap } from 'rxjs';
import { UserLogin, Token, UserRegister } from '../models/';
import { AuthSessionService } from './auth-session.service';

@Injectable({
  providedIn: 'root'
})
export class LoginApiService {

  private readonly authBaseUrl = 'api/Auth';
  private baseService:ApiService = inject(ApiService);
  private session = inject(AuthSessionService);

  /** `remember`: "Lembrar-me" marcado guarda o token além do fechamento da aba. */
  public login(data: UserLogin, remember = true): Observable<Token> {
    return this.baseService
      .post<Token>(`${this.authBaseUrl}/login`, data)
      .pipe(tap((response: Token) => this.session.start(response.accessToken, remember)));
  }

  public register(data: UserRegister): Observable<void> {
    return this.baseService
      .post<void>(`${this.authBaseUrl}/register`, data);
  }
}
