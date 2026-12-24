import { useEffect, useMemo, useState } from 'react';
import { Input, Switch } from '@pterodactyl/sdk';
import { EFFECTS, TOPS, type Effect, type Top } from '../look';
import { bows } from '../decor/bows';
import { along, signs } from '../decor/festive';
import { lantern, LANTERN_BOX } from '../decor/fanous';
import { drawings, PENNANTS, type Shape } from '../decor/shapes';
import { side } from '../live';
import { Choice, Drawing, Field } from './parts';
import { useWords } from './words';
import type { FullLook } from './year';

const LANGUAGES = { en: 'English', ar: 'العربية', de: 'Deutsch', fr: 'Français', es: 'Español', ru: 'Русский', 'zh-Hans': '简体中文' } as const;
type Language = keyof typeof LANGUAGES;

/** Three drawings of each effect, for the choice. */
const SAMPLES: Record<Exclude<Effect, 'none' | 'fireworks' | 'fanous' | 'own'>, [number, number, number]> = { snow: [3, 1, 2], leaves: [1, 5, 12], blossom: [3, 4, 9], rain: [3, 6, 4], fireflies: [0, 5, 6], lanterns: [0, 6, 9], confetti: [0, 6, 12] };
const BURST: Shape = Array.from({ length: 16 }, (_, i) => {
    const [x, y] = [Math.sin((i * Math.PI) / 8), Math.cos((i * Math.PI) / 8)];
    const far = i % 2 ? 15 : 21;
    return { d: `M${(x * far * 0.5).toFixed(1)} ${(y * far * 0.5).toFixed(1)}L${(x * far).toFixed(1)} ${(y * far).toFixed(1)}`, ink: ['#ffb43d', '#ef6a5b', '#4e9be0', '#b57be0'][i % 4]!, width: 3 };
});

function Sample({ effect, dark }: { effect: Exclude<Effect, 'own'>; dark: boolean }) {
    const shapes = useMemo(() => (effect === 'fireworks' ? [BURST] : effect === 'fanous' ? [0, 1, 2].map((n) => lantern(dark, n)) : effect === 'none' ? [] : SAMPLES[effect].map((n) => drawings(effect, dark)[n]!)), [effect, dark]);
    return (
        <span className='seasn-sample' data-tall={effect === 'fanous' || undefined}>
            {shapes.map((shape, n) => (
                <Drawing key={n} shape={shape} box={effect === 'fanous' ? LANTERN_BOX : undefined} />
            ))}
        </span>
    );
}

/** One small drawing that stands for a plan in the list. */
export function Sign({ look, kind, inks, dark }: { look: FullLook; kind: string; inks?: string[]; dark: boolean }) {
    const { effect } = look;
    const [shape, box] = useMemo((): [Shape | undefined, string?] => {
        if (effect === 'own') return signs(kind, inks, dark)[0] ?? [undefined];
        if (effect === 'none') return [undefined];
        return effect === 'fireworks' ? [BURST] : effect === 'fanous' ? [lantern(dark, 0), LANTERN_BOX] : [drawings(effect, dark)[SAMPLES[effect][0]]];
    }, [effect, kind, inks, dark]);
    return <span className='seasn-sign'>{shape && <Drawing shape={shape} box={box} />}</span>;
}

/** What belongs together: whoever chooses the one gets the other along the top, as long as they did not choose there themselves. */
const FITS: Partial<Record<Effect, Top>> = { snow: 'lights', fanous: 'lights', fireworks: 'colours', confetti: 'pennants' };
const fitting = (effect: Effect): Top => FITS[effect] ?? 'none';
const line = (top: Exclude<Top, 'none'>, kind: string, inks: string[] | undefined, dark: boolean): Shape => (top === 'pennants' ? PENNANTS : top === 'own' ? (along(kind, inks)?.draw(112, [32], dark).rows ?? []) : bows(top, 112, [30], dark).rows).flat();

export default function LookForm({ id, kind = 'now', inks, line: hasLine = false, look, wrong, dark, onLanguage, onChange }: { id: string; kind?: string; inks?: string[]; line?: boolean; look: FullLook; wrong: (field: string) => string | undefined; dark: boolean; onLanguage: (language: string | null) => void; onChange: (look: FullLook) => void }) {
    const { t, language } = useWords();
    const first = (Object.keys(LANGUAGES) as Language[]).find((one) => one.slice(0, 2) === language) ?? 'en';
    const [open, setOpen] = useState<Language>(first);
    const set = (more: Partial<FullLook>) => onChange({ ...look, ...more });
    // What was drawn for the day stands first, where there is something.
    const drawn = signs(kind, inks, dark).slice(0, 3);
    const effects = [...(drawn.length ? (['own'] as const) : []), ...EFFECTS.filter((one) => one !== 'own')];
    const tops = [...(hasLine ? (['own'] as const) : []), ...TOPS.filter((one) => one !== 'own')];
    // A sentence that does not fit may be in a language nobody looks at just now.
    const bad = (Object.keys(LANGUAGES) as Language[]).find((one) => wrong(`greeting.${one}`));

    useEffect(() => void (bad && setOpen(bad)), [bad]);
    // The preview shows the sentence that is being written.
    useEffect(() => onLanguage(open), [open, onLanguage]);
    useEffect(() => () => onLanguage(null), [onLanguage]);

    return (
        <>
            <Field label={t('look.effect')}>
                <Choice name={`${id}-effect`} kind='effects' label={t('look.effect')} value={look.effect} onChange={(effect) => set({ effect, ...(look.top === 'none' || look.top === fitting(look.effect) ? { top: effect === 'own' && hasLine ? ('own' as const) : fitting(effect) } : {}) })} options={effects.map((value) => ({
                    value,
                    label: t(`effect.${value}`),
                    picture:
                        value === 'own' ? (
                            <span className='seasn-sample' data-own>
                                {drawn.map(([shape, box], n) => (
                                    <Drawing key={n} shape={shape} box={box} />
                                ))}
                            </span>
                        ) : (
                            value !== 'none' && <Sample effect={value} dark={dark} />
                        ),
                }))} />
            </Field>
            {look.effect !== 'none' && (
                <>
                    <Field label={t('look.strength')}>
                        <Choice name={`${id}-strength`} label={t('look.strength')} value={look.strength} onChange={(strength) => set({ strength })} options={[1, 2, 3].map((value) => ({ value, label: t(`strength.s${value}`) }))} />
                    </Field>
                    <Switch id={`${id}-evening`} checked={look.evening} label={t('look.evening')} description={t('look.evening_help')} onChange={(evening) => set({ evening })} />
                </>
            )}
            <Field label={t('look.top')}>
                <Choice
                    name={`${id}-top`}
                    kind='tops'
                    label={t('look.top')}
                    value={look.top}
                    onChange={(top) => set({ top })}
                    options={tops.map((value) => ({ value, label: t(`top.${value}`), picture: value !== 'none' && <Drawing className='seasn-top' box={value === 'pennants' ? '0 0 96 20' : '0 0 112 34'} shape={line(value, kind, inks, dark)} /> }))}
                />
            </Field>
            <Switch id={`${id}-cards`} checked={look.cards} label={t('look.cards')} description={t('look.cards_help')} onChange={(cards) => set({ cards })} />
            <Field id={`${id}-greeting`} label={t('look.greeting')} help={t('look.greeting_help')} error={bad && `${LANGUAGES[bad]}: ${wrong(`greeting.${bad}`)}`}>
                <div className='seasn-languages' role='group' aria-label={t('look.language')}>
                    {(Object.keys(LANGUAGES) as Language[]).map((one) => (
                        <button key={one} type='button' lang={one} aria-pressed={one === open} data-filled={!!look.greeting[one]?.trim() || undefined} onClick={() => setOpen(one)}>
                            {LANGUAGES[one]}
                        </button>
                    ))}
                </div>
                <Input id={`${id}-greeting`} className='seasn-sentence' maxLength={120} autoComplete='off' lang={open} dir={side(open)} value={look.greeting[open] ?? ''} onChange={(event) => set({ greeting: { ...look.greeting, [open]: event.target.value } })} />
            </Field>
        </>
    );
}
