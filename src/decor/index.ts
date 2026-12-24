import type { Look } from '../look';
import type * as Drawn from './festive';
import { field, type Field } from './field';
import { isDark, stage, type Stage } from './stage';
import { touches } from './touches';

export interface Decor {
    /** "moves" is false in the hours without movement; the still touches stay. */
    dress(look: Look, moves?: boolean): void;
    /** The page changed: look again where the words are. */
    look(): void;
    /** The browser has no canvas, so nothing at all was drawn. */
    readonly blank: boolean;
    end(): void;
}

const own = (element: Element) => element.classList.contains('seasn-canvas') || element.classList.contains('seasn-line');

/** What was drawn for the celebrations is a file of its own. It is fetched when one of them is shown, and once. */
let festive: typeof Drawn | null = null;
let fetching: Promise<unknown> | null = null;

/** Dresses the page, or one box of it for the preview. */
export function decorate(root: HTMLElement = document.body): Decor {
    const page = root === document.body;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const still = touches(root, () => isDark(root));
    let moving: Stage | null = null;
    let last: [Look, boolean] | null = null;
    let timer = 0;
    let eye: Field | null = null;
    let blank = false;

    const fit = () => moving && still.fit(moving.above);
    /** Without a canvas nobody looks where the first word is, so this looks once, and again when the page is another one. */
    const alone = () => {
        clearTimeout(timer);
        eye?.stop();
        if (moving || !last || last[0].top === 'none') return;
        timer = window.setTimeout(() => {
            const box = page ? { width: innerWidth, height: innerHeight } : { width: root.clientWidth, height: root.clientHeight };
            eye ??= field(root, own);
            eye.size(box.width, box.height);
            eye.read(() => still.fit(eye!.near ? eye!.above : null));
        }, page ? 300 : 0);
    };
    const dress = (look: Look, moves = true) => {
        last = [look, moves];
        if (!festive && (look.effect === 'own' || look.top === 'own')) {
            fetching ??= import('./festive').then((all) => void (festive = all), () => void (fetching = null));
            void fetching.then(() => festive && last && dress(...last));
            return;
        }
        const drawn = look.effect === 'own' ? festive!.festive(look.style ?? '', look.inks) : null;
        const quiet = calm.matches || !moves || look.effect === 'none' || (look.effect === 'own' && !drawn);
        // Whoever wants no movement still sees what hangs. In the preview all of it stands still.
        const hangs = page && calm.matches && moves ? (look.effect === 'own' ? festive!.resting(look.style ?? '', look.inks, look.top === 'none') : null) : null;
        const stands = hangs || (page && calm.matches && moves && look.effect === 'fanous');
        if (quiet && !stands && (page || look.effect === 'none' || (look.effect === 'own' && !drawn))) {
            moving?.end();
            moving = null;
        } else {
            moving ??= stage(root, own, fit);
            blank = !moving;
            moving?.dress(look, hangs ?? drawn);
            if (quiet) moving?.still();
        }
        // Half a decoration is none: without a canvas the page stays as it is.
        if (blank) return still.dress('none', false, false, null);
        still.dress(look.top, look.cards, !calm.matches, look.top === 'own' ? festive!.along(look.style ?? '', look.inks) : null);
        alone();
    };
    const again = () => last && dress(...last);
    calm.addEventListener('change', again);

    return {
        dress,
        look() {
            moving?.look();
            alone();
        },
        get blank() {
            return blank;
        },
        end() {
            clearTimeout(timer);
            eye?.stop();
            calm.removeEventListener('change', again);
            moving?.end();
            still.end();
            last = null;
        },
    };
}
