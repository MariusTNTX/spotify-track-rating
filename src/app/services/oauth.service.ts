import { HttpClient } from '@angular/common/http';
import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { bufferCount, catchError, EMPTY, finalize, from, map, Observable, of, tap } from 'rxjs';
import { ApiTokenResponse } from '../models/spotify-responses.model';
import { ConfigService } from './config.service';
import { SpotifyService } from './spotify.service';
import { AccessTokenData, StorageService } from './storage.service';
import { TimerService } from './timer.service';
import { TokenService } from './token.service';
import { LoadingService } from './loading.service';

@Injectable({
  providedIn: 'root',
})
export class OauthService {
  private readonly http = inject(HttpClient);
  private readonly configService = inject(ConfigService);
  private readonly storageService = inject(StorageService);
  private readonly spotifyService = inject(SpotifyService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly timerService = inject(TimerService);
  private readonly tokenService = inject(TokenService);
  private readonly loadingService = inject(LoadingService);

  private readonly config = this.configService.getConfig();
  private readonly endpoints = this.configService.getEndpoints();

  private isManagingOAuth = false;

  constructor() {
    this.timerService.interval$
      .pipe(bufferCount(4), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (!this.tokenService.getValidAccessTokenData() && !this.loadingService.hasPendingRequests()) {
          this.manageOAuth();
          return;
        }
      });
  }

  public refreshAccessToken(): void {
    this.tokenService.removeAccessTokenData();
    this.manageOAuth();
  }

  public manageOAuth(): void {
    if (this.isManagingOAuth) {
      return;
    }

    this.isManagingOAuth = true;
    const code = this.getAuthCode();
    const accessTokenData = this.tokenService.getValidAccessTokenData();

    if (!code && !accessTokenData) {
      this.redirectToAuthCodeFlow(this.config().clientId)
        .pipe(
          takeUntilDestroyed(this.destroyRef),
          finalize(() => this.isManagingOAuth = false),
        )
        .subscribe();
    } else {
      const getAccessTokenData = accessTokenData ? of(accessTokenData) : this.getAccessTokenByCode(code!);
      getAccessTokenData
        .pipe(
          takeUntilDestroyed(this.destroyRef),
          finalize(() => this.isManagingOAuth = false),
        )
        .subscribe((token: AccessTokenData) => {
          this.tokenService.setAccessTokenData(token);
          this.spotifyService.getSpotifyData();
        });
    }
  }

  private getAuthCode(): string | null {
    const urlParams = new URLSearchParams(window.location.search);
    const urlCode = urlParams?.get('code');
    if(urlCode) {
      this.storageService.setAuthorizationCode(urlCode)
      const currentUrl = new URL(window.location.href);
      currentUrl.search = '';
      window.history.replaceState(window.history.state, '', currentUrl.href);
    }
    return this.storageService.getAuthorizationCode();
  }

  private redirectToAuthCodeFlow(clientId: string): Observable<void> {
    const verifier = this.generateCodeVerifier(128);
    return this.generateCodeChallenge(verifier).pipe(
      map((challenge) => {
        this.storageService.setVerifier(verifier);
        const params = new URLSearchParams();
        params.append('client_id', clientId);
        params.append('response_type', 'code');
        params.append('redirect_uri', this.config().redirectUri || '');
        params.append('scope', this.config().scopes || '');
        params.append('code_challenge_method', 'S256');
        params.append('code_challenge', challenge);
        document.location = `${this.config().authUrl}?${params.toString()}`;
        return;
      }),
    );
  }

  private getAccessTokenByCode(code: string): Observable<AccessTokenData> {
    const verifier = this.storageService.getVerifier();
    const clientId = this.config().clientId;
    const redirectUri = this.config().redirectUri;

    if(!code || !verifier || !clientId || !redirectUri) {
      return EMPTY;
    }

    const params = new URLSearchParams();
    params.append('client_id', clientId);
    params.append('grant_type', 'authorization_code');
    params.append('code', code);
    params.append('redirect_uri', redirectUri);
    params.append('code_verifier', verifier);

    const endpoint = this.endpoints().getApiToken;

    return this.http.post<ApiTokenResponse>(endpoint.getUrl(), params.toString(), endpoint.options).pipe(
      tap(() => {
        this.storageService.removeVerifier();
        this.storageService.removeAuthorizationCode();
      }),
      map((response) => this.tokenService.setRawAccessTokenData(response)),
      catchError(() => EMPTY),
    );
  }

  private generateCodeVerifier(length: number) {
    let text = '';
    let possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    for (let i = 0; i < length; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }

  private generateCodeChallenge(codeVerifier: string): Observable<string> {
    const data = new TextEncoder().encode(codeVerifier);
    return from(window.crypto.subtle.digest('SHA-256', data)).pipe(
      map((digest: ArrayBuffer) =>
        btoa(String.fromCharCode.apply(null, [...new Uint8Array(digest)]))
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, ''),
      ),
    );
  }
}
