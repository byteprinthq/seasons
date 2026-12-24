<?php
// Asks every route as an administrator, a person and nobody, with right and wrong input, on a test panel, and looks at what a page brings along.
// docker cp tests <panel>:/tmp/seasons-tests && docker exec <panel> php /tmp/seasons-tests/rules.php
// It makes two people of its own and removes them. What the owner had chosen is put back at the end.
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Pterodactyl\Facades\Extensions;
use Pterodactyl\Models\User;
use Seasons\Feasts;
use Seasons\Live;
use Seasons\Plans;
use Seasons\Year;

require '/app/vendor/autoload.php';
$app = require '/app/bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();
$app->bind(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class, fn () => new class { public function handle($r, $n) { return $n($r); } });
$app->bind(\Illuminate\Routing\Middleware\ThrottleRequests::class, fn () => new class { public function handle($r, $n) { return $n($r); } });
$tag = bin2hex(random_bytes(3));
$asked = $wrong = 0;
$see = function (string $name, mixed $want, mixed $got) use (&$asked, &$wrong): void {
    $asked++;
    if ($want !== $got) { $wrong++; echo "WRONG $name: wanted ".json_encode($want, 320).', got '.json_encode($got, 320)."\n"; }
};
$ask = function (?User $user, string $method, string $path, array $body = []) use ($app, $kernel): array {
    $r = Request::create($path, $method, server: ['HTTP_ACCEPT' => 'application/json', 'CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT_LANGUAGE' => 'en'], content: json_encode($body));
    $app->instance('request', $r); $app['auth']->forgetGuards(); if ($user) $app['auth']->guard('web')->setUser($user);
    $a = $kernel->handle($r);
    return [$a->getStatusCode(), json_decode((string) $a->getContent(), true), (string) $a->getContent()];
};
$make = fn (string $name, string $language, bool $admin): User => User::query()->forceCreate(['uuid' => (string) Str::uuid(), 'username' => "seasons-$name-$tag", 'email' => "seasons-$name-$tag@example.test", 'name_first' => 'Mira', 'name_last' => 'Vogel', 'password' => bcrypt(Str::random(30)), 'language' => $language, 'root_admin' => $admin]);
$kept = Extensions::settings('seasons');
$before = $kept->get(Plans::KEY);
$url = '/api/admin/extensions/seasons/plans'; $mine = '/api/client/extensions/seasons/mine';

try {
    $admin = $make('admin', 'en', true); $person = $make('person', 'de', false);
    $kept->forget(Plans::KEY);
    $see('nobody reads', 401, $ask(null, 'GET', $url)[0]); $see('nobody saves', 401, $ask(null, 'PUT', $url)[0]); $see('nobody chooses', 401, $ask(null, 'PUT', $mine, ['off' => true])[0]);
    $see('a person does not read', 403, $ask($person, 'GET', $url)[0]); $see('a person does not save', 403, $ask($person, 'PUT', $url)[0]);

    // Fresh: nothing is on for anybody.
    [$status, $page] = $ask($admin, 'GET', $url);
    $see('the owner reads', 200, $status);
    $see('a plan for each celebration', count(Feasts::READY), count($page['plans']['plans'])); $see('all off', [], array_filter(array_column($page['plans']['plans'], 'on')));
    $see('a page brings nothing', null, Live::for($kept, $person)); $see('nor for visitors', null, Live::for($kept, null));

    $today = Year::today($page['zone']);
    $send = $page['plans'] + ['mark' => $page['mark']];
    $send['now'] = ['on' => true, 'until' => $today, 'look' => ['greeting' => ['en' => ' Hello ', 'ar' => 'أهلًا', 'de' => null]] + $send['now']['look']];
    [$status, $next] = $ask($admin, 'PUT', $url, $send);
    $see('the owner saves', 200, $status);
    $see('trimmed, the empty one left out', ['en' => 'Hello', 'ar' => 'أهلًا'], $next['plans']['now']['look']['greeting']);
    $see('on now', ['plan' => 'now', 'last' => $today], $next['on']); $see('and for the owner at once', $send['now']['look']['effect'], $next['live']['coming'][0]['look']['effect']);
    $see('an old mark does not overwrite', [409, ['stop' => 'changed']], array_slice($ask($admin, 'PUT', $url, $send), 0, 2));

    // Somebody else saves and does not come to an end: a word of our own, no error of the server
    $lock = Cache::lock('seasons:save', 20);
    $see('the lock is ours', true, $lock->get());
    $see('busy', [503, ['stop' => 'busy']], array_slice($ask($admin, 'PUT', $url, $next['plans'] + ['mark' => $next['mark']]), 0, 2));
    $lock->release();
    $see('and free again', 200, $ask($admin, 'PUT', $url, $next['plans'] + ['mark' => $next['mark']])[0]);

    // What a page brings along
    $live = Live::for($kept, $person);
    $see('English for German without a line', ['text' => 'Hello', 'lang' => 'en'], $live['coming'][0]['look']['greeting']);
    $see('words in the own language', 'Ohne Schmuck', $live['words']['off']); $see('no choice yet', null, $live['off']); $see('not on the console', false, $live['work']);
    $see('visitors get what is on', 1, count(Live::for($kept, null)['coming']));
    $see('small', true, strlen(json_encode($live)) < 1500);
    foreach (['name', 'plan', 'last', 'half'] as $secret) { $see("no $secret for people", false, str_contains(json_encode($live), "\"$secret\"")); }

    // Everybody for themselves
    $see('without', 204, $ask($person, 'PUT', $mine, ['off' => true])[0]);
    $see('kept', true, Live::for($kept, $person)['off']); $see('not for the owner', null, Live::for($kept, $admin)['off']);
    $see('with again', 204, $ask($person, 'PUT', $mine, ['off' => false])[0]); $see('kept too', false, Live::for($kept, $person)['off']);
    foreach ([[], ['off' => 'maybe'], ['off' => [true]], ['off' => null]] as $odd) { $see('odd choice '.json_encode($odd), 422, $ask($person, 'PUT', $mine, $odd)[0]); }

    // Wrong input, each at its field and with a word the page knows
    $send = $next['plans'] + ['mark' => $next['mark']];
    $put = function (string $path, mixed $value) use ($send): array { data_set($send, $path, $value); return $send; };
    $custom = ['id' => 'own-1', 'kind' => 'own', 'name' => 'Party', 'on' => true, 'from' => '02-29', 'to' => '02-29', 'shift' => null, 'look' => $send['plans'][0]['look']];
    $custom['look'] = ['effect' => 'confetti', 'top' => 'none', 'greeting' => []] + $custom['look'];
    foreach ([
        ['half', 'east', 'half', null], ['where.signin', 'yes', 'where.signin', null], ['where', null, 'where', null], ['now.on', 1, 'now.on', null],
        ['now.until', '2020-01-01', 'now.until', 'wrong.past'], ['now.until', '2999-01-01', 'now.until', 'wrong.far'], ['now.until', '2027-02-30', 'now.until', 'wrong.day'], ['now.until', null, 'now.until', 'wrong.empty'],
        ['now.look.effect', 'hail', 'now.look.effect', null], ['now.look.strength', 9, 'now.look.strength', null], ['now.look.strength', '2', 'now.look.strength', null], ['now.look.top', 'crown', 'now.look.top', null], ['now.look.more', 1, 'now.look', null],
        ['now.look.greeting.en', str_repeat('a', 121), 'now.look.greeting.en', 'wrong.long'], ['now.look.greeting.en', "two\nlines", 'now.look.greeting.en', 'wrong.line'], ['now.look.greeting.en', "turned \u{202E}", 'now.look.greeting.en', 'wrong.line'], ['now.look.greeting.xx', 'x', 'now.look.greeting', null], ['now.look.greeting.en', ['a'], 'now.look.greeting.en', null],
        ['plans', 'x', 'plans', null], ['plans', ['a' => $custom], 'plans', null], ['plans', [$custom, $custom], 'plans.0.id', null], ['plans', array_map(fn (int $n): array => ['id' => "own-$n"] + $custom, range(1, 41)), 'plans', 'wrong.many'],
        ['plans.0', ['name' => null] + $custom, 'plans.0.name', 'wrong.empty'], ['plans.0', ['name' => str_repeat('a', 41)] + $custom, 'plans.0.name', 'wrong.long'], ['plans.0', ['from' => '02-30'] + $custom, 'plans.0.from', 'wrong.day'], ['plans.0', ['from' => '13-01'] + $custom, 'plans.0.from', 'wrong.day'], ['plans.0', ['to' => null] + $custom, 'plans.0.to', 'wrong.empty'],
        ['plans.0', ['from' => null, 'to' => null] + $custom, 'plans.0.from', 'wrong.empty'], ['plans.0', ['id' => 'winter'] + $custom, null, null], ['plans.0', ['id' => 'now'] + $custom, 'plans.0.id', null], ['plans.0', ['id' => '../x'] + $custom, 'plans.0.id', null],
        ['plans.0.on', true, 'plans.0.from', 'wrong.empty'], ['plans.4.shift', ['year' => 1448, 'days' => 3], 'plans.4.shift.days', null], ['plans.4.shift', ['days' => 1], 'plans.4.shift.year', null],
        ['now.look.effect', 'own', 'now.look.effect', 'wrong.other'], ['now.look.top', 'own', 'now.look.top', 'wrong.other'], ['plans.0', ['look' => ['effect' => 'own'] + $custom['look']] + $custom, 'plans.0.look', 'wrong.other'], ['plans.7.look.top', 'own', 'plans.7.look', 'wrong.other'],
        ['plans.1.on', true, 'plans.1.place', 'wrong.empty'], ['plans.1.place', 'XX', 'plans.1.place', 'wrong.other'], ['plans.1.place', ['AT'], 'plans.1.place', null], ['plans.4.place', 'AT', 'plans.4.place', 'wrong.other'],
    ] as [$path, $value, $field, $word]) {
        [$status, $answer] = $ask($admin, 'PUT', $url, $put($path, $value));
        $name = "$path ".substr(json_encode($value, 256), 0, 60);
        $see("refused: $name", 422, $status);
        $errors = array_column(array_map(fn (array $one): array => [$one['meta']['source_field'] ?? '', $one['detail'] ?? ''], $answer['errors'] ?? []), 1, 0);
        if ($field !== null) { $see("the field of $name", true, isset($errors[$field])); }
        if ($word !== null) { $see("the word of $name", $word, $errors[$field] ?? null); }
    }
    $see('nothing of that was kept', $next['mark'], $ask($admin, 'GET', $url)[1]['mark']);
    $see('an own plan', 200, $ask($admin, 'PUT', $url, ['plans' => [$custom, ...$send['plans']]] + $send)[0]);
    $see('is kept with the ready ones', count(Feasts::READY) + 1, count(Plans::read($kept)['plans']));

    // A national day brings its colours along and nothing else of the country.
    $lively = Plans::read($kept);
    $n = array_search('national', array_column($lively['plans'], 'kind'), true);
    $lively['plans'][$n] = ['place' => 'AT', 'on' => true, 'from' => substr($today, 5), 'to' => substr($today, 5)] + $lively['plans'][$n];
    [$status, $answer] = $ask($admin, 'PUT', $url, ['now' => ['on' => false] + $lively['now'], 'plans' => array_map(fn (array $one): array => ['on' => $one['kind'] === 'national'] + $one, $lively['plans'])] + $lively + ['mark' => $ask($admin, 'GET', $url)[1]['mark']]);
    $see('a country is kept', [200, 'AT'], [$status, $answer['plans']['plans'][$n]['place'] ?? null]);
    $see('its colours', ['national', ['#d2353a', '#f4f4f2']], (fn (?array $look): array => [$look['style'] ?? null, $look['inks'] ?? null])(Live::for($kept, $person)['coming'][0]['look'] ?? null));
    $see('no country for people', false, str_contains(json_encode(Live::for($kept, $person)), '"AT"'));
    $see('and the owner gets every rule', count(Feasts::MOVING) - 3 + 11 + 11 + 2, count($answer['moon']));
    // An older list knows fewer celebrations: the new ones are added above the seasons, switched off.
    $kept->set(Plans::KEY, ['plans' => array_values(array_filter($lively['plans'], fn (array $one): bool => in_array($one['kind'], ['winter', 'newyear', 'own'], true)))] + $lively);
    $older = array_column(Plans::read($kept)['plans'], 'on', 'kind');
    $see('nothing is lost', [count(Feasts::READY) + 1, true], [count($older), array_search('christmas', array_keys($older), true) < array_search('winter', array_keys($older), true)]);
    $see('and nothing is on by itself', false, $older['christmas']);
    $kept->set(Plans::KEY, ['now' => ['on' => true, 'until' => $today] + $lively['now'], 'plans' => array_map(fn (array $one): array => ['on' => false] + $one, $lively['plans'])] + $lively);

    // Where
    $all = Plans::read($kept);
    $kept->set(Plans::KEY, ['where' => ['signin' => false, 'inside' => true, 'work' => true]] + $all);
    $see('not on the sign-in page', null, Live::for($kept, null)); $see('but inside', true, Live::for($kept, $person)['work']);
    $kept->set(Plans::KEY, ['where' => ['signin' => true, 'inside' => false, 'work' => false]] + $all);
    $see('not inside', null, Live::for($kept, $person)); $see('but on the sign-in page', true, Live::for($kept, null) !== null);
    $kept->set(Plans::KEY, ['now' => ['on' => true, 'until' => Year::move($today, -1)] + $all['now']] + $all);
    $see('over means over', null, Live::for($kept, null));
    $over = $ask($admin, 'GET', $url)[1];
    $see('and off for the owner', false, $over['plans']['now']['on']);
    $see('so that the rest can be saved', 200, $ask($admin, 'PUT', $url, $over['plans'] + ['mark' => $over['mark']])[0]);
} finally {
    $before === null ? $kept->forget(Plans::KEY) : $kept->set(Plans::KEY, $before);
    foreach (User::query()->where('username', 'like', "seasons-%-$tag")->get() as $user) { $kept->forUser($user)->forget('off'); $user->delete(); }
}
$see('nobody is left', 0, User::query()->where('username', 'like', "%$tag")->count());
echo "$asked asked, $wrong wrong\n";
exit($wrong ? 1 : 0);
