export interface UserRegister {
    /** Nome de exibição: aceita espaço e acento (o login é pelo e-mail). */
    fullName: string | null;
    email: string | null;
    phoneNumber: string | null;
    password: string | null;
    confirmPassword: string | null;
    acceptTerms: boolean | null;
}
