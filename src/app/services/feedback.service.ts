import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

export interface FeedbackData {
  type: 'error' | 'info' | 'success';
  customMessage: string;
  serverMessage?: string;
}

@Injectable({
  providedIn: 'root',
})
export class FeedbackService {
  private router = inject(Router);

  public showError(error: HttpErrorResponse, customMessage: string, serverMessage?: string): void {
    console.error(`Error: ${customMessage}`, error);
    this.navigateToFeedback({ type: 'error', customMessage, serverMessage });
  }

  public showInfo(customMessage: string, serverMessage?: string): void {
    console.info(`Info: ${customMessage}`);
    this.navigateToFeedback({ type: 'info', customMessage, serverMessage });
  }

  public showSuccess(customMessage: string, serverMessage?: string): void {
    console.log(`Success: ${customMessage}`);
    this.navigateToFeedback({ type: 'success', customMessage, serverMessage });
  }

  public isValidFeedbackData(value: unknown): value is FeedbackData {
    return (
      typeof value === 'object' &&
      value !== null &&
      'type' in value &&
      (value.type === 'error' || value.type === 'info' || value.type === 'success') &&
      'customMessage' in value &&
      typeof value.customMessage === 'string'
    );
  }

  private navigateToFeedback(feedback: FeedbackData): void {
    this.router.navigate(['/feedback'], { state: { feedback } });
  }
}
