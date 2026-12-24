// What hangs along the top in calm bows: a garland of fir, or a cable with bulbs. Drawn for the width of each page, and deeper where the page leaves room.
import { chance, type Shape } from './shapes';

export type Bows = 'lights' | 'colours' | 'garland';
/** One bow is about this wide and at most this deep, all of it. */
const WIDE = 236;
export const DEEP = 38;
/** Flatter than this it would be a line and not a bow. */
export const FLAT = 11;

const { sin, cos, atan2, PI, round, max, min } = Math;
const n = (value: number) => round(value * 10) / 10;
const disc = (r: number, x: number, y: number) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(r * 2)} 0a${r} ${r} 0 1 0 ${n(-r * 2)} 0Z`;

const WARM = ['#ffc45a', '#fff1c9'];
/** On a light page the same light needs more colour to be seen. */
const AMBER = ['#f0a01e', '#ffe2a1'];
const COLOURS = [['#ffc45a', '#fff1c9'], ['#f0715b', '#ffd0c2'], ['#62b87f', '#d5f3d9'], ['#5aa6e6', '#d2ebff'], ['#bd86e0', '#efdcff']];

/** So many bows hang side by side. */
export const many = (width: number) => max(1, round(width / WIDE));

/**
 * The rows, the lowest first, and how deep the deepest bow hangs. "rooms" says for each bow how much is free above the first word below it.
 * The rows after the first may glow in turn.
 */
export function bows(kind: Bows, width: number, rooms: number[], dark: boolean, own?: string[][]): { rows: Shape[]; deep: number } {
    const count = rooms.length;
    const wide = width / count;
    const next = chance(4711);
    let deep = 0;
    const cable: string[] = [];
    const sockets: string[] = [];
    const [back, front]: [string[][], string[][]] = [[[], []], [[], []]];
    const berries: [number, number][] = [];
    const bulbs: { at: string; heart: string; halo: string; ink: string[]; turn: number }[] = [];
    let bulb = 0;

    for (let i = 0; i < count; i++) {
        const free = min(DEEP, rooms[i]! - 2);
        if (free < FLAT) continue;
        deep = max(deep, free);
        // How far twigs or bulbs hang below the line itself.
        const reach = kind === 'garland' ? min(11.5, free * 0.38) : 12.4 * min(1, 0.36 + free / 44);
        const sag = max(0.5, free - reach - 2);
        const y = (t: number) => 2 + sag * 4 * t * (1 - t);
        const line = `M${n(i * wide)} 2Q${n((i + 0.5) * wide)} ${n(2 + sag * 2)} ${n((i + 1) * wide)} 2`;
        cable.push(line);
        if (kind === 'garland') {
            const steps = round(wide / 3.4);
            for (let k = 0; k <= steps; k++) {
                const t = (k + next() * 0.6 - 0.3) / steps;
                // Full in the middle of a bow and thin at its ends.
                const full = 0.42 + 0.58 * sin(PI * max(0, min(1, t))) ** 0.8;
                const way = atan2(sag * 4 * (1 - 2 * t), wide);
                const side = k % 2 ? 1 : -1;
                // Twigs lie along the bow and point to its middle, one a little up, the next one down.
                const angle = (t < 0.5 ? way : way + PI) + (t < 0.5 ? side : -side) * (0.3 + next() * 0.55);
                const long = (reach * 1.35 * full + 2.5) * (0.8 + next() * 0.4);
                const x0 = (i + t) * wide;
                const layer = next() < 0.55 ? back : front;
                const needle = max(2.2, reach * 0.42 * full + 1);
                let twig = `M${n(x0)} ${n(max(1, y(t)))}l${n(cos(angle) * long)} ${n(sin(angle) * long)}`;
                for (let s = 0.15; s < 1; s += 2.7 / long) {
                    const [px, py] = [x0 + cos(angle) * long * s, y(t) + sin(angle) * long * s];
                    const size = needle * (1.1 - s * 0.55);
                    for (const turn of [-0.7, 0.7]) twig += `M${n(px)} ${n(py)}l${n(cos(angle + turn) * size)} ${n(sin(angle + turn) * size)}`;
                }
                layer[next() < 0.5 ? 0 : 1]!.push(twig);
            }
            // Few berries, in two small groups that sit on the twigs.
            const big = reach > 7 ? 2.3 : 1.7;
            for (const [t, group] of [[0.36 + next() * 0.06, 3], [0.69 + next() * 0.05, 2]] as const) {
                for (let b = 0; b < group; b++) berries.push([(i + t) * wide + [0, big * 1.9, big * 0.8][b]!, y(t) + reach * 0.2 + [0, big * 0.3, big * 1.7][b]!]);
            }
        } else {
            const count = max(3, round(wide / 38));
            for (let k = 0; k < count; k++, bulb++) {
                const t = (k + 0.5) / count;
                const [x, top] = [(i + t) * wide, y(t)];
                // Smaller where there is little room, so that the bow stays a bow.
                const f = reach / 12.4;
                const to = (dx: number, dy: number) => `${n(x + dx * f)} ${n(top + dy * f)}`;
                sockets.push(`M${to(-1.9, -0.6)}L${to(1.9, -0.6)}L${to(1.7, 4)}L${to(-1.7, 4)}Z`);
                bulbs.push({
                    at: `M${to(-1.6, 3.6)}L${to(1.6, 3.6)}C${to(2.4, 5)} ${to(3.7, 6)} ${to(3.7, 8.4)}C${to(3.7, 11)} ${to(1.8, 12.4)} ${to(0, 12.4)}C${to(-1.8, 12.4)} ${to(-3.7, 11)} ${to(-3.7, 8.4)}C${to(-3.7, 6)} ${to(-2.4, 5)} ${to(-1.6, 3.6)}Z`,
                    heart: `M${to(-1.2, 7)}Q${to(-2, 9)} ${to(-0.8, 10.4)}`,
                    halo: disc(7 * f, x, top + 8.2 * f),
                    ink: own ? own[bulb % own.length]! : kind === 'lights' ? (dark ? WARM : AMBER) : COLOURS[bulb % COLOURS.length]!,
                    turn: bulb % 2,
                });
            }
        }
    }
    if (!deep) return { rows: [], deep: 0 };
    if (kind === 'garland') {
        const greens = dark ? [['#28623f', '#357650'], ['#4c9666', '#6bb07d']] : [['#28603f', '#347350'], ['#4b9466', '#69ac7c']];
        const paint = (layers: string[][], inks: string[]) => layers.map((twigs, i) => ({ d: twigs.join(''), ink: inks[i]!, width: 1.05 }));
        return {
            deep,
            rows: [[
                { d: cable.join(''), ink: greens[0]![0]!, width: 2.6 },
                ...paint(back, greens[0]!),
                ...paint(front, greens[1]!),
                { d: berries.map(([x, y]) => disc(2.2, x, y)).join(''), ink: '#c93f38' },
                { d: berries.map(([x, y]) => `M${n(x - 0.7)} ${n(y - 0.8)}h.1`).join(''), ink: '#f6a79d', width: 1.2 },
            ]],
        };
    }
    const inks = [...new Set(bulbs.map((one) => one.ink))];
    const lit = (turn: number): Shape =>
        inks.flatMap((ink) => {
            const own = bulbs.filter((one) => one.ink === ink && one.turn === turn);
            return own.length ? [{ d: own.map((one) => one.halo).join(''), ink: ink[0]!, a: dark ? 0.17 : 0.24 }, { d: own.map((one) => one.at).join(''), ink: ink[0]! }, { d: own.map((one) => one.heart).join(''), ink: ink[1]!, width: 1.6 }] : [];
        });
    const wire = dark ? '#93a69b' : '#4a5b53';
    return { deep, rows: [[{ d: cable.join(''), ink: wire, width: 1.5 }, { d: sockets.join(''), ink: dark ? '#6f8278' : '#3c4a43' }], lit(0), lit(1)] };
}
