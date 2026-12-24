// What stays even when nothing moves: a line along the top and snow on the boxes. Style only, no canvas.
import type { Top } from '../look';
import { bows, many, type Bows } from './bows';
import { cap, PENNANTS, picture } from './shapes';
import type { Along } from './festive';

/** What a box is called, in the panel's own theme and in ours. */
const BOXES = [":is([data-ui='card'],[data-ui='stat'],[data-ui='chart-card'],[data-ui='list-row'],[data-ui='empty'])[data-part='root']", "[data-ui='card'][data-part='header']", "main .bg-card[class*='rounded']:not([data-part], [class*='overflow-x'])", '.seasn-mini-card'];
/** The pennants are this high, when the page leaves so much room above its first word. */
const HIGH = 18;
const LOW = 8;
type Above = (from: number, to: number) => number;

export interface Touches {
    dress(top: Top, cards: boolean, moving: boolean, own: Along | null): void;
    /** The page was read: how much room there is above the first word between two places. */
    fit(above: Above | null): void;
    end(): void;
}

export function touches(root: HTMLElement, isDark: () => boolean): Touches {
    const page = root === document.body;
    const line = document.createElement('div');
    line.className = 'seasn-line';
    line.setAttribute('aria-hidden', 'true');
    line.style.cssText = `position:absolute;top:0;left:0;right:0;z-index:${page ? 31 : 2};pointer-events:none;overflow:hidden;display:none`;
    const style = document.createElement('style');
    style.className = 'seasn-style';
    let top: Top = 'none';
    let cards = false;
    let above: Above | null = null;
    let moves = false;
    let own: Along | null = null;
    let written = '';

    const write = () => {
        const dark = isDark();
        const width = Math.round(root.clientWidth);
        // Each bow hangs as deep as the words below it allow.
        const wide = width / many(width);
        const rooms = top === 'none' || !above ? [] : top === 'pennants' ? [Math.min(HIGH + 2, above(0, width))] : Array.from({ length: many(width) }, (_, i) => Math.min(99, Math.floor(above!(i * wide, (i + 1) * wide))));
        const now = [top, own?.id, cards, moves, dark, width, rooms].join();
        if (now === written) return;
        written = now;
        const row = (i: number, much: string) => {
            const one = document.createElement('div');
            one.style.cssText = `position:absolute;inset:0;${much}`;
            if (i && moves) one.style.animation = `seasn-glow 3.2s ease-in-out ${i % 2 ? '0s' : '-1.6s'} infinite alternate`;
            return one;
        };
        let high = 0;
        if (top === 'pennants') {
            high = (rooms[0] ?? 0) - 1;
            if (high < LOW) high = 0;
            line.replaceChildren(...PENNANTS.map((shape, i) => row(i, `background:${picture(shape, '0 0 192 20')} 0 0 / auto 100% repeat-x`)));
        } else if (top === 'none' || (top === 'own' && !own) || !rooms.length) line.replaceChildren();
        else {
            const { rows, deep } = own ? own.draw(width, rooms, dark) : bows(top as Bows, width, rooms, dark);
            high = deep && Math.ceil(deep) + 6;
            line.replaceChildren(...rows.map((shape, i) => row(i, `background:${picture(shape, `0 0 ${width} ${high}`)} 0 0 / 100% 100% no-repeat`)));
        }
        line.style.display = high ? 'block' : 'none';
        line.style.height = `${high}px`;
        const boxes = BOXES.map((box) => (page ? box : `.seasn-stage ${box}`));
        style.textContent =
            (moves ? '@keyframes seasn-glow{0%,35%{opacity:1}100%{opacity:.45}}' : '') +
            (cards
                ? `:is(${boxes.join()}){background-image:${picture(cap(dark), '0 0 240 10')};background-repeat:repeat-x;background-size:240px 10px;background-position:0 0}` +
                  `:is(${boxes.join()}):nth-child(2n){background-position-x:-97px}:is(${boxes.join()}):nth-child(3n){background-position-x:-171px}`
                : '');
    };
    root.append(line);
    document.head.append(style);
    const measure = new ResizeObserver(() => write());
    measure.observe(page ? document.documentElement : root);

    return {
        dress(nextTop, nextCards, moving, along) {
            [top, cards, moves, own] = [nextTop, nextCards, moving, along];
            write();
        },
        fit(next) {
            // Scrolled away from the top nobody knows better, so it stays as it is.
            if (!next) return;
            above = next;
            write();
        },
        end() {
            measure.disconnect();
            line.remove();
            style.remove();
        },
    };
}
