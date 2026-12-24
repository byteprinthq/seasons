import { http } from '@pterodactyl/sdk';
import type { Live } from '../live';
import type { Days, Plans } from './year';
import type { Say } from './words';

const URL = '/api/admin/extensions/seasons/plans';
export interface Answer extends Days {
    plans: Plans;
    mark: string;
    zone: string;
    groups: Record<string, string[]>;
    islam: string[];
    lines: string[];
    on: { plan: string; last: string } | null;
    live: Live | null;
}
/** Fields that stand on the page and can say themselves what is wrong with them. */
const SHOWN = /^(now\.(until|look\.greeting\.[\w-]+)|plans|plans\.\d+\.(name|place|from|to|shift|shift\.days|look\.greeting\.[\w-]+))$/;
export const query = { queryKey: ['seasn', 'plans'], queryFn: async () => (await http.get<Answer>(URL)).data, refetchOnWindowFocus: false, staleTime: 0 };
export const store = async (plans: Plans, mark: string) => (await http.put<Answer>(URL, { ...plans, mark })).data;

const KNOWN = ['empty', 'day', 'past', 'far', 'long', 'line', 'many'];
/** What does not fit, by the name of its field, and under '' what is wrong altogether. */
export function problems(cause: unknown, t: Say): Record<string, string> {
    const answer = (cause as { response?: { status?: number; data?: { stop?: string; errors?: { detail?: string; meta?: { source_field?: string } }[] } } })?.response;
    if (answer?.status === 409) return { '': 'changed' };
    if (answer?.data?.stop === 'busy') return { '': t('busy') };
    const found: Record<string, string> = {};
    for (const { detail, meta } of answer?.data?.errors ?? []) {
        if (!meta?.source_field) continue;
        const why = KNOWN.find((one) => detail === `wrong.${one}`) ?? 'other';
        found[meta.source_field] ??= t(`wrong.${why}`);
    }
    // The page never sends anything else that does not fit. If it did, nobody would find a marked field.
    if (Object.keys(found).length && !Object.keys(found).some((field) => SHOWN.test(field))) return { '': t('refused') };
    return Object.keys(found).length ? found : { '': t('failed') };
}
