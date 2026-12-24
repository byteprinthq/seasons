// Small helpers that write paths, for drawings that are made of circles, stars and petals.
import type { Layer, Shape } from './shapes';

const { sin, cos, PI } = Math;
export const n = (value: number) => Math.round(value * 100) / 100;
/** A point so far from a middle; the angle counts from the top, clockwise. */
export const to = (angle: number, far: number, x = 0, y = 0) => `${n(x + sin(angle) * far)} ${n(y - cos(angle) * far)}`;
export const oval = (x: number, y: number, rx: number, ry = rx) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0Z`;
export const each = (count: number, draw: (angle: number, i: number) => string) => Array.from({ length: count }, (_, i) => draw((i * 2 * PI) / count, i)).join('');
export const star = (x: number, y: number, points: number, far: number, near: number, turn = 0) =>
    `M${Array.from({ length: points * 2 }, (_, i) => to(turn + (i * PI) / points, i % 2 ? near : far, x, y)).join('L')}Z`;
/** Round petals about a middle. */
export const petals = (x: number, y: number, count: number, far: number, wide: number, turn = 0, near = 0) =>
    each(count, (a) => `M${to(a + turn, near, x, y)}C${to(a + turn - wide, far * 0.55, x, y)} ${to(a + turn - wide * 0.9, far, x, y)} ${to(a + turn, far, x, y)}C${to(a + turn + wide * 0.9, far, x, y)} ${to(a + turn + wide, far * 0.55, x, y)} ${to(a + turn, near, x, y)}Z`);
/** The moon in its first days: a disc without the part that another disc covers. "open" is how far that one stands aside. */
export const crescent = (x: number, y: number, r: number, inner: number, open: number, turn = 0) => {
    // Where the two circles meet.
    const along = (r * r - inner * inner + open * open) / (2 * open);
    const across = Math.sqrt(r * r - along * along);
    const at = (px: number, py: number) => `${n(x + px * cos(turn) - py * sin(turn))} ${n(y + px * sin(turn) + py * cos(turn))}`;
    return `M${at(along, -across)}A${r} ${r} 0 1 0 ${at(along, across)}A${inner} ${inner} 0 1 1 ${at(along, -across)}Z`;
};
/** The same drawing somewhere else and in another size. Only for paths written by these helpers or with absolute letters M L C Q Z and with relative ones. */
export const moved = (shape: Shape, x: number, y: number, size = 1): Shape => shape.map((layer) => ({ ...layer, d: shift(layer.d, x, y, size), ...(layer.width ? { width: layer.width * size } : {}) }));
function shift(d: string, x: number, y: number, size: number) {
    return d.replace(/([a-zA-Z])([^a-zA-Z]*)/g, (_, letter: string, rest: string) => {
        const numbers = rest.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
        const relative = letter === letter.toLowerCase();
        if (letter === 'H') return `H${n(numbers[0]! * size + x)}`;
        if (letter === 'V') return `V${n(numbers[0]! * size + y)}`;
        if (letter.toLowerCase() === 'a') return letter + numbers.map((v, i) => { const k = i % 7; return k < 2 ? n(v * size) : k < 5 ? v : n(v * size + (relative ? 0 : k === 5 ? x : y)); }).join(' ');
        return letter + numbers.map((v, i) => n(v * size + (relative ? 0 : i % 2 ? y : x))).join(' ');
    });
}

/** The ring by which something hangs, and the small cap under it. */
export const ring = (ink: string): Layer => ({ d: 'M0 1.5C3 1.5 4.6 3.6 4.6 6C4.6 8.4 3 10.4 0 10.4C-3 10.4-4.6 8.4-4.6 6C-4.6 3.6-3 1.5 0 1.5Z', ink, width: 1.8 });
/** A tassel of threads from a knot down. */
export const tassel = (x: number, y: number, long: number, wide: number, ink: string, deep: string, band: string): Shape => [
    { d: `M${n(x - wide * 0.42)} ${n(y + long * 0.22)}C${n(x - wide * 0.6)} ${n(y + long * 0.5)} ${n(x - wide)} ${n(y + long * 0.8)} ${n(x - wide)} ${n(y + long)}H${n(x + wide)}C${n(x + wide)} ${n(y + long * 0.8)} ${n(x + wide * 0.6)} ${n(y + long * 0.5)} ${n(x + wide * 0.42)} ${n(y + long * 0.22)}Z`, ink },
    { d: [-0.5, 0, 0.5].map((k) => `M${n(x + wide * k * 0.6)} ${n(y + long * 0.36)}L${n(x + wide * k * 1.1)} ${n(y + long - 1)}`).join(''), ink: deep, width: 0.9 },
    { d: oval(x, y + long * 0.13, wide * 0.55, long * 0.14), ink },
    { d: `M${n(x - wide * 0.5)} ${n(y + long * 0.25)}H${n(x + wide * 0.5)}`, ink: band, width: 1.8 },
];
