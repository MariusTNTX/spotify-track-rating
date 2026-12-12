import { Injectable } from '@angular/core';
import { interval, Observable, share } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TimerService {
  public readonly interval$: Observable<number> = interval(250).pipe(share());
}
