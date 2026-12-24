// Which drawings belong to which celebration: what hangs, what moves and how, and the line along the top.
import { bows, DEEP, FLAT } from './bows';
import { each, moved, n, petals, star, to } from './draw';
import { FESTIVE, MOTIONS, type Motion } from './effects';
import * as hang from './hangings';
import type { Ornament } from './hangings';
import * as piece from './pieces';
import { drawings, type Shape } from './shapes';

export interface Festive {
    hang?: (dark: boolean) => Ornament[];
    /** How many of the usual number hang. */
    hangs?: number;
    /** One or two swarms. Of two the first is the rarer one. */
    swarms?: (dark: boolean) => { motion: Motion; shapes: Shape[] }[];
    few?: number;
    /** Fireworks in these colours. */
    shots?: (dark: boolean) => string[];
    /** False where something else moves too. */
    alone?: boolean;
}
type Rows = { rows: Shape[]; deep: number };
export interface Along {
    id: string;
    draw(width: number, rooms: number[], dark: boolean): Rows;
}
const { sin, cos, max, min, round } = Math;
const { tumble, rise, glide, flap, twinkle, powder } = FESTIVE;
const { leaves, blossom, confetti, lanterns, snow } = MOTIONS;
const one = (motion: Motion, set: (dark: boolean) => Shape[]) => (dark: boolean) => [{ motion, shapes: set(dark) }];
/** Smaller or larger than the motion was made for. */
const sized = (motion: Motion, from: number, to: number): Motion => ({ ...motion, size: [from, to] });

const GOLD: [string, string][] = [['#e8b64a', '#a87a1f'], ['#f6e3ad', '#c9a860'], ['#c9d2de', '#8694a8']];
const PARTY: [string, string][] = [['#8c4bb5', '#57267a'], ['#2f9f8c', '#1a6457'], ['#f0a93a', '#b87412'], ['#e0523f', '#9c2d1e'], ['#3f7fc4', '#234f80']];

const LOOKS: Record<string, Festive> = {
    ramadan: { hang: hang.ramadan, swarms: one(twinkle, piece.gold), few: 0.8 },
    fitr: { hang: hang.fitr, hangs: 0.75, swarms: one(tumble, piece.fitr), shots: (dark) => (dark ? ['#f6c95c', '#ff8fb8', '#6fdcc9', '#fff1c4'] : ['#c78708', '#c93674', '#128373', '#a06a00']), alone: false },
    adha: { hang: hang.adha, hangs: 0.9, swarms: one(twinkle, piece.gold), few: 0.6 },
    hijri: { hang: hang.hijri, hangs: 1.35, swarms: one(twinkle, piece.starlight) },
    mawlid: { hang: hang.mawlid, hangs: 0.8, swarms: one(sized(blossom, 14, 28), piece.jasmine), few: 0.8 },
    advent: { hang: hang.advent, hangs: 1.2, swarms: one(twinkle, piece.gold), few: 0.7 },
    nicholas: { hang: hang.nicholas, hangs: 0.7, swarms: one(sized(tumble, 20, 38), piece.treats), few: 1 },
    christmas: { hang: hang.christmas, hangs: 1.2, swarms: one(snow, (dark) => drawings('snow', dark)), few: 0.9 },
    epiphany: { hang: hang.epiphany, swarms: one(twinkle, piece.gold), few: 0.9 },
    orthodoxchristmas: { hang: hang.orthodoxchristmas, hangs: 1.1, swarms: one(snow, (dark) => drawings('snow', dark)), few: 0.8 },
    carnival: { hang: hang.carnival, hangs: 0.7, swarms: one(sized(confetti, 15, 34), () => piece.streamers(PARTY)), few: 0.8 },
    easter: { hang: hang.easter, hangs: 1.2, swarms: one(blossom, (dark) => drawings('blossom', dark)), few: 0.8 },
    orthodoxeaster: { hang: hang.orthodoxeaster, hangs: 1.1, swarms: one(sized(leaves, 17, 34), piece.catkins), few: 0.9 },
    newyear: { swarms: one(sized(confetti, 14, 32), () => piece.streamers(GOLD)), few: 1, shots: (dark) => (dark ? ['#ffd873', '#fff3cf', '#d5e2f5', '#ffc04a'] : ['#c08200', '#7f8ea6', '#a86b00', '#5d7292']), alone: false },
    valentine: { swarms: one(rise, piece.hearts) },
    mother: { hang: hang.mother, hangs: 0.7, swarms: one(sized(blossom, 13, 30), piece.carnations), few: 0.8 },
    father: { swarms: one(glide, piece.planes) },
    patrick: { swarms: one(sized(leaves, 18, 40), piece.clovers) },
    halloween: { hang: hang.halloween, swarms: one(flap, piece.bats) },
    thanksgiving: { hang: hang.thanksgiving, hangs: 0.8, swarms: one(sized(leaves, 17, 36), piece.harvest), few: 0.8 },
    dead: { swarms: one(sized(blossom, 14, 32), piece.marigolds) },
    oktoberfest: { hang: hang.oktoberfest, swarms: one(sized(leaves, 18, 36), piece.hops), few: 0.8 },
    lunar: { hang: hang.lunar, swarms: one(sized(blossom, 14, 32), piece.plums), few: 0.8 },
    midautumn: { swarms: one(sized(lanterns, 26, 54), piece.midautumn) },
    diwali: { hang: hang.diwali, hangs: 0.9, shots: (dark) => (dark ? ['#ffcf5c', '#ff9a4a', '#ff86b4', '#fff1c4'] : ['#c78708', '#c65a12', '#b93370', '#a06a00']), alone: false },
    holi: { swarms: one(powder, piece.colours) },
    nowruz: { hang: hang.nowruz, hangs: 0.9, swarms: one(sized(blossom, 12, 26), piece.spring), few: 0.8 },
    hanukkah: { swarms: one(sized(tumble, 22, 42), piece.tops) },
    birthday: { swarms: (dark) => [{ motion: rise, shapes: piece.balloons(dark) }, { motion: confetti, shapes: drawings('confetti', dark) }] },
};

/** White needs a deeper tone on a light page, and black a lighter one on a dark page. */
const seenOn = (inks: string[], dark: boolean) => inks.map((ink) => (ink === '#f4f4f2' ? (dark ? ink : '#cfd5de') : ink === '#3a3f47' ? (dark ? '#79828f' : ink) : ink));

/** Kept, so that the same look is known to be the same. */
const kept = new Map<string, Festive>();
export function festive(style: string, inks?: string[]): Festive | null {
    if (style !== 'national') return LOOKS[style] ?? null;
    if (!inks?.length) return null;
    const key = inks.join();
    if (!kept.has(key)) kept.set(key, { hang: (dark) => hang.rosettes(seenOn(inks, dark)), hangs: 0.6, swarms: one(sized(confetti, 15, 32), (dark) => piece.ribbons(seenOn(inks, dark))) });
    return kept.get(key)!;
}

/**
 * For people who want no movement: only what hangs, and it does not swing. A celebration that has neither something that hangs nor a line along the
 * top puts its other drawings on threads, so that it can be seen as well.
 */
const quiet = new Map<string, Festive | null>();
export function resting(style: string, inks: string[] | undefined, bare: boolean): Festive | null {
    const key = [style, bare, ...(inks ?? [])].join();
    if (!quiet.has(key)) {
        const { hang, hangs = 1, swarms } = festive(style, inks) ?? {};
        const threads = (dark: boolean) => swarms!(dark).flatMap(({ shapes }) => shapes).map((shape): Ornament => ({ body: moved(shape, 0, 24, 1.15), tall: 54, wide: 58, thread: 'cord', cord: dark ? '#8d98a6' : '#7d8794' }));
        quiet.set(key, hang ? { hang, hangs } : bare && swarms ? { hang: threads } : null);
    }
    return quiet.get(key)!;
}

// The lines along the top.
type Point = [number, number];
/** Hangs one drawing after the other on a cord in bows. Each gets its two points on the cord and how far down it may reach. */
function strung(width: number, rooms: number[], gap: number, cord: string, share: number, draw: (a: Point, b: Point, tall: number, i: number) => Shape): Rows {
    const wide = width / rooms.length;
    const [line, things]: [string[], Shape] = [[], []];
    let deep = 0;
    let i = 0;
    rooms.forEach((room, bow) => {
        const free = min(DEEP, room - 2);
        if (free < FLAT) return;
        deep = max(deep, free);
        const tall = free * share;
        const sag = max(0.5, free - tall - 1.5);
        const y = (t: number) => 2 + sag * 4 * t * (1 - t);
        line.push(`M${n(bow * wide)} 2Q${n((bow + 0.5) * wide)} ${n(2 + sag * 2)} ${n((bow + 1) * wide)} 2`);
        const many = max(2, round(wide / gap));
        for (let k = 0; k < many; k++, i++) {
            const [t0, t1] = [(k + 0.1) / many, (k + 0.9) / many];
            things.push(...draw([(bow + t0) * wide, y(t0)], [(bow + t1) * wide, y(t1)], tall, i));
        }
    });
    if (!deep) return { rows: [], deep: 0 };
    // What has one colour is one path, so that a wide page stays small.
    const layers = new Map<string, Shape[number]>();
    for (const { d, ink, width, a } of things) {
        const key = [ink, width && round(width * 10), a].join();
        const same = layers.get(key);
        layers.set(key, same ? { ...same, d: same.d + d } : { d, ink, ...(width ? { width } : {}), ...(a ? { a } : {}) });
    }
    return { deep, rows: [[...layers.values(), { d: line.join(''), ink: cord, width: 1.5 }]] };
}
const p = ([x, y]: Point) => `${n(x)} ${n(y)}`;
const middle = (a: Point, b: Point, down = 0): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + down];

/** Flags with three points, with two tails, or round at the foot. */
const flags = (inks: string[], cord: string, form: 'point' | 'tails' | 'round', sign?: (at: Point, size: number, i: number) => Shape) => (width: number, rooms: number[]) =>
    strung(width, rooms, form === 'tails' ? 25 : 28, cord, 0.6, (a, b, tall, i) => {
        const [c, ink] = [middle(a, b, tall), inks[i % inks.length]!];
        const d = form === 'point' ? `M${p(a)}L${p(b)}L${p(c)}Z` : form === 'tails' ? `M${p(a)}L${p(b)}L${n(b[0] - 1)} ${n(b[1] + tall)}L${p(middle(a, b, tall * 0.68))}L${n(a[0] + 1)} ${n(a[1] + tall)}Z` : `M${p(a)}L${p(b)}C${n(b[0])} ${n(b[1] + tall * 1.25)} ${n(a[0])} ${n(a[1] + tall * 1.25)} ${p(a)}Z`;
        return [{ d, ink }, { d, ink, width: 1.6 }, ...(sign && tall > 12 ? sign(middle(a, b, tall * (form === 'point' ? 0.34 : 0.4)), tall, i) : [])];
    });

const marigolds = (width: number, rooms: number[]) => {
    const inks = [['#f08c1f', '#c25d0c', '#ffb443'], ['#f5b52c', '#cf850f', '#ffd76a'], ['#f08c1f', '#c25d0c', '#ffb443'], ['#e0601c', '#a83a0c', '#ff9350']];
    return strung(width, rooms, 11.5, '#4f8a45', 0.42, (a, b, tall, i) => {
        const [x, y] = middle(a, b, tall * 0.42);
        // Every eighth place a leaf of the mango tree hangs between them.
        if (i % 8 === 7) return [{ d: `M${n(x)} ${n(y - 5)}C${n(x - 5)} ${n(y + 1)} ${n(x - 3)} ${n(y + tall * 0.7)} ${n(x)} ${n(y + tall)}C${n(x + 3)} ${n(y + tall * 0.7)} ${n(x + 5)} ${n(y + 1)} ${n(x)} ${n(y - 5)}Z`, ink: '#4f9a4a' }, { d: `M${n(x)} ${n(y - 4)}V${n(y + tall * 0.8)}`, ink: '#a9d39a', width: 0.9 }];
        const [ink, deep, light] = inks[i % inks.length]!;
        const r = min(7.4, tall * 0.55) * (i % 3 === 1 ? 0.88 : 1);
        return [{ d: star(x, y, 11, r, r * 0.78, i), ink: deep! }, { d: star(x, y, 9, r * 0.8, r * 0.58, i * 0.7), ink: ink! }, { d: star(x, y, 7, r * 0.45, r * 0.28, i * 0.4), ink: light! }];
    });
};

/** A banner of tissue paper with patterns cut out: a sun, a flower, a bird's eye view of a garden. The holes show the page behind. */
const papercut = (width: number, rooms: number[]) =>
    strung(width, rooms, 46, '#8b8f98', 0.68, (a, b, tall, i) => {
        const ink = ['#e23d86', '#f19a2a', '#2fa392', '#7f4fc0', '#e5533a', '#3f86cc'][i % 6]!;
        const [x0, x1] = [a[0] + 1, b[0] - 1];
        const wide = x1 - x0;
        const top = (x: number) => a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
        const foot = 5;
        let d = `M${n(x0)} ${n(top(x0))}L${n(x1)} ${n(top(x1))}L${n(x1)} ${n(top(x1) + tall - 3)}`;
        for (let k = 0; k < foot; k++) d += `Q${n(x1 - (wide * (k + 0.5)) / foot)} ${n(top(x1) + tall + 2.4)} ${n(x1 - (wide * (k + 1)) / foot)} ${n(top(x0) + tall - 3)}`;
        d += 'Z';
        const [cx, cy] = [(x0 + x1) / 2, top((x0 + x1) / 2) + tall * 0.5];
        // Cut out: drawn the other way round, so the rule of filling leaves a hole.
        const r = tall * 0.3;
        const cuts = i % 3 === 0 ? each(8, (at) => cut([to(at - 0.24, r, cx, cy), to(at, r * 0.42, cx, cy), to(at + 0.24, r, cx, cy)])) + round8(cx, cy, r * 0.24) : i % 3 === 1 ? each(6, (at) => cut([to(at, r * 0.3, cx, cy), to(at + 0.36, r * 0.8, cx, cy), to(at, r * 1.12, cx, cy), to(at - 0.36, r * 0.8, cx, cy)])) : each(5, (at) => round8(cx + sin(at) * r * 0.72, cy - cos(at) * r * 0.72, r * 0.27)) + round8(cx, cy, r * 0.3);
        const sides = [-1, 1].map((side) => cut([`${n(cx + side * (r + 3))} ${n(cy)}`, `${n(cx + side * (r + 5.6))} ${n(cy - 4)}`, `${n(cx + side * (r + 8.2))} ${n(cy)}`, `${n(cx + side * (r + 5.6))} ${n(cy + 4)}`][side > 0 ? 'reverse' : 'slice']())).join('');
        const dots = Array.from({ length: 7 }, (_, k) => round8(x0 + (wide * (k + 0.5)) / 7, top(x0 + (wide * (k + 0.5)) / 7) + tall * 0.12, 0.95)).join('');
        return [{ d: d + (tall > 14 ? cuts + sides + dots : dots), ink }];
    });
/** A hole goes the other way round than the outline: against the clock. */
const cut = (points: string[]) => `M${points.join('L')}Z`;
const round8 = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;

const HEART = 'M0 7C-4 4-8 1-8-3.4C-8-6.6-5.6-8-3.6-7.6C-1.6-7.2-.4-5.6 0-4C.4-5.6 1.6-7.2 3.6-7.6C5.6-8 8-6.6 8-3.4C8 1 4 4 0 7Z';
const heartsOnCord = (width: number, rooms: number[], dark: boolean) =>
    strung(width, rooms, 30, dark ? '#c98f9c' : '#a8606f', 0.52, (a, b, tall, i) => {
        const size = (tall / 17) * (i % 2 ? 0.72 : 1);
        const [x, y] = middle(a, b, 9 * size);
        const [ink, light] = [['#e4506a', '#ffb3bf'], ['#f39bb0', '#fff0f3'], ['#c42f4a', '#f58a9c']][i % 3]!;
        return moved([{ d: HEART, ink: ink! }, { d: 'M-5.4-2.6Q-5.2-5.2-3.2-5.4', ink: light!, width: 1.3 }], x, y, size);
    });
const littleLanterns = (width: number, rooms: number[]) =>
    strung(width, rooms, 34, '#b98a2e', 0.62, (a, b, tall, i) => {
        const [x, y] = middle(a, b);
        return moved([
            { d: 'M-3 1H3V3H-3ZM-3 13H3V15H-3Z', ink: '#e0b04a' }, { d: 'M-3 3H3C8 4 10 6 10 8C10 10 8 12 3 13H-3C-8 12-10 10-10 8C-10 6-8 4-3 3Z', ink: i % 2 ? '#e2552c' : '#d8372c' },
            { d: 'M-2 3C-5 6-5 10-2 13M2 3C5 6 5 10 2 13', ink: '#f3c65a', width: 0.9 }, { d: 'M0 15V21M-1.6 15.4L-2.2 20M1.6 15.4L2.2 20', ink: '#e0b04a', width: 1 },
        ], x, y, tall / 21);
    });

const small5 = (at: Point, size: number, ink: string): Shape => [{ d: star(at[0], at[1], 5, size * 0.2, size * 0.09), ink }];
/** The two parts of a lozenge pattern, white and blue. */
const lozenges = (dark: boolean) => (width: number, rooms: number[]) =>
    strung(width, rooms, 28, '#8a96a8', 0.62, (a, b, tall, i) => {
        const [c, white] = [middle(a, b, tall), dark ? '#eef3f8' : '#ffffff'];
        const d = `M${p(a)}L${p(b)}L${p(c)}Z`;
        const at = (x: number, y: number): Point => [a[0] + (b[0] - a[0]) * (y / 2 + x * (1 - y)), (a[1] + b[1]) / 2 + tall * y + (b[1] - a[1]) * (x - 0.5) * (1 - y)];
        const blue = [[0.25, 0], [0.75, 0], [0.5, 0.36]].map(([x, y]) => { const h = 0.2; const k = (q: number, v: number) => p(at(min(1, max(0, q)), min(1, max(0, v)))); return y ? `M${k(x!, y - h)}L${k(x! + 0.24, y)}L${k(x!, y + h)}L${k(x! - 0.24, y)}Z` : `M${k(x! - 0.17, 0)}L${k(x! + 0.17, 0)}L${k(x!, h)}Z`; }).join('');
        return i % 2 ? [{ d, ink: '#4a90d0' }, { d, ink: '#4a90d0', width: 1.6 }] : [{ d, ink: '#a9bccf', width: 2.6 }, { d, ink: white }, { d: blue, ink: '#4a90d0' }];
    });

const bulbs = (dark: string[][], light: string[][]): Along['draw'] => (width, rooms, isDark) => bows('lights', width, rooms, isDark, isDark ? dark : light);
const ALONG: Record<string, Along['draw']> = {
    fitr: (width, rooms, dark) => flags(['#1f9a8a', '#d8487f', '#efb23c', '#7a4fb0'], dark ? '#a9935f' : '#8a7340', 'tails', (at, size, i) => (i % 2 ? small5(at, size * 1.15, '#fff3d0') : [{ d: petals(at[0], at[1], 6, size * 0.2, 0.5), ink: '#fff3d0' }]))(width, rooms),
    adha: bulbs([['#f1dcae', '#fffaf0'], ['#7cc4a6', '#e2f6ec'], ['#f1dcae', '#fffaf0']], [['#d3a550', '#fff0cc'], ['#3f9a78', '#c9ecdc'], ['#d3a550', '#fff0cc']]),
    mawlid: bulbs([['#7ed59c', '#e4fbe9'], ['#f6f4e6', '#ffffff']], [['#3fa566', '#c6efd2'], ['#d9b85a', '#fff6d6']]),
    newyear: bulbs([['#ffd36b', '#fff4d0'], ['#dfe8f5', '#ffffff'], ['#ffb23f', '#ffe7b0']], [['#e0a020', '#ffe7a8'], ['#9fb0c8', '#eef3fa'], ['#c98210', '#ffdc98']]),
    halloween: bulbs([['#ff9b3f', '#ffe0b0'], ['#b57af0', '#eeddff'], ['#ff9b3f', '#ffe0b0'], ['#9fd35a', '#eaf9cf']], [['#ee8420', '#ffd6a0'], ['#8a52c8', '#dfc8f8'], ['#ee8420', '#ffd6a0'], ['#6fae2f', '#d8f0b4']]),
    hanukkah: bulbs([['#6fa8f0', '#dcebff'], ['#f3f6fb', '#ffffff'], ['#6fa8f0', '#dcebff'], ['#f3cf6d', '#fff6d8']], [['#3f7fd0', '#c4dcfb'], ['#9fb6d3', '#eef4fb'], ['#3f7fd0', '#c4dcfb'], ['#e0a92c', '#ffeab0']]),
    valentine: heartsOnCord,
    patrick: (width, rooms, dark) => flags(['#3f9e4f', '#eebf45', '#2a7d4c', dark ? '#eef3e6' : '#c9dcbb'], '#7d9a6e', 'round')(width, rooms),
    dead: papercut,
    oktoberfest: (width, rooms, dark) => lozenges(dark)(width, rooms),
    lunar: littleLanterns,
    diwali: marigolds,
};
export function along(style: string, inks?: string[]): Along | null {
    if (style === 'national') return inks?.length ? { id: inks.join(), draw: (width, rooms, dark) => flags(seenOn(inks, dark), dark ? '#8d98a6' : '#7d8794', 'point')(width, rooms) } : null;
    return ALONG[style] ? { id: style, draw: ALONG[style] } : null;
}

/** Drawings that stand for a celebration, each with its box, the most telling one first. */
export function signs(style: string, inks: string[] | undefined, dark: boolean): [Shape, string][] {
    const all = style === 'national' ? festive(style, inks ?? ['#8f9aa8', '#c3cad3', '#6f7a88']) : festive(style);
    const hung = (all?.hang?.(dark) ?? []).map(({ body, light, wide, tall }): [Shape, string] => {
        const side = max(wide, tall);
        return [[...body, ...(light ?? [])], `${-side / 2} ${(tall - side) / 2 - 1} ${side} ${side}`];
    });
    const moving = (all?.swarms?.(dark) ?? []).flatMap(({ shapes }) => shapes.map((shape): [Shape, string] => [shape, '-24 -24 48 48']));
    // The moon and not a star, the star and not a crown, the rabbit and not a scrap of paper.
    const first = { hijri: 1, epiphany: 1, dead: 0, patrick: 0 }[style] ?? 0;
    if (style === 'newyear') return [[burst(dark), '-24 -24 48 48'], ...moving.slice(0, 2)];
    const list = [...hung, ...moving];
    return [list[first]!, ...list.filter((_, i) => i !== first)].filter(Boolean);
}
const burst = (dark: boolean): Shape => ['#f0b23c', dark ? '#e6edf7' : '#8c9bb3', '#e58f2a'].map((ink, k) => ({ d: each(8, (a) => `M${to(a + k * 0.26, 7 + k)}L${to(a + k * 0.26, 21 - k * 3)}`), ink, width: 2.6 }));
