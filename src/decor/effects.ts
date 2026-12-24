// How each effect moves. No particle is ever made while it runs: those there are begin again.
import type { Effect } from '../look';

export interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    /** 0.35 far away, 1 near: smaller, slower and fainter with distance. */
    z: number;
    size: number;
    /** Which drawing. */
    art: number;
    turn: number;
    spin: number;
    /** Its own clock and pace, so that no two move alike. */
    phase: number;
    pace: number;
    /** Seconds until it shows, or how far along it is. */
    wait: number;
    life: number;
    /** How solid it is, eased, and the width it shows while it tumbles. */
    seen: number;
    flat: number;
    free: boolean;
    /** Its place in the row of all of them. */
    n: number;
    /** Where the bead that runs has been: the height, and when. */
    trail: Float32Array | null;
}

export interface Scene {
    width: number;
    height: number;
    time: number;
    wind: number;
    arts: number;
    all: Particle[];
    count: number;
    /** Somewhere along the width, rather where the page is open. */
    open(): number;
    /** It left the page and begins anew. */
    again(p: Particle): void;
}

export interface Motion {
    /** How many there are on a large screen for each of the three strengths. */
    count: readonly [number, number, number];
    /** Sizes from far to near. */
    size: readonly [number, number];
    begin(p: Particle, s: Scene, first: boolean): void;
    move(p: Particle, s: Scene, dt: number): void;
    /** It comes and goes at its place: "flat" says how solid it is and not how far it has turned over. */
    glows?: boolean;
}

/** So many places a running bead remembers, and so many seconds until its trail has dried. */
export const MARKS = 30;
export const DRY = 7;

const { sin, cos, random, PI } = Math;
const between = (from: number, to: number) => from + random() * (to - from);
const away = (p: Particle, s: Scene) => p.y > s.height + p.size || p.x < -80 || p.x > s.width + 80;

/** Anything that falls begins above the page, and at the first time anywhere on it. */
const fall = (p: Particle, s: Scene, first: boolean) => {
    p.x = s.open() - s.wind * 90 * random();
    p.y = first ? random() * s.height : -p.size - random() * 60;
    p.phase = random() * PI * 2;
    p.turn = random() * PI * 2;
};

/** Leaves and petals swing from side to side and turn over; at the end of a swing they hang for a moment. */
const flutter = (speed: number, swing: number, light: number): Motion['move'] => (p, s, dt) => {
    p.phase += dt * p.pace;
    const side = cos(p.phase);
    p.x += (side * swing + s.wind * light) * p.z * dt;
    p.y += speed * p.z * (0.55 + 0.6 * side * side) * dt;
    p.turn = p.spin + sin(p.phase) * 0.95;
    p.life += dt * p.pace * 0.7;
    p.flat = 0.35 + 0.65 * Math.abs(cos(p.life));
    if (away(p, s)) s.again(p);
};

/** For what was drawn for one celebration. */
export const FESTIVE = {
    /** Heavier things: they fall without turning over and roll a little from side to side. */
    tumble: {
        count: [14, 26, 44],
        size: [24, 44],
        begin(p, s, first) {
            fall(p, s, first);
            p.turn = between(-0.5, 0.5);
            p.spin = p.turn;
            p.pace = between(0.7, 1.3);
            p.vy = between(34, 52);
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            p.x += (sin(p.phase) * 11 + s.wind * 22) * p.z * dt;
            p.y += p.vy * p.z * dt;
            p.turn = p.spin + sin(p.phase * 0.9) * 0.55;
            if (away(p, s)) s.again(p);
        },
    },
    /** Hearts and balloons: up, each on its own winding way. */
    rise: {
        count: [11, 20, 34],
        size: [22, 50],
        begin(p, s, first) {
            p.x = s.open();
            p.y = first ? random() * s.height : s.height + p.size + random() * 160;
            p.phase = random() * PI * 2;
            p.pace = between(0.6, 1.1);
            p.vy = between(20, 34);
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            p.x += (sin(p.phase) * 13 + s.wind * 16) * p.z * dt;
            p.y -= p.vy * p.z * dt;
            p.turn = sin(p.phase - 0.6) * 0.16 + s.wind * 0.08;
            if (p.y < -p.size || p.x < -80 || p.x > s.width + 80) s.again(p);
        },
    },
    /** Paper aeroplanes: across the page, up and down on the air, the nose where they fly to. */
    glide: {
        count: [6, 10, 16],
        size: [28, 58],
        begin(p, s, first) {
            p.flat = random() < 0.5 ? 1 : -1;
            p.x = first ? random() * s.width : p.flat > 0 ? -p.size - random() * 40 : s.width + p.size + random() * 40;
            p.y = s.height * between(0.08, 0.85);
            p.phase = random() * PI * 2;
            p.pace = between(0.5, 0.9);
            p.vx = between(46, 74);
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            // Downwards it gains speed, upwards it loses some.
            const climb = cos(p.phase);
            p.x += p.flat * p.vx * (1 + climb * 0.3) * p.z * dt;
            p.y += (climb * 24 + 2.5) * p.z * dt;
            p.turn = p.flat * climb * 0.34;
            if (p.x < -80 || p.x > s.width + 80 || p.y > s.height + p.size) s.again(p);
        },
    },
    /** Bats: two drawings that change with every beat of the wings. */
    flap: {
        count: [7, 13, 22],
        size: [22, 50],
        begin(p, s, first) {
            p.flat = random() < 0.5 ? 1 : -1;
            p.x = first ? random() * s.width : p.flat > 0 ? -p.size - random() * 40 : s.width + p.size + random() * 40;
            p.y = s.height * between(0.06, 0.7);
            p.phase = random() * PI * 2;
            p.pace = between(0.8, 1.3);
            p.vx = between(42, 72);
            p.life = random();
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            // A few beats, then it sails for a moment.
            const beats = sin(p.phase * 0.7) > -0.45;
            p.life += dt * (beats ? 6 : 0);
            p.art = beats && p.life % 2 > 1 ? 1 : 0;
            p.x += p.flat * p.vx * p.z * dt;
            p.y += (sin(p.phase * 1.7) * 26 + (beats ? -4 : 9)) * p.z * dt;
            p.turn = p.flat * sin(p.phase * 1.7) * 0.18;
            if (p.x < -80 || p.x > s.width + 80) s.again(p);
        },
    },
    /** Stars and points of light: each at its place, coming and going. */
    twinkle: {
        count: [34, 60, 96],
        size: [14, 34],
        glows: true,
        begin(p, s, first) {
            p.x = s.open();
            p.y = random() * s.height;
            p.life = first ? random() : 0;
            p.pace = between(0.14, 0.26);
            p.phase = random() * PI * 2;
            p.turn = random() * 0.6;
            p.flat = 0;
        },
        move(p, s, dt) {
            p.life += dt * p.pace;
            p.y -= 3 * p.z * dt;
            p.x += s.wind * 3 * p.z * dt;
            p.flat = sin(PI * Math.min(1, p.life)) * (0.86 + 0.14 * sin(p.phase + s.time * 3));
            if (p.life >= 1) s.again(p);
        },
    },
    /** Coloured powder: a cloud that opens, drifts and is gone. */
    powder: {
        count: [13, 22, 36],
        size: [90, 210],
        glows: true,
        begin(p, s, first) {
            p.x = s.open();
            p.y = s.height * between(0.1, 0.95);
            p.life = first ? random() : -random() * 0.5;
            p.pace = between(0.16, 0.24);
            p.turn = random() * PI * 2;
            p.spin = between(-0.16, 0.16);
            p.vy = p.size;
            p.flat = 0;
        },
        move(p, s, dt) {
            p.life += dt * p.pace;
            const t = Math.max(0, p.life);
            // Quick at first, then ever slower, as dust in the air.
            p.size = p.vy * (0.25 + 0.75 * (1 - (1 - Math.min(1, t)) ** 3));
            p.x += s.wind * 26 * p.z * dt;
            p.y += (t < 0.2 ? -46 : 9) * p.z * dt;
            p.turn += p.spin * dt;
            p.flat = Math.min(1, t * 9) * Math.min(1, Math.max(0, 1 - t) * 1.9);
            if (p.life >= 1) s.again(p);
        },
    },
} satisfies Record<string, Motion>;

export const MOTIONS: Record<Exclude<Effect, 'none' | 'fireworks' | 'fanous' | 'own'>, Motion> = {
    snow: {
        count: [40, 84, 150],
        size: [6, 20],
        begin(p, s, first) {
            fall(p, s, first);
            // Far flakes are only dots; arms are seen on the near ones.
            p.art = (p.art % 2) * 5 + (p.z < 0.62 ? (random() < 0.7 ? 0 : 1) : 1 + ((random() * 4) | 0));
            p.spin = between(-0.5, 0.5);
            p.pace = between(0.5, 1.3);
            p.vy = between(26, 40);
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            p.x += (sin(p.phase) * 14 + s.wind * 34) * p.z * dt;
            p.y += p.vy * p.z * (1 + 0.15 * sin(p.phase * 1.7)) * dt;
            p.turn += p.spin * dt;
            if (away(p, s)) s.again(p);
        },
    },
    leaves: {
        count: [14, 28, 52],
        size: [16, 36],
        begin(p, s, first) {
            fall(p, s, first);
            p.spin = random() * PI * 2;
            p.pace = between(1, 1.7);
        },
        move: flutter(52, 62, 46),
    },
    blossom: {
        count: [18, 36, 66],
        size: [12, 26],
        begin(p, s, first) {
            fall(p, s, first);
            // Whole blossoms are rare, petals are many.
            if (p.art % 4 === 3 && random() < 0.65) p.art -= 1 + ((random() * 3) | 0);
            p.spin = random() * PI * 2;
            p.pace = between(1.1, 2.1);
        },
        move: flutter(38, 44, 70),
    },
    confetti: {
        count: [24, 50, 92],
        size: [11, 24],
        begin(p, s, first) {
            fall(p, s, first);
            p.y = first ? random() * s.height : -p.size - random() * 220;
            p.spin = between(-2.4, 2.4);
            p.pace = between(2.6, 5);
            p.vy = between(48, 78);
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            p.x += (sin(p.phase * 0.6) * 26 + s.wind * 40) * p.z * dt;
            p.y += p.vy * p.z * (0.8 + 0.2 * sin(p.phase)) * dt;
            p.turn += p.spin * dt;
            p.flat = 0.22 + 0.78 * Math.abs(cos(p.phase));
            if (away(p, s)) s.again(p);
        },
    },
    lanterns: {
        count: [7, 12, 20],
        size: [22, 46],
        begin(p, s, first) {
            p.x = s.open();
            p.y = first ? random() * s.height : s.height + p.size + random() * 160;
            p.phase = random() * PI * 2;
            p.pace = between(0.5, 0.9);
            p.vy = between(11, 18);
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            p.x += (sin(p.phase * 0.7) * 5 + s.wind * 9) * p.z * dt;
            p.y -= p.vy * p.z * dt;
            p.turn = sin(p.phase) * 0.1 - s.wind * 0.06;
            if (p.y < -p.size || p.x < -80 || p.x > s.width + 80) s.again(p);
        },
    },
    fireflies: {
        count: [12, 24, 42],
        size: [13, 30],
        begin(p, s, first) {
            p.x = s.open();
            p.y = s.height * (1 - random() * random() * 0.95);
            p.phase = random() * 60;
            p.pace = between(0.7, 1.25);
            p.life = first ? random() * 9 : 0;
            p.wait = between(9, 16);
            p.turn = 0;
        },
        move(p, s, dt) {
            p.phase += dt * p.pace;
            p.life += dt;
            // A slow walk without a plan, and a light that comes and goes.
            p.x += (sin(p.phase * 0.63) + sin(p.phase * 1.31 + p.z * 9)) * 13 * p.z * dt;
            p.y += (cos(p.phase * 0.49 + p.z * 5) + 0.7 * sin(p.phase * 1.07)) * 11 * p.z * dt;
            p.flat = Math.max(0, sin((PI * p.life) / p.wait)) ** 0.5 * (0.35 + 0.65 * (0.5 + 0.5 * sin(p.phase * 1.9)) ** 2);
            if (p.life >= p.wait) s.again(p);
        },
    },
    rain: {
        count: [260, 440, 680],
        size: [3, 24],
        begin(p, s, first) {
            p.z = 1;
            p.free = p.n < Math.max(2, Math.min(4, Math.round(s.width / 420))) && s.width > 0;
            p.turn = between(-0.22, 0.22);
            p.vy = 0;
            p.flat = 0;
            if (p.free) {
                // A bead that has grown heavy. It sits a while before it goes.
                p.size = between(11, 17);
                p.art = 6;
                p.x = p.vx = s.open();
                p.y = first ? random() * s.height * 0.6 : random() ** 2 * s.height * 0.5 - 10;
                p.phase = random() * 6.3;
                p.life = 0;
                p.wait = first ? between(0.5, 9) : between(4, 14);
                p.turn = 0;
                p.trail ??= new Float32Array(MARKS * 2);
                p.trail.fill(-99);
                return;
            }
            // Many very small ones, some of them larger, few of them large.
            const kind = random();
            p.size = kind < 0.85 ? 2.2 + random() ** 1.6 * 3.6 : kind < 0.968 ? between(6, 11) : between(13, 22);
            p.art = p.size < 6 ? (random() * 2) | 0 : 2 + ((random() * 4) | 0);
            p.x = random() * s.width;
            p.y = random() * s.height;
            p.wait = between(30, 110);
            p.life = first ? random() * p.wait : 0;
        },
        move(p, s, dt) {
            p.life += dt;
            if (!p.free) {
                p.flat = Math.min(1, p.life * 0.5, (p.wait - p.life) * 0.7);
                if (p.life >= p.wait) s.again(p);
                return;
            }
            p.flat = Math.min(1, p.flat + dt * 0.5);
            if (p.life > p.wait) {
                // Small stops: it slides a little way, holds on, and slides again.
                p.life = 0;
                p.spin = p.spin > 0 ? 0 : between(70, 190);
                p.wait = p.spin > 0 ? between(0.25, 1.1) : between(0.15, 1.7);
            }
            p.vy += (p.spin - p.vy) * Math.min(1, dt * (p.spin > 0 ? 3.5 : 9));
            p.y += p.vy * dt;
            p.x = p.vx + sin(p.y * 0.021 + p.phase) * 5 + sin(p.y * 0.057 + p.phase * 2) * 2.2;
            const trail = p.trail!;
            if (p.vy > 6 && p.y - trail[0]! > 13) {
                trail.copyWithin(2, 0, MARKS * 2 - 2);
                trail[0] = p.y;
                trail[1] = s.time;
            }
            if (p.vy > 12) {
                for (let i = 0; i < s.count; i++) {
                    const one = s.all[i]!;
                    if (one.free || Math.abs(one.y - p.y) > p.size * 0.6 || Math.abs(one.x - p.x) > (p.size + one.size) * 0.45 || one.flat < 0.3) continue;
                    // It takes along what sits in its way and grows by it. Behind it a very small one stays now and then.
                    p.size = Math.min(21, p.size + one.size * 0.03);
                    s.again(one);
                    if (random() < 0.55) {
                        one.size = between(2, 3.8);
                        one.art = (random() * 2) | 0;
                        one.x = p.x + between(-1.5, 1.5);
                        one.y = p.y - p.size * between(0.9, 1.6);
                        one.flat = 0;
                    }
                }
            }
            // Gone below: the trail dries first, then it begins anew somewhere else.
            if (p.y > s.height + 20) {
                p.y = s.height + 40;
                p.spin = p.vy = 0;
                p.flat = 0;
                if (s.time - trail[1]! > DRY) s.again(p);
                else p.life = 0;
            }
        },
    },
};
