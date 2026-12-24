import { http, useExtensionTranslation } from '@pterodactyl/sdk';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

export type Say = (key: string, values?: Record<string, string | number>) => string;
type Words = { [key: string]: string | Words };

const GROUP = 'ext-seasons::ui';

async function load(language: string): Promise<Words> {
    const { data } = await http.get<Record<string, Record<string, Words>>>('/locales/locale.json', { params: { locale: language, namespace: GROUP }, timeout: 8000 });
    return data[language]?.[GROUP] ?? {};
}

function find(words: Words | undefined, key: string): string | undefined {
    const found = key.split('.').reduce<string | Words | undefined>((from, part) => (typeof from === 'object' ? from[part] : undefined), words);
    return typeof found === 'string' ? found : undefined;
}

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{\{([\w.-]+)\}\}/g, (all, name: string) => String(values[name] ?? all));

/**
 * The words of the owner's page, from resources/lang/<language>/ui.php. The few words other people see come with the page itself, see live.ts.
 *
 * For any language but English the panel asks its own route for two at once ("ar+en"), and that route refuses. Then each language is asked for by
 * itself. Until the words are there nothing is said, never the name of a word.
 */
export function useWords() {
    const { t: panel, locale, ready } = useExtensionTranslation('ui');
    const missing = panel('title') === 'title';
    // The panel's own way to the words never says that it failed. After a while this asks itself.
    const [late, setLate] = useState(false);
    useEffect(() => {
        if (!missing || ready) return;
        const timer = setTimeout(() => setLate(true), 4000);
        return () => clearTimeout(timer);
    }, [missing, ready]);
    const language = locale.slice(0, 2).toLowerCase();
    const { data, isError, refetch } = useQuery({
        queryKey: ['seasn', 'words', language],
        queryFn: () => Promise.all([load(language).catch((): Words => ({})), load('en')]),
        enabled: missing && (ready || late),
        retry: 1,
        staleTime: Infinity,
        gcTime: Infinity,
    });
    const own: Say = (key, values = {}) => (data ? fill(find(data[0], key) ?? find(data[1], key) ?? '', values) : '');
    const say: Say = missing ? own : panel;
    const dir = language === 'ar' ? ('rtl' as const) : ('ltr' as const);
    // Names and dates keep their own direction inside an Arabic sentence.
    const t: Say = dir === 'rtl' ? (key, values = {}) => say(key, Object.fromEntries(Object.entries(values).map(([name, value]) => [name, typeof value === 'string' ? `\u2068${value}\u2069` : value]))) : say;
    return { t, silent: missing && !data, failed: missing && isError, again: () => void refetch(), locale, language, dir };
}
