// The same days as in php/Year.php, for what is not saved yet. A day is text, 2027-02-08: it has no time zone and compares as it reads.
import type { Look } from '../look';

export type Greetings = Partial<Record<string, string | null>>;
export type FullLook = Look & { greeting: Greetings };
export type Half = 'north' | 'south';
export interface Plan {
    id: string;
    kind: string;
    name: string | null;
    /** The country whose day it is, where that matters. */
    place: string | null;
    on: boolean;
    from: string | null;
    to: string | null;
    shift: { year: number; days: number } | null;
    look: FullLook;
}
export interface Plans {
    half: Half;
    where: { signin: boolean; inside: boolean; work: boolean };
    now: { on: boolean; until: string | null; look: FullLook };
    plans: Plan[];
}
export interface Time {
    from: string;
    to: string;
    year?: number;
}
export interface Days {
    today: string;
    /** By kind, or by kind and country. */
    moon: Record<string, Required<Time>[]>;
    usual: Record<Half, Record<string, [string, string]>>;
    /** Every country with the one whose rule it follows. */
    places: Record<string, Record<string, string>>;
    /** Day and colours. */
    nations: Record<string, [string, ...string[]]>;
}

export const move = (day: string, days: number) => new Date(Date.parse(`${day}T00:00Z`) + days * 864e5).toISOString().slice(0, 10);
export const between = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00Z`) - Date.parse(`${from}T00:00Z`)) / 864e5);
const leap = (year: number) => new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
const inYear = (year: number, day: string) => `${year}-${day === '02-29' && !leap(year) ? '02-28' : day}`;

/** The days that are other ones each year, null for all others. */
export const moving = (plan: Pick<Plan, 'kind' | 'place'>, days: Days) => {
    const places = days.places[plan.kind];
    return days.moon[places ? `${plan.kind} ${places[plan.place ?? ''] ?? Object.values(places)[0]}` : plan.kind] ?? null;
};
export const usual = (plan: Pick<Plan, 'kind' | 'place'>, half: Half, days: Days): [string, string] | null => {
    if (plan.kind !== 'national') return days.usual[half][plan.kind] ?? null;
    const day = days.nations[plan.place ?? '']?.[0];
    return day ? [day, day] : null;
};

/** Every time the plan is on that ends today or later and begins within the two years to come. */
export function times(plan: Pick<Plan, 'kind' | 'place' | 'from' | 'to' | 'shift'>, half: Half, days: Days): Time[] {
    const moon = moving(plan, days);
    if (moon) {
        return moon
            .map((one) => (plan.shift?.year === one.year ? { ...one, from: move(one.from, plan.shift.days), to: move(one.to, plan.shift.days) } : one))
            .filter((one) => one.to >= days.today);
    }
    const [from, to] = plan.from && plan.to ? [plan.from, plan.to] : (usual(plan, half, days) ?? []);
    if (!from || !to) return [];
    const first = Number(days.today.slice(0, 4)) - 1;
    return [0, 1, 2, 3].map((n) => ({ from: inYear(first + n, from), to: inYear(first + n + (to < from ? 1 : 0), to) })).filter((one) => one.to >= days.today);
}

export interface Piece extends Time {
    id: string;
    /** Its colour in the line of the year. */
    effect: string;
}

/** What is on, day after day, for a year from today. The upper plan wins. */
export function ahead(all: Plans, days: Days, long = 365): Piece[] {
    const end = move(days.today, long - 1);
    const lines: Piece[] = [];
    if (all.now.on && all.now.until && all.now.until >= days.today) lines.push({ id: 'now', effect: all.now.look.effect, from: days.today, to: all.now.until });
    for (const plan of all.plans) if (plan.on) for (const time of times(plan, all.half, days)) lines.push({ id: plan.id, effect: plan.look.effect === 'own' ? plan.kind : plan.look.effect, from: time.from, to: time.to });
    const pieces: Piece[] = [];
    for (let day = days.today; day <= end; ) {
        const wins = lines.findIndex((one) => one.from <= day && day <= one.to);
        const above = wins < 0 ? lines : lines.slice(0, wins);
        const next = [move(end, 1), ...above.filter((one) => one.from > day).map((one) => one.from), ...(wins < 0 ? [] : [move(lines[wins]!.to, 1)])].reduce((a, b) => (a < b ? a : b));
        if (wins >= 0) pieces.push({ ...lines[wins]!, from: day, to: move(next, -1) });
        day = next;
    }
    return pieces;
}
