import { http, type ExtensionConfig } from '@pterodactyl/sdk';
import { useSyncExternalStore } from 'react';
import type { Decor } from './decor';
import type { Look } from './look';

/** What the panel puts into the page for the reader. Nothing at all when nothing is on or comes soon. See php/Live.php. */
export interface Live {
    coming: { from: number; to: number; look: Look & { greeting: { text: string; lang: string } | null } }[];
    /** Also on the console and in the file editor. */
    work: boolean;
    /** The reader's own choice; null as long as they made none. */
    off: boolean | null;
    words: { off: string; on: string; gone: string; undo: string; failed: string; title: string; help: string };
    lang: string;
}
export type Shown = Live['coming'][number]['look'];

/** Where a visitor's choice is kept: there is no account yet to keep it with. */
const KEPT = 'seasons.off';
const visitor = () => {
    try {
        return localStorage.getItem(KEPT) === '1';
    } catch {
        return false;
    }
};

let live: Live | null = null;
let off = false;
let path: string | null = null;
let held = 0;
let version = 0;
let decor: Decor | null = null;
let asked = 0;
/** This browser cannot draw. Then the page is a plain one, and there is nothing to switch off. */
let blank = false;
let timer = 0;
const listeners = new Set<() => void>();

/** The console and the file editor are for work: /server/<id> and /server/<id>/files/edit. */
export const isWork = (where: string) => /^\/server\/[^/]+(\/files\/[^/]+)?\/?$/.test(where);
export const isEvening = (hour: number) => hour >= 18 || hour < 6;

const now = () => {
    const second = Date.now() / 1000;
    return live?.coming.find((one) => one.from <= second && second < one.to)?.look ?? null;
};

/** All of it or nothing: whatever goes wrong while drawing, the panel stays as it is without us. */
function put(look: Look) {
    try {
        decor!.dress(look, !look.evening || isEvening(new Date().getHours()));
        blank = decor!.blank;
    } catch {
        blank = true;
    }
    if (!blank) return;
    decor?.end();
    decor = null;
}

function follow() {
    clearTimeout(timer);
    const look = now();
    const wanted = look && !blank && !off && !held && path !== null && (live!.work || !isWork(path)) && window.top === window;
    const turn = ++asked;
    if (!wanted) {
        decor?.end();
        decor = null;
    } else if (decor) {
        put(look);
        decor?.look();
    } else {
        // The drawings are only fetched when there is something to draw.
        void import('./decor').then(
            ({ decorate }) => {
                if (turn !== asked) return;
                decor = decorate();
                put(look);
                if (blank) tell();
            },
            () => undefined
        );
    }
    if (live) {
        // A page that stays open changes by itself: at the next beginning or end, and on the hour for the evening.
        const second = Date.now() / 1000;
        const next = Math.min(...live.coming.flatMap((one) => [one.from, one.to]).filter((one) => one > second), second + 3600 - (second % 3600));
        timer = window.setTimeout(() => (follow(), tell()), Math.max(1000, (next - second) * 1000 + 200));
    }
}
const tell = () => {
    version++;
    listeners.forEach((listener) => listener());
};

export function begin(config: ExtensionConfig) {
    renew((config.live as unknown as Live | null) ?? null);
}

/** The owner saved: this page shows it at once. */
export function renew(next: Live | null) {
    live = next;
    off = live?.off ?? visitor();
    follow();
    tell();
}

export function goes(to: string | null) {
    if (path === to) return;
    path = to;
    follow();
}

/** While the preview runs the page itself stays plain. */
export function hold() {
    held++;
    follow();
    return () => {
        held--;
        follow();
    };
}

export async function choose(next: boolean, account: boolean) {
    const before = off;
    off = next;
    follow();
    tell();
    try {
        localStorage[next ? 'setItem' : 'removeItem'](KEPT, '1');
    } catch {
        // A browser that keeps nothing: then it holds until the page is loaded anew.
    }
    if (!account) return;
    try {
        await http.put('/api/client/extensions/seasons/mine', { off: next });
        if (live) live = { ...live, off: next };
    } catch (error) {
        off = before;
        follow();
        tell();
        throw error;
    }
}

const listen = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
};
export function useLive() {
    useSyncExternalStore(listen, () => version);
    return { look: blank ? null : now(), off, words: live?.words ?? null, lang: live?.lang ?? 'en' };
}
/** For places of the panel that have no direction of their own, such as its short messages: the sentence brings it along. */
export const turned = (text: string, language: string) => (side(language) === 'rtl' ? `\u2067${text}\u2069` : text);
export const side = (language: string) => (language.startsWith('ar') ? ('rtl' as const) : ('ltr' as const));
