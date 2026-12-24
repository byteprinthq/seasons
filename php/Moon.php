<?php

declare(strict_types=1);

namespace Seasons;

use DateTimeImmutable;
use DateTimeZone;

/**
 * The Islamic calendar, worked out here and asked of nobody. A month begins on the day after the evening on which, seen from Mecca, the new moon has
 * passed and the moon sets later than the sun. That is the rule of the calendar of Saudi Arabia. Countries that wait until somebody has seen the moon
 * begin a day later, now and then two: the owner moves the days by hand.
 *
 * The formulas are those of Jean Meeus, Astronomical Algorithms, chapters 25, 47 and 49, cut down to what a calendar needs.
 */
final class Moon
{
    private const float LATITUDE = 21.4225;

    private const float LONGITUDE = 39.8262;

    /** The new moon that begins Muharram 1445, counted from January 2000. */
    private const int NEW_MOON_1445 = 291;

    /** @var array<int, string> */
    private static array $kept = [];

    /** The first day of a month as 2027-02-08. A month beyond the twelfth belongs to the next year. */
    public static function begins(int $year, int $month): string
    {
        $k = self::NEW_MOON_1445 + ($year - 1445) * 12 + $month - 1;

        return self::$kept[$k] ??= self::afterNewMoon($k);
    }

    /** The Islamic year in which this day of our calendar lies. */
    public static function year(string $day): int
    {
        // Good to within a few days, so ask the days around it.
        $guess = (int) floor(((new DateTimeImmutable($day))->getTimestamp() / 86400 + 492148) / 354.36707) + 1;
        while (self::begins($guess, 1) > $day) {
            $guess--;
        }
        while (self::begins($guess + 1, 1) <= $day) {
            $guess++;
        }

        return $guess;
    }

    private static function afterNewMoon(int $k): string
    {
        $new = self::newMoon($k);
        // The day in Mecca, three hours before London.
        $day = floor($new + 0.5 + 3 / 24) - 0.5;
        for ($tries = 0; $tries < 4; $tries++, $day++) {
            $sunset = self::sunset($day);
            if ($new < $sunset && self::moonHeight($sunset) > 0.125) {
                break;
            }
        }

        return (new DateTimeImmutable('@'.(int) round(($day + 1 - 2440587.5) * 86400)))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d');
    }

    /** The moment of the new moon as a Julian date in world time. */
    private static function newMoon(int|float $k): float
    {
        $t = $k / 1236.85;
        $day = 2451550.09766 + 29.530588861 * $k + 0.00015437 * $t ** 2;
        $e = 1 - 0.002516 * $t - 0.0000074 * $t ** 2;
        $sun = 2.5534 + 29.10535670 * $k - 0.0000014 * $t ** 2;
        $moon = 201.5643 + 385.81693528 * $k + 0.0107582 * $t ** 2;
        $lat = 160.7108 + 390.67050284 * $k - 0.0016118 * $t ** 2;
        $node = 124.7746 - 1.56375588 * $k + 0.0020672 * $t ** 2;
        // With a half added to its number it is the full moon that follows; its largest terms differ a little.
        $full = $k != floor($k);
        foreach ([
            [$full ? -0.40614 : -0.40720, $moon], [($full ? 0.17302 : 0.17241) * $e, $sun], [$full ? 0.01614 : 0.01608, 2 * $moon], [$full ? 0.01043 : 0.01039, 2 * $lat], [($full ? 0.00734 : 0.00739) * $e, $moon - $sun], [($full ? -0.00515 : -0.00514) * $e, $moon + $sun],
            [0.00208 * $e * $e, 2 * $sun], [-0.00111, $moon - 2 * $lat], [-0.00057, $moon + 2 * $lat], [0.00056 * $e, 2 * $moon + $sun], [-0.00042, 3 * $moon],
            [0.00042 * $e, $sun + 2 * $lat], [0.00038 * $e, $sun - 2 * $lat], [-0.00024 * $e, 2 * $moon - $sun], [-0.00017, $node],
            [0.000325, 299.77 + 0.107408 * $k], [0.000165, 251.88 + 0.016321 * $k], [0.000164, 251.83 + 26.651886 * $k], [0.000126, 349.42 + 36.412478 * $k],
        ] as [$size, $angle]) {
            $day += $size * sin(deg2rad($angle));
        }

        return $day - self::clockError($day);
    }

    /** The first new moon after a day, as its number. */
    private static function next(string $day): int
    {
        $from = self::julian($day);
        $k = (int) floor(($from - 2451550.1) / 29.530588861) - 1;
        while (self::newMoon($k) < $from) {
            $k++;
        }

        return $k;
    }

    private static function julian(string $day): float
    {
        return (new DateTimeImmutable("$day UTC"))->getTimestamp() / 86400 + 2440587.5;
    }

    /** The day of a moment on the clock of a place so many hours before London, and the hour there. @return array{string, float} */
    private static function local(float $moment, float $hours): array
    {
        $at = $moment + 0.5 + $hours / 24;

        return [gmdate('Y-m-d', (int) round((floor($at) - 0.5 - 2440587.5) * 86400)), ($at - floor($at)) * 24];
    }

    /** Where the sun stands on its way through the year, in degrees from the beginning of spring. */
    private static function sunWay(float $moment): float
    {
        $n = $moment + self::clockError($moment) - 2451545;
        $g = deg2rad(357.5291 + 0.98560028 * $n);
        $node = deg2rad(125.04 - 0.0529538 * $n);
        $way = 280.46646 + 0.98564736 * $n + 0.0000000000004 * $n ** 2 + (1.914602 - 0.0000001319 * $n) * sin($g) + 0.019993 * sin(2 * $g) + 0.000289 * sin(3 * $g) - 0.00569 - 0.00478 * sin($node);

        return $way - 360 * floor($way / 360);
    }

    /** The moment at which the sun reaches this place, near a day. */
    private static function sunAt(float $degrees, string $near): float
    {
        $moment = self::julian($near);
        for ($n = 0; $n < 6; $n++) {
            $moment += self::turn($degrees - self::sunWay($moment)) * 365.2422 / 360;
        }

        return $moment;
    }

    /** The first day of a month of the Chinese calendar. The eleventh month holds the winter solstice; a year of thirteen has its extra month where the sun enters no new sign. */
    public static function chinese(int $year, int $month): string
    {
        $begin = fn (int $k): string => self::local(self::newMoon($k), 8)[0];
        $eleventh = function (int $of) use ($begin): int {
            $solstice = self::local(self::sunAt(270, "$of-12-21"), 8)[0];
            $k = self::next("$of-11-15");
            while ($begin($k + 1) <= $solstice) {
                $k++;
            }

            return $k;
        };
        [$first, $last] = [$eleventh($year - 1), $eleventh($year)];
        $at = $month + 1;
        if ($last - $first === 13) {
            $sign = fn (int $k): int => (int) floor(self::sunWay(self::julian($begin($k)) - 8 / 24) / 30);
            for ($n = 1; $n < 13 && $sign($first + $n) !== $sign($first + $n + 1); $n++);
            $at += $n <= $at ? 1 : 0;
        }

        return $begin($first + $at);
    }

    /** The number of the first or last new moon of an autumn or spring at which the sun stands in this sign of the Indian calendar. */
    private static function indian(int $year, int $sign, string $from, bool $last): int
    {
        // The Indian signs are counted from the stars. They run ahead of ours by this much.
        $ahead = 23.853 + 0.01397 * ($year - 2000);
        $in = fn (int $k): bool => (int) floor(fmod(self::sunWay(self::newMoon($k)) - $ahead + 360, 360) / 30) === $sign;
        $k = self::next("$year-$from");
        while (! $in($k)) {
            $k++;
        }

        return $last && $in($k + 1) ? $k + 1 : $k;
    }

    /** The evening of the lights: the one after whose sunset it is still the day of the new moon. */
    public static function diwali(int $year): string
    {
        [$day, $hour] = self::local(self::newMoon(self::indian($year, 6, '10-01', false)), 5.5);

        return $hour < 18.75 ? Year::move($day, -1) : $day;
    }

    /** The day of the colours, after the night of the full moon. */
    public static function holi(int $year): string
    {
        [$day, $hour] = self::local(self::newMoon(self::indian($year, 10, '01-20', true) + 0.5), 5.5);

        return $hour < 17 ? $day : Year::move($day, 1);
    }

    /** The first day of the Iranian year: that of the beginning of spring, or the next one when it comes after noon in Tehran. */
    public static function nowruz(int $year): string
    {
        [$day, $hour] = self::local(self::sunAt(0, "$year-03-20"), 3.5);

        return $hour < 12 ? $day : Year::move($day, 1);
    }

    /** How far the even time of the formulas runs ahead of the clock, in days. */
    private static function clockError(float $day): float
    {
        $t = 2000 + ($day - 2451545) / 365.25 - 2000;

        return (62.92 + 0.32217 * $t + 0.005589 * $t ** 2) / 86400;
    }

    /** Right ascension and declination of the sun, in degrees. @return array{float, float} */
    private static function sun(float $day): array
    {
        $n = $day - 2451545;
        $g = deg2rad(357.529 + 0.98560028 * $n);
        $long = deg2rad(280.459 + 0.98564736 * $n + 1.915 * sin($g) + 0.020 * sin(2 * $g));
        $tilt = deg2rad(23.439 - 0.00000036 * $n);

        return [rad2deg(atan2(cos($tilt) * sin($long), cos($long))), rad2deg(asin(sin($tilt) * sin($long)))];
    }

    /** Sunset in Mecca on the day that begins at this Julian date. */
    private static function sunset(float $day): float
    {
        $moment = $day + 0.63;
        for ($n = 0; $n < 3; $n++) {
            [$ascension, $declination] = self::sun($moment);
            $cos = (sin(deg2rad(-0.833)) - sin(deg2rad(self::LATITUDE)) * sin(deg2rad($declination))) / (cos(deg2rad(self::LATITUDE)) * cos(deg2rad($declination)));
            $moment += self::turn(rad2deg(acos($cos)) - self::hourAngle($moment, $ascension)) / 360.98565;
        }

        return $moment;
    }

    private static function moonHeight(float $moment): float
    {
        $t = ($moment - 2451545) / 36525;
        $long = 218.3164477 + 481267.88123421 * $t;
        $d = deg2rad(297.8501921 + 445267.1114034 * $t);
        $s = deg2rad(357.5291092 + 35999.0502909 * $t);
        $m = deg2rad(134.9633964 + 477198.8675055 * $t);
        $f = deg2rad(93.2720950 + 483202.0175233 * $t);
        $long += 6.288774 * sin($m) + 1.274027 * sin(2 * $d - $m) + 0.658314 * sin(2 * $d) + 0.213618 * sin(2 * $m) - 0.185116 * sin($s) - 0.114332 * sin(2 * $f)
            + 0.058793 * sin(2 * $d - 2 * $m) + 0.057066 * sin(2 * $d - $s - $m) + 0.053322 * sin(2 * $d + $m) + 0.045758 * sin(2 * $d - $s) - 0.040923 * sin($s - $m)
            - 0.034720 * sin($d) - 0.030383 * sin($s + $m) + 0.015327 * sin(2 * $d - 2 * $f) - 0.012528 * sin($m + 2 * $f) + 0.010980 * sin($m - 2 * $f);
        $lat = 5.128122 * sin($f) + 0.280602 * sin($m + $f) + 0.277693 * sin($m - $f) + 0.173237 * sin(2 * $d - $f) + 0.055413 * sin(2 * $d - $m + $f)
            + 0.046271 * sin(2 * $d - $m - $f) + 0.032573 * sin(2 * $d + $f) + 0.017198 * sin(2 * $m + $f);
        $tilt = deg2rad(23.439 - 0.0130 * $t);
        $l = deg2rad($long);
        $b = deg2rad($lat);
        $ascension = rad2deg(atan2(sin($l) * cos($tilt) - tan($b) * sin($tilt), cos($l)));
        $declination = asin(sin($b) * cos($tilt) + cos($b) * sin($tilt) * sin($l));
        $here = deg2rad(self::LATITUDE);

        return rad2deg(asin(sin($here) * sin($declination) + cos($here) * cos($declination) * cos(deg2rad(self::hourAngle($moment, $ascension)))));
    }

    private static function hourAngle(float $moment, float $ascension): float
    {
        return self::turn(280.46061837 + 360.98564736629 * ($moment - 2451545) + self::LONGITUDE - $ascension);
    }

    /** An angle between -180 and 180. */
    private static function turn(float $angle): float
    {
        return $angle - 360 * round($angle / 360);
    }
}
