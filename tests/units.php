<?php
// The calendar and the order of plans, without the settings of the panel. No database.
// docker cp tests <panel>:/tmp/seasons-tests && docker exec <panel> php /tmp/seasons-tests/units.php [folder of php/]
use Seasons\Feasts;
use Seasons\Moon;
use Seasons\Plans;
use Seasons\Year;

require '/app/vendor/autoload.php';
$app = require '/app/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (isset($argv[1])) { foreach (['Moon', 'Feasts', 'Year', 'Plans'] as $one) { require_once "$argv[1]/$one.php"; } }
$asked = $wrong = 0;
$see = function (string $name, mixed $want, mixed $got) use (&$asked, &$wrong): void {
    $asked++;
    if ($want !== $got) { $wrong++; echo "WRONG $name: wanted ".json_encode($want, 320).', got '.json_encode($got, 320)."\n"; }
};
$first = fn (string $kind, string $year, array $more = []): ?string => array_find(Year::times(['kind' => $kind] + $more, 'north', (int) $year - 1, (int) $year), fn (array $one): bool => str_starts_with($one['from'], $year))['from'] ?? null;

// The first days as announced in Saudi Arabia.
foreach (['2019-06-04', '2020-05-24', '2021-05-13', '2022-05-02', '2023-04-21', '2024-04-10', '2025-03-30', '2026-03-20'] as $day) { $see("Eid al-Fitr $day", $day, $first('fitr', substr($day, 0, 4))); }
foreach (['2019-08-11', '2020-07-31', '2021-07-20', '2022-07-09', '2023-06-28', '2024-06-16', '2025-06-06'] as $day) { $see("Eid al-Adha $day", $day, $first('adha', substr($day, 0, 4))); }
foreach (['2023-03-23', '2024-03-11', '2025-03-01', '2026-02-18', '2027-02-08'] as $day) { $see("Ramadan $day", $day, $first('ramadan', substr($day, 0, 4))); }
for ($year = 1440; $year < 1500; $year++) {
    $begins = array_map(fn (int $month): string => $month > 12 ? Moon::begins($year + 1, 1) : Moon::begins($year, $month), range(1, 13));
    foreach (range(0, 11) as $n) { $see("$year month ".($n + 1).' has 29 or 30 days', true, in_array((int) date_create($begins[$n])->diff(date_create($begins[$n + 1]))->days, [29, 30], true)); }
}
// Two Ramadans begin in 2030.
$see('two in 2030', 2, count(array_filter(Year::times(['kind' => 'ramadan'], 'north', 2029, 2031), fn (array $one): bool => str_starts_with($one['from'], '2030'))));
$ramadan = array_find(Year::times(['kind' => 'ramadan'], 'north', 2026, 2027), fn (array $one): bool => $one['from'] === '2027-02-08');
$see('Ramadan ends the day before the feast', '2027-03-08', $ramadan['to'] ?? null);
$long = fn (string $kind): int => (fn (array $one): int => (int) date_create($one['from'])->diff(date_create($one['to']))->days + 1)(Year::times(['kind' => $kind], 'north', 2026, 2027)[1]);
$see('the feast of sacrifice has four days', 4, $long('adha'));
$see('beginning with the 10th of the month', Year::move(Moon::begins(1448, 12), 9), $first('adha', '2027'));
$see('the feast after Ramadan has three', 3, $long('fitr'));
$see('moved for one year', '2027-02-10', $first('ramadan', '2027', ['shift' => ['year' => $ramadan['year'], 'days' => 2]]));
$see('and not for the year before', '2026-02-18', $first('ramadan', '2026', ['shift' => ['year' => $ramadan['year'], 'days' => 2]]));

// Days of every year
$own = fn (string $from, string $to, array $more = []): array => $more + ['id' => 'a', 'kind' => 'own', 'on' => true, 'from' => $from, 'to' => $to, 'shift' => null, 'look' => ['effect' => 'snow']];
$of = fn (string $from, string $to, int $a, int $b): array => array_map(fn (array $one): string => "$one[from] $one[to]", Year::times($own($from, $to), 'north', $a, $b));
$see('29 February', ['2027-02-28 2027-03-01', '2028-02-29 2028-03-01'], $of('02-29', '03-01', 2027, 2028));
$see('until 29 February', ['2027-02-01 2027-02-28', '2028-02-01 2028-02-29'], $of('02-01', '02-29', 2027, 2028));
$see('2100 is no leap year', ['2100-02-28 2100-02-28'], $of('02-29', '02-29', 2100, 2100));
$see('over New Year', ['2026-12-30 2027-01-02'], $of('12-30', '01-02', 2026, 2026));
$see('one day', ['2026-05-05 2026-05-05'], $of('05-05', '05-05', 2026, 2026));
$see('over New Year into 29 February', ['2027-12-01 2028-02-29'], $of('12-01', '02-29', 2027, 2027));

// Time zones: the day begins at midnight there.
$at = fn (string $time): int => (new DateTimeImmutable($time))->getTimestamp();
foreach (['UTC' => '2026-12-31', 'Europe/Berlin' => '2027-01-01', 'America/New_York' => '2026-12-31', 'Pacific/Kiritimati' => '2027-01-01', 'Asia/Kolkata' => '2027-01-01'] as $zone => $day) { $see("today in $zone", $day, Year::today($zone, $at('2026-12-31T23:30:00Z'))); }
$see('midnight in Berlin', $at('2026-12-31T23:00:00Z'), Year::begins('2027-01-01', 'Europe/Berlin'));
$see('midnight in New York', $at('2027-01-01T05:00:00Z'), Year::begins('2027-01-01', 'America/New_York'));

// What comes, and which plan wins
$all = fn (array $plans, ?string $until = null): array => ['half' => 'north', 'now' => ['on' => $until !== null, 'until' => $until, 'look' => ['effect' => 'confetti']], 'plans' => $plans];
$coming = fn (array $plans, string $now, string $zone = 'UTC', int $days = 45): array => array_map(fn (array $one): string => "$one[plan] ".(new DateTimeImmutable("@$one[from]"))->setTimezone(new DateTimeZone($zone))->format('m-d H:i').' '.(new DateTimeImmutable("@$one[to]"))->setTimezone(new DateTimeZone($zone))->format('m-d H:i'), Plans::coming($plans, $zone, $at($now), $days));
$short = $own('12-30', '01-02', ['id' => 'b']); $long = $own('12-01', '02-28');
$winter = ['on' => true] + array_column(Plans::start()['plans'], null, 'kind')['winter'];
$see('winter lasts until its own last day', '2027-02-28', Plans::coming($all([$winter]), 'UTC', $at('2026-12-23T10:00:00Z'), 400)[0]['last']);
$see('"now" begins with what fits', ['snow', 'snow', 'blossom', 'fireflies', 'leaves', 'snow'], array_map(fn (int $month): string => Plans::start($month)['now']['look']['effect'], [1, 2, 3, 8, 11, 12]));
$see('and with that alone', ['none', false], [Plans::start(12)['now']['look']['top'], Plans::start(12)['now']['look']['cards']]);
$see('nothing on', [], $coming($all([['on' => false] + $short]), '2026-12-31T10:00:00Z'));
$see('the upper one shows', ['a 12-29 00:00 12-30 00:00', 'b 12-30 00:00 01-03 00:00', 'a 01-03 00:00 01-09 00:00'], $coming($all([$short, $long]), '2026-12-29T10:00:00Z', days: 10));
$see('the lower one waits', ['a 12-29 00:00 01-09 00:00'], $coming($all([$long, $short]), '2026-12-29T10:00:00Z', days: 10));
$see('now is above all', ['now 12-29 00:00 01-01 00:00', 'b 01-01 00:00 01-03 00:00', 'a 01-03 00:00 01-09 00:00'], $coming($all([$short, $long], '2026-12-31'), '2026-12-29T10:00:00Z', days: 10));
$see('now is over', [], $coming($all([], '2026-12-28'), '2026-12-29T10:00:00Z'));
$see('midnight in New York', ['b 12-30 00:00 01-03 00:00'], $coming($all([$short]), '2026-12-31T03:00:00Z', 'America/New_York'));
$see('a day of 23 hours', 23 * 3600, (fn (array $one): int => $one['to'] - $one['from'])(Plans::coming($all([$own('03-28', '03-28')]), 'Europe/Berlin', $at('2027-03-28T12:00:00Z'))[0]));
$see('winter in the south', ['2027-06-01'], array_column(Year::times(['kind' => 'winter'] + $own('', '', ['from' => null, 'to' => null]), 'south', 2027, 2027), 'from'));
$see('greeting in the own language', ['de', 'Hallo'], (fn (array $one): array => [$one['lang'], $one['text']])(Plans::greeting(['en' => 'Hi', 'de' => 'Hallo'], 'de')));
$see('else English', 'en', Plans::greeting(['de' => 'Hallo', 'en' => 'Hi'], 'ru')['lang']);
$see('else the first', 'de', Plans::greeting(['de' => 'Hallo'], 'ru')['lang']);
$see('zh is Chinese', 'zh-Hans', Plans::greeting(['en' => 'Hi', 'zh-Hans' => '你好'], 'zh')['lang']);
$see('no greeting', null, Plans::greeting([], 'en'));
// The other celebrations, against published days. The lunar years, the Persian and the Jewish calendar were also compared with the calendars built into node for 1950 to 2100.
foreach ([
    'easter' => ['2024-03-30', '2025-04-19', '2026-04-04', '2027-03-27', '2038-04-24'], 'orthodoxeaster' => ['2024-05-04', '2025-04-19', '2026-04-11', '2027-05-01'],
    'advent' => ['2024-12-01', '2025-11-30', '2026-11-29', '2027-11-28', '2028-12-03'], 'carnival' => ['2025-02-27', '2026-02-12', '2027-02-04'], 'oktoberfest' => ['2024-09-21', '2025-09-20', '2026-09-19', '2027-09-18'],
    'lunar' => ['2024-02-09', '2025-01-28', '2026-02-16', '2027-02-05', '2030-02-02', '2033-01-30', '2034-02-18'], 'midautumn' => ['2024-09-16', '2025-10-05', '2026-09-24', '2027-09-14'],
    'diwali' => ['2019-10-25', '2020-11-12', '2021-11-02', '2022-10-22', '2023-11-10', '2024-10-29', '2025-10-18', '2026-11-06', '2028-10-15', '2029-11-03', '2030-10-24'],
    'holi' => ['2019-03-20', '2020-03-09', '2021-03-28', '2022-03-17', '2023-03-07', '2024-03-24', '2025-03-13', '2026-03-03', '2027-03-21', '2028-03-10', '2030-03-19'],
    'nowruz' => ['2024-03-19', '2025-03-20', '2026-03-20', '2028-03-19'], 'hanukkah' => ['2024-12-25', '2025-12-14', '2026-12-04', '2027-12-24'], 'hijri' => ['2025-06-26', '2026-06-16'],
] as $kind => $days) { foreach ($days as $day) { $see("$kind $day", $day, $first($kind, substr($day, 0, 4))); } }
foreach (['US' => '2027-05-09', 'AT' => '2027-05-09', 'GB' => '2027-03-07', 'IE' => '2027-03-07', 'FR' => '2027-05-30', 'ES' => '2027-05-02', 'SY' => '2027-03-21', 'PL' => '2027-05-26', 'NO' => '2027-02-14'] as $place => $day) { $see("mother in $place", $day, $first('mother', '2027', ['place' => $place])); }
$see('mother in France when Pentecost comes first', '2023-06-04', $first('mother', '2023', ['place' => 'FR']));
foreach (['DE' => '2027-05-06', 'AT' => '2027-06-13', 'IT' => '2027-03-19', 'AU' => '2027-09-05', 'US' => '2027-06-20'] as $place => $day) { $see("father in $place", $day, $first('father', '2027', ['place' => $place])); }
$see('thanksgiving', ['2026-11-26', '2026-10-12'], [$first('thanksgiving', '2026', ['place' => 'US']), $first('thanksgiving', '2026', ['place' => 'CA'])]);
$see('no country chosen, no day', [], Year::times(['kind' => 'national', 'place' => null], 'north', 2026, 2027));
$see('Austria', '2026-10-26', $first('national', '2026', ['place' => 'AT']));
foreach (Feasts::NATIONS as $code => $nation) { $see("$code has a day and two to five colours", true, checkdate((int) substr($nation[0], 0, 2), (int) substr($nation[0], 3), 2023) && count($nation) >= 3 && count($nation) <= 6 && ! array_filter(array_slice($nation, 1), fn (string $ink): bool => ! preg_match('/^#[0-9a-f]{6}$/', $ink))); }
$see('each is in one group', [], array_values(array_merge(array_diff(array_keys(Feasts::READY), $grouped = array_merge(...array_values(Feasts::GROUPS))), array_diff($grouped, array_keys(Feasts::READY)))));
$see('each has its days', ['birthday', 'national'], array_values(array_filter(array_keys(Feasts::READY), fn (string $kind): bool => ! isset(Feasts::FIXED[$kind]) && ! in_array($kind, Feasts::MOVING, true))));
foreach (range(2020, 2060) as $year) { foreach (array_diff(Feasts::MOVING, Feasts::ISLAM) as $kind) { [$from, $to] = Feasts::days($kind, $year); $see("$kind $year is in order", true, $from <= $to && substr($from, 0, 4) === "$year"); } }

// The page counts the year itself while the owner moves things about; both must say the same.
$ready = Plans::start()['plans'];
foreach ($ready as &$plan) { $plan['on'] = $plan['kind'] !== 'birthday'; $plan['place'] = ['national' => 'AT', 'mother' => 'IE'][$plan['kind']] ?? null; } unset($plan);
$out = ['today' => '2026-12-23', 'plans' => ['now' => ['on' => false, 'until' => null, 'look' => ['effect' => 'none']]] + ['plans' => $ready, 'half' => 'north'], 'moon' => (function (): array { $all = []; foreach (Feasts::MOVING as $kind) { foreach (array_unique(array_values(Feasts::places($kind))) ?: [null] as $place) { $all[$place === null ? $kind : "$kind $place"] = Year::times(['kind' => $kind, 'place' => $place], 'north', 2025, 2028); } } return $all; })(),
    'places' => array_map(Feasts::places(...), array_combine($k = array_keys(Feasts::PLACES), $k)), 'nations' => Feasts::NATIONS, 'usual' => ['north' => Feasts::FIXED],
    'want' => array_map(fn (array $one): array => [$one['plan'], gmdate('Y-m-d', $one['from']), $one['last']], Plans::coming($out['plans'] ?? (['now' => ['on' => false, 'until' => null, 'look' => []], 'plans' => $ready, 'half' => 'north']), 'UTC', $at('2026-12-23T10:00:00Z'), 364))];
file_put_contents('/tmp/seasons-year.json', json_encode($out));
echo "$asked asked, $wrong wrong\n";
exit($wrong ? 1 : 0);
