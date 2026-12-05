import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, defer, delay, of, throwError } from 'rxjs';
import { UserProfile } from '../../models/user-profile';
import { AuthSessionService } from '../auth-session.service';
import { AccountService, FeatureUnavailableError } from '../demo-apis';
import { MOCK_LATENCY_MS, MockStore } from './mock-store';

const PROFILE_KEY = 'profile';
const PHOTO_KEY = 'photo';

/** Regras da foto ficam no service, não no componente. */
export const PHOTO_MAX_BYTES = 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png'];

const EMPTY_PROFILE: UserProfile = {
  fullName: '',
  phone: '',
  cpf: '',
  birthDate: '',
  notifyOrders: true,
  notifyOffers: false,
};

@Injectable()
export class MockAccountService extends AccountService {
  private readonly store = inject(MockStore);
  private readonly session = inject(AuthSessionService);

  /** Muda a cada escrita da foto, para o computed reler o storage. */
  private readonly photoVersion = signal(0);

  /**
   * A foto fica como data URL no localStorage (limite de 1 MB, porque a cota
   * do navegador é de uns 5 MB). Depende do usuário da sessão: trocar de conta
   * troca a foto.
   */
  readonly photoUrl = computed<string | null>(() => {
    this.photoVersion();
    return this.session.user() ? this.store.read<string | null>(PHOTO_KEY, null) : null;
  });

  getProfile(): Observable<UserProfile> {
    return defer(() =>
      of({ ...EMPTY_PROFILE, ...this.store.read<Partial<UserProfile>>(PROFILE_KEY, {}) })
    ).pipe(delay(MOCK_LATENCY_MS));
  }

  updateProfile(profile: UserProfile): Observable<UserProfile> {
    return defer(() => {
      this.store.write(PROFILE_KEY, profile);
      return of(profile);
    }).pipe(delay(MOCK_LATENCY_MS));
  }

  setPhoto(file: File): Observable<void> {
    if (!PHOTO_TYPES.includes(file.type)) {
      return throwError(() => new Error('Envie uma imagem JPG ou PNG.'));
    }
    if (file.size > PHOTO_MAX_BYTES) {
      return throwError(() => new Error('A imagem passa de 1 MB. Escolha uma menor.'));
    }

    return new Observable<void>((subscriber) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (!this.store.write(PHOTO_KEY, reader.result as string)) {
          subscriber.error(new Error('Não foi possível guardar a foto neste navegador.'));
          return;
        }
        this.photoVersion.update((v) => v + 1);
        subscriber.next();
        subscriber.complete();
      };
      reader.onerror = () => subscriber.error(new Error('Não foi possível ler a imagem.'));
      reader.readAsDataURL(file);
      return () => reader.abort();
    });
  }

  removePhoto(): void {
    this.store.remove(PHOTO_KEY);
    this.photoVersion.update((v) => v + 1);
  }

  /*
   * Senha e exclusão de conta NÃO são simuladas: um "senha alterada!" falso
   * faria a pessoa achar que a senha mudou. Respondem que ainda não existem.
   */
  changePassword(): Observable<void> {
    return throwError(
      () => new FeatureUnavailableError('A troca de senha ainda não está disponível no backend.')
    ).pipe(delay(MOCK_LATENCY_MS));
  }

  deleteAccount(): Observable<void> {
    return throwError(
      () => new FeatureUnavailableError('A exclusão de conta ainda não está disponível no backend.')
    ).pipe(delay(MOCK_LATENCY_MS));
  }
}
