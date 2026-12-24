// Rockets and their sparks. A fixed number of sparks, thrown again and again. Seldom and never flashing: one burst every few seconds.
import type { Scene } from './effects';
import { sparks } from './shapes';

const { sin, cos, random, PI } = Math;
const SPARKS = 72;
/** Goes around in such steps that every spark has a direction of its own, also when only some of them are drawn. */
const AROUND = 25;

interface Rocket {
    wait: number;
    up: boolean;
    x: number;
    y: number;
    to: number;
    kind: number;
    ink: number;
    /** Seconds since the burst. */
    age: number;
}

export interface Fireworks {
    move(s: Scene, dt: number): void;
    draw(context: CanvasRenderingContext2D, room: (x: number, y: number) => number, seen: number): void;
}

export function fireworks(strength: number, share: () => number, dark: boolean, own?: string[], few = 1): Fireworks {
    const inks = own ?? sparks(dark);
    // Beside other things that move there is one at a time.
    const pause = [0, 6.5, 3.6, 2.1][strength]! / few;
    const rockets: Rocket[] = Array.from({ length: few < 1 ? 1 : strength }, (_, i) => ({ wait: 0.3 + i * pause * 0.7, up: false, x: 0, y: 0, to: 0, kind: 0, ink: 0, age: 9 }));
    // x, y and the way they fly, for every spark of every rocket.
    const at = new Float32Array(rockets.length * SPARKS * 4);
    const LIFE = 2.3;

    const burst = (r: Rocket, n: number) => {
        r.age = 0;
        r.up = false;
        r.wait = pause * (0.7 + random() * 0.8);
        for (let i = 0; i < SPARKS; i++) {
            const k = (n * SPARKS + i) * 4;
            const angle = (i / SPARKS) * PI * 2 * AROUND + random() * 0.05;
            // A full ball, a ring that leans, a willow, or a flower with arms.
            const speed = r.kind === 0 ? 60 + 150 * Math.sqrt(random()) : r.kind === 1 ? 175 : r.kind === 2 ? 60 + 110 * random() : 95 + 95 * Math.abs(sin(angle * 3.5));
            at[k] = r.x;
            at[k + 1] = r.y;
            at[k + 2] = cos(angle) * speed;
            at[k + 3] = sin(angle) * speed * (r.kind === 1 ? 0.45 : 1) + (r.kind === 1 ? cos(angle) * 40 : 0) - (r.kind === 2 ? 40 : 0);
        }
    };

    return {
        move(s, dt) {
            for (let n = 0; n < rockets.length; n++) {
                const r = rockets[n]!;
                if (r.up) {
                    r.y -= (r.y - r.to + 40) * 1.5 * dt;
                    r.x += (s.wind * 12 + sin(r.y * 0.05) * 6) * dt;
                    if (r.y <= r.to) burst(r, n);
                } else if (r.age < LIFE) {
                    r.age += dt;
                    const drag = Math.exp(-dt * 1.7);
                    for (let k = n * SPARKS * 4, end = k + SPARKS * 4; k < end; k += 4) {
                        at[k + 2]! *= drag;
                        at[k + 3] = at[k + 3]! * drag + (r.kind === 2 ? 62 : 38) * dt;
                        at[k]! += (at[k + 2]! + s.wind * 10) * dt;
                        at[k + 1]! += at[k + 3]! * dt;
                    }
                } else if ((r.wait -= dt) <= 0) {
                    r.up = true;
                    r.x = s.open();
                    r.y = s.height + 10;
                    r.to = s.height * (0.14 + random() * 0.36);
                    r.kind = (random() * 4) | 0;
                    r.ink = (random() * inks.length) | 0;
                }
            }
        },
        draw(context, room, seen) {
            context.lineCap = 'round';
            const many = Math.max(24, Math.round(SPARKS * share()));
            const step = SPARKS / many;
            for (let n = 0; n < rockets.length; n++) {
                const r = rockets[n]!;
                if (r.up) {
                    const free = room(r.x, r.y);
                    if (!free) continue;
                    context.globalAlpha = 0.75 * free * seen;
                    context.strokeStyle = inks[5] ?? inks[0]!;
                    context.lineWidth = 2.2;
                    context.beginPath();
                    context.moveTo(r.x, r.y + 5 + (r.y - r.to) * 0.05);
                    context.lineTo(r.x, r.y);
                    context.stroke();
                    continue;
                }
                if (r.age >= LIFE) continue;
                const left = 1 - r.age / LIFE;
                const alpha = Math.min(1, r.age * 6) * Math.min(1, left * 1.7) * 0.9 * seen;
                // Two colours, and beside words a fainter line each: at most four strokes for a whole burst.
                for (let part = 0; part < 4; part++) {
                    context.beginPath();
                    let any = false;
                    for (let i = part >> 1; i < SPARKS; i += 2) {
                        if (step > 1 && (i / step) % 1 >= 1 / step) continue;
                        const k = (n * SPARKS + i) * 4;
                        const x = at[k]!;
                        const y = at[k + 1]!;
                        const free = room(x, y);
                        if (free !== (part & 1 ? 0.5 : 1)) continue;
                        any = true;
                        // Never back over the middle, or the first moment is one blot.
                        const tail = Math.min(r.age * 0.55, 0.1 + 0.16 * left) * (r.kind === 1 ? 0.4 : 1);
                        // The tail of a spark stays out of the words too.
                        const back = room(x - at[k + 2]! * tail, y - at[k + 3]! * tail) ? tail : 0.004;
                        context.moveTo(x - at[k + 2]! * back, y - at[k + 3]! * back);
                        context.lineTo(x, y);
                    }
                    if (!any) continue;
                    context.globalAlpha = part & 1 ? alpha * 0.45 : alpha;
                    context.strokeStyle = inks[(r.ink + (part >> 1)) % inks.length]!;
                    context.lineWidth = 1.5 + 1.5 * left;
                    context.stroke();
                }
            }
        },
    };
}
