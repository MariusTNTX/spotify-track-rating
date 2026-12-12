import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NavigationEnd, Router } from '@angular/router';
import { filter, take } from 'rxjs';
import { FeedbackData, FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-feedback-page.page',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './feedback.page.html',
  styleUrl: './feedback.page.scss',
})
export class FeedbackPage {
  private readonly router = inject(Router);
  private readonly feedbackService = inject(FeedbackService);
  private readonly navigationState =
    this.router.getCurrentNavigation()?.extras.state ?? window.history.state;

  public readonly feedback = this.normalizeFeedbackData(this.navigationState?.['feedback']);

  constructor() {
    if (this.feedbackService.isValidFeedbackData(this.navigationState?.['feedback'])) {
      this.clearFeedbackFromHistoryAfterNavigation();
    }
  }

  get feedbackIcon(): string {
    switch (this.feedback.type) {
      case 'success': return 'check_circle';
      case 'error': return 'cancel';
      case 'info': return 'info';
      default: return 'help';
    }
  }

  public refresh(): void {
    window.location.reload();
  }

  private normalizeFeedbackData(value: unknown): FeedbackData {
    if (this.feedbackService.isValidFeedbackData(value)) {
      return {
        type: value.type,
        customMessage: value.customMessage,
        ...('serverMessage' in value && typeof value.serverMessage === 'string'
          ? { serverMessage: value.serverMessage }
          : {}),
      };
    }

    return { type: 'info', customMessage: 'No hay información disponible.' };
  }

  private clearFeedbackFromHistoryAfterNavigation(): void {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        take(1),
      )
      .subscribe(() => this.clearFeedbackFromHistoryState());
  }

  private clearFeedbackFromHistoryState(): void {
    const historyState = { ...window.history.state };
    Reflect.deleteProperty(historyState, 'feedback');
    window.history.replaceState(historyState, '');
  }
}
