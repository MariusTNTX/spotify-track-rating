import { inject, Injectable } from '@angular/core';
import { AccessTokenData, StorageService } from './storage.service';
import { ApiTokenResponse } from '../models/spotify-responses.model';

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  private readonly storageService = inject(StorageService);
  private readonly securityMargin = 5 * 60 * 1000;

  public getValidAccessTokenData(): AccessTokenData | null {
    const tokenData = this.storageService.getAccessTokenData();
    const expiresAt = Number(tokenData?.expiresAt);

    return tokenData?.accessToken && Number.isFinite(expiresAt) && expiresAt > Date.now()
      ? tokenData
      : null;
  }

  public setRawAccessTokenData(rawTokenResponse: ApiTokenResponse): AccessTokenData {
    const tokenData: AccessTokenData = {
      accessToken: rawTokenResponse.access_token,
      expiresAt: String(Date.now() + (rawTokenResponse.expires_in * 1000) - this.securityMargin),
    };
    this.storageService.setAccessTokenData(tokenData);
    return tokenData;
  }

  public setAccessTokenData(accessTokenData: AccessTokenData): AccessTokenData {
    this.storageService.setAccessTokenData(accessTokenData);
    return accessTokenData;
  }

  public removeAccessTokenData(): void {
    this.storageService.removeAccessTokenData();
  }
}