<?php

declare(strict_types=1);

namespace Seasons;

use DateTimeImmutable;
use DateTimeZone;

/** On which days a plan is on. Days are plain text, 2027-02-08, so they are the same in every time zone and compare as they read. */
final class Year
{
    /** @var array<string, array{string, string}> */
    private static array $kept = [];

    private const array SOUTH = ['winter' => 'summer', 'summer' => 'winter', 'spring' => 'autumn', 'autumn' => 'spring'];

    /** The usual days of a plan, null when it has none. @return array{string, string}|null */
    public static function usual(string $kind, string $half, ?string $place = null): ?array
    {
        if ($kind === 'national') {
            return isset(Feasts::NATIONS[$place]) ? [Feasts::NATIONS[$place][0], Feasts::NATIONS[$place][0]] : null;
        }

        return Feasts::FIXED[$half === 'south' ? self::SOUTH[$kind] ?? $kind : $kind] ?? null;
    }

    /**
     * Every time this plan is on that begins in one of these years.
     *
     * @param  array{kind: string, place?: ?string, from?: ?string, to?: ?string, shift?: ?array{year: int, days: int}}  $plan
     * @return list<array{from: string, to: string, year?: int}>
     */
    public static function times(array $plan, string $half, int $first, int $last): array
    {
        if (in_array($plan['kind'], Feasts::MOVING, true)) {
            return self::moving($plan['kind'], $plan['place'] ?? null, $plan['shift'] ?? null, $first, $last);
        }
        [$from, $to] = isset($plan['from'], $plan['to']) ? [$plan['from'], $plan['to']] : self::usual($plan['kind'], $half, $plan['place'] ?? null) ?? [null, null];
        if ($from === null) {
            return [];
        }

        return array_map(fn (int $year): array => ['from' => self::day($year, $from), 'to' => self::day($to < $from ? $year + 1 : $year, $to)], range($first, $last));
    }

    /** @return list<array{from: string, to: string, year: int}> */
    private static function moving(string $kind, ?string $place, ?array $shift, int $first, int $last): array
    {
        $times = [];
        for ($year = in_array($kind, Feasts::ISLAM, true) ? Moon::year("$first-01-01") : $first; ; $year++) {
            [$from, $to] = self::$kept["$kind $place $year"] ??= Feasts::days($kind, $year, $place);
            // The owner moved the days of this one year.
            if ($shift !== null && $shift['year'] === $year) {
                [$from, $to] = [self::move($from, $shift['days']), self::move($to, $shift['days'])];
            }
            if ((int) substr($from, 0, 4) > $last) {
                return $times;
            }
            if ((int) substr($from, 0, 4) >= $first) {
                $times[] = ['from' => $from, 'to' => $to, 'year' => $year];
            }
        }
    }

    /** A day of the year in this year. The 29th of February is the 28th when there is none. */
    private static function day(int $year, string $day): string
    {
        return $day === '02-29' && ! checkdate(2, 29, $year) ? "$year-02-28" : "$year-$day";
    }

    public static function move(string $day, int $days): string
    {
        return (new DateTimeImmutable($day, new DateTimeZone('UTC')))->modify(sprintf('%+d days', $days))->format('Y-m-d');
    }

    /** The second at which a day begins in this time zone. Where the clock jumps over midnight, the first second there is. */
    public static function begins(string $day, string $zone): int
    {
        return (new DateTimeImmutable($day.' 00:00:00', new DateTimeZone($zone)))->getTimestamp();
    }

    public static function today(string $zone, ?int $now = null): string
    {
        return (new DateTimeImmutable('@'.($now ?? time())))->setTimezone(new DateTimeZone($zone))->format('Y-m-d');
    }
}
