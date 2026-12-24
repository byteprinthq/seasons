// The lanterns of Ramadan and of both Eids. A few hang from the top edge of the page on thin chains, swing very slowly, and their light breathes a little.
// They belong to the page: whoever scrolls down leaves them above, so they never slide over a word.
import type { Scene } from './effects';
import type { Ornament } from './hangings';
import { brush, type Shape } from './shapes';

/** Everything of a lantern stands around x = 0 and goes down from its ring at y = 0. */
const TALL = 112;
const WIDE = 64;

interface Lantern {
    metal: Shape;
    glass: Shape;
}
type Inks = { metal: string; deep: string; shine: string };

/** A pane with a pointed arch: foot from a to b at y1, arch at y0. The glass leans with the body. */
const pane = (top: [number, number], foot: [number, number], y0: number, y1: number, rise: number) => {
    const middle = (top[0] + top[1]) / 2;
    return `M${foot[0]} ${y1}L${top[0]} ${y0 + rise}Q${top[0]} ${y0 + rise * 0.35} ${middle} ${y0}Q${top[1]} ${y0 + rise * 0.35} ${top[1]} ${y0 + rise}L${foot[1]} ${y1}Z`;
};
const ring = 'M0 1.5C3 1.5 4.6 3.6 4.6 6C4.6 8.4 3 10.4 0 10.4C-3 10.4-4.6 8.4-4.6 6C-4.6 3.6-3 1.5 0 1.5Z';

const FORMS: ((m: Inks, sides: string, outer: string, warm: string, heart: string) => Lantern)[] = [
    // Broad shoulder, six sides, a dome above and a foot below.
    (m, sides, outer, warm, heart) => ({
        metal: [
            { d: ring, ink: m.metal, width: 1.8 },
            { d: 'M0 9.5C2.6 11 2.8 13.6 1.8 15.4C3.4 19.5 9 21 14 25.5C18 29 20 32.5 20.6 36H-20.6C-20 32.5-18 29-14 25.5C-9 21-3.4 19.5-1.8 15.4C-2.8 13.6-2.6 11 0 9.5Z', ink: m.metal },
            { d: 'M4.5 20.5C11 24 17 29 20.6 36H8C7.5 30 6.4 25 4.5 20.5Z', ink: m.deep, a: 0.45 },
            { d: 'M-24 36H24C25.2 36 25.2 40.4 24 40.4H-24C-25.2 40.4-25.2 36-24 36Z', ink: m.shine },
            { d: 'M-22 40.4H22L28 51L17.5 88H-17.5L-28 51Z', ink: m.deep },
            { d: 'M-18.5 88H18.5V91.6H-18.5Z', ink: m.shine },
            { d: 'M-13 91.6H13C14 95.5 17 98.5 20.5 101.5H-20.5C-17 98.5-14 95.5-13 91.6Z', ink: m.metal },
            { d: 'M-21.5 101.5H21.5C22.6 101.5 22.6 105.4 21.5 105.4H-21.5C-22.6 105.4-22.6 101.5-21.5 101.5Z', ink: m.deep },
            { d: 'M-11.5 31.5Q-9.5 26.5-6.5 24.4M-3 31.5Q-2.6 25.5 0 22.4M11.5 31.5Q9.5 26.5 6.5 24.4', ink: m.shine, width: 1.2 },
        ],
        glass: [
            { d: pane([-24.8, -13], [-15.6, -8.4], 42.4, 85.6, 9), ink: outer },
            { d: pane([13, 24.8], [8.4, 15.6], 42.4, 85.6, 9), ink: outer },
            { d: pane([-10.6, 10.6], [-6.4, 6.4], 42, 85.6, 11), ink: warm },
            { d: 'M-19.6 56L-17.6 56L-12.6 83H-14.4ZM19.6 56L17.6 56L12.6 83H14.4Z', ink: sides, a: 0.9 },
            { d: 'M0 53C4.6 59 5.6 64 5.2 70C4.8 76 3 80 0 82C-3 80-4.8 76-5.2 70C-5.6 64-4.6 59 0 53Z', ink: heart },
        ],
    }),
    // Slim and tall, with a high dome.
    (m, sides, outer, warm, heart) => ({
        metal: [
            { d: ring, ink: m.metal, width: 1.8 },
            { d: 'M0 9.5C2.4 11 2.6 13 1.6 15C2.4 18 11.4 21.5 11.8 28.5C12 31.5 10.6 33.6 9.4 35.4H-9.4C-10.6 33.6-12 31.5-11.8 28.5C-11.4 21.5-2.4 18-1.6 15C-2.6 13-2.4 11 0 9.5Z', ink: m.metal },
            { d: 'M2.6 18.6C6.4 21.2 11.4 23.6 11.8 28.5C12 31.5 10.6 33.6 9.4 35.4H4C5.8 29.6 5 23.6 2.6 18.6Z', ink: m.deep, a: 0.45 },
            { d: 'M-15 35.4H15C16.2 35.4 16.2 39.4 15 39.4H-15C-16.2 39.4-16.2 35.4-15 35.4Z', ink: m.shine },
            { d: 'M-14 39.4H14L18.4 47L13 93H-13L-18.4 47Z', ink: m.deep },
            { d: 'M-14.6 93H14.6V96.6H-14.6Z', ink: m.shine },
            { d: 'M-10 96.6H10L14.5 104.5H-14.5Z', ink: m.metal },
            { d: 'M-15.6 104.5H15.6C16.6 104.5 16.6 108 15.6 108H-15.6C-16.6 108-16.6 104.5-15.6 104.5Z', ink: m.deep },
        ],
        glass: [
            { d: pane([-16.2, -8.4], [-11.4, -6], 41.4, 90.6, 8), ink: outer },
            { d: pane([8.4, 16.2], [6, 11.4], 41.4, 90.6, 8), ink: outer },
            { d: pane([-6.4, 6.4], [-4.2, 4.2], 41, 90.6, 9), ink: warm },
            { d: 'M-12.6 54H-11L-8.4 88H-9.8ZM12.6 54H11L8.4 88H9.8Z', ink: sides, a: 0.9 },
            { d: 'M0 56C3 62 3.6 68 3.4 74C3.2 81 2 85.6 0 87.4C-2 85.6-3.2 81-3.4 74C-3.6 68-3 62 0 56Z', ink: heart },
        ],
    }),
    // Low and round like a pear, its panes bent.
    (m, sides, outer, warm, heart) => ({
        metal: [
            { d: ring, ink: m.metal, width: 1.8 },
            { d: 'M0 9.5C2.6 11 2.8 13.4 1.8 15.2C3 20 12 21 15 29H-15C-12 21-3 20-1.8 15.2C-2.8 13.4-2.6 11 0 9.5Z', ink: m.metal },
            { d: 'M3.6 19.6C8.4 21.6 13.2 24 15 29H6.4C6 25.6 5 22.4 3.6 19.6Z', ink: m.deep, a: 0.45 },
            { d: 'M-17.5 29H17.5C18.6 29 18.6 33 17.5 33H-17.5C-18.6 33-18.6 29-17.5 29Z', ink: m.shine },
            { d: 'M-15 33H15C25 38 29.4 47 28.4 56C27.2 67 19 76 13.6 82H-13.6C-19 76-27.2 67-28.4 56C-29.4 47-25 38-15 33Z', ink: m.deep },
            { d: 'M-15.4 82H15.4V85.6H-15.4Z', ink: m.shine },
            { d: 'M-10.5 85.6H10.5C11.5 89.6 14.5 92.4 18.5 95H-18.5C-14.5 92.4-11.5 89.6-10.5 85.6Z', ink: m.metal },
            { d: 'M-19.6 95H19.6C20.6 95 20.6 98.6 19.6 98.6H-19.6C-20.6 98.6-20.6 95-19.6 95Z', ink: m.deep },
        ],
        glass: [
            { d: 'M-15.4 36.2C-23.4 41-26.8 48.4-25.8 56C-24.8 64.6-18.6 73-13.4 79.4H-11C-16.4 66-17.4 49-12 36.2C-12.8 35-14.2 35.4-15.4 36.2Z', ink: outer },
            { d: 'M15.4 36.2C23.4 41 26.8 48.4 25.8 56C24.8 64.6 18.6 73 13.4 79.4H11C16.4 66 17.4 49 12 36.2C12.8 35 14.2 35.4 15.4 36.2Z', ink: outer },
            { d: 'M0 35.2C5 38 9 39 9.8 43C12.6 56 11 69 7.4 79.4H-7.4C-11 69-12.6 56-9.8 43C-9 39-5 38 0 35.2Z', ink: warm },
            { d: 'M-20.4 45C-23 53-21.4 62-15.6 71C-18.4 61-19 53-18.4 45ZM20.4 45C23 53 21.4 62 15.6 71C18.4 61 19 53 18.4 45Z', ink: sides, a: 0.9 },
            { d: 'M0 46C5 52 6.4 58 6 64C5.6 71 3.4 74.6 0 76.6C-3.4 74.6-5.6 71-6 64C-6.4 58-5 52 0 46Z', ink: heart },
        ],
    }),
];
/** Light side panes, the glass itself, and the warm pane in the middle. */
const GLASS: readonly (readonly [string, string, string, string])[] = [['#ff9b7a', '#c23a34', '#ffb648', '#fff0b4'], ['#7fe0cf', '#1c8378', '#ffb648', '#fff0b4'], ['#92b8ff', '#355fb8', '#ffbf57', '#fff3c2'], ['#d9b3ff', '#7746a8', '#ffbf57', '#fff3c2']];

/** Every form in every colour. The first ones are what the owner sees in the choice. */
export function lanterns(dark: boolean): Lantern[] {
    const m: Inks = dark ? { metal: '#c2944a', deep: '#5d4322', shine: '#ecc877' } : { metal: '#a97a30', deep: '#5a3f1c', shine: '#d6a94f' };
    return [[0, 0], [1, 1], [2, 2], [0, 1], [1, 3], [2, 0], [0, 2], [1, 0], [2, 1]].map(([form, glass]) => FORMS[form!]!(m, ...GLASS[glass!]!));
}
/** Lantern and light in one, moved into the usual square of a drawing. */
export const lantern = (dark: boolean, which: number): Shape => {
    const { metal, glass } = lanterns(dark)[which]!;
    return [...metal, ...glass];
};
export const LANTERN_BOX = `${-WIDE / 2} -1 ${WIDE} ${TALL}`;

interface Hung {
    x: number;
    long: number;
    /** How much of its full size. */
    part: number;
    art: number;
    phase: number;
    seen: number;
    /** It has a place where it hangs free. */
    placed: boolean;
}

export interface Hanging {
    move(s: Scene, dt: number): void;
    /** All at their places at once, for a picture that stands. */
    rest(): void;
    draw(context: CanvasRenderingContext2D, seen: number, ratio: number): void;
    /** The page was read: whoever hangs over a word now looks for another place. */
    place(width: number, height: number, free: (x0: number, y0: number, x1: number, y1: number) => boolean): void;
}

const LONG = [0.2, 0.62, 0.36, 0.86, 0.12, 0.5, 0.74, 0.28, 0.42];

/** The same, by their length. */
const SHORT = LONG.map((_, k) => k).sort((a, b) => LONG[a]! - LONG[b]!);

/** Our lanterns as they hang when nothing else was drawn for the day. */
const plain = (dark: boolean): Ornament[] => lanterns(dark).map(({ metal, glass }) => ({ body: metal, light: glass, tall: TALL, wide: WIDE, thread: 'chain' }));

/** "few" is the share of them that hangs where something else moves too. */
export function hanging(strength: number, dark: boolean, page: boolean, drawn?: Ornament[], few = 1): Hanging | null {
    const arts = drawn ?? plain(dark);
    const [cellWide, cellTall] = [Math.max(...arts.map((one) => one.wide)), Math.max(...arts.map((one) => one.tall))];
    const small = !page;
    const all: Hung[] = [];
    // Each is painted once, as sharp as it is shown, without and with its light.
    let atlas: HTMLCanvasElement | null = null;
    let made = 0;
    let resting = false;
    const paint = (ratio: number) => {
        atlas ??= document.createElement('canvas');
        const paper = atlas.getContext('2d');
        if (!paper) return;
        made = ratio;
        atlas.width = Math.ceil(cellWide * ratio) * arts.length;
        atlas.height = Math.ceil(cellTall * ratio) * (arts.some((one) => one.light) ? 2 : 1);
        arts.forEach(({ body, light }, i) => {
            for (const [row, shape] of [body, light].entries()) {
                paper.setTransform(ratio, 0, 0, ratio, Math.ceil(cellWide * ratio) * (i + 0.5), Math.ceil(cellTall * ratio) * row + ratio);
                if (shape) brush(paper, shape);
            }
        });
    };
    let clock = Math.random() * 60;
    let wind = 0;
    /** So many dots to each side at most, however long the chain is. */
    let sway = 6;

    return {
        place(width, height, free) {
            const many = small ? strength + 1 : width < 600 ? Math.min(3, strength + 1) : Math.max(3, Math.round(([4, 6, 9][strength - 1]! * width * few) / 1440));
            const zone = width / many;
            const narrow = width < 600;
            // How far a chain keeps from a word, and a lantern.
            const [near, far] = small ? [9, 9] : narrow ? [14, 6] : [15, 10];
            sway = narrow ? 2.5 : 6;
            const [large, step] = small ? [0.56, 8] : width < 600 ? [0.62, 4] : [0.95, 14];
            const deepest = small ? height * 0.92 : Math.min(height * (width < 600 ? 0.8 : 0.66), 560);
            while (all.length < many) all.push({ x: 0, long: 0, part: 1, art: all.length % arts.length, phase: Math.random() * 6.3, seen: 0, placed: false });
            all.length = many;
            // The chain passes close by a word, the lantern itself keeps its distance and has room to swing.
            const hangs = (x: number, long: number) => free(x - near, 0, x + near, long);
            const fits = (x: number, long: number, part: number, self: number) => {
                const art = arts[all[self]!.art]!;
                const [half, tall] = [(art.wide / 2) * part, art.tall * part];
                return (
                    x - half > 4 && x + half < width - 4 && long + tall < deepest &&
                    free(x - half - far, long + 2, x + half + far, long + tall + 6) &&
                    all.every((one, i) => i === self || !one.placed || Math.abs(one.x - x) > half + (arts[one.art]!.wide / 2) * one.part + (small ? 6 : 26))
                );
            };
            all.forEach((one, i) => {
                if (one.placed && hangs(one.x, one.long) && fits(one.x, one.long, one.part, i)) return;
                one.placed = false;
                let best = Infinity;
                for (const shrink of [1, 0.8, 0.64]) {
                    const part = large * shrink * [1, 0.78, 0.9][i % 3]!;
                    // On a phone there are few gaps, so each may take any of them.
                    for (let x = (narrow ? 0 : zone * i) + step / 2; x < (narrow ? width : zone * (i + 1)); x += step) {
                        // From the shortest chain on. Where one meets a word, no longer one can hang either.
                        for (const k of SHORT) {
                            const long = 10 + LONG[k]! * (deepest - arts[one.art]!.tall * part - 14);
                            const cost = Math.abs(x - zone * (i + 0.5)) / zone + (Math.abs(k - (i % LONG.length)) / LONG.length) * 0.7;
                            if (cost >= best) continue;
                            if (!hangs(x, long)) break;
                            if (fits(x, long, part, i)) {
                                best = cost;
                                Object.assign(one, { x, long, part, seen: 0 });
                            }
                        }
                    }
                    if (best < Infinity) break;
                }
                one.placed = best < Infinity;
            });
        },
        move(s, dt) {
            clock += dt;
            resting = false;
            wind = s.wind;
            for (const one of all) one.seen += ((one.placed ? 1 : 0) - one.seen) * Math.min(1, dt * 1.6);
        },
        rest() {
            resting = true;
            for (const one of all) one.seen = one.placed ? 1 : 0;
        },
        draw(context, seen, ratio) {
            const scroll = page ? scrollY : 0;
            if (made !== ratio) paint(ratio);
            if (!atlas) return;
            const [w, h] = [Math.ceil(cellWide * ratio), Math.ceil(cellTall * ratio)];
            for (const one of all) {
                const art = arts[one.art]!;
                const alpha = one.placed ? one.seen * seen : 0;
                if (alpha < 0.02 || one.long + art.tall * one.part < scroll) continue;
                // The longer the chain, the slower it swings.
                const pace = 2.4 / Math.sqrt(8 + (one.long + 60) / 12);
                const turn = resting ? 0 : Math.min(0.024, sway / (one.long + art.tall * one.part)) * (0.75 * Math.sin(clock * pace + one.phase) + 0.25 * wind);
                context.setTransform(ratio, 0, 0, ratio, one.x * ratio, -scroll * ratio);
                context.rotate(turn);
                context.globalAlpha = alpha * 0.9;
                const links = art.thread === 'chain';
                context.strokeStyle = links ? (dark ? '#8d6d3a' : '#8a6731') : art.cord!;
                context.lineWidth = links ? 0.8 : 1.2;
                context.beginPath();
                context.moveTo(0, -4);
                context.lineTo(0, one.long + 2);
                context.stroke();
                if (links) {
                    // The links that lie flat are the wider ones.
                    context.strokeStyle = dark ? '#c49a55' : '#6d4f22';
                    context.lineWidth = 1.9;
                    context.setLineDash([3, 3.4]);
                    context.stroke();
                    context.setLineDash([]);
                }
                context.translate(0, one.long);
                // It hangs on a ring, so it follows a little later.
                if (!resting) context.rotate(Math.sin(clock * pace + one.phase - 0.5) * 0.02);
                context.scale(one.part, one.part);
                const breath = 0.84 + 0.16 * Math.sin(clock * 0.8 + one.phase * 3);
                context.globalAlpha = alpha;
                context.drawImage(atlas, w * one.art, 0, w, h, -cellWide / 2, -1, cellWide, cellTall);
                if (!art.light) continue;
                context.globalAlpha = alpha * breath;
                context.drawImage(atlas, w * one.art, h, w, h, -cellWide / 2, -1, cellWide, cellTall);
            }
        },
    };
}
