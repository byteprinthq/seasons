// One canvas and one loop. It stops when nobody looks, and does less by itself when the computer is busy.
import type { Look } from '../look';
import { field as makeField, FULL as FULL_OF_WORDS } from './field';
import { DRY, MARKS, MOTIONS, type Motion, type Particle, type Scene } from './effects';
import { hanging, type Hanging } from './fanous';
import type { Festive } from './festive';
import { fireworks, type Fireworks } from './fireworks';
import { brush, drawings, type Shape } from './shapes';

/** A large screen. Smaller ones get fewer, larger ones more. */
const FULL = 1440 * 900;
/** The drawings are kept in three sizes. A large one drawn small would lose its thin lines. */
const CELL = 80;
const SMALL = [80, 40, 20] as const;
/** After this many frames it looks at what they cost. */
const FRAMES = 45;
/** Never more milliseconds of work than this for one frame, else it rests. */
const MOST = 2;
/** From here on it does less, and the time between two frames that is still smooth. */
const WORK = 1.6;
const SMOOTH = 22;

export interface Stage {
    /** "own" holds what was drawn for the celebration, when the look asks for it. */
    dress(look: Look, own: Festive | null): void;
    /** The page changed: look again where the words are. */
    look(): void;
    end(): void;
    /** One picture that stands still, for people who want no movement. */
    still(): void;
    /** How much is free above the first word, see field.ts. Null as long as the top of the page was not seen. */
    readonly above: ((from: number, to: number) => number) | null;
}

/** Darkness of a colour, as the browser itself understands it. Each colour is asked once. */
const known = new Map<string, boolean>();
function darkness(colour: string): boolean {
    let dark = known.get(colour);
    if (dark === undefined) {
        const paper = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        // No canvas in this browser. Then nothing is drawn either, and the panel is dark by itself.
        if (!paper) return true;
        paper.fillStyle = colour;
        paper.fillRect(0, 0, 1, 1);
        const [r, g, b] = paper.getImageData(0, 0, 1, 1).data;
        known.set(colour, (dark = r! * 0.3 + g! * 0.59 + b! * 0.11 < 140));
    }
    return dark;
}

/** A page is dark or light. */
export function isDark(element: Element): boolean {
    for (let one: Element | null = element; one; one = one.parentElement) {
        const colour = getComputedStyle(one).backgroundColor;
        if (!colour || colour === 'transparent' || colour.endsWith(', 0)') || colour.endsWith('/ 0)')) continue;
        return darkness(colour);
    }
    return !matchMedia('(prefers-color-scheme: light)').matches;
}

/** Null where the browser has no canvas to draw on, for example because it is blocked. */
export function stage(root: HTMLElement, own: (element: Element) => boolean, onLook: () => void = () => undefined): Stage | null {
    const page = root === document.body;
    const canvas = document.createElement('canvas');
    canvas.className = 'seasn-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    // Above the page, so that it is seen between and on the boxes, and never in the way of a click.
    canvas.style.cssText = `position:${page ? 'fixed' : 'absolute'};inset:0;width:100%;height:100%;z-index:${page ? 30 : 1};pointer-events:none`;
    const context = canvas.getContext('2d');
    const paper = document.createElement('canvas').getContext('2d');
    if (!context || !paper) return null;
    const field = makeField(root, own);
    const atlas = paper.canvas;
    let ratio = 1;
    let sharp = 1.5;
    let look: Look | null = null;
    let dark = true;
    let show: Fireworks | null = null;
    let hung: Hanging | null = null;
    let festive: Festive | null = null;
    /** What moves in a swarm, one or two kinds, each with its drawings in the atlas. */
    let swarms: { motion: Motion; from: number; arts: number }[] = [];
    let frame = 0;
    let last = 0;
    let seen = 0;
    let leaving = false;
    let resting = false;
    /** The share of the particles that the computer keeps up with. */
    let share = 1;
    let frames = 0;
    let slow = 0;
    /** Lanterns swing so slowly that few pictures a second are enough. On a slow computer they get fewer still, and stay. */
    let lazy = false;
    let well = 0;
    let patience = 6;
    let spent = 0;
    let passed = 0;
    let dirty = true;
    /** Not read again before this. */
    let due = 0;
    let first = 0;
    /** One picture that stands, instead of movement. */
    let stands = false;
    let redraw = 0;
    /** The layer of the beads that sit, and when it was painted. */
    let pane: CanvasRenderingContext2D | null = null;
    let painted = 0;
    let scrolledTo = 0;
    let scrolling = 0;

    const scene: Scene = {
        width: 1, height: 1, time: Math.random() * 100, wind: 0, arts: 1, all: [], count: 0,
        open() {
            let best = Math.random() * scene.width;
            for (let i = 0; i < 2; i++) {
                const other = Math.random() * scene.width;
                if (field.column(other) > field.column(best) + 0.1) best = other;
            }
            return best;
        },
        again: (p) => start(p, false),
    };

    /** Of two swarms the first is the rarer one: every third belongs to it. */
    const swarmOf = (p: Particle) => swarms[swarms.length > 1 && p.n % 3 ? 1 : 0]!;
    const start = (p: Particle, first: boolean) => {
        if (!swarms.length) return;
        const { motion, arts } = swarmOf(p);
        scene.arts = arts;
        // More of them far away than near.
        p.z = 0.35 + 0.65 * Math.random() ** 1.5;
        p.size = motion.size[0] + (motion.size[1] - motion.size[0]) * ((p.z - 0.35) / 0.65);
        p.art = (Math.random() * arts) | 0;
        p.flat = 1;
        p.pace = Math.random();
        p.seen = 0;
        motion.begin(p, scene, first);
    };

    const fill = () => {
        const part = Math.min(1.7, Math.max(page ? 0.36 : 0.3, (scene.width * scene.height) / FULL));
        const most = swarms.length ? Math.max(...swarms.map(({ motion }) => motion.count[look!.strength - 1]!)) * (festive?.few ?? 1) : 0;
        const count = most ? Math.max(3, Math.round(most * part * share)) : 0;
        while (scene.all.length < count) {
            const p: Particle = { x: 0, y: 0, vx: 0, vy: 0, z: 1, size: 1, art: 0, turn: 0, spin: 0, phase: 0, pace: 1, wait: 0, life: 0, seen: 0, flat: 1, free: false, n: scene.all.length, trail: null };
            scene.all.push(p);
            start(p, true);
        }
        scene.count = count;
        canvas.dataset.count = String(count);
    };

    /** What is no swarm of particles: fireworks, and lanterns that hang. */
    const special = () => {
        const shots = festive?.shots?.(dark);
        show = look?.effect === 'fireworks' || shots ? fireworks(look!.strength, () => share, dark, shots, festive?.alone === false ? 0.8 : 1) : null;
        hung = look?.effect === 'fanous' || festive?.hang ? hanging(look!.strength, dark, page, festive?.hang?.(dark), festive?.hangs) : null;
    };
    const hang = () => hung && field.near && hung.place(scene.width, scene.height, field.free);

    const paint = () => {
        const drawn: { motion: Motion; shapes: Shape[] }[] =
            festive?.swarms?.(dark) ?? (look && look.effect !== 'none' && look.effect !== 'fireworks' && look.effect !== 'fanous' && look.effect !== 'own' ? [{ motion: MOTIONS[look.effect], shapes: drawings(look.effect, dark) }] : []);
        const shapes = drawn.flatMap((one) => one.shapes);
        let from = 0;
        swarms = drawn.map(({ motion, shapes }) => ({ motion, from: (from += shapes.length) - shapes.length, arts: shapes.length }));
        atlas.width = CELL * Math.max(1, shapes.length);
        atlas.height = 140;
        shapes.forEach((shape, i) => SMALL.forEach((cell, row) => {
            paper.setTransform(cell / 50, 0, 0, cell / 50, cell * i + cell / 2, [0, 80, 120][row]! + cell / 2);
            brush(paper, shape);
        }));
    };

    const size = () => {
        const width = page ? innerWidth : root.clientWidth;
        const height = page ? innerHeight : root.clientHeight;
        if (!width || !height) return;
        const [w, h] = [scene.width, scene.height];
        // Sharper than this nobody sees on something that moves, and it would cost four times as much on a phone.
        ratio = Math.min(devicePixelRatio || 1, sharp, Math.sqrt(4_200_000 / (width * height)));
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        scene.width = width;
        scene.height = height;
        // A phone that was turned keeps its flakes.
        for (const p of scene.all) {
            p.x *= width / w;
            p.y *= height / h;
        }
        field.size(width, height);
        fill();
        dirty = true;
        due = 0;
        // Setting its size has emptied the canvas.
        if (stands) again(0);
    };

    /** What follows once the page was read. */
    const settle = () => {
        // It may cost one twenty-fifth of the time at most, however long the page is.
        due = performance.now() + Math.max(300, field.took * 25);
        const now = isDark(root);
        if (now !== dark && look) {
            dark = now;
            canvas.dataset.dark = String(dark);
            paint();
            special();
        }
        hang();
        canvas.dataset.look = field.took.toFixed(2);
        canvas.dataset.longest = field.longest.toFixed(2);
        canvas.dataset.looks = String(Number(canvas.dataset.looks ?? 0) + 1);
        onLook();
    };

    const step = (dt: number) => {
        scene.time += dt;
        const t = scene.time;
        // A breeze from two slow waves, and now and then a gust.
        scene.wind = 0.55 * Math.sin(t * 0.17) + 0.35 * Math.sin(t * 0.43 + 1.3) + 0.9 * Math.max(0, Math.sin(t * 0.09 + 2)) ** 6;
        show?.move(scene, dt);
        hung?.move(scene, dt);
        for (let i = 0; i < scene.count; i++) swarmOf(scene.all[i]!).motion.move(scene.all[i]!, scene, dt);
    };

    /** The least room anywhere under it, so that a large one does not reach into a word. */
    const room = (p: Particle) => {
        const r = p.size * 0.42;
        let least = field.room(p.x, p.y);
        if (r > 5 && least) least = Math.min(least, field.room(p.x - r, p.y - r), field.room(p.x + r, p.y - r), field.room(p.x - r, p.y + r), field.room(p.x + r, p.y + r));
        return least;
    };

    /** The thin wet way behind a bead that runs. It dries from its upper end on and never crosses a word. */
    const trail = (p: Particle) => {
        const marks = p.trail!;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.strokeStyle = dark ? '#b9cfdd' : '#5b7f98';
        context.lineCap = 'butt';
        const at = (y: number) => p.vx + Math.sin(y * 0.021 + p.phase) * 5 + Math.sin(y * 0.057 + p.phase * 2) * 2.2;
        // In four pieces, each a little drier than the one below it.
        let part = -1;
        // From the bead itself up to the newest mark.
        let below = p.y;
        for (let i = 0; i < MARKS; i++) {
            const [before, when] = [marks[i * 2]!, marks[i * 2 + 1]!];
            const y = below;
            below = before;
            const wet = 1 - (scene.time - when) / DRY;
            if (before < -90 || wet <= 0) break;
            const next = Math.min(3, ((1 - wet) * 4) | 0);
            if (next !== part) {
                if (part >= 0) context.stroke();
                part = next;
                context.globalAlpha = seen * [0.3, 0.22, 0.14, 0.06][part]!;
                context.lineWidth = Math.max(0.8, p.size * 0.24 * (1 - part * 0.17));
                context.beginPath();
            }
            if (!field.room(at(y), y) || !field.room(at(before), before)) continue;
            context.moveTo(at(y), y);
            context.lineTo(at((y + before) / 2), (y + before) / 2);
            context.lineTo(at(before), before);
        }
        if (part >= 0) context.stroke();
    };

    /** One of them, at its place, faded by what stands under it. */
    const put = (on: CanvasRenderingContext2D, p: Particle, ease: number) => {
        const wet = look!.effect === 'rain';
        const swarm = swarmOf(p);
        const own = wet || swarm.motion.glows || look!.effect === 'fireflies';
        const art = swarm.from + p.art;
        const free = room(p);
        p.seen += (free - p.seen) * ease;
        // On a word it is gone at once, beside one it fades.
        if (free === 0) p.seen = Math.min(p.seen, 0.12);
        const alpha = (free === 0 ? 0 : p.seen) * seen * (wet ? 1 : 0.5 + 0.5 * p.z) * (own ? p.flat : 1);
        if (alpha < 0.02) return;
        on.globalAlpha = alpha;
        const scale = p.size * ratio;
        const sine = Math.sin(p.turn) * scale;
        const cosine = Math.cos(p.turn) * scale;
        const flat = own ? 1 : p.flat;
        on.setTransform(cosine * flat, sine * flat, -sine, cosine, p.x * ratio, p.y * ratio);
        if (scale > 34) on.drawImage(atlas, art * CELL, 0, CELL, CELL, -0.5, -0.5, 1, 1);
        else if (scale > 17) on.drawImage(atlas, art * 40, 80, 40, 40, -0.5, -0.5, 1, 1);
        else on.drawImage(atlas, art * 20, 120, 20, 20, -0.5, -0.5, 1, 1);
    };

    const draw = (dt: number) => {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalAlpha = 1;
        context.clearRect(0, 0, canvas.width, canvas.height);
        if (show) {
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            show.draw(context, field.room, seen);
        }
        hung?.draw(context, seen, ratio);
        if (!scene.count) return;
        const wet = look!.effect === 'rain';
        const ease = Math.min(1, dt * 9);
        if (!wet) {
            for (let i = 0; i < scene.count; i++) put(context, scene.all[i]!, ease);
            return;
        }
        // Beads that sit are painted on a layer of their own, eight times a second. That is enough for how slowly they come and go; only while somebody scrolls it is every time.
        pane ??= document.createElement('canvas').getContext('2d');
        if (!pane) return;
        const glass = pane.canvas;
        const same = glass.width === canvas.width && glass.height === canvas.height;
        if (!same || scene.time - painted > 0.125 || scene.time < painted || scrolledTo !== scrollY || field.busy || performance.now() - scrolling < 200) {
            if (same) {
                pane.setTransform(1, 0, 0, 1, 0, 0);
                pane.clearRect(0, 0, glass.width, glass.height);
            } else [glass.width, glass.height] = [canvas.width, canvas.height];
            const late = Math.min(1, Math.max(dt, scene.time - painted) * 9);
            painted = scene.time;
            scrolledTo = scrollY;
            for (let i = 0; i < scene.count; i++) if (!scene.all[i]!.free) put(pane, scene.all[i]!, late);
        }
        context.globalAlpha = 1;
        context.drawImage(glass, 0, 0);
        for (let i = 0; i < scene.count; i++) {
            const p = scene.all[i]!;
            if (!p.free) continue;
            if (p.trail) trail(p);
            put(context, p, ease);
        }
    };

    /** Only things that hang. */
    const slowly = () => hung && !show && !scene.count;
    const measure = (gap: number, work: number) => {
        // A gap this long was a tab in the background or the page itself, not us.
        if (gap > 400) return;
        frames++;
        passed += gap;
        spent += work;
        if (frames < FRAMES) return;
        const [between, each] = [passed / frames, spent / frames];
        frames = passed = spent = 0;
        canvas.dataset.work = each.toFixed(2);
        canvas.dataset.gap = between.toFixed(1);
        if (slowly()) {
            lazy ||= each > WORK;
            return;
        }
        slow = each > WORK || between > SMOOTH ? slow + 1 : 0;
        if (!slow) {
            // Some of them come back when all has been well for a while, later each time it was too much.
            if (share < 1 && ++well >= patience) {
                well = 0;
                share = Math.min(1, share * 1.3);
                fill();
            }
            return;
        }
        well = 0;
        patience = Math.min(160, patience * 1.5);
        share = Math.max(0.25, share * 0.62);
        fill();
        // Fewer did not help: then less sharp, which halves the dots of a phone.
        if (slow === 2 && ratio > 1) {
            sharp = 1;
            size();
        }
        // Four times in a row in vain: the browser saves power or the computer has other work. Then it rests until the page is looked at anew.
        // Still smooth and within the 2 ms that are allowed at most, a few of them may stay.
        if (slow > 3 && (each > MOST || between > SMOOTH)) {
            resting = true;
            canvas.dataset.resting = 'slow';
        }
    };

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const gap = now - last;
        // No more than about 60 pictures a second, also on faster screens.
        if (gap < (slowly() ? (lazy ? 110 : 29) : 12)) return;
        last = now;
        const began = performance.now();
        const dt = Math.min(0.05, gap / 1000);
        const target = leaving || resting ? 0 : 1;
        seen += Math.sign(target - seen) * Math.min(Math.abs(target - seen), dt * (target ? 0.9 : 3));
        if (!seen && !target) {
            stop();
            context.setTransform(1, 0, 0, 1, 0, 0);
            context.clearRect(0, 0, canvas.width, canvas.height);
            if (leaving) canvas.remove();
            return;
        }
        step(dt);
        draw(dt);
        if (dirty && !field.busy && now >= due) {
            dirty = false;
            field.read(settle);
        }
        measure(gap, performance.now() - began);
    };
    const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
    };
    const run = () => {
        if (stands || frame || document.hidden || !look || look.effect === 'none') return;
        last = performance.now();
        frames = passed = spent = slow = 0;
        frame = requestAnimationFrame(tick);
    };

    const onSight = () => {
        if (document.hidden) return stop();
        resting = low;
        delete canvas.dataset.resting;
        run();
    };
    let covered: EventTarget | null = null;
    const onScroll = ({ target }: Event) => {
        if (!page && !(target instanceof Node && root.contains(target))) return;
        if (stands) {
            // What hangs belongs to the page and goes with it. Where a box within the page scrolled, it looks for room again.
            if (target === document) requestAnimationFrame(() => stands && draw(0));
            return again(170);
        }
        const now = performance.now();
        // A box that scrolls within the page: its words move and nobody knows where to, so nothing is drawn on it until it stands still.
        if (target instanceof Element && (target !== covered || now - scrolling > 150)) {
            covered = target;
            field.cover(target.getBoundingClientRect());
        }
        scrolling = now;
        field.stop();
        dirty = true;
        due = Math.max(due, now + 170);
    };
    /** The standing picture anew, a little later when more is to come. */
    const again = (wait: number) => {
        clearTimeout(redraw);
        redraw = window.setTimeout(still, wait);
    };
    const watch = new MutationObserver((changes) => {
        const other = changes.some(({ type, target, oldValue }) => {
            const element = target instanceof Element ? target : target.parentElement;
            // A curve that grows, or a number that counts, moves no word.
            if (!element || own(element) || element.closest(FULL_OF_WORDS) || element.closest('svg')) return false;
            return type !== 'characterData' || Math.abs((oldValue?.length ?? 0) - (target.nodeValue?.length ?? 0)) > 1;
        });
        if (!other) return;
        if (stands) return again(200);
        const now = performance.now();
        // Once it is calm, but no later than a second after the first change.
        if (!dirty) first = now;
        dirty = true;
        due = Math.max(due, Math.min(now + 120, first + 1000));
    });
    const measureBox = new ResizeObserver(size);

    // A battery that runs low: no browser tells whether its saver is on, but most tell how full it is.
    let low = false;
    let battery: { charging: boolean; level: number; addEventListener: EventTarget['addEventListener']; removeEventListener: EventTarget['removeEventListener'] } | null = null;
    const onPower = () => {
        low = !!battery && !battery.charging && battery.level <= 0.2;
        if (low) canvas.dataset.resting = 'battery';
        resting = low;
        if (!low) run();
    };
    let over = false;
    void (navigator as { getBattery?: () => Promise<NonNullable<typeof battery>> }).getBattery?.().then((found) => {
        if (over) return;
        battery = found;
        for (const name of ['chargingchange', 'levelchange']) battery.addEventListener(name, onPower);
        if (!battery.charging && battery.level <= 0.2) onPower();
    }, () => undefined);

    const still = () => {
        stop();
        field.readNow();
        const now = isDark(root);
        if (now !== dark && look) {
            dark = now;
            paint();
            special();
        }
        hang();
        seen = 1;
        // On the page itself nobody asked for a new picture: everything stays exactly as it hung.
        if (page) hung?.rest();
        else for (let i = 0; i < 150; i++) step(0.02);
        for (const p of scene.all) p.seen = room(p);
        draw(1);
        onLook();
    };

    root.prepend(canvas);
    size();
    document.addEventListener('visibilitychange', onSight);
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    if (page) addEventListener('resize', size);
    else measureBox.observe(root);
    // Opening, closing and other words; not the many small movements of a page.
    watch.observe(root, { subtree: true, childList: true, characterData: true, characterDataOldValue: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'data-state', 'data-open'] });
    if (page) watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });

    return {
        dress(next, drawn) {
            const same = look?.effect === next.effect && festive === drawn;
            const as = same && look?.strength === next.strength;
            look = next;
            festive = drawn;
            dark = isDark(root);
            canvas.dataset.effect = next.effect;
            stands = false;
            if (as) return run();
            special();
            if (!same) {
                scene.all.length = 0;
                seen = 0;
                paint();
            }
            fill();
            if (next.effect === 'none') {
                stop();
                context.setTransform(1, 0, 0, 1, 0, 0);
                context.clearRect(0, 0, canvas.width, canvas.height);
            } else {
                dirty = true;
                due = 0;
                run();
            }
        },
        look() {
            dirty = true;
            due = 0;
        },
        still() {
            stands = true;
            still();
        },
        end() {
            over = true;
            leaving = true;
            stands = false;
            clearTimeout(redraw);
            field.stop();
            document.removeEventListener('visibilitychange', onSight);
            document.removeEventListener('scroll', onScroll, { capture: true });
            removeEventListener('resize', size);
            watch.disconnect();
            measureBox.disconnect();
            for (const name of ['chargingchange', 'levelchange']) battery?.removeEventListener(name, onPower);
            if (!frame || document.hidden) {
                stop();
                canvas.remove();
            }
        },
        get above() {
            return field.near ? field.above : null;
        },
    };
}
