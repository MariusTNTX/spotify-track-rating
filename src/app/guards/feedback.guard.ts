import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FeedbackService } from '../services/feedback.service';

export const feedbackGuard: CanActivateFn = () => {
  const router = inject(Router);
  const feedbackService = inject(FeedbackService);
  const navigationState =
    router.getCurrentNavigation()?.extras.state ?? window.history.state;

  if (
    typeof navigationState === 'object' &&
    navigationState !== null &&
    feedbackService.isValidFeedbackData(navigationState['feedback'])
  ) {
    return true;
  }

  return router.createUrlTree(['/']);
};
