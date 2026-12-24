// Where words and buttons stand. Nothing that moves is drawn there, so nothing is ever harder to read.
// Reading a full page takes some milliseconds. So it is read in pieces, only once it stands still, and never while somebody scrolls.

const CELL = 12;
/** Fully clear this near to a word, and half gone a little further out, so that a flake fades instead of being cut. */
const CLEAR = 9;
const NEAR = 24;
/** So far above and below the page is looked at too: words that scroll into sight are known before they come. */
const AHEAD = 20 * CELL;
/** A terminal and an editor are words from edge to edge. They are not read line by line. The bars in the preview stand for words. */
export const FULL = '.xterm, .cm-editor, .monaco-editor, .ace_editor, .seasn-mini-card i';
/** Reading takes at most this many milliseconds at one time. */
const SLICE = 2;
const idle: (job: () => void) => number = 'requestIdleCallback' in window ? (job) => requestIdleCallback(job, { timeout: 300 }) : (job) => setTimeout(job, 30) as unknown as number;
const forget: (job: number) => void = 'cancelIdleCallback' in window ? (job) => cancelIdleCallback(job) : (job) => clearTimeout(job);
const PARTS = 'INPUT TEXTAREA SELECT CANVAS VIDEO IFRAME IMG PROGRESS METER'.split(' ');
/** More than anybody has in sight. It only keeps a broken page from costing time. */
const MOST = 6000;

export interface Field {
    /** 1 in the open, 0 on words, in between beside them. */
    room(x: number, y: number): number;
    /** How open a column of the page is, for whoever looks for a place to begin. */
    column(x: number): number;
    /** Reads the page a little at a time, whenever the browser has nothing else to do, and calls back when it is through. */
    read(done: () => void): void;
    /** All at once, for a picture that stands. */
    readNow(): void;
    stop(): void;
    readonly busy: boolean;
    /** Nothing is drawn on this box until the next look: it scrolls, and nobody knows where its words are. */
    cover(box: DOMRect): void;
    size(width: number, height: number): void;
    /** How much is free above the first word, button or picture between two places along the top of the page. Only known near the top, see "near". */
    above(from: number, to: number): number;
    /** Nothing to read within this box. It is measured from the top of the page, not of the window. */
    free(x0: number, y0: number, x1: number, y1: number): boolean;
    /** The last look saw the top of the page. */
    readonly near: boolean;
    /** How long the last look took, in milliseconds. */
    readonly took: number;
    /** The longest piece of it at one time. */
    readonly longest: number;
}

/** Cards hold words with room between them, so they are read line by line however small they are. */
const CARDS = "[data-ui='card'], [data-ui='stat'], [data-ui='chart-card'], .seasn-mini-card";
/** It has a colour of its own, a border or a picture behind it. */
const filled = (element: Element) => {
    const { backgroundColor: colour, borderTopWidth, borderTopStyle } = getComputedStyle(element);
    return !(colour === 'transparent' || colour.endsWith(', 0)') || colour.endsWith('/ 0)')) || (borderTopStyle !== 'none' && parseFloat(borderTopWidth) > 0);
};

export function field(root: HTMLElement, own: (element: Element) => boolean): Field {
    let wide = 1;
    let high = 1;
    let tall = 1;
    let cells = new Uint8Array(1);
    let columns = new Uint8Array(1);
    let left = 0;
    let above = 0;
    let scrolled = 0;
    let known: Float32Array = new Float32Array(0);
    let took = 0;
    const range = document.createRange();
    const page = root === document.body;

    const mark = (cells: Uint8Array, x0: number, y0: number, x1: number, y1: number, far: number, value: number) => {
        const from = Math.max(0, Math.floor((x0 - left - far) / CELL));
        const to = Math.min(wide - 1, Math.floor((x1 - left + far) / CELL));
        const last = Math.min(high - 1, Math.floor((y1 - above + AHEAD + far) / CELL));
        for (let y = Math.max(0, Math.floor((y0 - above + AHEAD - far) / CELL)); y <= last; y++) {
            for (let x = from, i = y * wide + from; x <= to; x++, i++) if (cells[i]! > value) cells[i] = value;
        }
    };
    const rects: DOMRect[] = [];
    const airs: number[] = [];
    const take = (r: DOMRect, seen = true, air = 0) => {
        if (r.width <= 1 || r.height <= 1) return;
        rects.push(r);
        airs.push(seen ? r.height * air : -1);
    };

    // One look in small pieces: first the boxes of all words, then the grid, which only takes the place of the old one when it is complete.
    const stack: Element[] = [];
    let box = new DOMRect();
    let next = new Uint8Array(1);
    let scrolledNext = 0;
    let seen = 0;
    let marked = 0;
    let job = 0;
    let longest = 0;
    const stop = () => {
        if (job) forget(job);
        job = 0;
    };
    const begin = () => {
        rects.length = airs.length = 0;
        stack.length = 0;
        stack.push(root);
        seen = marked = took = longest = 0;
        scrolledNext = scrollY;
        box = page ? new DOMRect(0, 0, innerWidth, innerHeight) : root.getBoundingClientRect();
        [left, above] = [box.left, box.top];
        next = new Uint8Array(cells.length).fill(2);
    };
    const visit = (element: Element) => {
        if (element !== root) {
            if (own(element)) return;
            const r = element.getBoundingClientRect();
            // Out of sight with everything in it. A box without a size may still hold something that has one.
            if (r.width && r.height && (r.bottom < box.top - AHEAD || r.top > box.bottom + AHEAD || r.right < box.left || r.left > box.right)) return;
            // Words only for screen readers stand in a box of one pixel.
            if (r.width === 1 && r.height === 1) return;
            if (PARTS.includes(element.tagName) || (element instanceof SVGSVGElement && r.width <= 320 && r.height <= 320) || element.getAttribute('role') === 'switch' || element.matches(FULL)) return take(r);
            if (element instanceof SVGElement) return;
            // A small thing with nothing in it is a sign too: the turning ring while something loads, or a coloured dot.
            if (!element.firstChild && r.width >= 6 && r.height >= 6 && r.width <= 64 && r.height <= 64) return take(r);
            // A small box of its own colour is one thing with what stands in it: a key, a name on its plate. Nothing hangs over its edge.
            if (r.width <= 330 && r.height > 6 && r.height <= 84 && !element.matches(CARDS) && filled(element)) return take(r);
            // A button may be a tall clear area around a small sign: all of it stays free, but only the sign counts as seen.
            if (element.tagName === 'BUTTON') take(r, false);
        }
        for (let node = element.firstChild; node; node = node.nextSibling) {
            if (node instanceof Element) stack.push(node);
            else if (node.nodeType === 3 && node.nodeValue!.trim()) {
                range.selectNodeContents(node);
                // The upper part of a line of text is empty.
                for (const r of range.getClientRects()) take(r, true, 0.22);
            }
        }
    };
    /** Goes on until this time. True when it is through. */
    const more = (until: number) => {
        let steps = 0;
        const start = performance.now();
        const over = () => performance.now() >= until;
        const pause = () => {
            const spent = performance.now() - start;
            took += spent;
            longest = Math.max(longest, spent);
            return false;
        };
        for (; stack.length && seen < MOST; seen++) {
            if (++steps % 12 === 0 && over()) return pause();
            visit(stack.pop()!);
        }
        stack.length = 0;
        for (; marked < rects.length * 2; marked++) {
            if (++steps % 48 === 0 && over()) return pause();
            const r = rects[marked % rects.length]!;
            if (marked < rects.length) mark(next, r.left, r.top, r.right, r.bottom, NEAR, 1);
            else mark(next, r.left, r.top, r.right, r.bottom, CLEAR, 0);
        }
        cells = next;
        scrolled = scrolledNext;
        // Kept as they were read, for whoever hangs something between the words.
        const down = page ? scrolled : 0;
        known = new Float32Array(rects.length * 5);
        rects.forEach((r, i) => known.set([r.left - left, r.top - above + down, r.right - left, r.bottom - above + down, airs[i]!], i * 5));
        for (let x = 0; x < wide; x++) {
            let open = 0;
            for (let y = AHEAD / CELL; y < high - AHEAD / CELL; y++) open += cells[y * wide + x]!;
            columns[x] = (open * 50) / Math.max(1, high - (2 * AHEAD) / CELL);
        }
        pause();
        return true;
    };

    return {
        room(x, y) {
            const cx = (x / CELL) | 0;
            if (y < 0 || y > tall || x < 0 || cx >= wide) return 1;
            // Scrolled further than was looked: nobody knows yet what is there, so it stays free.
            const cy = Math.floor((y + AHEAD + (page ? scrollY - scrolled : 0)) / CELL);
            return cy < 0 || cy >= high ? 0 : cells[cy * wide + cx]! / 2;
        },
        column: (x) => columns[Math.max(0, Math.min(wide - 1, (x / CELL) | 0))]! / 100,
        size(width, height) {
            const [before, old] = [cells, wide];
            wide = Math.ceil(width / CELL) || 1;
            high = Math.ceil((height + 2 * AHEAD) / CELL) || 1;
            tall = height;
            // Nothing is drawn before the page was read once. When only the height changes, as when the bar of a phone's browser slides away, what is known stays.
            stop();
            cells = new Uint8Array(wide * high);
            if (wide === old) return cells.set(before.subarray(0, cells.length));
            columns = new Uint8Array(wide).fill(100);
        },
        read(done) {
            stop();
            begin();
            const go = () => {
                job = 0;
                // The page scrolled meanwhile: what was read so far no longer fits together. Whoever asked asks again once it stands still.
                if (page && scrollY !== scrolledNext) return;
                if (more(performance.now() + SLICE)) done();
                else job = idle(go);
            };
            job = idle(go);
        },
        readNow() {
            stop();
            begin();
            more(Infinity);
        },
        stop,
        get busy() {
            return job !== 0;
        },
        cover(r) {
            mark(cells, r.left, r.top, r.right, r.bottom, 0, 0);
        },
        above(from, to) {
            let least = 99;
            for (let i = 0; i < known.length; i += 5) if (known[i + 4]! >= 0 && known[i + 3]! > 0 && known[i]! < to && known[i + 2]! > from) least = Math.min(least, known[i + 1]! + known[i + 4]!);
            return least;
        },
        free(x0, y0, x1, y1) {
            for (let i = 0; i < known.length; i += 5) if (known[i]! < x1 && known[i + 2]! > x0 && known[i + 1]! < y1 && known[i + 3]! > y0) return false;
            return true;
        },
        get near() {
            return !page || scrolled < AHEAD - 60;
        },
        get took() {
            return took;
        },
        get longest() {
            return longest;
        },
    };
}
