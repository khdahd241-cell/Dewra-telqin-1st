import { ar } from './locales/ar';
import { am } from './locales/am';

export type Lang = 'ar' | 'am';
export type Dict = typeof ar;

const dicts: Record<Lang, Dict> = { ar, am };

export function t(lang: Lang): Dict {
  return dicts[lang] || dicts.ar;
}

export function dayNameFor(lang: Lang, date: Date, tz: string): string {
  const d = dicts[lang] || dicts.ar;
  const idx = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'long',
  })
    .format(date)
    .toLowerCase();

  const map: Record<string, keyof Dict['days']> = {
    sunday: 'sunday',
    monday: 'monday',
    tuesday: 'tuesday',
    wednesday: 'wednesday',
    thursday: 'thursday',
    friday: 'friday',
    saturday: 'saturday',
  };
  return d.days[map[idx] || 'sunday'];
}
