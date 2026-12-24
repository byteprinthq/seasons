<?php

declare(strict_types=1);

namespace Seasons;

use Pterodactyl\Services\Extensions\ExtensionSettings;

/** What the owner chose: one list of plans in the order that decides, "now" above them all, and where people see it. */
final class Plans
{
    public const array EFFECTS = ['none', 'snow', 'leaves', 'blossom', 'rain', 'fireflies', 'fanous', 'lanterns', 'confetti', 'fireworks', 'own'];

    public const array TOPS = ['none', 'lights', 'colours', 'garland', 'pennants', 'own'];

    public const array LANGUAGES = ['en', 'ar', 'de', 'fr', 'es', 'ru', 'zh-Hans'];

    /** So many plans of their own the owner can have. */
    public const int MOST = 40;

    public const string KEY = 'plans';

    /** How many days ahead a page that stays open knows what comes. */
    private const int AHEAD = 45;

    /** Nothing is on until the owner says so. "Now" begins with what fits the time of the year, and with that alone. @return array<string, mixed> */
    public static function start(?int $month = null): array
    {
        $fits = ['snow', 'blossom', 'fireflies', 'leaves'][intdiv(($month ?? (int) date('n')) % 12, 3)];
        $plans = [];
        foreach (array_keys(Feasts::READY) as $kind) {
            $plans[] = self::ready($kind);
        }

        return ['half' => 'north', 'where' => ['signin' => true, 'inside' => true, 'work' => false], 'now' => ['on' => false, 'until' => null, 'look' => self::look($fits, 2, 'none', false)], 'plans' => $plans];
    }

    /** @return array<string, mixed> */
    private static function ready(string $kind): array
    {
        [$effect, $strength, $top, $cards] = Feasts::READY[$kind];

        return ['id' => $kind, 'kind' => $kind, 'name' => null, 'place' => null, 'on' => false, 'from' => null, 'to' => null, 'shift' => null, 'look' => ['evening' => $kind === 'summer'] + self::look($effect, $strength, $top, $cards)];
    }

    /** @return array<string, mixed> */
    private static function look(string $effect, int $strength, string $top, bool $cards): array
    {
        return ['effect' => $effect, 'strength' => $strength, 'top' => $top, 'cards' => $cards, 'evening' => false, 'greeting' => []];
    }

    /** @return array<string, mixed> */
    public static function read(ExtensionSettings $settings): array
    {
        $kept = $settings->get(self::KEY);
        if (! is_array($kept)) {
            return self::start();
        }
        // A ready plan that a later version brings along is switched off. It stands above the seasons, or nobody would ever see it.
        $missing = array_map(self::ready(...), array_values(array_diff(array_keys(Feasts::READY), array_column($kept['plans'], 'kind'))));
        $plans = array_map(fn (array $plan): array => $plan + ['place' => null], $kept['plans']);
        $at = array_find_key($plans, fn (array $plan): bool => in_array($plan['kind'], Feasts::GROUPS['seasons'], true)) ?? count($plans);

        return ['plans' => [...array_slice($plans, 0, $at), ...$missing, ...array_slice($plans, $at)]] + $kept;
    }

    /** Changes with every change of the owner, so that two administrators do not undo each other's work without noticing. */
    public static function mark(array $all): string
    {
        // The database keeps the names within an object in an order of its own.
        $sort = function (mixed $part) use (&$sort): mixed {
            if (is_array($part)) {
                array_is_list($part) || ksort($part);

                return array_map($sort, $part);
            }

            return $part;
        };

        return substr(hash('sha256', json_encode($sort($all), JSON_THROW_ON_ERROR)), 0, 16);
    }

    /**
     * What is on from today on, one after the other, days without anything left out.
     *
     * @return list<array{from: int, to: int, plan: string, last: string, look: array<string, mixed>}>
     */
    public static function coming(array $all, string $zone, ?int $now = null, int $days = self::AHEAD): array
    {
        $today = Year::today($zone, $now);
        $end = Year::move($today, $days);
        $lines = [];
        if ($all['now']['on'] && $all['now']['until'] !== null && $all['now']['until'] >= $today) {
            $lines[] = ['now', $today, $all['now']['until'], $all['now']['look']];
        }
        foreach ($all['plans'] as $plan) {
            foreach ($plan['on'] ? Year::times($plan, $all['half'], (int) substr($today, 0, 4) - 1, (int) substr($end, 0, 4)) : [] as $time) {
                if ($time['to'] >= $today && $time['from'] <= $end) {
                    $lines[] = [$plan['id'], $time['from'], $time['to'], Feasts::drawn($plan)];
                }
            }
        }
        $coming = [];
        for ($day = $today; $lines !== [] && $day <= $end; $day = $next) {
            // The first line that holds the day wins; it lasts until its end or until a line above it begins.
            $next = Year::move($end, 1);
            $wins = null;
            foreach ($lines as [$id, $from, $to, $look]) {
                if ($from > $day) {
                    $next = min($next, $from);
                } elseif ($to >= $day) {
                    $wins = [$id, $look];
                    $next = min($next, Year::move($to, 1));
                    break;
                }
            }
            if ($wins !== null) {
                $coming[] = ['from' => Year::begins($day, $zone), 'to' => Year::begins($next, $zone), 'plan' => $wins[0], 'last' => Year::move($next, -1), 'look' => $wins[1]];
            }
        }

        return $coming;
    }

    /** The greeting in the reader's language, else in English, else in the first one there is. @return array{text: string, lang: string}|null */
    public static function greeting(array $texts, string $language): ?array
    {
        $texts = array_filter($texts, fn (mixed $text): bool => is_string($text) && trim($text) !== '');
        $own = array_find(self::LANGUAGES, fn (string $one): bool => substr($one, 0, 2) === substr(strtolower($language), 0, 2)) ?? 'en';
        $lang = isset($texts[$own]) ? $own : (isset($texts['en']) ? 'en' : array_key_first($texts));

        return $lang === null ? null : ['text' => $texts[$lang], 'lang' => $lang];
    }
}
