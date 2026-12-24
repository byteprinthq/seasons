import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Input, PageContentBlock, PageHeading, Spinner, Switch, toast, useNavigationBlocker } from '@pterodactyl/sdk';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isDark } from '../decor/stage';
import { renew, turned } from '../live';
import { problems, query, store, type Answer } from './api';
import Dates, { countries, dated, Place, UntilField } from './Dates';
import LookForm, { Sign } from './LookForm';
import { Choice, Field } from './parts';
import Preview from './Preview';
import { useWords } from './words';
import { ahead, times, type FullLook, type Plan, type Plans } from './year';
import YearLine from './YearLine';

export default function Page() {
    const { t, silent, failed, again, dir } = useWords();
    const { data, error, refetch } = useQuery(query);

    if (silent || !data) {
        return (
            <PageContentBlock title=''>
                {failed || error ? (
                    // Without words only the sign of the panel's own button is left to say it.
                    <div role='alert' className='seasn-root seasn-problem'>
                        <p>{t('absent') || 'The panel does not answer right now. Try again in a moment.'}</p>
                        <Button onClick={() => (again(), void refetch())}>{t('again') || 'Try again'}</Button>
                    </div>
                ) : (
                    <Spinner size='large' centered />
                )}
            </PageContentBlock>
        );
    }
    return (
        <PageContentBlock title={t('title')}>
            <div dir={dir} className='seasn-root'>
                <PageHeading title={t('title')} description={t('about')} />
                <Editor key={data.mark} data={data} />
            </div>
        </PageContentBlock>
    );
}

function Editor({ data }: { data: Answer }) {
    const { t, locale, language } = useWords();
    const client = useQueryClient();
    const [all, setAll] = useState<Plans>(data.plans);
    const [open, setOpen] = useState<string | null>(null);
    /** The plan somebody looks at in the preview without opening it. */
    const [seen, setSeen] = useState<string | null>(null);
    const [view, setView] = useState(() => (data.plans.plans.some((one) => one.on) ? 'on' : 'soon'));
    const [search, setSearch] = useState('');
    /** Switched off just now: they stay in sight, so that one more press brings them back. */
    const [left, setLeft] = useState<string[]>([]);
    const [wrong, setWrong] = useState<Record<string, string>>({});
    const [busy, setBusy] = useState(false);
    const [written, setWritten] = useState<string | null>(null);
    const form = useRef<HTMLDivElement>(null);
    // What was refused is where the keyboard is, once its plan has opened.
    useEffect(() => {
        const field = form.current?.querySelector('.seasn-wrong')?.closest('.seasn-field');
        (field?.querySelector<HTMLElement>('input:not([type=radio])') ?? field?.querySelector<HTMLElement>('button, [role=combobox]'))?.focus();
    }, [wrong]);
    const [dark, setDark] = useState(() => isDark(document.body));
    // Whoever changes between dark and light on this page sees the drawings change too.
    useEffect(() => {
        const watch = new MutationObserver(() => setDark(isDark(document.body)));
        for (const one of [document.documentElement, document.body]) watch.observe(one, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
        return () => watch.disconnect();
    }, []);
    const dirty = useMemo(() => JSON.stringify(all) !== JSON.stringify(data.plans), [all, data]);
    const leaving = useRef(false);
    useNavigationBlocker(() => dirty && !leaving.current, { message: t('leave') });

    const change = (next: Plans) => {
        setAll(next);
        if (Object.keys(wrong).length) setWrong({});
    };
    const setPlan = (n: number, more: Partial<Plan>) => change({ ...all, plans: all.plans.map((one, m) => (m === n ? { ...one, ...more } : one)) });
    const setNow = (more: Partial<Plans['now']>) => change({ ...all, now: { ...all.now, ...more } });
    const name = (id: string) => (id === 'now' ? t('now.title') : ((plan) => plan?.name || t(`plan.${plan?.kind ?? 'own'}`))(all.plans.find((one) => one.id === id)));
    const add = () => {
        const id = `own-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`;
        const look: FullLook = { effect: 'confetti', strength: 1, top: 'none', cards: false, evening: false, greeting: {} };
        change({ ...all, plans: [{ id, kind: 'own', name: t('plan.new'), on: false, place: null, from: data.today.slice(5), to: data.today.slice(5), shift: null, look }, ...all.plans] });
        setOpen(id);
        setSearch('');
        setView('own');
    };

    const pieces = useMemo(() => ahead(all, data), [all, data]);
    // What is being changed, else what is on, else what comes next, else the celebration that would.
    const soon = () => all.plans.filter((one) => one.kind !== 'own' && !data.groups.seasons!.includes(one.kind)).map((one) => ({ id: one.id, from: times(one, all.half, data)[0]?.from ?? '9' })).sort((a, b) => (a.from < b.from ? -1 : 1))[0]?.id;
    const shown = open ?? seen ?? pieces[0]?.id ?? soon() ?? 'winter';
    const chosen = all.plans.find((one) => one.id === shown);
    const look = shown === 'now' ? all.now.look : (chosen?.look ?? all.now.look);
    const inks = useMemo(() => Object.fromEntries(Object.entries(data.nations).map(([code, [, ...colours]]) => [code, colours])), [data.nations]);
    const inksOf = (plan?: Plan) => (plan?.kind === 'national' ? inks[plan.place ?? ''] : undefined);

    // The country of the reader's browser is a good first guess for days that differ from country to country.
    const here = useMemo(() => {
        try {
            return new Intl.Locale(navigator.language).maximize().region ?? '';
        } catch {
            return '';
        }
    }, []);
    const press = (n: number, on: boolean) => {
        const plan = all.plans[n]!;
        const known = plan.kind === 'national' ? data.nations : data.places[plan.kind];
        const next = { ...plan, on, ...(on && !plan.place && known?.[here] ? { place: here } : {}) };
        setPlan(n, next);
        if (on) setSeen(plan.id);
        else setLeft((before) => [...before, plan.id]);
        // Without a day it cannot be shown, so the field for it opens.
        if (on && !times(next, all.half, data).length) setOpen(plan.id);
    };

    const names = useMemo(() => countries(locale), [locale]);
    const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').toLocaleLowerCase(locale);
    const asked = plain(search.trim());
    const nextOf = (plan: Plan) => times(plan, all.half, data)[0];
    const listed = all.plans
        .map((plan, n) => ({ plan, n }))
        .filter(({ plan }) => {
            if (asked) return plain(name(plan.id)).includes(asked) || (plan.kind === 'national' && Object.keys(data.nations).some((code) => plain(names(code)).startsWith(asked)));
            if (view === 'on') return plan.on || left.includes(plan.id);
            if (view === 'own') return plan.kind === 'own';
            if (view === 'soon') return plan.kind !== 'own' && !data.groups.seasons!.includes(plan.kind) && !!nextOf(plan);
            return data.groups[view]?.includes(plan.kind);
        });
    // What comes next stands first. Only what is on keeps the order that decides.
    if (view === 'soon' && !asked) {
        listed.sort((a, b) => (nextOf(a.plan)!.from < nextOf(b.plan)!.from ? -1 : 1));
        listed.length = Math.min(listed.length, 6);
    } else if (view !== 'on' && view !== 'own' && !asked) {
        const order = data.groups[view]!;
        listed.sort((a, b) => order.indexOf(a.plan.kind) - order.indexOf(b.plan.kind));
    }
    const views = ['soon', 'on', ...Object.keys(data.groups), 'own'];
    const count = all.plans.filter((one) => one.on).length;
    const swapWith = (n: number, step: number) => {
        const place = listed.findIndex((one) => one.n === n);
        const other = listed[place + step]!.n;
        const plans = [...all.plans];
        const [moved] = plans.splice(n, 1);
        plans.splice(other, 0, moved!);
        change({ ...all, plans });
    };

    const save = async () => {
        setBusy(true);
        try {
            const answer = await store(all, data.mark);
            leaving.current = true;
            toast.success(turned(t('saved'), language));
            renew(answer.live);
            client.setQueryData(query.queryKey, answer);
        } catch (cause) {
            const found = problems(cause, t);
            setWrong(found);
            const field = Object.keys(found)[0]!;
            const row = field.match(/^plans\.(\d+)\./)?.[1];
            const refused = row ? all.plans[Number(row)] : undefined;
            if (refused) {
                // It may stand in a part of the list that nobody looks at.
                setSearch('');
                setView(Object.keys(data.groups).find((one) => data.groups[one]!.includes(refused.kind)) ?? 'own');
                setOpen(refused.id);
            }
            if (field.startsWith('now.')) setOpen('now');
            if (found[''] !== 'changed') toast.error(turned(found[''] ?? t('look_again'), language));
        } finally {
            setBusy(false);
        }
    };
    const toggle = (id: string) => setOpen(open === id ? null : id);

    return (
        <div className='seasn-page'>
            <div className='seasn-side'>
                <Preview look={look} kind={chosen?.kind ?? 'now'} inks={inksOf(chosen)} name={name(shown)} written={written} />
            </div>
            <div ref={form} className='seasn-form'>
                <p className='seasn-today' role='status'>
                    <span className='seasn-dot' data-on={!!data.on || undefined} />
                    {data.on ? t('today.on', { name: name(data.on.plan), day: dated(data.on.last, locale) }) : t('today.none')}
                </p>

                <section className='seasn-part'>
                    <Row id='now' name={t('now.title')} line={all.now.on && all.now.until ? t('now.line', { day: dated(all.now.until, locale) }) : t('now.help')} on={all.now.on} open={open === 'now'} onOpen={() => toggle('now')} onSwitch={(on) => (setNow({ on, until: all.now.until && all.now.until >= data.today ? all.now.until : on ? data.today : all.now.until }), on && setOpen('now'))}>
                        <UntilField value={all.now.until} today={data.today} error={wrong['now.until']} onChange={(until) => setNow({ until })} />
                        <LookForm id='seasn-now' look={all.now.look} dark={dark} onLanguage={setWritten} wrong={(field) => wrong[`now.look.${field}`]} onChange={(next) => setNow({ look: next })} />
                    </Row>
                </section>

                <section className='seasn-part'>
                    <div className='seasn-head'>
                        <h2>{t('list.title')}</h2>
                        <button type='button' className='seasn-link' disabled={all.plans.filter((one) => one.kind === 'own').length >= 40} onClick={add}>
                            {t('list.add')}
                        </button>
                    </div>
                    {wrong.plans && (
                        <p role='alert' className='seasn-wrong'>
                            {wrong.plans}
                        </p>
                    )}
                    <Input type='search' className='seasn-search' aria-label={t('list.search')} placeholder={t('list.search')} autoComplete='off' value={search} onChange={(event) => setSearch(event.target.value)} />
                    {!asked && (
                        <div className='seasn-views' role='group' aria-label={t('list.show')}>
                            {views.map((one) => (
                                <button key={one} type='button' aria-pressed={one === view} onClick={() => (setView(one), setOpen(null), setLeft([]))}>
                                    {one === 'on' ? t('group.on', { count }) : t(`group.${one}`)}
                                </button>
                            ))}
                        </div>
                    )}
                    {view === 'on' && !asked && listed.length > 1 && <p className='seasn-help'>{t('list.order')}</p>}
                    {listed.length === 0 && <p className='seasn-none'>{asked ? t('list.nothing', { text: search.trim() }) : t(view === 'own' ? 'list.no_own' : 'list.no_on')}</p>}
                    <ol className='seasn-plans'>
                        {listed.map(({ plan, n }, place) => {
                            const next = nextOf(plan);
                            const bad = (field: string) => wrong[`plans.${n}.${field}`];
                            return (
                                <li key={plan.id}>
                                    <Row
                                        id={plan.id}
                                        name={name(plan.id)}
                                        line={(plan.place ? `${names(plan.place)}, ` : '') + (!next ? t('dates.none') : next.from === next.to ? dated(next.from, locale) : t('dates.range', { from: dated(next.from, locale), to: dated(next.to, locale) }))}
                                        sign={<Sign look={plan.look} kind={plan.kind} inks={inksOf(plan)} dark={dark} />}
                                        shown={shown === plan.id}
                                        onShow={() => (setOpen(null), setSeen(plan.id))}
                                        on={plan.on}
                                        open={open === plan.id}
                                        onOpen={() => toggle(plan.id)}
                                        onSwitch={(on) => press(n, on)}
                                        order={view === 'on' && !asked ? { up: place > 0, down: place < listed.length - 1, by: (step) => swapWith(n, step) } : undefined}
                                    >
                                        {plan.kind === 'own' && (
                                            <Field id={`${plan.id}-name`} label={t('own.name')} error={bad('name')}>
                                                <Input id={`${plan.id}-name`} maxLength={40} autoComplete='off' value={plan.name ?? ''} onChange={(event) => setPlan(n, { name: event.target.value })} />
                                            </Field>
                                        )}
                                        <Place plan={plan} days={data} error={bad('place')} onChange={(more) => setPlan(n, more)} />
                                        <Dates plan={plan} half={all.half} days={data} wrong={bad} onChange={(more) => setPlan(n, more)} />
                                        <LookForm id={`seasn-${plan.id}`} kind={plan.kind} inks={inksOf(plan)} line={data.lines.includes(plan.kind)} look={plan.look} dark={dark} onLanguage={setWritten} wrong={(field) => bad(`look.${field}`)} onChange={(next) => setPlan(n, { look: next })} />
                                        {plan.kind === 'own' && (
                                            <button type='button' className='seasn-link' onClick={() => (change({ ...all, plans: all.plans.filter((one) => one !== plan) }), setOpen(null))}>
                                                {t('own.remove')}
                                            </button>
                                        )}
                                    </Row>
                                </li>
                            );
                        })}
                    </ol>
                    <p className='seasn-help'>{t('list.help', { zone: data.zone })}</p>
                </section>

                <YearLine pieces={pieces} today={data.today} name={name} />

                <section className='seasn-part'>
                    <h2>{t('half.title')}</h2>
                    <Choice name='seasn-half' label={t('half.title')} value={all.half} onChange={(half) => change({ ...all, half })} options={(['north', 'south'] as const).map((value) => ({ value, label: t(`half.${value}`) }))} />
                    <p className='seasn-help'>{t('half.help')}</p>
                </section>

                <section className='seasn-part'>
                    <h2>{t('where.title')}</h2>
                    {(['signin', 'inside', 'work'] as const).map((place) => (
                        <Switch key={place} id={`seasn-where-${place}`} checked={all.where[place]} disabled={place === 'work' && !all.where.inside} label={t(`where.${place}`)} description={t(`where.${place}_help`)} onChange={(on) => change({ ...all, where: { ...all.where, [place]: on } })} />
                    ))}
                </section>
                <p className='seasn-by'>{t('by')}</p>

                {(dirty || wrong['']) && (
                    <div className='seasn-savebar'>
                        <p role='status'>{t(wrong[''] === 'changed' ? 'changed' : 'unsaved')}</p>
                        {wrong[''] === 'changed' ? (
                            <Button onClick={() => void client.invalidateQueries({ queryKey: query.queryKey })}>{t('load_new')}</Button>
                        ) : (
                            <>
                                <Button isSecondary disabled={busy} onClick={() => (setAll(data.plans), setWrong({}), setOpen(null))}>
                                    {t('undo')}
                                </Button>
                                <Button isLoading={busy} disabled={busy} onClick={() => void save()}>
                                    {t('save')}
                                </Button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

function Row({ id, name, line, sign, shown, onShow, on, open, onOpen, onSwitch, order, children }: { id: string; name: string; line: string; sign?: React.ReactNode; shown?: boolean; onShow?: () => void; on: boolean; open: boolean; onOpen: () => void; onSwitch: (on: boolean) => void; order?: { up: boolean; down: boolean; by: (step: number) => void }; children: React.ReactNode }) {
    const { t } = useWords();
    const row = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (open) row.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, [open]);

    return (
        <div ref={row} className='seasn-plan' data-open={open || undefined}>
            <div className='seasn-plan-head'>
                <div className='seasn-plan-name'>
                    {sign}
                    <div>
                        <h3>
                            {onShow ? (
                                <button type='button' className='seasn-show' aria-pressed={shown} title={t('row.show')} onClick={onShow}>
                                    <bdi>{name}</bdi>
                                </button>
                            ) : (
                                <bdi>{name}</bdi>
                            )}
                        </h3>
                        <p className='seasn-help'>{line}</p>
                    </div>
                </div>
                {/* Always at the same place, however many buttons stand beside it. */}
                <Switch checked={on} aria-label={t('row.on_named', { name })} onChange={onSwitch} />
                <div className='seasn-row-links'>
                    <button type='button' className='seasn-link' aria-expanded={open} aria-controls={open ? `seasn-body-${id}` : undefined} aria-label={t(open ? 'row.close_named' : 'row.change_named', { name })} onClick={onOpen}>
                        {t(open ? 'row.close' : 'row.change')}
                    </button>
                    {order && (
                        <>
                            <button type='button' className='seasn-link' disabled={!order.up} aria-label={t('row.up_named', { name })} onClick={() => order.by(-1)}>
                                {t('row.up')}
                            </button>
                            <button type='button' className='seasn-link' disabled={!order.down} aria-label={t('row.down_named', { name })} onClick={() => order.by(1)}>
                                {t('row.down')}
                            </button>
                        </>
                    )}
                </div>
            </div>
            {open && (
                <div id={`seasn-body-${id}`} className='seasn-plan-body'>
                    {children}
                </div>
            )}
        </div>
    );
}
