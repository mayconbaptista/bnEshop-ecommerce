/** Monta um JWT sem assinatura válida, só para os testes do front (que não validam assinatura). */
export function fakeJwt(payload: Record<string, unknown>): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.assinatura`;
}

/** Claims no formato que o JwtSecurityTokenHandler do Auth emite. */
export function authJwt(options: { expiresInSeconds?: number; email?: string; id?: string } = {}): string {
  const email = options.email ?? 'maria.silva@exemplo.com';
  return fakeJwt({
    nameid: options.id ?? 'user-1',
    unique_name: email,
    email,
    exp: Math.floor(Date.now() / 1000) + (options.expiresInSeconds ?? 3600),
  });
}
