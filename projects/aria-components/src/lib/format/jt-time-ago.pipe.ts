import { inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['second', 60], ['minute', 60], ['hour', 24], ['day', 30], ['month', 12], ['year', Infinity]
];

/**
 * Relative time in the app's language (Intl.RelativeTimeFormat): {{ at | jtTimeAgo: now() }} → "5 minutes ago".
 * Pure: pass a `now` signal that ticks (e.g. every 30 s) so the text moves on. Empty value → `empty`.
 */
@Pipe({ name: 'jtTimeAgo' })
export class JtTimeAgoPipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  transform(at: string | number | Date | null | undefined, now: number = Date.now(), empty = ''): string {
    if (at == null || at === '') {
      return empty;
    }
    const time = at instanceof Date ? at.getTime() : typeof at === 'number' ? at : Date.parse(at);
    if (Number.isNaN(time)) {
      return empty;
    }
    let value = (time - now) / 1000;
    for (const [unit, size] of STEPS) {
      if (Math.abs(value) < size) {
        return new Intl.RelativeTimeFormat(this.locale, { numeric: 'auto' }).format(Math.round(value), unit);
      }
      value /= size;
    }
    return empty;
  }
}
