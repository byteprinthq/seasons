// Our own drawings. Each stands in a square from -24 to 24 and is made of flat layers, the lowest first.
import type { Effect } from '../look';

/** One layer: a path, filled, or drawn as a line when it has a width. "a" is how solid it is. */
export interface Layer {
    d: string;
    ink: string;
    width?: number;
    a?: number;
}
export type Shape = Layer[];

const n = (value: number) => Math.round(value * 100) / 100;
const at = (angle: number, far: number) => `${n(Math.sin(angle) * far)} ${n(-Math.cos(angle) * far)}`;
const around = (count: number, draw: (angle: number) => string) => Array.from({ length: count }, (_, i) => draw((i * 2 * Math.PI) / count)).join('');
const disc = (r: number, x = 0, y = 0) => `M${n(x - r)} ${y}a${r} ${r} 0 1 0 ${n(r * 2)} 0a${r} ${r} 0 1 0 ${n(-r * 2)} 0Z`;

// Snow has six arms or is round. Four arms would be a cross.
const twigs = (far: number, long: number, open: number) => (angle: number) =>
    `M${at(angle - open, far + long)}L${at(angle, far)}L${at(angle + open, far + long)}`;
const flakes = (ink: string): Shape[] => [
    [{ d: disc(17), ink }],
    [{ d: 'M-6-17C2-22 13-17 14-8C21-3 19 9 11 12C7 20-7 20-11 13C-20 11-22-1-15-7C-15-12-11-16-6-17Z', ink }],
    [{ d: around(6, (angle) => `M0 0L${at(angle, 21)}`) + around(6, twigs(11, 6, 0.3)), ink, width: 3.2 }],
    [{ d: around(6, (angle) => `M${at(angle, 7)}L${at(angle, 21)}`) + around(6, twigs(14, 5, 0.24)) + `M${Array.from({ length: 6 }, (_, i) => at((i * Math.PI) / 3, 7)).join('L')}Z`, ink, width: 2.8 }],
    [{ d: around(6, (angle) => `M0 0L${at(angle - 0.2, 12)}L${at(angle, 21)}L${at(angle + 0.2, 12)}Z`), ink }],
];

const leaf = (body: string, half: string, veins: string) => ([ink, dark]: string[]): Shape => [
    { d: body, ink: ink! },
    { d: half, ink: dark!, a: 0.55 },
    { d: veins, ink: dark!, width: 1.6 },
];
const LEAVES = [
    leaf('M0-22C13-14 15 4 0 18C-15 4-13-14 0-22Z', 'M0-22C13-14 15 4 0 18Z', 'M0-15V23M0-6L7-11M0 2L9-4M0 9L8 4M0-6L-7-11M0 2L-9-4M0 9L-8 4'),
    leaf(
        'M0-22C2-18 4-14 5-12C8-13 10-15 13-16C12-12 11-8 11-5C15-6 18-7 22-7C20-3 18-1 17 1C19 2 20 4 21 6C16 8 12 10 9 11C10 13 10 14 11 16C7 15 3 14 0 14C-3 14-7 15-11 16C-10 14-10 13-9 11C-12 10-16 8-21 6C-20 4-19 2-17 1C-18-1-20-3-22-7C-18-7-15-6-11-5C-11-8-12-12-13-16C-10-15-8-13-5-12C-4-14-2-18 0-22Z',
        'M0-22C2-18 4-14 5-12C8-13 10-15 13-16C12-12 11-8 11-5C15-6 18-7 22-7C20-3 18-1 17 1C19 2 20 4 21 6C16 8 12 10 9 11C10 13 10 14 11 16C7 15 3 14 0 14Z',
        'M0-14V23M0 10L14-3M0 10L-14-3M0 11L13 6M0 11L-13 6'
    ),
    leaf(
        'M0-22C6-22 9-17 6-14C13-15 15-9 10-6C16-6 17 2 10 3C15 5 13 12 6 11C5 15 2 17 0 18C-2 17-5 15-6 11C-13 12-15 5-10 3C-17 2-16-6-10-6C-15-9-13-15-6-14C-9-17-6-22 0-22Z',
        'M0-22C6-22 9-17 6-14C13-15 15-9 10-6C16-6 17 2 10 3C15 5 13 12 6 11C5 15 2 17 0 18Z',
        'M0-15V23M0-8L6-11M0 0L9-3M0 7L8 5M0-8L-6-11M0 0L-9-3M0 7L-8 5'
    ),
    leaf('M0 13C-3 4-15 1-21-6C-18-15-9-19-2-17L0-9L2-17C9-19 18-15 21-6C15 1 3 4 0 13Z', 'M0 13L0-9L2-17C9-19 18-15 21-6C15 1 3 4 0 13Z', 'M0 23V11M0 11L-14-7M0 11L14-7M0 11L-6-12M0 11L6-12'),
    leaf('M3-22C9-10 7 8-1 19C-8 8-7-11 3-22Z', 'M3-22C9-10 7 8-1 19C1 6 2-8 3-22Z', 'M2-15C2-3 1 8-2 23'),
];

const petal = 'M0 19C-14 9-15-9-6-17C-3-20-1-17 0-13C1-17 3-20 6-17C15-9 14 9 0 19Z';
const turned = (path: (angle: number) => string) => around(5, path);
const BLOSSOM = ([ink, deep, heart]: string[]): Shape[] => [
    [{ d: petal, ink: ink! }, { d: 'M0 19C-5 11-5 1 0-5C5 1 5 11 0 19Z', ink: deep! }],
    [{ d: 'M-17 7C-14-10 5-17 19-9C13-3 11 8-2 13C-9 15-15 13-17 7Z', ink: ink! }, { d: 'M-17 7C-9 3 7-2 19-9C13-3 11 8-2 13C-9 15-15 13-17 7Z', ink: deep! }],
    [{ d: 'M-3 18C-14 6-10-13 4-19C10-9 9 9-3 18Z', ink: ink! }, { d: 'M-3 18C1 7 4-6 4-19C10-9 9 9-3 18Z', ink: deep! }],
    [
        { d: turned((a) => `M0 0C${at(a - 0.75, 12)} ${at(a - 0.55, 22)} ${at(a - 0.12, 22)}L${at(a, 18)}L${at(a + 0.12, 22)}C${at(a + 0.55, 22)} ${at(a + 0.75, 12)} 0 0Z`), ink: ink! },
        { d: turned((a) => `M${at(a, 3)}L${at(a, 10)}`), ink: deep!, width: 2.4 },
        { d: turned((a) => `M${at(a + 0.63, 2)}L${at(a + 0.63, 7)}`), ink: heart!, width: 2.6 },
    ],
];

/** Numbers that look like chance and are the same every time, so that a drawing never changes by itself. */
export const chance = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/**
 * Beads of water on a window. Never pointed: water on glass is round, a little flat and uneven. It turns what is behind it upside down, so a bead is dark
 * above and light below. The first two are the many very small ones, the last one is the bead that runs.
 */
const BEADS = ([body, above, below, rim]: string[]): Shape[] =>
    [[3, 1, 0], [11, 0.94, 0], [5, 0.86, 1], [17, 0.76, 1], [29, 0.92, 1], [41, 0.8, 1], [7, 1.1, 1]].map(([seed, tall, large]) => {
        const next = chance(seed! * 7919);
        const waves = [2, 3, 4].map((k) => [k, ((next() - 0.5) * (large ? 0.42 : 0.14)) / (k - 1), next() * 6.3] as const);
        // Water sinks: wider and rounder below.
        const edge = (angle: number, part = 1, down = 0) => {
            const r = 19 * part * (1 + waves.reduce((sum, [k, much, from]) => sum + much * Math.sin(k * angle + from), 0));
            const y = Math.sin(angle);
            return `${n(Math.cos(angle) * r * (1 + 0.05 * y))} ${n(y * r * tall! + down)}`;
        };
        const arc = (from: number, to: number, part = 1, down = 0) => Array.from({ length: 19 }, (_, i) => edge(from + ((to - from) * i) / 18, part, down)).join('L');
        const whole = `M${arc(0, 2 * Math.PI)}Z`;
        if (!large) return [{ d: whole, ink: body!, a: 0.5 }, { d: `M${arc(0.2, Math.PI - 0.2)}L${arc(Math.PI - 0.2, 0.2, 0.8, -4)}Z`, ink: below!, a: 0.75 }];
        return [
            { d: whole, ink: body!, a: 0.3 },
            { d: `M${arc(Math.PI + 0.15, 2 * Math.PI - 0.15)}L${arc(2 * Math.PI - 0.15, Math.PI + 0.15, 0.8, 5)}Z`, ink: above!, a: 0.34 },
            { d: `M${arc(0.12, Math.PI - 0.12)}L${arc(Math.PI - 0.12, 0.12, 0.88, -3.6)}Z`, ink: below!, a: 0.6 },
            { d: whole, ink: rim!, width: 1.1, a: 0.4 },
            { d: `M${n(-6 + next() * 3)} ${n(-7 * tall!)}l2.4-1`, ink: '#ffffff', width: 2, a: 0.55 },
        ];
    });

const GLOW = ([ink, core]: string[]): Shape[] => [
    [{ d: disc(22), ink: ink!, a: 0.13 }, { d: disc(12), ink: ink!, a: 0.28 }, { d: disc(5), ink: core! }],
    [{ d: 'M-20 2C-20-11-9-18 3-17C15-16 22-6 19 5C16 16 4 20-7 17C-15 15-20 9-20 2Z', ink: ink!, a: 0.15 }, { d: 'M0-7C5-7 6-1 5 4C4 8-4 8-5 4C-6-1-5-7 0-7Z', ink: core! }],
    [{ d: disc(19, 0, 3), ink: ink!, a: 0.15 }, { d: 'M0-3C-6-13-14-12-13-7C-12-3-5-1 0-1C5-1 12-3 13-7C14-12 6-13 0-3Z', ink: core!, a: 0.45 }, { d: 'M0-4C4-4 5 2 4 7C3 11-3 11-4 7C-5 2-4-4 0-4Z', ink: core! }],
];

const tassel = 'M0 16V23M-3 17L-4 22M3 17L4 22';
const LANTERNS = [
    ([ink, dark, light, wood]: string[]): Shape => [
        { d: 'M-17-2C-17-12-10-17 0-17C10-17 17-12 17-2C17 8 10 13 0 13C-10 13-17 8-17-2Z', ink: ink! },
        { d: 'M-7-2C-7-11-4-16 0-16C4-16 7-11 7-2C7 7 4 12 0 12C-4 12-7 7-7-2Z', ink: light! },
        { d: 'M-7-16C-13-9-13 5-7 12M7-16C13-9 13 5 7 12M0-17V13', ink: dark!, width: 1.5 },
        { d: 'M-6-20H6V-16H-6ZM-6 12H6V16H-6Z', ink: wood! },
        { d: tassel, ink: wood!, width: 1.6 },
    ],
    ([ink, dark, light, wood]: string[]): Shape => [
        { d: 'M-10-16C-13-9-13 6-10 13H10C13 6 13-9 10-16Z', ink: ink! },
        { d: 'M-5-16C-6-9-6 6-5 13H5C6 6 6-9 5-16Z', ink: light! },
        { d: 'M-12-9H12M-12-2H12M-12 6H12', ink: dark!, width: 1.4 },
        { d: 'M-8-20H8V-16H-8ZM-8 13H8V16H-8Z', ink: wood! },
        { d: tassel, ink: wood!, width: 1.6 },
    ],
    ([ink, dark, light, wood]: string[]): Shape => [
        { d: 'M-15-12C-14-21 14-21 15-12L10 14H-10Z', ink: ink! },
        { d: 'M-11 2C-6-5 6-5 11 2L10 14H-10Z', ink: light! },
        { d: 'M-5-18L-3 14M5-18L3 14', ink: dark!, width: 1.4 },
        { d: 'M-10 13H10V16H-10Z', ink: wood! },
    ],
    ([ink, dark, light, wood]: string[]): Shape => [
        { d: 'M-8-17H8L17-3L8 13H-8L-17-3Z', ink: ink! },
        { d: 'M-8-17H8L6-3L8 13H-8L-6-3Z', ink: light! },
        { d: 'M-8-17L-6-3L-8 13M8-17L6-3L8 13', ink: dark!, width: 1.4 },
        { d: 'M-7-20H7V-17H-7ZM-7 13H7V16H-7Z', ink: wood! },
        { d: tassel, ink: wood!, width: 1.6 },
    ],
];

const CONFETTI = (ink: string): Shape[] => [
    [{ d: 'M-6-17C-6-19-4-20-2-19L5-17C7-16 7-15 7-13V15C7 17 5 19 3 18L-4 16C-6 15-6 14-6 12Z', ink }],
    [{ d: 'M-20 6C-15-10-9-10-5 0C-1 10 4 10 8 0C11-8 16-9 20-3', ink, width: 6 }],
    [{ d: 'M-2-15C0-18 3-17 4-14L15 9C16 12 14 15 11 14L-13 12C-16 12-17 9-15 6Z', ink }],
    [{ d: 'M-15 8C-17-9 13-15 16 4', ink, width: 7 }],
    [{ d: 'M-14-5C-8-13 9-13 14-4C17 5 5 13-4 11C-13 10-18 2-14-5Z', ink }],
];

/** Every drawing of an effect in all its colours, for a dark page and for a light one. */
export function drawings(effect: Effect, dark: boolean): Shape[] {
    switch (effect) {
        case 'snow':
            return dark ? [...flakes('#f3f8fd'), ...flakes('#cfe0f0')] : [...flakes('#8fb1cf'), ...flakes('#a9c4dc')];
        case 'leaves':
            return [['#d9752b', '#a34a17'], ['#e2a33a', '#ad701a'], ['#b8452f', '#7e2a1f'], ['#9a9440', '#676325'], ['#c98a4b', '#8d5a2b']].flatMap((inks) => LEAVES.map((draw) => draw(inks)));
        case 'blossom':
            return (dark ? [['#fbdbe4', '#f2b3c6', '#d9647f'], ['#f6c0d0', '#e993ae', '#fff1c4'], ['#fff3f3', '#f5cfd7', '#e0899c']] : [['#f2a9bf', '#de7f9c', '#b8486a'], ['#eb8fac', '#d0668a', '#fff1c4'], ['#f7c3d0', '#e596ad', '#c55d7c']]).flatMap(BLOSSOM);
        case 'rain':
            return BEADS(dark ? ['#a9c3d4', '#0b151d', '#d3e4ef', '#cfe0ec'] : ['#7f9fb4', '#40617a', '#ffffff', '#4e6f87']);
        case 'fireflies':
            return (dark ? [['#f4e27a', '#fff6bf'], ['#c9e36a', '#f2fbc0'], ['#f6c765', '#ffeebd']] : [['#d99a1c', '#b97a0a'], ['#8fa52a', '#6d8213'], ['#dd8526', '#b9630f']]).flatMap(GLOW);
        case 'lanterns':
            return [['#d8492f', '#9f2d1b', '#f9b25c', '#94613f'], ['#e39a2f', '#a9661a', '#fde08c', '#94613f'], ['#2f8f8a', '#1d615f', '#a9e0c4', '#8a7057'], ['#8c5aa8', '#5e3a76', '#e6b9dc', '#8a7057']].flatMap((inks) => LANTERNS.map((draw) => draw(inks)));
        case 'confetti':
            return ['#ef6a5b', '#f3b63f', '#4fb58d', '#4e9be0', '#b57be0'].flatMap(CONFETTI);
        default:
            return [];
    }
}

/** Fireworks are lines of light, not pictures. */
export const sparks = (dark: boolean) => (dark ? ['#ffd166', '#ff8f6b', '#7fd6ff', '#b8f28a', '#f3a6ff', '#fff2cf'] : ['#d98a00', '#d9472b', '#1f7fc4', '#4b9a2a', '#a545c4', '#c26a12']);

/** The pennants: one piece, 192 wide and 20 high, that joins itself. Lights and garland are hung for each page anew, see bows.ts. */
export const PENNANTS: Shape[] = [
        [
            { d: 'M0 2C32 6 64 6 96 3C128 6 160 6 192 2', ink: '#7f8b99', width: 1.4 },
            { d: 'M5 3.5L25 5C26 5 26.5 6 26 7L17 17C16 18 15 18 14.5 17L4 5C3.5 4 4 3.5 5 3.5Z', ink: '#ef7a5f' },
            { d: 'M37 5.5L57 5.5C58 5.5 58.5 6.5 58 7.5L49 18C48 19 47 19 46.5 18L36 7C35.5 6 36 5.5 37 5.5Z', ink: '#f3bd4d' },
            { d: 'M69 5L89 4C90 4 90.5 5 90 6L81 17C80 18 79 18 78.5 17L68 6.5C67.5 5.5 68 5 69 5Z', ink: '#5bb893' },
            { d: 'M101 4L121 5C122 5 122.5 6 122 7L113 17C112 18 111 18 110.5 17L100 5.5C99.5 4.5 100 4 101 4Z', ink: '#5b9fe0' },
            { d: 'M133 5.5L153 5.5C154 5.5 154.5 6.5 154 7.5L145 18C144 19 143 19 142.5 18L132 7C131.5 6 132 5.5 133 5.5Z', ink: '#b987e2' },
            { d: 'M165 5L185 3.5C186 3.5 186.5 4.5 186 5.5L177 17C176 18 175 18 174.5 17L164 6.5C163.5 5.5 164 5 165 5Z', ink: '#f09a5a' },
        ],
];

/** Snow along the upper edge of a box: one piece, 240 wide and 10 high. */
export const cap = (dark: boolean): Shape => [
    { d: 'M0 0H240V4.5C230 4 226 5 219 5.5C211 6 212 9.5 203 9.5C195 9.5 197 5.5 188 5C176 4.5 170 4 160 5C152 6 153 8 146 8C139 8 140 6 133 5.5C120 5 112 4 101 4.5C92 5 95 10 84 10C73 10 75 5.5 66 5C56 4.5 52 5 46 6C40 7 40 8.5 34 8.5C27 8.5 28 6 21 5.5C13 5 8 5 0 4.5Z', ink: dark ? '#b3cbe0' : '#9fbdd6' },
    { d: 'M0 0H240V3C230 2.5 226 3.5 219 4C211 4.5 212 7.5 203 7.5C195 7.5 197 4 188 3.5C176 3 170 2.5 160 3.5C152 4.5 153 6 146 6C139 6 140 4.5 133 4C120 3.5 112 2.5 101 3C92 3.5 95 8 84 8C73 8 75 4 66 3.5C56 3 52 3.5 46 4.5C40 5.5 40 6.5 34 6.5C27 6.5 28 4.5 21 4C13 3.5 8 3.5 0 3Z', ink: dark ? '#f1f6fb' : '#cfe0ee' },
];

/** Puts a drawing on a canvas, whose place and scale are set already. */
export function brush(paper: CanvasRenderingContext2D, shape: Shape) {
    paper.lineCap = paper.lineJoin = 'round';
    for (const { d, ink, width, a = 1 } of shape) {
        const path = new Path2D(d);
        paper.globalAlpha = a;
        if (width) {
            paper.strokeStyle = ink;
            paper.lineWidth = width;
            paper.stroke(path);
        } else {
            paper.fillStyle = ink;
            paper.fill(path);
        }
    }
}

/** The same drawing as text, for the page of the owner and for the style sheet. */
export const svg = (shape: Shape, box = '-24 -24 48 48') =>
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${box}'>${shape
        .map(({ d, ink, width, a }) => `<path d='${d}' ${width ? `fill='none' stroke='${ink}' stroke-width='${width}' stroke-linecap='round' stroke-linejoin='round'` : `fill='${ink}'`}${a ? ` opacity='${a}'` : ''}/>`)
        .join('')}</svg>`;
export const picture = (shape: Shape, box?: string) => `url("data:image/svg+xml,${svg(shape, box).replace(/[#%<>"]/g, encodeURIComponent)}")`;
