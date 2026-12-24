import { Select } from '@pterodactyl/sdk';
import { Field } from './parts';
import { useWords } from './words';
import { move, moving, times, usual as usualOf, type Days, type Half, type Plan } from './year';

/** "8 Feb 2027" in the language of the reader. English is put together here: its British form has months of three and of four letters, the American order can be read in two ways. */
export const dated = (day: string, locale: string) => {
    const at = new Date(`${day}T00:00Z`);
    if (locale.startsWith('en')) return `${at.getUTCDate()} ${monthly(day, locale)} ${at.getUTCFullYear()}`;
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(at);
};
export const monthly = (day: string, locale: string) => new Intl.DateTimeFormat(locale.startsWith('en') ? 'en-US' : locale, { month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00Z`));

const LONG = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const two = (n: number) => String(n).padStart(2, '0');

/** The panel's own field takes no name of its own, only a label that belongs to it. This one is heard and not seen. */
const Named = ({ id, name }: { id: string; name: string }) => (
    <label htmlFor={id} className='seasn-hidden'>
        {name}
    </label>
);

const ISLAM = ['ramadan', 'fitr', 'adha', 'hijri', 'mawlid'];
/** These follow the moon or the sun too, by the calendar of one country. */
const SKY = ['lunar', 'midautumn', 'diwali', 'holi', 'nowruz'];

/** The country, for days that are not the same everywhere. */
export function Place({ plan, days, error, onChange }: { plan: Plan; days: Days; error?: string; onChange: (more: Partial<Plan>) => void }) {
    const { t, locale } = useWords();
    const codes = Object.keys(plan.kind === 'national' ? days.nations : (days.places[plan.kind] ?? {}));
    if (!codes.length) return null;
    const names = countries(locale);
    const options = codes.map((value) => ({ value, label: names(value) })).sort((a, b) => a.label.localeCompare(b.label, locale));

    return (
        <Field label={t('place.title')} help={t(plan.kind === 'national' ? 'place.national' : 'place.help')} error={error}>
            <div className='seasn-day' data-one>
                <Named id={`${plan.id}-place`} name={t('place.title')} />
                <Select id={`${plan.id}-place`} value={plan.place ?? ''} options={[...(plan.place ? [] : [{ value: '', label: t('place.choose') }]), ...options]} onChange={(next) => next && onChange({ place: String(next), from: null, to: null, shift: null })} />
            </div>
        </Field>
    );
}
export const countries = (locale: string) => {
    const names = new Intl.DisplayNames(locale, { type: 'region' });
    return (code: string) => names.of(code) ?? code;
};

/** A day that comes every year: day and month. */
function DayOfYear({ id, label, value, error, onChange }: { id: string; label: string; value: string | null; error?: string; onChange: (value: string) => void }) {
    const { t, locale } = useWords();
    const [month, day] = value ? value.split('-').map(Number) : [0, 0];
    const months = Array.from({ length: 12 }, (_, n) => ({ value: n + 1, label: new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, n, 1))) }));

    return (
        <Field label={label} error={error}>
            <div className='seasn-day' role='group' aria-label={label}>
                <Named id={`${id}-day`} name={`${label}: ${t('dates.day')}`} />
                <Named id={`${id}-month`} name={`${label}: ${t('dates.month')}`} />
                <Select
                    id={`${id}-day`}
                    value={day || 0}
                    options={[...(day ? [] : [{ value: 0, label: t('dates.day') }]), ...Array.from({ length: LONG[(month || 1) - 1]! }, (_, n) => ({ value: n + 1, label: String(n + 1) }))]}
                    onChange={(next) => Number(next) && onChange(`${two(month || 1)}-${two(Number(next))}`)}
                />
                <Select
                    id={`${id}-month`}
                    value={month || 0}
                    options={[...(month ? [] : [{ value: 0, label: t('dates.month') }]), ...months]}
                    onChange={(next) => Number(next) && onChange(`${two(Number(next))}-${two(Math.min(day || 1, LONG[Number(next) - 1]!))}`)}
                />
            </div>
        </Field>
    );
}

/** A day within a year from today. Not the date field of the browser: that one speaks the language of the browser, not of the panel. */
export function UntilField({ value, today, error, onChange }: { value: string | null; today: string; error?: string; onChange: (value: string) => void }) {
    const { t, locale } = useWords();
    const last = move(today, 365);
    const now = value && value >= today && value <= last ? value : today;
    const month = now.slice(0, 7);
    const months = Array.from({ length: 13 }, (_, n) => new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1 + n, 1)));
    const length = (of: string) => new Date(Date.UTC(Number(of.slice(0, 4)), Number(of.slice(5, 7)), 0)).getUTCDate();
    const days = Array.from({ length: length(month) }, (_, n) => `${month}-${two(n + 1)}`).filter((day) => day >= today && day <= last);

    return (
        <Field label={t('now.until')} help={t('now.until_help')} error={error}>
            <div className='seasn-day' data-wide role='group' aria-label={t('now.until')}>
                <Named id='seasn-until' name={`${t('now.until')}: ${t('dates.day')}`} />
                <Named id='seasn-until-month' name={`${t('now.until')}: ${t('dates.month')}`} />
                <Select id='seasn-until' value={now} options={days.map((day) => ({ value: day, label: String(Number(day.slice(8))) }))} onChange={(next) => onChange(String(next))} />
                <Select
                    id='seasn-until-month'
                    value={month}
                    options={months.map((one) => ({ value: one.toISOString().slice(0, 7), label: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(one) }))}
                    onChange={(next) => {
                        const day = `${next}-${two(Math.min(Number(now.slice(8)), length(String(next))))}`;
                        onChange(day < today ? today : day > last ? last : day);
                    }}
                />
            </div>
        </Field>
    );
}

export default function Dates({ plan, half, days, wrong, onChange }: { plan: Plan; half: Half; days: Days; wrong: (field: string) => string | undefined; onChange: (more: Partial<Plan>) => void }) {
    const { t, locale } = useWords();
    const usual = usualOf(plan, half, days);
    const next = times(plan, half, days)[0];

    if (moving(plan, days)) {
        const shift = next && plan.shift?.year === next.year ? plan.shift!.days : 0;
        // Moving starts from the time that comes next, or runs now.
        const by = (step: number) => next?.year && onChange({ shift: shift + step ? { year: next.year, days: shift + step } : null });
        return (
            <Field label={t('moon.title')} help={t(ISLAM.includes(plan.kind) ? 'moon.help' : SKY.includes(plan.kind) ? 'moon.sky' : 'moon.rule')} error={wrong('shift') ?? wrong('shift.days')}>
                {next && (
                    <p className='seasn-moon' role='status'>
                        {t('dates.range', { from: dated(next.from, locale), to: dated(next.to, locale) })}
                        {shift !== 0 && <span className='seasn-quiet'> {t(`moon.${shift < 0 ? 'back' : 'on'}${Math.abs(shift)}`)}</span>}
                    </p>
                )}
                <p className='seasn-help'>{t(`moon.${plan.kind}`)}</p>
                <div className='seasn-row-links'>
                    <button type='button' className='seasn-link' disabled={shift <= -2} onClick={() => by(-1)}>
                        {t('moon.earlier')}
                    </button>
                    <button type='button' className='seasn-link' disabled={shift >= 2} onClick={() => by(1)}>
                        {t('moon.later')}
                    </button>
                </div>
            </Field>
        );
    }
    const [from, to] = [plan.from ?? usual?.[0] ?? null, plan.to ?? usual?.[1] ?? null];
    return (
        <div className='seasn-dates'>
            <DayOfYear id={`${plan.id}-from`} label={t('dates.from')} value={from} error={wrong('from')} onChange={(value) => onChange({ from: value, to: to ?? value })} />
            <DayOfYear id={`${plan.id}-to`} label={t('dates.to')} value={to} error={wrong('to')} onChange={(value) => onChange({ from: from ?? value, to: value })} />
            {usual && plan.from && (
                <button type='button' className='seasn-link' onClick={() => onChange({ from: null, to: null })}>
                    {t('dates.usual')}
                </button>
            )}
        </div>
    );
}
