import { useWords } from './words';
import { dated, monthly } from './Dates';
import { between, move, type Piece } from './year';

/** A year from today as one line, each plan in the colour of its effect. */
export default function YearLine({ pieces, today, name }: { pieces: Piece[]; today: string; name: (id: string) => string }) {
    const { t, locale } = useWords();
    const share = (days: number) => `${(days / 365) * 100}%`;
    const months = Array.from({ length: 12 }, (_, n) => {
        const day = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) + n, 1)).toISOString().slice(0, 10);
        return { day, at: between(today, day) };
    }).filter((one) => one.at < 352);

    return (
        <section className='seasn-part'>
            <h2>{t('year.title')}</h2>
            <div className='seasn-year'>
                <ul className='seasn-year-line'>
                    {pieces.map((one) => (
                        <li key={one.id + one.from} data-effect={one.effect} style={{ insetInlineStart: share(between(today, one.from)), inlineSize: share(between(one.from, move(one.to, 1))) }} title={`${name(one.id)}: ${t('dates.range', { from: dated(one.from, locale), to: dated(one.to, locale) })}`}>
                            <span className='seasn-hidden'>
                                {name(one.id)}: {t('dates.range', { from: dated(one.from, locale), to: dated(one.to, locale) })}
                            </span>
                        </li>
                    ))}
                </ul>
                <div className='seasn-months' aria-hidden>
                    {months.map(({ day, at }) => (
                        <span key={day} style={{ insetInlineStart: share(at) }}>
                            {monthly(day, locale)}
                        </span>
                    ))}
                </div>
            </div>
            {pieces.length === 0 && <p className='seasn-help'>{t('year.none')}</p>}
        </section>
    );
}
