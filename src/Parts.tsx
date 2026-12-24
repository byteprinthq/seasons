import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Card, NamedIcon, Switch, toast, Tooltip, useCurrentServer, usePanelLocation } from '@pterodactyl/sdk';
import { choose, goes, side, turned, useLive, type Shown } from './live';
import { useOpen } from './plans';

/** Several places of the panel may be there at once, so the page is only left when the last one goes. */
let places = 0;
function useWhere() {
    const { pathname } = usePanelLocation();
    // Plans may close the decoration for a server. Until the server and its answer are there, its pages stay plain.
    const server = useCurrentServer();
    const ofServer = pathname.startsWith('/server/');
    const known = !ofServer || !!server;
    // While the server is on its way the page is left plain; asking Plans waits (suspense), and no effect runs meanwhile.
    useEffect(() => {
        if (!known) goes(null);
    }, [known]);
    useEffect(() => {
        places++;
        return () => {
            if (!--places) setTimeout(() => places || goes(null));
        };
    }, []);
    // Without anything to draw nobody is asked.
    const { look } = useLive();
    const open = useOpen('seasons', ofServer && look ? server : undefined);
    useEffect(() => {
        if (known) goes(open ? pathname : null);
    }, [pathname, known, open]);
    return open;
}

const without = async (off: boolean, account: boolean, { words, lang }: Pick<ReturnType<typeof useLive>, 'words' | 'lang'>) => {
    try {
        await choose(off, account);
        if (words && off) toast.success(turned(words.gone, lang), { action: { label: words.undo, onClick: () => void without(false, account, { words, lang }) } });
    } catch {
        if (words) toast.error(turned(words.failed, lang));
    }
};

/** A theme may show this place of the bar twice at once. Then the first one to be seen is enough; measured again when the window changes. */
function useAlone(here: boolean) {
    const button = useRef<HTMLButtonElement>(null);
    const [twice, setTwice] = useState(false);
    const [turn, setTurn] = useState(0);
    useEffect(() => {
        const again = () => {
            setTwice(false);
            setTurn((n) => n + 1);
        };
        addEventListener('resize', again);
        return () => removeEventListener('resize', again);
    }, []);
    useLayoutEffect(() => {
        const own = button.current;
        if (own) setTwice([...document.querySelectorAll('.seasn-off, .seasn-entry')].some((one) => one !== own && one.getClientRects().length > 0 && (one.compareDocumentPosition(own) & Node.DOCUMENT_POSITION_FOLLOWING) > 0));
    }, [here, turn]);
    return { button, twice };
}

/**
 * The menu of our theme Roost stands at the side or is a sheet on a phone. There the leaf is an entry like all others, with its name, below them.
 * In a bar it is one sign beside the others.
 */
const MENU = '#roost-menu';

/** One press in the bar of the panel, there only while something is on. After it the leaf stays where it was, dimmed, and brings everything back. */
function Leaf({ last }: { last: boolean }) {
    const open = useWhere();
    const { look, off, words, lang } = useLive();
    const here = !!look && !!words;
    const [menu, setMenu] = useState<boolean | null>(null);
    const { button, twice } = useAlone(here && menu !== null);
    const place = useRef<HTMLElement>(null);
    useLayoutEffect(() => setMenu(!!place.current?.closest(MENU)), []);
    if (menu === null) return <i ref={place} hidden />;
    // Two places are offered, before the entries and after them. In a bar the first one is taken, in a menu the last one.
    if (!open || !look || !words || menu !== last || twice) return null;
    const says = off ? words.on : words.off;
    const press = () => void without(!off, true, { words, lang });
    if (menu)
        return (
            <button ref={button} type='button' className='roost-item seasn-entry' data-without={off || undefined} onClick={press}>
                <NamedIcon name='leaf' size={18} aria-hidden />
                <span className='roost-name min-w-0 flex-1 truncate'>{says}</span>
            </button>
        );

    return (
        <Tooltip placement='bottom' content={says}>
            <button ref={button} type='button' className='seasn-off' data-without={off || undefined} aria-label={says} onClick={press}>
                <NamedIcon name='leaf' size={20} aria-hidden />
            </button>
        </Tooltip>
    );
}

export const InBar = () => <Leaf last={false} />;
export const InMenu = () => <Leaf last />;

/** The language of the page says on which side it stands. Within it, the sentence reads the way of its own language. */
function Greeting({ look, middle }: { look: Shown; middle?: boolean }) {
    const { lang } = useLive();
    return look.greeting ? (
        <p className='seasn-greeting' data-middle={middle} dir={side(lang)}>
            <bdi lang={look.greeting.lang} dir={side(look.greeting.lang)}>
                {look.greeting.text}
            </bdi>
        </p>
    ) : null;
}

export function OnList() {
    const { look, off } = useLive();
    return look && !off ? <Greeting look={look} /> : null;
}

export function SignIn() {
    useWhere();
    const { look, off } = useLive();
    return look && !off ? <Greeting look={look} middle /> : null;
}

export function UnderSignIn() {
    const { look, off, words, lang } = useLive();
    return look && words ? (
        <p className='seasn-under' dir={side(lang)}>
            <button type='button' className='seasn-link' onClick={() => void without(!off, false, { words: null, lang })}>
                {off ? words.on : words.off}
            </button>
        </p>
    ) : null;
}

/** In the account, for whoever changes their mind. */
export function InAccount() {
    const { off, words, lang } = useLive();
    const [busy, setBusy] = useState(false);
    return words ? (
        <Card className='seasn-mine'>
            <div dir={side(lang)}>
                <Switch
                    id='seasn-mine'
                    checked={!off}
                    disabled={busy}
                    label={words.title}
                    description={words.help}
                    onChange={(on) => {
                        setBusy(true);
                        void without(!on, true, { words, lang }).finally(() => setBusy(false));
                    }}
                />
            </div>
        </Card>
    ) : null;
}
