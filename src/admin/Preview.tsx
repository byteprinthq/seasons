import { useEffect, useRef, useState } from 'react';
import { useSiteSettings } from '@pterodactyl/sdk';
import { decorate, type Decor } from '../decor';
import { hold, side } from '../live';
import { useWords } from './words';
import type { FullLook } from './year';

/** The greeting as a reader of this language would get it, like Plans::greeting in PHP. */
function greeting(look: FullLook, language: string) {
    const filled = Object.entries(look.greeting).filter(([, text]) => text?.trim());
    const [lang, text] = filled.find(([one]) => one.slice(0, 2) === language) ?? filled.find(([one]) => one === 'en') ?? filled[0] ?? [];
    return text ? { lang: lang!, text } : null;
}

/** A small panel in the colours of this one, dressed by the same code that dresses the real one. */
export default function Preview({ look, kind, inks, name, written }: { look: FullLook; kind: string; inks?: string[]; name: string; written: string | null }) {
    const { t, language } = useWords();
    const { name: site } = useSiteSettings();
    const box = useRef<HTMLDivElement>(null);
    const decor = useRef<Decor | null>(null);
    const [calm, setCalm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [blank, setBlank] = useState(false);
    const said = greeting(look, (written ?? language).slice(0, 2));

    useEffect(hold, []);
    useEffect(() => {
        const asks = matchMedia('(prefers-reduced-motion: reduce)');
        const see = () => setCalm(asks.matches);
        asks.addEventListener('change', see);
        decor.current = decorate(box.current!);
        return () => {
            asks.removeEventListener('change', see);
            decor.current?.end();
            decor.current = null;
        };
    }, []);
    const { effect, strength, top, cards } = look;
    useEffect(() => {
        try {
            decor.current?.dress({ effect, strength, top, cards, evening: false, style: kind, inks });
            setBlank(!!decor.current?.blank);
        } catch {
            setBlank(true);
        }
    }, [effect, strength, top, cards, kind, inks]);

    return (
        <figure className='seasn-preview'>
            <div ref={box} className='seasn-stage'>
                <div className='seasn-mini-bar'>
                    <bdi>{site}</bdi>
                </div>
                <div className='seasn-mini-page'>
                    {said && (
                        <p className='seasn-greeting' dir={side(language)}>
                            <bdi lang={said.lang} dir={side(said.lang)}>
                                {said.text}
                            </bdi>
                        </p>
                    )}
                    <div className='seasn-mini-cards' aria-hidden>
                        {[72, 54, 64].map((wide) => (
                            <div key={wide} className='seasn-mini-card'>
                                <i style={{ inlineSize: `${wide}%` }} />
                                <i style={{ inlineSize: `${wide - 24}%` }} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <figcaption className='seasn-help' role='status'>
                {t('preview.of', { name })} {blank ? t('preview.blank') : calm && effect !== 'none' && t('preview.calm')}
            </figcaption>
        </figure>
    );
}
