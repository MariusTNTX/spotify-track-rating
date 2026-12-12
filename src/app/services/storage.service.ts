import { Injectable, Signal, signal, WritableSignal } from '@angular/core';

export type AccessTokenData = {
  accessToken: string;
  expiresAt: string;
};
@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private readonly accessTokenKey = 'spotify_access_token';
  private readonly tokenExpirationKey = 'spotify_token_expiration';
  private readonly verifierKey = 'spotify_verifier';
  private readonly authorizationCodeKey = 'spotify_authorization_code';

  private _accessToken: WritableSignal<AccessTokenData | null> = signal(this.getAccessTokenData());
  public accessToken: Signal<AccessTokenData | null> = this._accessToken.asReadonly();

  public getAccessTokenData(): AccessTokenData | null {
    const accessToken = localStorage.getItem(this.accessTokenKey);
    const expiresAt = localStorage.getItem(this.tokenExpirationKey);

    if (accessToken && expiresAt) {
      return { accessToken, expiresAt };
    }

    return null;
  }

  public setAccessTokenData(tokenData: AccessTokenData): void {
    localStorage.setItem(this.accessTokenKey, tokenData.accessToken);
    localStorage.setItem(this.tokenExpirationKey, tokenData.expiresAt);
    this._accessToken.set(tokenData);
  }

  public removeAccessTokenData(): void {
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.tokenExpirationKey);
    this._accessToken.set(null);
  }

  public getVerifier(): string | null {
    return localStorage.getItem(this.verifierKey);
  }

  public setVerifier(verifier: string): void {
    localStorage.setItem(this.verifierKey, verifier);
  }

  public removeVerifier(): void {
    localStorage.removeItem(this.verifierKey);
  }

  public getAuthorizationCode(): string | null {
    return localStorage.getItem(this.authorizationCodeKey);
  }

  public setAuthorizationCode(authorizationCode: string): void {
    localStorage.setItem(this.authorizationCodeKey, authorizationCode);
  }

  public removeAuthorizationCode(): void {
    localStorage.removeItem(this.authorizationCodeKey);
  }
}
