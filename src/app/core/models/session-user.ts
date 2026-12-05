/**
 * Quem está logado, lido das claims do JWT do Auth.
 *
 * O token não traz o FullName (só NameIdentifier, Name e Email, e o Name do
 * Identity é o próprio e-mail). Por isso o nome de exibição sai do e-mail até
 * existir um `GET /api/Auth/me`.
 */
export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  initials: string;
  /** Expiração do token em milissegundos (epoch). */
  expiresAt: number;
}
