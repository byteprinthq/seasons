<?php

declare(strict_types=1);

namespace Seasons;

/**
 * The celebrations that come ready: how each looks at first, and the rule for its days. Everything is worked out here and asked of nobody.
 * What hangs on a moon may differ by a day where people live, so the owner moves it by hand.
 */
final class Feasts
{
    /**
     * With effect, strength, top line, snow on cards. "own" is the drawing made for this day, see src/decor/festive.ts.
     * The short ones first and the seasons last: when two meet, the upper one shows.
     */
    public const array READY = [
        'birthday' => ['own', 2, 'pennants', false], 'national' => ['own', 2, 'own', false],
        'newyear' => ['own', 2, 'own', false],
        'fitr' => ['own', 2, 'own', false], 'adha' => ['own', 2, 'own', false], 'hijri' => ['own', 1, 'none', false], 'mawlid' => ['own', 1, 'own', false], 'ramadan' => ['own', 2, 'lights', false],
        'nicholas' => ['own', 1, 'garland', false], 'epiphany' => ['own', 1, 'none', false], 'orthodoxchristmas' => ['own', 1, 'garland', false], 'christmas' => ['own', 2, 'garland', true], 'advent' => ['own', 1, 'lights', false],
        'easter' => ['own', 1, 'none', false], 'orthodoxeaster' => ['own', 1, 'none', false], 'carnival' => ['own', 2, 'pennants', false],
        'valentine' => ['own', 2, 'own', false], 'mother' => ['own', 1, 'none', false], 'father' => ['own', 2, 'none', false], 'patrick' => ['own', 2, 'own', false], 'halloween' => ['own', 2, 'own', false], 'thanksgiving' => ['own', 1, 'none', false],
        'dead' => ['own', 2, 'own', false], 'oktoberfest' => ['own', 1, 'own', false],
        'lunar' => ['own', 2, 'own', false], 'midautumn' => ['own', 2, 'none', false], 'diwali' => ['own', 2, 'own', false], 'holi' => ['own', 2, 'none', false], 'nowruz' => ['own', 1, 'none', false], 'hanukkah' => ['own', 2, 'own', false],
        'winter' => ['snow', 1, 'none', true], 'spring' => ['blossom', 1, 'none', false], 'summer' => ['fireflies', 1, 'none', false], 'autumn' => ['leaves', 1, 'none', false],
    ];

    /** How the owner finds them. */
    public const array GROUPS = [
        'seasons' => ['winter', 'spring', 'summer', 'autumn'],
        'everybody' => ['newyear', 'valentine', 'mother', 'father', 'halloween', 'birthday', 'national'],
        'islam' => ['ramadan', 'fitr', 'adha', 'hijri', 'mawlid'],
        'christian' => ['advent', 'nicholas', 'christmas', 'epiphany', 'carnival', 'easter', 'orthodoxchristmas', 'orthodoxeaster'],
        'world' => ['lunar', 'midautumn', 'diwali', 'holi', 'nowruz', 'hanukkah', 'dead', 'thanksgiving', 'oktoberfest', 'patrick'],
    ];

    /** Their days are the same every year. In the northern half of the earth, for the seasons. */
    public const array FIXED = [
        'winter' => ['12-01', '02-29'], 'spring' => ['03-01', '05-31'], 'summer' => ['06-01', '08-31'], 'autumn' => ['09-01', '11-30'],
        'newyear' => ['12-30', '01-02'], 'halloween' => ['10-24', '10-31'], 'valentine' => ['02-13', '02-14'], 'patrick' => ['03-16', '03-17'],
        'nicholas' => ['12-05', '12-06'], 'christmas' => ['12-24', '12-26'], 'epiphany' => ['01-05', '01-06'], 'orthodoxchristmas' => ['01-06', '01-07'], 'dead' => ['11-01', '11-02'],
    ];

    /** Their days are another ones each year. The first five go by the Islamic year, all others by ours. */
    public const array MOVING = ['ramadan', 'fitr', 'adha', 'hijri', 'mawlid', 'advent', 'carnival', 'easter', 'orthodoxeaster', 'mother', 'father', 'thanksgiving', 'oktoberfest', 'lunar', 'midautumn', 'diwali', 'holi', 'nowruz', 'hanukkah'];

    public const array ISLAM = ['ramadan', 'fitr', 'adha', 'hijri', 'mawlid'];

    /** The same day has another date from country to country. Each date with the countries that keep it; the first one stands for all of them. */
    public const array PLACES = [
        'mother' => [['US', 'DE', 'AT', 'CH', 'IT', 'NL', 'CA', 'AU', 'BR', 'TR'], ['GB', 'IE'], ['FR'], ['ES', 'PT', 'HU', 'RO'], ['EG', 'SY', 'LB', 'JO', 'IQ', 'SA', 'AE'], ['SE'], ['NO'], ['PL'], ['MX'], ['RU'], ['TH']],
        'father' => [['US', 'GB', 'FR', 'NL', 'CA', 'TR', 'MX', 'IN'], ['DE'], ['AT', 'BE'], ['CH'], ['ES', 'IT', 'PT'], ['EG', 'SY', 'LB', 'JO', 'AE'], ['PL'], ['RU'], ['SE', 'NO', 'FI', 'EE'], ['AU', 'NZ'], ['BR']],
        'thanksgiving' => [['US'], ['CA']],
    ];

    /**
     * Days on which countries celebrate themselves, as each of them names it, with the colours for pennants and confetti. Only colours, no flags.
     * A country without such a day, or with one that people there argue about, is not in the list; the owner makes a plan of their own for it.
     */
    public const array NATIONS = [
        'AE' => ['12-02', '#ce3b3b', '#2f9e5b', '#f4f4f2', '#3a3f47'], 'AL' => ['11-28', '#d2353a', '#3a3f47'], 'AM' => ['09-21', '#d2353a', '#3d63b8', '#efa23a'], 'AR' => ['07-09', '#7db7e8', '#f4f4f2', '#f0b93a'],
        'AT' => ['10-26', '#d2353a', '#f4f4f2'], 'AZ' => ['05-28', '#3fa2d6', '#d2353a', '#3fa35f'], 'BD' => ['03-26', '#2a7d57', '#e0434c'], 'BE' => ['07-21', '#3a3f47', '#f3c93f', '#dc3d47'],
        'BG' => ['03-03', '#f4f4f2', '#2f9e74', '#d2353a'], 'BH' => ['12-16', '#cf3040', '#f4f4f2'], 'BO' => ['08-06', '#d2353a', '#f3d03f', '#2f8a4e'], 'BR' => ['09-07', '#2f9e4f', '#f5cf3a', '#2f55a4'],
        'CA' => ['07-01', '#dc3a3a', '#f4f4f2'], 'CH' => ['08-01', '#dc3a3a', '#f4f4f2'], 'CI' => ['08-07', '#f08a35', '#f4f4f2', '#2f9e65'], 'CL' => ['09-18', '#d2353a', '#f4f4f2', '#2f55a4'],
        'CM' => ['05-20', '#2a8a5f', '#d2353a', '#f3cf3f'], 'CN' => ['10-01', '#de3a2f', '#f6cf3e'], 'CO' => ['07-20', '#f5cf3a', '#2f55a4', '#d2353a'], 'CR' => ['09-15', '#2f55a4', '#f4f4f2', '#d2353a'],
        'CZ' => ['10-28', '#f4f4f2', '#d2353a', '#35619f'], 'DE' => ['10-03', '#3a3f47', '#d9383a', '#f3c63a'], 'DJ' => ['06-27', '#6fb3e6', '#33a05c', '#f4f4f2', '#d2353a'], 'DK' => ['06-05', '#cf3548', '#f4f4f2'],
        'DO' => ['02-27', '#2f55a4', '#d2353a', '#f4f4f2'], 'DZ' => ['07-05', '#2f8a55', '#f4f4f2', '#d2353a'], 'EC' => ['08-10', '#f5cf3a', '#2f55a4', '#d2353a'], 'EE' => ['02-24', '#3f86cc', '#3a3f47', '#f4f4f2'],
        'EG' => ['07-23', '#ce3b3b', '#f4f4f2', '#3a3f47', '#c9a045'], 'ES' => ['10-12', '#cf3a3a', '#f3c23a'], 'FI' => ['12-06', '#f4f4f2', '#31599e'], 'FR' => ['07-14', '#35559e', '#f4f4f2', '#dd4149'],
        'GE' => ['05-26', '#f4f4f2', '#dc3a3a'], 'GH' => ['03-06', '#cf3548', '#f3cf3f', '#2a7d57'], 'GR' => ['03-25', '#3a6fbd', '#f4f4f2'], 'GT' => ['09-15', '#62a5de', '#f4f4f2'],
        'HN' => ['09-15', '#4f9bd8', '#f4f4f2'], 'HR' => ['05-30', '#d2353a', '#f4f4f2', '#35559e'], 'HU' => ['08-20', '#cd3b4a', '#f4f4f2', '#3f8059'], 'ID' => ['08-17', '#dc3a3a', '#f4f4f2'],
        'IE' => ['03-17', '#2f9e65', '#f4f4f2', '#f08f3d'], 'IN' => ['08-15', '#f39a3d', '#f4f4f2', '#2f8a4e'], 'IQ' => ['10-03', '#ce3b3b', '#f4f4f2', '#3a3f47', '#2f8a4e'], 'IS' => ['06-17', '#35559e', '#f4f4f2', '#d2353a'],
        'IT' => ['06-02', '#2f9450', '#f4f4f2', '#cd3b45'], 'JM' => ['08-06', '#2f9450', '#f5cf3a', '#3a3f47'], 'JO' => ['05-25', '#3a3f47', '#f4f4f2', '#2f8a4e', '#ce3b3b'], 'JP' => ['02-11', '#f4f4f2', '#c93347'],
        'KE' => ['12-12', '#3a3f47', '#b9343c', '#2f7d43', '#f4f4f2'], 'KH' => ['11-09', '#35559e', '#dc3a45', '#f4f4f2'], 'KM' => ['07-06', '#f3cf3f', '#f4f4f2', '#cf3548', '#3f7fc4'], 'KR' => ['08-15', '#f4f4f2', '#cf3a47', '#35559e'],
        'KW' => ['02-25', '#2f8a4e', '#f4f4f2', '#ce3b3b', '#3a3f47'], 'KZ' => ['10-25', '#35aeca', '#f5cf4a'], 'LB' => ['11-22', '#dc3a3a', '#f4f4f2', '#2f9e55'], 'LK' => ['02-04', '#93334a', '#f0b040', '#2a7d63', '#ea8235'],
        'LT' => ['02-16', '#f3bd3f', '#2f7d58', '#c33b40'], 'LU' => ['06-23', '#e0444c', '#f4f4f2', '#4fb2dd'], 'LV' => ['11-18', '#96353f', '#f4f4f2'], 'LY' => ['12-24', '#dc3a3a', '#3a3f47', '#2f9450', '#f4f4f2'],
        'MA' => ['11-18', '#c53a3f', '#2a7d50'], 'MD' => ['08-27', '#35559e', '#f3cf3f', '#cd3b45'], 'MN' => ['07-11', '#cd3b40', '#3171ad', '#f3cf3f'], 'MR' => ['11-28', '#2f9450', '#f3cf3f', '#cd3b40'],
        'MX' => ['09-16', '#2a8060', '#f4f4f2', '#cd3b45'], 'MY' => ['08-31', '#cd3b45', '#f4f4f2', '#2f4a94', '#f3cf3f'], 'NG' => ['10-01', '#2f9462', '#f4f4f2'], 'NI' => ['09-15', '#4f86cc', '#f4f4f2'],
        'NL' => ['04-27', '#ef8a34', '#c23a40', '#f4f4f2', '#35559e'], 'NO' => ['05-17', '#c93a45', '#f4f4f2', '#31477f'], 'NP' => ['09-20', '#cf3548', '#31599e', '#f4f4f2'], 'NZ' => ['02-06', '#31477f', '#cd3b45', '#f4f4f2'],
        'OM' => ['11-20', '#d2353a', '#f4f4f2', '#2f9450'], 'PA' => ['11-03', '#d2353a', '#f4f4f2', '#31599e'], 'PE' => ['07-28', '#d2353a', '#f4f4f2'], 'PH' => ['06-12', '#31599e', '#cd3b45', '#f4f4f2', '#f3cf3f'],
        'PK' => ['08-14', '#2a6b45', '#f4f4f2'], 'PL' => ['11-11', '#f4f4f2', '#d53a50'], 'PS' => ['11-15', '#3a3f47', '#f4f4f2', '#2f8a4e', '#ce3b3b'], 'PT' => ['06-10', '#2a8045', '#dc3a3a', '#f3cf3f'],
        'PY' => ['05-14', '#d2353a', '#f4f4f2', '#31599e'], 'QA' => ['12-18', '#8a2f4c', '#f4f4f2'], 'RO' => ['12-01', '#31599e', '#f3cf3f', '#cd3b40'], 'RS' => ['02-15', '#c43a44', '#31599e', '#f4f4f2'],
        'RU' => ['06-12', '#f4f4f2', '#3560ad', '#d2353a'], 'SA' => ['09-23', '#2a8050', '#f4f4f2'], 'SD' => ['01-01', '#d2353a', '#f4f4f2', '#3a3f47', '#2f8a4e'], 'SE' => ['06-06', '#3271ad', '#f5cb3a'],
        'SG' => ['08-09', '#de3f4b', '#f4f4f2'], 'SI' => ['06-25', '#f4f4f2', '#3560ad', '#d2353a'], 'SK' => ['09-01', '#f4f4f2', '#3560ad', '#d2353a'], 'SN' => ['04-04', '#2a8a55', '#f3cf3f', '#d2353a'],
        'SO' => ['07-01', '#5c9fdd', '#f4f4f2'], 'SV' => ['09-15', '#3f66b8', '#f4f4f2'], 'SY' => ['04-17', '#2f8a4e', '#f4f4f2', '#3a3f47', '#ce3b3b'], 'TH' => ['12-05', '#cf3548', '#f4f4f2', '#35417f'],
        'TN' => ['03-20', '#dc3a3a', '#f4f4f2'], 'TR' => ['10-29', '#dc3a3a', '#f4f4f2'], 'TZ' => ['12-09', '#35a552', '#f3cf3f', '#3a3f47', '#35a0d0'], 'UA' => ['08-24', '#3a78c8', '#f6d23e'],
        'US' => ['07-04', '#c43a4a', '#f4f4f2', '#3b4a86'], 'UY' => ['08-25', '#f4f4f2', '#3f6fbd', '#f3c23f'], 'UZ' => ['09-01', '#3a9fc4', '#f4f4f2', '#3f9f50', '#cd3b45'], 'VE' => ['07-05', '#f5cf3a', '#31599e', '#cd3b45'],
        'VN' => ['09-02', '#dc3a30', '#f6d23e'], 'YE' => ['05-22', '#ce3b3b', '#f4f4f2', '#3a3f47'], 'ZA' => ['04-27', '#2f8a5f', '#f3bd3f', '#d9483a', '#31477f', '#f4f4f2'],
    ];

    /** Which celebrations have a line of their own along the top. */
    public const array LINES = ['national', 'newyear', 'fitr', 'adha', 'mawlid', 'halloween', 'hanukkah', 'valentine', 'patrick', 'dead', 'oktoberfest', 'lunar', 'diwali'];

    /** Every country this day knows, each with the one whose rule it follows. @return array<string, string> */
    public static function places(string $kind): array
    {
        $places = [];
        foreach (self::PLACES[$kind] ?? [] as $group) {
            $places += array_fill_keys($group, $group[0]);
        }

        return $kind === 'national' ? array_combine($all = array_keys(self::NATIONS), $all) : $places;
    }

    /** What the page has to know to draw a plan. @return array<string, mixed> */
    public static function drawn(array $plan): array
    {
        $look = $plan['look'];
        if ($look['effect'] !== 'own' && ($look['top'] ?? 'none') !== 'own') {
            return $look;
        }

        return ['style' => $plan['kind']] + ($plan['kind'] === 'national' ? ['inks' => array_slice(self::NATIONS[$plan['place'] ?? ''] ?? [], 1)] : []) + $look;
    }

    /** First and last day in this year of the calendar it goes by. @return array{string, string} */
    public static function days(string $kind, int $year, ?string $place = null): array
    {
        $place = self::places($kind)[$place ?? ''] ?? null;
        $easter = fn (int $days): string => Year::move(self::easter($year), $days);

        return match ($kind) {
            'ramadan' => [Moon::begins($year, 9), Year::move(Moon::begins($year, 10), -1)],
            'fitr' => [Moon::begins($year, 10), Year::move(Moon::begins($year, 10), 2)],
            'adha' => [Year::move(Moon::begins($year, 12), 9), Year::move(Moon::begins($year, 12), 12)],
            'hijri' => [Moon::begins($year, 1), Moon::begins($year, 1)],
            'mawlid' => self::long(Year::move(Moon::begins($year, 3), 10), 1),
            // From the fourth Sunday before Christmas Day to the day before Christmas Eve.
            'advent' => [Year::move(self::sunday("$year-12-24"), -21), "$year-12-23"],
            // From the Thursday before to the day before Ash Wednesday.
            'carnival' => [$easter(-52), $easter(-47)],
            'easter' => [$easter(-1), $easter(1)],
            'orthodoxeaster' => self::long(Year::move(self::julianEaster($year), -1), 2),
            'mother' => self::long(match ($place) {
                'GB' => $easter(-21), 'ES' => self::nth($year, 5, 0, 1), 'EG' => "$year-03-21", 'SE' => self::nth($year, 5, 0, -1), 'NO' => self::nth($year, 2, 0, 2), 'PL' => "$year-05-26", 'MX' => "$year-05-10",
                // Where the last Sunday of May is Pentecost it is a week later.
                'FR' => ($last = self::nth($year, 5, 0, -1)) === $easter(49) ? Year::move($last, 7) : $last,
                'RU' => self::nth($year, 11, 0, -1), 'TH' => "$year-08-12", default => self::nth($year, 5, 0, 2),
            }),
            'father' => self::long(match ($place) {
                'DE' => $easter(39), 'AT' => self::nth($year, 6, 0, 2), 'CH' => self::nth($year, 6, 0, 1), 'ES' => "$year-03-19", 'EG' => "$year-06-21", 'PL' => "$year-06-23", 'RU' => self::nth($year, 10, 0, 3),
                'SE' => self::nth($year, 11, 0, 2), 'AU' => self::nth($year, 9, 0, 1), 'BR' => self::nth($year, 8, 0, 2), default => self::nth($year, 6, 0, 3),
            }),
            'thanksgiving' => self::long($place === 'CA' ? self::nth($year, 10, 1, 2) : self::nth($year, 11, 4, 4)),
            // From the Saturday after 15 September to the first Sunday of October, or to the 3rd when that Sunday comes earlier.
            'oktoberfest' => [Year::move(self::sunday("$year-09-23"), -1), max(self::nth($year, 10, 0, 1), "$year-10-03")],
            'lunar' => self::long(Year::move(Moon::chinese($year, 1), -1), 7),
            'midautumn' => self::long(Year::move(Moon::chinese($year, 8), 13), 2),
            'diwali' => self::long(Year::move(Moon::diwali($year), -2), 4),
            'holi' => self::long(Year::move(Moon::holi($year), -1), 1),
            'nowruz' => self::long(Year::move(Moon::nowruz($year), -1), 4),
            // It begins on the evening before the first day.
            'hanukkah' => self::long(Year::move(self::hanukkah($year), -1), 8),
        };
    }

    /** @return array{string, string} */
    private static function long(string $first, int $more = 0): array
    {
        return [$first, Year::move($first, $more)];
    }

    /** The last Sunday up to this day, itself included. */
    private static function sunday(string $day): string
    {
        return Year::move($day, -(int) date_create("$day UTC")->format('w'));
    }

    /** The first, second … or with -1 the last weekday of a month. Sunday is 0. */
    private static function nth(int $year, int $month, int $weekday, int $n): string
    {
        $first = sprintf('%d-%02d-01', $n < 0 && $month === 12 ? $year + 1 : $year, $n < 0 ? $month % 12 + 1 : $month);
        $at = (int) date_create("$first UTC")->format('w');

        return Year::move($first, ($weekday - $at + 7) % 7 + ($n < 0 ? $n : $n - 1) * 7);
    }

    /** Easter Sunday of the western churches. */
    public static function easter(int $year): string
    {
        [$a, $b, $c] = [$year % 19, intdiv($year, 100), $year % 100];
        $h = (19 * $a + $b - intdiv($b, 4) - intdiv($b - intdiv($b + 8, 25) + 1, 3) + 15) % 30;
        $l = (32 + 2 * ($b % 4) + 2 * intdiv($c, 4) - $h - $c % 4) % 7;
        $n = $h + $l - 7 * intdiv($a + 11 * $h + 22 * $l, 451) + 114;

        return sprintf('%d-%02d-%02d', $year, intdiv($n, 31), $n % 31 + 1);
    }

    /** Easter Sunday of the eastern churches, counted in the old calendar and told in ours. */
    public static function julianEaster(int $year): string
    {
        $d = (19 * ($year % 19) + 15) % 30;
        $n = $d + (2 * ($year % 4) + 4 * ($year % 7) - $d + 34) % 7 + 114;

        return Year::move(sprintf('%d-%02d-%02d', $year, intdiv($n, 31), $n % 31 + 1), intdiv($year, 100) - intdiv($year, 400) - 2);
    }

    /** The 25th of Kislev in this year, by the arithmetic of the Jewish calendar. */
    public static function hanukkah(int $year): string
    {
        $new = function (int $of): int {
            $months = intdiv(235 * $of - 234, 19);
            $parts = 12084 + 13753 * $months;
            $day = $months * 29 + intdiv($parts, 25920);

            return (3 * ($day + 1)) % 7 < 3 ? $day + 1 : $day;
        };
        $begins = function (int $of) use ($new): int {
            [$before, $day, $after] = [$new($of - 1), $new($of), $new($of + 1)];

            return $day + ($after - $day === 356 ? 2 : ($day - $before === 382 ? 1 : 0));
        };
        $hebrew = $year + 3761;
        // Tishri has 30 days, Heshvan 29 or, in a long year, 30.
        $days = $begins($hebrew) + 30 + (in_array($begins($hebrew + 1) - $begins($hebrew), [355, 385], true) ? 30 : 29) + 24;

        // Day 0 of this count is 6 October of the year -3760, 2092590 days before 1 January 1970.
        return Year::move('1970-01-01', $days - 2092590);
    }
}
