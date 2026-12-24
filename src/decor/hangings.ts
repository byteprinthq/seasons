// What hangs from the top of the page, each drawn for its own celebration. A drawing stands around x = 0 and goes down from its ring at y = 0.
import { crescent, each, moved, n, oval, petals, ring, star, tassel, to } from './draw';
import { lanterns } from './fanous';
import * as pieces from './pieces';
import type { Shape } from './shapes';

export interface Ornament {
    body: Shape;
    /** The part that breathes: glass with a light behind it. */
    light?: Shape;
    tall: number;
    wide: number;
    thread: 'chain' | 'cord';
    /** The colour of a cord. */
    cord?: string;
}
const { PI } = Math;
const cord = (body: Shape, tall: number, wide: number, ink: string, light?: Shape): Ornament => ({ body, tall, wide, thread: 'cord', cord: ink, ...(light ? { light } : {}) });
const chain = (body: Shape, tall: number, wide: number, light?: Shape): Ornament => ({ body, tall, wide, thread: 'chain', ...(light ? { light } : {}) });
const brass = (dark: boolean) => (dark ? { metal: '#c2944a', deep: '#5d4322', shine: '#ecc877' } : { metal: '#a97a30', deep: '#5a3f1c', shine: '#d6a94f' });

// Ramadan: lanterns, and between them a crescent from whose tip a star hangs.
const moonAndStar = (dark: boolean): Ornament => {
    const m = brass(dark);
    return chain([
        ring(m.metal),
        { d: 'M0 10V15', ink: m.metal, width: 1.8 },
        { d: crescent(-1, 44, 29, 24, 12, -0.5), ink: m.metal },
        { d: crescent(-3.2, 45.4, 25.4, 23.6, 6.6, -0.5), ink: m.shine },
        { d: 'M9 24V37', ink: m.metal, width: 1 },
        { d: star(9, 46.5, 5, 9.5, 4.2), ink: m.shine },
        { d: `M9 46.5L${to(0, 9.5, 9, 46.5)}L${to(PI / 5, 4.2, 9, 46.5)}ZM9 46.5L${to(PI * 0.4, 9.5, 9, 46.5)}L${to(PI * 0.6, 4.2, 9, 46.5)}ZM9 46.5L${to(PI * 0.8, 9.5, 9, 46.5)}L${to(PI, 4.2, 9, 46.5)}ZM9 46.5L${to(PI * 1.2, 9.5, 9, 46.5)}L${to(PI * 1.4, 4.2, 9, 46.5)}ZM9 46.5L${to(PI * 1.6, 9.5, 9, 46.5)}L${to(PI * 1.8, 4.2, 9, 46.5)}Z`, ink: m.metal },
    ], 76, 64);
};
export const ramadan = (dark: boolean): Ornament[] => {
    const lights = lanterns(dark).map(({ metal, glass }) => chain(metal, 112, 64, glass));
    return [lights[0]!, moonAndStar(dark), lights[1]!, lights[2]!, lights[3]!, moonAndStar(dark), lights[4]!, lights[5]!, lights[6]!];
};

// Eid al-Fitr: presents, sweets and biscuits on satin ribbons, as they are hung up for children.
const treat = (piece: Shape, silk: string, deep: string, size: number, down: number, tall: number, wide: number): Ornament => cord([
    { d: `M0 0V${down}`, ink: silk, width: 2.6 },
    ...moved(piece, 0, down + 18 * size, size),
    { d: `M0 ${down}C-6 ${down - 9}-17 ${down - 8}-16 ${down - 2}C-15 ${down + 4}-6 ${down + 3} 0 ${down}ZM0 ${down}C6 ${down - 9} 17 ${down - 8} 16 ${down - 2}C15 ${down + 4} 6 ${down + 3} 0 ${down}Z`, ink: silk },
    { d: `M0 ${down}L-7 ${down + 11}M0 ${down}L7 ${down + 11}`, ink: silk, width: 2.8 }, { d: oval(0, down, 3), ink: deep },
], tall, wide, silk);
export const fitr = (): Ornament[] => {
    const [pink, biscuit, , , , violet, amber, , , , , teal, , , blue] = pieces.fitr(true);
    return [treat(violet!, '#f5cf68', '#c2922a', 1.25, 12, 66, 56), treat(pink!, '#2ba695', '#166b5f', 1.35, 14, 62, 62), treat(biscuit!, '#d8487f', '#94254f', 1.3, 12, 68, 54), treat(teal!, '#f7a8c4', '#c95c85', 1.25, 12, 66, 56), treat(amber!, '#7a4fb0', '#4c2c78', 1.35, 14, 62, 62), treat(blue!, '#f0b63e', '#b3801a', 1.35, 14, 62, 62)];
};

// Eid al-Adha: medallions of eight points as in tiles and woodwork, inlaid, each with a tassel.
const medallion = (dark: boolean, field: string, inlay: string, silk: string, deep: string): Ornament => {
    const m = brass(dark);
    const y = 43;
    return cord([
        ring(m.metal),
        { d: star(0, y, 8, 32, 24.5), ink: m.metal },
        { d: star(0, y, 8, 28.4, 21.7), ink: field },
        // Lines that run on from point to point, as in inlaid wood.
        { d: `M${[0, 3, 6, 1, 4, 7, 2, 5].map((k) => to((k * PI) / 4, 26, 0, y)).join('L')}Z`, ink: inlay, width: 1.7 },
        { d: star(0, y, 8, 11.5, 8), ink: m.deep },
        { d: petals(0, y, 8, 9.4, 0.36, PI / 8, 2), ink: inlay },
        { d: oval(0, y, 2.4), ink: m.shine },
        { d: each(8, (a) => oval(Math.sin(a) * 23.4, y - Math.cos(a) * 23.4, 1.3)), ink: m.shine },
        { d: `M0 ${y + 31}V${y + 37}`, ink: m.metal, width: 1.8 },
        ...tassel(0, y + 36, 32, 6.5, silk, deep, m.shine),
    ], 114, 68, m.metal);
};
export const adha = (dark: boolean): Ornament[] => [
    medallion(dark, '#1f6253', '#e9dcbd', '#2c7a68', '#174a3f'),
    medallion(dark, '#7d3b32', '#ecd9b0', '#9a4a3e', '#5f2a23'),
    medallion(dark, '#e2d3b0', '#8a5a34', '#c9ab6e', '#94743c'),
];

// The Islamic new year: the first thin moon and stars, in silver.
const silver = (dark: boolean) => (dark ? { body: '#b9c7da', shine: '#eef4fb', deep: '#6f819c' } : { body: '#7488a8', shine: '#a9b9d2', deep: '#4d607f' });
export const hijri = (dark: boolean): Ornament[] => {
    const s = silver(dark);
    const small = (points: number, far: number): Ornament => cord([
        { d: star(0, 6 + far, points, far, far * 0.42), ink: s.body },
        { d: each(points, (a) => `M0 ${6 + far}L${to(a, far, 0, 6 + far)}L${to(a + PI / points, far * 0.42, 0, 6 + far)}Z`), ink: s.shine },
    ], far * 2 + 10, far * 2 + 6, s.deep);
    const moon = cord([
        { d: crescent(0, 40, 34, 31, 9, -0.55), ink: s.body },
        { d: crescent(-1.6, 40.8, 31.4, 30.4, 4.4, -0.55), ink: s.shine },
    ], 78, 76, s.deep);
    return [small(5, 11), moon, small(5, 7), small(6, 9), moon, small(5, 13), small(6, 6)];
};

// Mawlid: lamps of blown glass with a wide mouth, on three chains, as they hang in old houses.
const lamp = (dark: boolean, glass: string, deep: string, line: string, warm: string): Ornament => {
    const m = brass(dark);
    return chain([
        ring(m.metal),
        { d: 'M0 10L-19 41M0 10L19 41M0 10V44', ink: m.metal, width: 1.2 },
        { d: 'M-9 92H9L13 101H-13Z', ink: m.metal },
        { d: 'M-14 101H14V103.6H-14Z', ink: m.deep },
    ], 106, 60, [
        { d: 'M-22 38H22C20 47 14 53 11.5 57C22 60 26.5 67 26 75C25.4 84 17 90 9 92.6H-9C-17 90-25.4 84-26 75C-26.5 67-22 60-11.5 57C-14 53-20 47-22 38Z', ink: glass },
        { d: 'M4 38H22C20 47 14 53 11.5 57C22 60 26.5 67 26 75C25.4 84 17 90 9 92.6H4C14 86 17 80 17 73C17 65 12 60 5 57C9 51 7 44 4 38Z', ink: deep, a: 0.5 },
        { d: 'M0 62C5 69 7.4 74 7 80C6.6 86 3.6 89 0 90C-3.6 89-6.6 86-7 80C-7.4 74-5 69 0 62Z', ink: warm },
        { d: 'M-22 38H22M-19.6 43.4H19.6M-11.5 57H11.5M-25 69.6Q0 76 25 69.6', ink: line, width: 1.7 },
        { d: [-18, -9, 9, 18].map((x) => petals(x, 80 - Math.abs(x) * 0.12, 5, 3.8, 0.55)).join(''), ink: line },
    ]);
};
export const mawlid = (dark: boolean): Ornament[] => [lamp(dark, '#3f9c6c', '#1f6a48', '#f3e3ad', '#fff2bd'), lamp(dark, '#e9eee2', '#a9bda6', '#4f9b6a', '#ffe08a'), lamp(dark, '#56b5a0', '#2a7a6b', '#f7ecc4', '#fff2bd')];

// Advent: stars of straw, stars folded from red paper, slices of dried orange.
const straw = (count: number, far: number): Ornament => cord([
    { d: each(count, (a) => `M0 ${far + 4}L${to(a - 0.045, far, 0, far + 4)}L${to(a + 0.045, far, 0, far + 4)}Z`), ink: '#e3b765', width: 1.6 },
    { d: each(count, (a) => `M${to(a, 3, 0, far + 4)}L${to(a, far - 1, 0, far + 4)}`), ink: '#f6dfa2', width: 1.1 },
    { d: each(count, (a) => `M${to(a, far * 0.7, 0, far + 4)}L${to(a + PI / count, far * 0.52, 0, far + 4)}L${to(a + (2 * PI) / count, far * 0.7, 0, far + 4)}`), ink: '#c88f3c', width: 1.3 },
    { d: oval(0, far + 4, far * 0.17), ink: '#c0392f' },
], far * 2 + 8, far * 2 + 8, '#c0392f');
const paperStar: Ornament = cord([
    { d: star(0, 36, 10, 31, 15), ink: '#b7332d' },
    { d: each(10, (a) => `M0 36L${to(a, 31, 0, 36)}L${to(a + PI / 10, 15, 0, 36)}Z`), ink: '#dc5146' },
    { d: each(5, (a) => `M0 36L${to(a + PI / 10, 15, 0, 36)}L${to(a, 9, 0, 36)}Z`), ink: '#f0897a' },
], 70, 66, '#8d9aa5');
const orange: Ornament = cord([
    { d: oval(0, 26, 20), ink: '#c0621b' },
    { d: oval(0, 26, 17.6), ink: '#f3d9a4' },
    { d: each(9, (a) => `M${to(a, 3, 0, 26)}L${to(a - 0.27, 14.4, 0, 26)}Q${to(a, 17.6, 0, 26)} ${to(a + 0.27, 14.4, 0, 26)}Z`), ink: '#ec8f2c', width: 1.2 },
    { d: each(9, (a) => `M${to(a, 3, 0, 26)}L${to(a - 0.27, 14.4, 0, 26)}Q${to(a, 17.6, 0, 26)} ${to(a + 0.27, 14.4, 0, 26)}Z`), ink: '#ec8f2c' },
    { d: each(9, (a) => `M${to(a - 0.06, 8, 0, 26)}L${to(a - 0.08, 12.6, 0, 26)}`), ink: '#ffc873', width: 1.5 },
], 50, 44, '#a8814e');
export const advent = (): Ornament[] => [straw(12, 27), orange, paperStar, straw(16, 20), paperStar, orange, straw(12, 22)];

// Saint Nicholas: a felt boot with a white cuff, filled.
const boot = (ink: string, deep: string): Ornament => cord([
    { d: 'M8 18Q14 6 6 4Q0 3 1 12', ink: deep, width: 2.2 },
    // What looks out of it: a gingerbread star, a twig, an apple.
    { d: star(-9, 17, 5, 10.5, 6, -0.25), ink: '#b9753a', width: 3 },
    { d: star(-9, 17, 5, 10.5, 6, -0.25), ink: '#b9753a' },
    { d: star(-9, 17, 5, 7, 4, -0.25), ink: '#fbeed6', width: 1.2 },
    { d: 'M5 24L13 6M9 15L17 12M8 18L2 11M11 10L17 6', ink: '#3f8a55', width: 2.4 },
    { d: oval(4, 21, 7), ink: '#d8463b' }, { d: 'M1 18Q3 15.6 5 16', ink: '#f79a8b', width: 1.6 },
    { d: 'M-15 32H15V56C17 62 30 63 34 71C36 76 34 80 29 80H-9C-14 80-16 77-16 72Z', ink },
    { d: 'M6 80H29C34 80 36 76 34 71C32.4 67.6 29 65.6 25.4 64C27 71 20 76 6 76Z', ink: deep },
    { d: 'M-15 66Q-6 65-3 80H-9C-14 80-16 77-16 72Z', ink: deep, a: 0.65 },
    { d: 'M-17 23C-19 23-19.4 25-19.4 29C-19.4 34-19 37-17 37H17C19 37 19.4 34 19.4 29C19.4 25 19 23 17 23Z', ink: '#f7f3ea' },
    { d: 'M-13 32Q-9 28-5 32T3 32T11 32', ink: '#d9d2c2', width: 1.5 },
    { d: petals(3, 50, 6, 5.4, 0.4), ink: '#f7f3ea' },
], 84, 74, '#a8814e');
export const nicholas = (): Ornament[] => [boot('#c33b34', '#8f2824'), boot('#35735a', '#21503e'), boot('#c33b34', '#8f2824')];

// Christmas: glass balls, each painted in its own way, and drops of glass.
const cap = '#d8b25a';
const ball = (ink: string, deep: string, light: string, paint: Shape): Ornament => cord([
    { ...ring(cap), width: 1.5 },
    { d: 'M-5.5 10H5.5L6.5 16H-6.5Z', ink: cap }, { d: 'M-2.2 10.4V15.6M2.2 10.4V15.6', ink: '#a8823a', width: 0.9 },
    { d: oval(0, 39, 24), ink },
    { d: 'M14 19.5C27 28 28 50 14 58.5C6 64-6 64-13 59C6 58 20 46 14 19.5Z', ink: deep, a: 0.6 },
    ...paint,
    { d: 'M-16 34Q-15 24-6.5 20.6', ink: light, width: 2.8 },
], 66, 54, '#c9a24b');
const wave = (y: number, ink: string, width = 2) => ({ d: `M-23 ${y}Q-17 ${y - 6}-11.5 ${y}T0 ${y}T11.5 ${y}T23 ${y}`, ink, width });
const drop = (ink: string, deep: string, light: string): Ornament => cord([
    { ...ring(cap), width: 1.5 },
    { d: 'M-4.5 10H4.5L5.5 15.5H-5.5Z', ink: cap },
    { d: 'M0 15C10 20 17 29 17 40C17 54 8 66 0 88C-8 66-17 54-17 40C-17 29-10 20 0 15Z', ink },
    { d: 'M4 17C12 22 17 30 17 40C17 54 8 66 0 88C5 62 12 44 4 17Z', ink: deep, a: 0.6 },
    { d: 'M-16.6 36Q0 45 16.6 36M-16 47Q0 56 16 47', ink: '#f3dc9a', width: 2 },
    { d: star(0, 45.6, 6, 5.4, 2.6), ink: '#fff5d4' },
    { d: 'M-10.6 33Q-9.6 26-4.4 22', ink: light, width: 2.4 },
], 90, 40, '#c9a24b');
export const christmas = (): Ornament[] => [
    ball('#c4372f', '#7f1f1c', '#f59c8e', [wave(33, '#f6dc9b'), wave(46, '#f6dc9b'), { d: [-15, -5, 5, 15].map((x) => oval(x, 39.6, 1.7)).join(''), ink: '#fff5da' }]),
    drop('#2f7a5b', '#1a4e39', '#9bd5b7'),
    ball('#dcaa45', '#9c7122', '#fdeab4', [{ d: each(12, (a) => `M${to(a, 6, 0, 40)}L${to(a, 15.5, 0, 40)}`), ink: '#fff6d8', width: 1.8 }, { d: oval(0, 40, 3), ink: '#c4372f' }]),
    ball('#3d6fa8', '#234569', '#a8cdf0', [{ d: each(6, (a) => `M0 40L${to(a, 13, 0, 40)}M${to(a - 0.42, 11, 0, 40)}L${to(a, 7, 0, 40)}L${to(a + 0.42, 11, 0, 40)}`), ink: '#f1f7fd', width: 1.8 }]),
    drop('#c4372f', '#7f1f1c', '#f59c8e'),
    ball('#f0ece1', '#b9b2a0', '#ffffff', [{ d: 'M-14 47C-6 45 6 38 13 28M-7 44L-10 37M-1 41L-3 33M5 36.6L4 29M-4 43L1 48M2 39L8 43M7.6 34L14 37', ink: '#3f8a5e', width: 2 }, { d: oval(-12, 40, 2.3) + oval(3, 51, 2.3) + oval(-1.4, 29.6, 2.3), ink: '#c4372f' }]),
];

// Epiphany: a star that travels, and three crowns.
// Four points and no ball in the middle: nothing on them may be read as a cross.
const crown = (ink: string, deep: string, shine: string, stones: [string, string], form: 0 | 1 | 2): Ornament => {
    const tops = [
        'M-25 26L-15 38L-9 20L0 36L9 20L15 38L25 26L21 58H-21Z',
        'M-24 29C-20 39-12 38-8.6 20C-5 36 5 36 8.6 20C12 38 20 39 24 29L21 58H-21Z',
        'M-22 58L-25 33Q-18 41-14.4 31Q-9 24-5.6 31Q0 40 5.6 31Q9 24 14.4 31Q18 41 25 33L22 58Z',
    ];
    const pearls = [[[-25, 25], [-9, 19], [9, 19], [25, 25]], [[-24, 27.6], [-8.6, 18.6], [8.6, 18.6], [24, 27.6]], [[-25, 31.6], [-10, 25], [10, 25], [25, 31.6]]][form]!;
    return cord([
        { d: 'M0 0V8M-21 50L0 8L21 50', ink: deep, width: 0.9 },
        { d: 'M-20 46Q0 38 20 46L20.6 54H-20.6Z', ink: deep },
        { d: tops[form]!, ink },
        { d: 'M-21.6 54Q0 61 21.6 54L21 63Q0 70-21 63Z', ink: shine },
        { d: [-12, 0, 12].map((x, i) => oval(x, 61.6 - Math.abs(x) * 0.12, i === 1 ? 3.2 : 2.4, 2.6)).join(''), ink: stones[0] },
        { d: [-9, 9].map((x) => `M${x} 41L${x + 3} 45.6L${x} 50.2L${x - 3} 45.6Z`).join('') + 'M0 42L3.6 47.4L0 52.8L-3.6 47.4Z', ink: stones[1] },
        { d: pearls.map(([x, y]) => oval(x!, y!, 2.7)).join(''), ink: shine },
    ], 72, 60, '#b48d43');
};
export const epiphany = (dark: boolean): Ornament[] => {
    const m = brass(dark);
    const comet: Ornament = cord([
        { d: 'M4 38C22 46 38 60 50 84C34 72 16 62-6 56ZM8 34C28 38 46 48 62 66C42 58 24 52 4 50Z', ink: m.metal, a: 0.75 },
        { d: 'M4 40C22 50 34 62 43 78C30 68 14 60-2 55Z', ink: m.shine },
        { d: star(0, 34, 7, 31, 11.5), ink: m.metal },
        { d: each(7, (a) => `M0 34L${to(a, 31, 0, 34)}L${to(a + PI / 7, 11.5, 0, 34)}Z`), ink: m.shine },
        { d: star(0, 34, 7, 9, 5, PI / 7), ink: '#fff3c9' },
    ], 88, 130, '#b48d43');
    return [crown('#dba63c', '#96691d', '#f5d57f', ['#b8322f', '#3f6fae'], 0), comet, crown('#d2954a', '#8c5a22', '#f1c98a', ['#2f8a66', '#a33b52'], 1), crown('#cdb06a', '#87703a', '#f2e0a8', ['#4a66a8', '#8a4a96'], 2)];
};

// Orthodox Christmas: pine cones, gilded walnuts and white balls painted in blue.
const cone: Ornament = cord([
    { d: 'M0 4V16', ink: '#6d4a2a', width: 2 },
    { d: 'M-3 12C-14 8-20 10-26 6M3 12C14 8 20 10 26 6M-3 13C-12 16-17 20-24 20M3 13C12 16 17 20 24 20', ink: '#3f7d58', width: 2.6 },
    { d: 'M0 14C12 15 19 27 17.6 41C16.4 54 8 66 0 69C-8 66-16.4 54-17.6 41C-19 27-12 15 0 14Z', ink: '#74492a' },
    { d: [[20, [-6, 6]], [28, [-11, 0, 11]], [36.6, [-13, -4.6, 4.6, 13]], [45, [-11.6, 0, 11.6]], [53, [-7, 7]], [60, [0]]].map(([y, xs]) => (xs as number[]).map((x) => `M${n(x - 6)} ${y}Q${x} ${(y as number) + 9} ${n(x + 6)} ${y}Q${x} ${(y as number) - 4} ${n(x - 6)} ${y}Z`).join('')).join(''), ink: '#b27f4c' },
    { d: [[21.4, [-6, 6]], [29.4, [-11, 0, 11]], [38, [-13, -4.6, 4.6, 13]], [46.4, [-11.6, 0, 11.6]], [54.4, [-7, 7]]].map(([y, xs]) => (xs as number[]).map((x) => `M${n(x - 3)} ${y}Q${x} ${(y as number) + 3} ${n(x + 3)} ${y}`).join('')).join(''), ink: '#f1e5cf', width: 1.7 },
], 72, 58, '#4a78b0');
const nut: Ornament = cord([
    { d: 'M-8 12C-12 3-2 1 0 10C2 1 12 3 8 12', ink: '#4a78b0', width: 2.4 },
    { d: 'M0 11C13 11 18 21 17 31C16 42 8 49 0 50C-8 49-16 42-17 31C-18 21-13 11 0 11Z', ink: '#c9973f' },
    { d: 'M0 11C13 11 18 21 17 31C16 42 8 49 0 50C6 40 7 22 0 11Z', ink: '#96691f', a: 0.55 },
    { d: 'M0 12V49M-6.4 15C-12 22-8 26-12 31C-9 35-11 40-7 45M6.4 15C12 22 8 26 12 31C9 35 11 40 7 45M-5 24Q-2 28-5 33M5 24Q2 28 5 33', ink: '#f3d68b', width: 1.6 },
], 54, 42, '#4a78b0');
const painted = (second: boolean): Ornament => cord([
    { ...ring('#a9b6c4'), width: 1.5 }, { d: 'M-5.5 10H5.5L6.5 16H-6.5Z', ink: '#a9b6c4' },
    { d: oval(0, 40, 25), ink: '#f4f6f8' },
    { d: 'M14 19.6C28 28 29 51 14 60.4C6 66-6 66-13 61C6 60 20 47 14 19.6Z', ink: '#c3d0de', a: 0.8 },
    ...(second
        ? [{ d: petals(0, 40, 8, 13, 0.36), ink: '#2f62a8' }, { d: petals(0, 40, 8, 7, 0.36, PI / 8), ink: '#8db3e0' }, { d: oval(0, 40, 2.6), ink: '#f0c65a' }, { d: each(8, (a) => `M${to(a + 0.2, 17, 0, 40)}Q${to(a + 0.4, 21, 0, 40)} ${to(a + 0.6, 17, 0, 40)}`), ink: '#2f62a8', width: 1.7 }]
        : [{ d: 'M-20 47C-10 52 2 44 4 34C5 27 12 25 18 30', ink: '#2f62a8', width: 2.2 }, { d: petals(-8, 36, 6, 8.4, 0.46), ink: '#2f62a8' }, { d: petals(-8, 36, 6, 4.6, 0.46, 0.5), ink: '#8db3e0' }, { d: petals(10, 44, 5, 6, 0.5), ink: '#5b8bc9' }, { d: 'M4 34C-1 32-2 28 0 25C5 27 6 30 4 34ZM-10 49C-9 54-5 56-1 55C-1 51-5 48-10 49Z', ink: '#2f62a8' }]),
], 68, 56, '#4a78b0');
export const orthodoxchristmas = (): Ornament[] => [painted(false), nut, cone, painted(true), nut, cone];

// Easter: blown eggs with painted bands, on ribbons with a bow.
const EGG = 'M0 18C12 18 21 35 21 49C21 62 12 71 0 71C-12 71-21 62-21 49C-21 35-12 18 0 18Z';
const shade = 'M7 21C15 27 21 38 21 49C21 62 12 71 0 71C-4 71-8 70-11 68C6 67 18 50 7 21Z';
const bow = (ink: string, deep: string) => [
    { d: 'M0 14C-5 4-16 3-17 9C-17.6 15-8 17 0 14ZM0 14C5 4 16 3 17 9C17.6 15 8 17 0 14Z', ink },
    { d: 'M-2 14C-7 20-10 22-13 23M2 14C7 20 10 22 13 23', ink: deep, width: 2.6 },
    { d: oval(0, 14, 3.2, 3), ink: deep },
];
const egg = (ink: string, deep: string, silk: [string, string], paint: Shape): Ornament => cord([{ d: EGG, ink }, ...paint, { d: shade, ink: deep, a: 0.32 }, { d: 'M-13.6 42Q-12.6 32-6.6 26', ink: '#ffffff', width: 2.6, a: 0.75 }, ...bow(...silk)], 74, 46, silk[0]);
const band = (y: number, half: number, ink: string, width: number) => ({ d: `M${-half} ${y}Q0 ${y + 5} ${half} ${y}`, ink, width });
export const easter = (): Ornament[] => [
    egg('#f5c84f', '#a87512', ['#5a9fd0', '#3a7aa8'], [band(36, 17.6, '#ffffff', 2.4), { d: 'M-19.4 48L-15 54L-9 48.6L-3 55.6L3 55.6L9 48.6L15 54L19.4 48', ink: '#e56a54', width: 2.8 }, band(63, 14.6, '#ffffff', 2.4)]),
    egg('#8cc7e6', '#2f6f96', ['#ef8fa8', '#cc5f7e'], [{ d: petals(-7, 40, 5, 7.6, 0.52) + petals(9, 52, 5, 7, 0.52, 0.4) + petals(-7, 61, 5, 5.4, 0.52, 0.2), ink: '#ffffff' }, { d: oval(-7, 40, 2.3) + oval(9, 52, 2.1) + oval(-7, 61, 1.7), ink: '#f5b93f' }]),
    egg('#f3a5b8', '#a54564', ['#7ab86a', '#4f8c44'], [{ d: 'M-18.9 37Q0 42 18.9 37L20.8 46Q0 51-20.8 46Z', ink: '#fdf4e2' }, { d: [-14, -7, 0, 7, 14].map((x) => oval(x, 43.4 - Math.abs(x) * 0.1, 2.2)).join(''), ink: '#4f9b8a' }, band(56, 18, '#fdf4e2', 2.2), band(61, 16.6, '#fdf4e2', 2.2)]),
    egg('#a9d18a', '#4b7a34', ['#f0b23f', '#bf8320'], [{ d: 'M0 60V34M0 54C-7 53-10 48-10 43C-4 44 0 48 0 54ZM0 54C7 53 10 48 10 43C4 44 0 48 0 54Z', ink: '#3f7f4c', width: 2 }, { d: 'M-6 33C-6 26-3 24-3 24L0 28L3 24C3 24 6 26 6 33C6 38-6 38-6 33Z', ink: '#f7efdc' }, { d: [-14, 14].map((x) => oval(x, 58, 1.8) + oval(x * 1.06, 51, 1.4)).join(''), ink: '#f7efdc' }]),
    egg('#c6a7e2', '#6b4595', ['#f5c84f', '#c9971f'], [{ d: [[-9, 34], [3, 31], [11, 40], [-1, 42], [-13, 46], [8, 51], [-4, 54], [15, 57], [-12, 58], [3, 63]].map(([x, y]) => oval(x!, y!, 2.7)).join(''), ink: '#fff7e6' }]),
];

// Orthodox Easter: red eggs with patterns that were kept free with wax.
const red = (paint: Shape, ink = '#b52a28', deep = '#6d1214'): Ornament => cord([{ d: EGG, ink }, ...paint, { d: shade, ink: deep, a: 0.4 }, { d: 'M-13.6 42Q-12.6 32-6.6 26', ink: '#f49a86', width: 2.4, a: 0.8 }, { d: 'M0 4V19', ink: '#e8dcc0', width: 1.6 }, { d: 'M-5.4 19.6Q0 16 5.4 19.6Q0 23.4-5.4 19.6Z', ink: '#e9b949' }], 74, 46, '#e8dcc0');
export const orthodoxeaster = (): Ornament[] => [
    red([{ d: each(16, (a) => `M${to(a, 5, 0, 47)}L${to(a, 13.4, 0, 47)}`), ink: '#fbead0', width: 1.8 }, { d: petals(0, 47, 8, 8, 0.36), ink: '#f0bd4c' }, { d: oval(0, 47, 2.6), ink: '#6d1214' }, band(31, 14.6, '#fbead0', 1.8), band(63.4, 14.4, '#fbead0', 1.8)]),
    red([{ d: 'M-19 42L-14 36L-7 45L0 36L7 45L14 36L19 42', ink: '#fbead0', width: 1.9 }, { d: 'M-20 50L-14 43L-7 52L0 43L7 52L14 43L20 50', ink: '#f0bd4c', width: 1.9 }, { d: [-13, -4.4, 4.4, 13].map((x) => oval(x, 59, 2)).join(''), ink: '#fbead0' }, { d: [-7, 0, 7].map((x) => oval(x, 30, 1.8)).join(''), ink: '#fbead0' }]),
    red([{ d: 'M-9 66C-2 58-9 50-3 43C1 38 8 39 9 32M-6 58C2 60 8 57 10 51C3 49-3 52-6 58ZM-5.6 50C-12 49-15 45-15 39C-8 40-5 44-5.6 50ZM0 41C-6 38-7 33-5 28C0 31 2 36 0 41Z', ink: '#fbead0', width: 1.7 }, { d: oval(10, 28.6, 2.8) + oval(13.4, 41, 1.8) + oval(-14, 56, 1.8), ink: '#f0bd4c' }]),
];

// Carnival: eye masks with feathers and ribbons.
const mask = (ink: string, deep: string, trim: string, plumes: [string, string, string], silk: string): Ornament => cord([
    { d: 'M-33 46C-42 58-30 66-37 80M33 46C42 58 30 66 37 80', ink: silk, width: 3 },
    ...plumes.map((plume, i): Shape[number] => ({ d: [`M-3 36C-17 28-24 14-18 3C-7 8 1 22-3 36Z`, `M3 36C17 28 24 14 18 3C7 8-1 22 3 36Z`, `M0 36C-8 26-8 10 0 1C8 10 8 26 0 36Z`][i]!, ink: plume })),
    { d: 'M-3 34C-11 26-16 14-17.4 6M3 34C11 26 16 14 17.4 6M0 34V5', ink: '#fdf3dc', width: 1.1 },
    { d: 'M0 39C-10 31-27 31-37 39C-36 54-28 64-17 63C-8 62-5 55 0 55C5 55 8 62 17 63C28 64 36 54 37 39C27 31 10 31 0 39Z', ink },
    { d: 'M0 39C10 31 27 31 37 39C36 54 28 64 17 63C8 62 5 55 0 55Z', ink: deep, a: 0.45 },
    { d: 'M0 39C-10 31-27 31-37 39C-36 54-28 64-17 63C-8 62-5 55 0 55C5 55 8 62 17 63C28 64 36 54 37 39C27 31 10 31 0 39Z', ink: trim, width: 1.8 },
    { d: 'M-27 47C-22 41-13 41-8 48C-13 53-22 53-27 47ZM27 47C22 41 13 41 8 48C13 53 22 53 27 47Z', ink: '#20262e' },
    { d: 'M-29 46C-23 38.6-12 38.6-6 47.6M29 46C23 38.6 12 38.6 6 47.6', ink: trim, width: 1.5 },
    { d: 'M0 33.6L4.6 40L0 46.4L-4.6 40Z', ink: trim }, { d: 'M0 36.6L2.4 40L0 43.4L-2.4 40Z', ink: plumes[0] },
    { d: [-31, -24, 24, 31].map((x) => oval(x, 57 - Math.abs(Math.abs(x) - 24) * 0.7, 1.5)).join(''), ink: trim },
], 84, 84, silk);
export const carnival = (): Ornament[] => [
    mask('#7a3f9d', '#4c2468', '#f0c14f', ['#e0523f', '#2f9a86', '#f0a93a'], '#f0a93a'),
    mask('#c93a52', '#7e1f33', '#f3cd6b', ['#3f7fc4', '#f0a93a', '#7a3f9d'], '#3f7fc4'),
    mask('#21877a', '#125048', '#f3cd6b', ['#f0a93a', '#c93a52', '#f3e3c0'], '#c93a52'),
];

// Mother's Day: small bunches of flowers, hung by their stems to dry.
const tulip = (x: number, y: number, ink: string, deep: string): Shape => moved([
    { d: 'M-8-2C-9 8-6 15 0 18C6 15 9 8 8-2C2-6-2-6-8-2Z', ink },
    { d: 'M-8-2C-9 8-6 15 0 18C-3 11-4 4-2-4C-4-4-6-3-8-2ZM8-2C9 8 6 15 0 18C3 11 4 4 2-4C4-4 6-3 8-2Z', ink: deep, a: 0.6 },
], x, y);
const posy = (blooms: Shape, silk: string, deep: string, paper: string): Ornament => cord([
    { d: 'M-3 6L-12 14M0 4V14M3 6L12 13M-5 6L-6 14M5 6L6 14', ink: '#5d9a58', width: 2.2 },
    { d: 'M0 26L-19 56M0 26L-8 60M0 26L6 62M0 26L18 55', ink: '#4c8a4c', width: 2 },
    { d: 'M-4 30C-17 34-25 44-25 54C-14 53-6 44-4 30ZM4 30C17 34 25 44 25 54C14 53 6 44 4 30Z', ink: '#65a862' },
    ...blooms,
    { d: 'M-5 16H5L15 45L7 41L0 46L-7 41L-15 45Z', ink: paper },
    { d: 'M0 16H5L15 45L7 41L0 46Z', ink: '#000000', a: 0.09 },
    { d: 'M0 23C-7 15-16 16-15 22C-14 27-6 27 0 23ZM0 23C7 15 16 16 15 22C14 27 6 27 0 23Z', ink: silk }, { d: 'M-1 24L-8 36M1 24L8 36', ink: silk, width: 2.6 }, { d: oval(0, 23, 2.8), ink: deep },
], 94, 66, silk);
/** A carnation: a full head of notched petals. */
const carnation = (x: number, y: number, r: number, ink: string, deep: string, light: string): Shape => [
    { d: star(x, y, 13, r, r * 0.8), ink, width: 1.6 }, { d: star(x, y, 13, r, r * 0.8), ink },
    { d: star(x, y, 11, r * 0.72, r * 0.54, 0.2), ink: deep, a: 0.55 }, { d: star(x, y, 10, r * 0.6, r * 0.44, 0.1), ink: light },
    { d: star(x, y, 7, r * 0.34, r * 0.2, 0.3), ink: deep },
];
export const mother = (): Ornament[] => [
    posy([...carnation(-17, 60, 11, '#ec7f9b', '#c0476a', '#f8b2c3'), ...carnation(17, 59, 11, '#f7c9d3', '#dd8ea3', '#fff0f2'), ...carnation(0, 71, 12.6, '#d9486b', '#982542', '#ef7f98')], '#f3e6cf', '#d3bd95', '#cfa978'),
    posy([...tulip(-18, 54, '#f2b13c', '#cf7f1d'), ...tulip(18, 53, '#f2b13c', '#cf7f1d'), ...tulip(-6, 64, '#ef7a5b', '#c24a30'), ...tulip(8, 65, '#f08fa8', '#c95474')], '#7fb3dd', '#4a82b3', '#f1ead9'),
    posy([{ d: petals(-17, 60, 12, 12, 0.24), ink: '#fbf8ef' }, { d: petals(16, 58, 12, 11, 0.24, 0.1), ink: '#fbf8ef' }, { d: petals(1, 71, 12, 13, 0.24, 0.2), ink: '#fbf8ef' }, { d: oval(-17, 60, 4) + oval(16, 58, 3.7) + oval(1, 71, 4.3), ink: '#f1b53a' }, { d: oval(-17, 61, 2) + oval(16, 59, 1.9) + oval(1, 72, 2.2), ink: '#cf8a1f' }], '#b98bd0', '#7f529a', '#a8c7a0'),
];

// Halloween: carved pumpkins with a light inside, a paper ghost, a spider on its thread.
const pumpkin = (face: string, light: string): Ornament => cord([
    { d: 'M-19 34C-18 14 18 14 19 34', ink: '#6b7078', width: 1.4 },
    { d: 'M-2 30C-3 24-1 20 5 18L8 22C4 24 3 27 4 31Z', ink: '#5c8a3e' },
    { d: 'M-12 33C-28 30-35 42-33 55C-31 68-20 74-11 71C-4 75 4 75 11 71C20 74 31 68 33 55C35 42 28 30 12 33C5 28-5 28-12 33Z', ink: '#e9822b' },
    { d: 'M12 33C28 30 35 42 33 55C31 68 20 74 11 71C24 62 24 42 12 33ZM-12 33C-22 42-22 62-11 71C-15 72-19 71-23 69C-31 58-29 40-18 32Z', ink: '#bb5a17', a: 0.5 },
    { d: 'M-5 31C-11 42-11 62-4 72M5 31C11 42 11 62 4 72', ink: '#bb5a17', width: 1.5 },
    { d: face, ink: '#7c350c', width: 2.4 },
], 78, 72, '#6b7078', [{ d: face, ink: light }]);
const ghost = (dark: boolean): Ornament => cord([
    ...(dark ? [] : [{ d: 'M0 5C13 5 20 15 20 30C20 46 22 58 26 70C20 74 16 66 11 68C7 70 6 77 0 77C-6 77-7 70-11 68C-16 66-20 74-26 70C-22 58-20 46-20 30C-20 15-13 5 0 5ZM-20 38C-26 40-29 46-31 44C-32 40-26 34-20 32M20 38C26 40 29 46 31 44C32 40 26 34 20 32', ink: '#8d97a6', width: 2.6 }]),
    { d: 'M0 5C13 5 20 15 20 30C20 46 22 58 26 70C20 74 16 66 11 68C7 70 6 77 0 77C-6 77-7 70-11 68C-16 66-20 74-26 70C-22 58-20 46-20 30C-20 15-13 5 0 5Z', ink: '#eef0f2' },
    { d: 'M7 6.4C16 10 20 18 20 30C20 46 22 58 26 70C20 74 16 66 11 68C10 68.6 9.2 69.6 8.6 70.6C14 50 16 22 7 6.4Z', ink: '#b9c1cb', a: 0.8 },
    { d: oval(-7, 27, 3.4, 4.8) + oval(7, 27, 3.4, 4.8) + oval(0, 39, 4.2, 5.4), ink: '#2c333d' },
    { d: 'M-20 38C-26 40-29 46-31 44C-32 40-26 34-20 32ZM20 38C26 40 29 46 31 44C32 40 26 34 20 32Z', ink: '#eef0f2' },
], 80, 66, '#8a919c');
const spider = (dark: boolean, ink = dark ? '#a397c2' : '#4a4458'): Ornament => cord([
    { d: 'M-5 20C-14 12-19 14-22 22M-5 23C-15 19-21 24-23 32M-5 26C-14 26-19 32-19 41M-4 29C-10 33-13 39-11 47M5 20C14 12 19 14 22 22M5 23C15 19 21 24 23 32M5 26C14 26 19 32 19 41M4 29C10 33 13 39 11 47', ink, width: 1.9 },
    { d: oval(0, 20, 6), ink }, { d: 'M0 22C9 22 12 30 11 36C10 43 5 46 0 46C-5 46-10 43-11 36C-12 30-9 22 0 22Z', ink },
    { d: 'M0 28L4 34L0 40L-4 34Z', ink: '#e9822b' }, { d: oval(-2.2, 18.6, 1.3) + oval(2.2, 18.6, 1.3), ink: '#ffe08a' },
], 50, 52, '#8a919c');
export const halloween = (dark: boolean): Ornament[] => [
    pumpkin('M-19 44L-8 49L-18 53ZM19 44L8 49L18 53ZM0 51L4 56H-4ZM-21 58C-10 63 10 63 21 58C17 69 8 71 5 70V66H-1V71C-9 71-18 68-21 58Z', '#ffd45e'), spider(dark), ghost(dark),
    pumpkin('M-15 40C-9 40-7 45-8 50C-13 51-18 48-15 40ZM15 40C9 40 7 45 8 50C13 51 18 48 15 40ZM-14 60C-8 56 8 56 14 60C12 68 6 70 0 70C-6 70-12 68-14 60Z', '#ffd45e'), ghost(dark), spider(dark),
];

// Thanksgiving: maize and small pumpkins, tied together by their husks.
const maize = (x: number, lean: number, seeds: string[]): Shape => {
    const at = (px: number, py: number) => `${n(x + px * Math.cos(lean) - py * Math.sin(lean))} ${n(18 + px * Math.sin(lean) + py * Math.cos(lean))}`;
    const cob = `M${at(-6, 8)}C${at(-9, 22)} ${at(-8, 40)} ${at(0, 50)}C${at(8, 40)} ${at(9, 22)} ${at(6, 8)}Z`;
    const grain = (row: number, k: number) => `M${at(-5 + k * 3.4, 14 + row * 4.3)}l.1 .1`;
    return [
        { d: cob, ink: seeds[0]! },
        ...seeds.slice(1).map((ink, i) => ({ d: Array.from({ length: 7 }, (_, row) => [0, 1, 2, 3].filter((k) => (row * 3 + k * 2) % (seeds.length - 1) === i).map((k) => grain(row, k)).join('')).join('') || 'M0 0', ink, width: 3 })),
        { d: `M${at(-3, 0)}C${at(-13, 8)} ${at(-13, 24)} ${at(-8, 34)}C${at(-6, 24)} ${at(-5, 14)} ${at(0, 6)}C${at(5, 14)} ${at(6, 24)} ${at(8, 34)}C${at(13, 24)} ${at(13, 8)} ${at(3, 0)}Z`, ink: '#d9c48c' },
        { d: `M${at(-2, 3)}C${at(-9, 10)} ${at(-10, 20)} ${at(-8, 30)}M${at(2, 3)}C${at(9, 10)} ${at(10, 20)} ${at(8, 30)}`, ink: '#b3985a', width: 1.1 },
    ];
};
const husks: Shape = [{ d: 'M0 19C-12 10-20 12-25 6M0 19C-6 8-10 6-11 1M0 19C6 8 10 6 11 1M0 19C12 10 20 12 25 6', ink: '#d9c48c', width: 3.2 }, { d: 'M-6 18H6', ink: '#b0502a', width: 4.4 }, { d: 'M-3 20L-8 29M3 20L8 29', ink: '#b0502a', width: 2.2 }];
const gourd: Ornament = cord([
    { d: 'M0 4V20M0 14C-9 8-15 11-17 17C-10 21-4 20 0 14ZM0 12C8 5 15 7 18 13C11 18 4 18 0 12Z', ink: '#6c8f45', width: 2 },
    { d: 'M0 14C-9 8-15 11-17 17C-10 21-4 20 0 14ZM0 12C8 5 15 7 18 13C11 18 4 18 0 12Z', ink: '#88ab57' },
    { d: 'M-9 24C-21 22-26 31-24 41C-22 51-14 55-8 53C-3 56 3 56 8 53C14 55 22 51 24 41C26 31 21 22 9 24C4 20-4 20-9 24Z', ink: '#ecdcb4' },
    { d: 'M-4 22C-9 32-9 46-3 55M4 22C9 32 9 46 3 55M-14 24C-19 34-18 46-12 53M14 24C19 34 18 46 12 53', ink: '#d98a3c', width: 3 },
    { d: 'M9 24C21 22 26 31 24 41C22 51 14 55 8 53C18 46 18 31 9 24Z', ink: '#a8854a', a: 0.35 },
], 60, 56, '#b0502a');
export const thanksgiving = (): Ornament[] => [
    cord([...maize(-8, 0.32, ['#e8b13f', '#f5cf6a', '#c97b28']), ...maize(8, -0.32, ['#8a3a34', '#b85a45', '#e3b26a', '#5c2430']), ...maize(0, 0, ['#e3a035', '#f3d078', '#b5482f']), ...husks], 74, 66, '#b0502a'),
    gourd,
    cord([...maize(-7, 0.24, ['#7a3548', '#a4566a', '#e9d3a0', '#4a2133']), ...maize(7, -0.24, ['#e8b13f', '#f5cf6a', '#c97b28']), ...husks], 74, 58, '#b0502a'),
    gourd,
];

// Oktoberfest: hearts of gingerbread with a rim of sugar, and pretzels.
const HEART = 'M0 70C-14 60-30 48-30 32C-30 21-21 15-13 16C-6 17-1.6 22 0 27C1.6 22 6 17 13 16C21 15 30 21 30 32C30 48 14 60 0 70Z';
const gingerbread = (rim: string, flower: string, middle: string): Ornament => cord([
    { d: 'M-15 17L0 0L15 17', ink: rim, width: 2 },
    { d: HEART, ink: '#8a4d25' }, { d: 'M13 16C21 15 30 21 30 32C30 48 14 60 0 70C-1.6 69-3 68-4.6 66.6C14 56 24 40 13 16Z', ink: '#5f3115', a: 0.55 },
    // Beads of sugar all along the rim.
    { d: [[0, 64.6], [-8, 58.6], [-15.6, 52], [-21.8, 44.6], [-25.4, 36], [-24.6, 27.4], [-18.6, 21.6], [-10.8, 21.6], [-4.6, 26.6], [0, 33], [4.6, 26.6], [10.8, 21.6], [18.6, 21.6], [24.6, 27.4], [25.4, 36], [21.8, 44.6], [15.6, 52], [8, 58.6]].map(([x, y]) => oval(x!, y!, 2.5)).join(''), ink: '#fdf6ea' },
    { d: petals(0, 43, 6, 9.4, 0.46), ink: flower }, { d: oval(0, 43, 3), ink: middle },
    { d: 'M-9 44C-15 47-18 43-17 38C-12 38-9 40-9 44ZM9 44C15 47 18 43 17 38C12 38 9 40 9 44Z', ink: '#79b368' },
], 74, 64, rim);
const pretzel: Ornament = cord([
    { d: 'M0 50C-24 48-34 18-14 15C2 13 6 34 17 44M0 50C24 48 34 18 14 15C-2 13-6 34-17 44', ink: '#7d431b', width: 8.4 },
    { d: 'M0 50C-24 48-34 18-14 15C2 13 6 34 17 44M0 50C24 48 34 18 14 15C-2 13-6 34-17 44', ink: '#b96f2f', width: 5.8 },
    { d: 'M-13 47C-24 40-27 21-15 18M6 48C10 47 14 44 17 40', ink: '#dd9d55', width: 1.7 },
    { d: 'M-19 24l1 1M-20 33l1.4 0M-13 42l1 1M-4 47.6l1.2 .2M5 47.4l1-.6M13 42l1-1M19.6 33l.6-1M18 23l-1-1M-6 25l1 1.4M7 24l-1 1.6', ink: '#fdf6ea', width: 2.4 },
], 60, 60, '#4d86c4');
export const oktoberfest = (): Ornament[] => [gingerbread('#4d86c4', '#7fb5e8', '#f3c452'), pretzel, gingerbread('#cf4a5b', '#f29aa8', '#f3c452'), pretzel, gingerbread('#4f9a5b', '#f3c452', '#cf4a5b')];

// Lunar New Year: round lanterns of red silk, knots tied from one cord, strings of crackers.
const silk = (ink: string, deep: string, light: string): Ornament => cord([
    { d: 'M0 0V10', ink: '#d9a83e', width: 1.6 }, { d: 'M-12 10H12C13.4 10 13.4 15.4 12 15.4H-12C-13.4 15.4-13.4 10-12 10Z', ink: '#d9a83e' },
    { d: 'M-12 58H12C13.4 58 13.4 63.4 12 63.4H-12C-13.4 63.4-13.4 58-12 58Z', ink: '#d9a83e' },
    ...tassel(0, 63, 32, 6.4, '#d8372c', '#8f1a15', '#f3cf6d'),
], 98, 80, '#d9a83e', [
    { d: 'M-12 15.4H12C28 17 38 26 38 36.6C38 47 28 56.6 12 58H-12C-28 56.6-38 47-38 36.6C-38 26-28 17-12 15.4Z', ink },
    { d: 'M12 15.4C28 17 38 26 38 36.6C38 47 28 56.6 12 58C22 48 24 27 12 15.4Z', ink: deep, a: 0.5 },
    { d: 'M-6 16C-13 27-13 46-6 58H6C13 46 13 27 6 16Z', ink: light, a: 0.55 },
    { d: 'M-12 15.4C-34 26-34 47-12 58M-6 16C-15 27-15 46-6 58M6 16C15 27 15 46 6 58M12 15.4C34 26 34 47 12 58M0 15.4V58', ink: '#f0c25a', width: 1.2 },
]);
const knot: Ornament = cord([
    // One cord within the other, with loops on both sides and a plum blossom in the middle.
    { d: 'M-20 34C-32 28-32 42-20 36M20 34C32 28 32 42 20 36M-13 24C-26 14-14 8-10 20M13 24C26 14 14 8 10 20M-13 44C-26 54-14 60-10 48M13 44C26 54 14 60 10 48', ink: '#d8372c', width: 3 },
    { d: 'M0 12L22 34L0 56L-22 34Z', ink: '#8f1a15', width: 5.4 }, { d: 'M0 12L22 34L0 56L-22 34Z', ink: '#8f1a15' },
    { d: 'M0 12L22 34L0 56L-22 34ZM0 20L14 34L0 48L-14 34Z', ink: '#e0463a', width: 3.4 },
    { d: petals(0, 34, 5, 7.4, 0.5), ink: '#f0c25a' }, { d: oval(0, 34, 1.8), ink: '#b3241c' },
    { d: 'M0 56V62', ink: '#d8372c', width: 3 }, { d: oval(0, 64, 4), ink: '#f0c25a' },
    ...tassel(0, 66, 30, 6, '#d8372c', '#8f1a15', '#f3cf6d'),
], 98, 70, '#d8372c');
const crackers: Ornament = cord([
    { d: 'M0 0V78', ink: '#d9a83e', width: 1.6 },
    ...[0, 1, 2, 3, 4].flatMap((i): Shape => [-1, 1].flatMap((side): Shape => {
        const [x, y] = [side * 3, 10 + i * 13 + (side > 0 ? 5 : 0)];
        return [
            { d: `M${x} ${y}L${x + side * 11} ${y + 9}`, ink: '#d8372c', width: 7.4 },
            { d: `M${n(x + side * 1.4)} ${n(y + 1.1)}l.1 .1M${n(x + side * 9.6)} ${n(y + 7.9)}l.1 .1`, ink: '#f0c25a', width: 7.4 },
            { d: `M${n(x + side * 4)} ${n(y + 1.6)}L${n(x + side * 7.6)} ${n(y + 4.6)}`, ink: '#f58a72', width: 1.5 },
        ];
    })),
    ...tassel(0, 76, 18, 4.6, '#f0c25a', '#b98524', '#d8372c'),
], 96, 42, '#d9a83e');
export const lunar = (): Ornament[] => [silk('#dc3a2e', '#8f1712', '#ff9a54'), knot, silk('#dc3a2e', '#8f1712', '#ff9a54'), crackers, silk('#e2552c', '#982a10', '#ffb75a'), knot];

// Diwali: star lanterns with paper tails, and brass lamps with a flame.
const kandil = (one: string, two: string, trim: string): Ornament => cord([
    { d: 'M0 0L-14 14M0 0L14 14', ink: '#c99a3c', width: 1.2 },
    { d: [-15, -7.5, 0, 7.5, 15].map((x, i) => `M${x} 58C${x - 3} 68 ${x + 3} 76 ${x + (i % 2 ? 2 : -2)} 88`).join(''), ink: one, width: 3.4 },
    { d: [-11, -3.6, 3.6, 11].map((x, i) => `M${x} 58C${x + 3} 66 ${x - 3} 72 ${x + (i % 2 ? -1 : 1)} 80`).join(''), ink: trim, width: 2.6 },
], 92, 70, '#c99a3c', [
    { d: 'M-15 12H15L32 35L15 58H-15L-32 35Z', ink: one },
    { d: 'M-15 12L-32 35L-15 58Q-8 35-15 12ZM15 12L32 35L15 58Q8 35 15 12Z', ink: two },
    { d: 'M-15 12H15Q8 35 15 58H-15Q-8 35-15 12Z', ink: '#ffd873' },
    { d: 'M-15 12H15L32 35L15 58H-15L-32 35ZM-15 12Q-8 35-15 58M15 12Q8 35 15 58', ink: trim, width: 1.5 },
    { d: petals(0, 35, 8, 9, 0.38), ink: '#fff2bd' }, { d: oval(0, 35, 2.8), ink: one },
]);
const diya = (dark: boolean): Ornament => {
    const m = brass(dark);
    return chain([
        ring(m.metal), { d: 'M0 10L-24 50M0 10L24 50M0 10V20', ink: m.metal, width: 1.2 },
        { d: 'M-29 50H29C27 63 15 70 0 70C-15 70-27 63-29 50Z', ink: m.metal },
        { d: 'M8 50H29C27 63 15 70 0 70C-1.6 70-3 70-4.6 69.8C5 66 9 59 8 50Z', ink: m.deep, a: 0.45 },
        { d: 'M-31 48H31C32.4 48 32.4 53 31 53H-31C-32.4 53-32.4 48-31 48Z', ink: m.shine },
        { d: [-16, -8, 0, 8, 16].map((x) => `M${x - 4} 58Q${x} ${66 - Math.abs(x) * 0.12} ${x + 4} 58`).join(''), ink: m.shine, width: 1.4 },
        { d: oval(0, 74, 3.4, 4), ink: m.metal },
    ], 80, 68, [
        { d: 'M0 18C8 28 11 35 10 41C9 46 5 49 0 49C-5 49-9 46-10 41C-11 35-8 28 0 18Z', ink: '#f39a2c' },
        { d: 'M0 26C5 33 7 38 6.4 42C5.8 46 3 48.4 0 48.4C-3 48.4-5.8 46-6.4 42C-7 38-5 33 0 26Z', ink: '#ffd45e' },
        { d: 'M0 36C2.6 40 3 43 2.6 45C2 47 1 48 0 48C-1 48-2 47-2.6 45C-3 43-2.6 40 0 36Z', ink: '#fff5d0' },
    ]);
};
export const diwali = (dark: boolean): Ornament[] => [diya(dark), kandil('#d93f7d', '#a3265a', '#f3c14b'), diya(dark), kandil('#f08a2c', '#c4581a', '#7b3fa0'), diya(dark), kandil('#7b3fa0', '#532471', '#f3c14b')];

// Nowruz: the tulip that hangs its head, a flower of the Iranian mountains in spring, and painted eggs.
const bells = (ink: string, deep: string, light: string): Ornament => cord([
    { d: 'M0 0V24', ink: '#5c9652', width: 3 },
    { d: 'M0 22C-9 8-22 8-27 1C-16 0-3 6 0 22ZM0 22C9 8 22 8 27 1C16 0 3 6 0 22ZM0 22C-4 10-6 4-3-1C2 4 3 12 0 22ZM0 24C-13 16-24 19-30 14C-18 9-6 13 0 24ZM0 24C13 16 24 19 30 14C18 9 6 13 0 24Z', ink: '#79b667' },
    { d: 'M0 22C-9 14-17 9-24 4M0 22C9 14 17 9 24 4', ink: '#4c8145', width: 1.1 },
    { d: 'M0 25C-11 25-17 29-19 35M0 25C11 25 17 29 19 35M0 25V38', ink: '#5c9652', width: 2.6 },
    ...[[-19, 34], [19, 34], [0, 38]].flatMap(([x, y]): Shape => moved([
        { d: 'M0 0C-8 1-10 10-10 19C-10 24-12 27-13 29C-8 31-5 28-4 27C-2 30 2 30 4 27C5 28 8 31 13 29C12 27 10 24 10 19C10 10 8 1 0 0Z', ink },
        { d: 'M0 0C-8 1-10 10-10 19C-10 24-12 27-13 29C-8 31-5 28-4 27C-6 18-5 8 0 0ZM0 0C8 1 10 10 10 19C10 24 12 27 13 29C8 31 5 28 4 27C6 18 5 8 0 0Z', ink: deep, a: 0.5 },
        { d: 'M-1.4 6C-2.6 12-2.4 18-1.6 23', ink: light, width: 1.6 },
        { d: 'M-2 29L-3 34M2 29L3 34M0 29V35', ink: '#e8c65a', width: 1.4 }, { d: oval(-3, 34.6, 1.4) + oval(3, 34.6, 1.4) + oval(0, 35.8, 1.4), ink: '#c98f22' },
    ], x!, y!)),
], 78, 68, '#5c9652');
export const nowruz = (): Ornament[] => [
    bells('#e2512f', '#a82a14', '#ffa27c'),
    egg('#f4ead2', '#a18a55', ['#4f9b8a', '#2d6d60'], [{ d: petals(0, 46, 6, 11, 0.44), ink: '#3f8fb0' }, { d: petals(0, 46, 6, 6, 0.44, PI / 6), ink: '#e2512f' }, { d: oval(0, 46, 2.2), ink: '#f3c452' }, band(31, 14.4, '#4f9b8a', 2.2), band(63.6, 14.2, '#4f9b8a', 2.2)]),
    bells('#f0a637', '#bd6d14', '#ffd993'),
    egg('#4a9fa8', '#1d5b63', ['#e2512f', '#a82a14'], [{ d: 'M-18.6 40Q-9.6 32 0 42T18.6 40M-20.4 50Q-9.6 42 0 52T20.4 50', ink: '#f4ead2', width: 2.2 }, { d: [-10, 0, 10].map((x) => oval(x, 61 - Math.abs(x) * 0.14, 2.3)).join('') + [-6, 6].map((x) => oval(x, 30, 2)).join(''), ink: '#f3c452' }]),
];

/** National days: a rosette of pleated ribbon in the colours of the country. */
export const rosettes = (inks: string[]): Ornament[] => {
    const [a, b, c] = [inks[0]!, inks[1] ?? inks[0]!, inks[2] ?? inks[0]!];
    const make = (one: string, two: string, three: string): Ornament => cord([
        { d: 'M-4 40L-17 76L-10 73L-6 79L3 44Z', ink: two }, { d: 'M4 40L17 76L10 73L6 79L-3 44Z', ink: three }, { d: 'M4 40L17 76L10 73L6 79L-3 44Z', ink: '#000000', a: 0.1 },
        { d: star(0, 28, 20, 26, 23.4), ink: one },
        { d: each(20, (at) => `M${to(at, 14, 0, 28)}L${to(at, 24.6, 0, 28)}`), ink: '#000000', width: 1, a: 0.2 },
        { d: star(0, 28, 16, 17.4, 15.6), ink: two }, { d: each(16, (at) => `M${to(at, 8, 0, 28)}L${to(at, 16, 0, 28)}`), ink: '#000000', width: 0.9, a: 0.16 },
        { d: oval(0, 28, 9), ink: three }, { d: 'M-5 25Q-3 21.6 1 21.6', ink: '#ffffff', width: 1.6, a: 0.6 },
    ], 82, 58, a);
    return [make(a, b, c), make(b, a, c), make(c, b, a)];
};
