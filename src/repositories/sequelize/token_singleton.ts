export class TokenSingleton {
  private static instace: TokenSingleton;
  private token: string | null = null;
  private expirationTime: number | null = null;

  private constructor() {}

  static getInstance(): TokenSingleton {
    if (!TokenSingleton.instace) TokenSingleton.instace = new TokenSingleton();
    return TokenSingleton.instace;
  }

  seToken(token: string, expirationTime: number): void {
    this.token = token;
    this.expirationTime = expirationTime;
  }

  getToken(): string | null {
    return this.token;
  }

  getExpirationTime(): number | null {
    return this.expirationTime;
  }
}