import { inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

/**
 * Bytes for people, binary steps (1 GB = 1024³ B): {{ size | jtBytes }} → "41.5 GB", ≥ 100 without decimals.
 * Units: pass your own words — {{ size | jtBytes: ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ', 'ПБ'] }}. Empty value → `empty`.
 */
@Pipe({ name: 'jtBytes' })
export class JtBytesPipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  transform(bytes: number | null | undefined, units: readonly string[] = UNITS, empty = '—'): string {
    if (bytes == null || !Number.isFinite(bytes)) {
      return empty;
    }
    let value = Math.abs(bytes);
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024;
      unit++;
    }
    const digits = value >= 100 || unit === 0 ? 0 : 1;
    const text = new Intl.NumberFormat(this.locale, { maximumFractionDigits: digits, minimumFractionDigits: digits })
      .format(Math.sign(bytes) * value);
    return `${text} ${units[unit]}`;
  }
}
