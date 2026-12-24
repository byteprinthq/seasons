<?php

declare(strict_types=1);

namespace Seasons;

use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Pterodactyl\Facades\Extensions;

/** The owner's page. The panel lets only administrators through to these routes. */
final class AdminController
{
    public function show(Request $request): JsonResponse
    {
        return new JsonResponse($this->answer($request, Plans::read(Extensions::settings('seasons'))));
    }

    public function save(Request $request): JsonResponse
    {
        $zone = config()->string('app.timezone', 'UTC');
        $all = Check::plans($request->all(), Year::today($zone));

        try {
            return Cache::lock('seasons:save', 10)->block(5, fn (): JsonResponse => $this->keep($request, $all));
        } catch (LockTimeoutException) {
            return new JsonResponse(['stop' => 'busy'], 503);
        }
    }

    private function keep(Request $request, array $all): JsonResponse
    {
        $settings = Extensions::settings('seasons');
        if ($request->input('mark') !== Plans::mark(Plans::read($settings))) {
            return new JsonResponse(['stop' => 'changed'], 409);
        }
        $settings->set(Plans::KEY, $all);

        return new JsonResponse($this->answer($request, $all));
    }

    /** @return array<string, mixed> */
    private function answer(Request $request, array $all): array
    {
        $zone = config()->string('app.timezone', 'UTC');
        $today = Year::today($zone);
        $year = (int) substr($today, 0, 4);
        // Far enough to see the end of what is on, however long it lasts.
        $first = Plans::coming($all, $zone, days: 400)[0] ?? null;

        // "Now" that is over is off for the owner too, else the next save would be refused for a day that has passed.
        return [
            'plans' => ['now' => ['on' => $all['now']['on'] && $all['now']['until'] >= $today, 'look' => $this->look($all['now']['look'])] + $all['now'], 'plans' => array_map(fn (array $plan): array => ['look' => $this->look($plan['look'])] + $plan, $all['plans'])] + $all,
            'mark' => Plans::mark($all),
            'zone' => $zone,
            'today' => $today,
            // The days that are other ones each year, unmoved. Everything else the page can count itself.
            'moon' => $this->moving($year),
            'usual' => array_map(fn (string $half): array => array_filter(array_map(fn (string $kind): ?array => Year::usual($kind, $half), array_combine($kinds = array_keys(Feasts::FIXED), $kinds))), ['north' => 'north', 'south' => 'south']),
            'groups' => Feasts::GROUPS,
            'islam' => Feasts::ISLAM,
            'lines' => Feasts::LINES,
            'places' => array_map(Feasts::places(...), array_combine($kinds = array_keys(Feasts::PLACES), $kinds)),
            'nations' => Feasts::NATIONS,
            'on' => $first !== null && $first['from'] <= time() ? ['plan' => $first['plan'], 'last' => $first['last']] : null,
            'live' => Live::for(Extensions::settings('seasons'), $request->user()),
        ];
    }

    /** By kind, and by kind and country where it matters. @return array<string, list<array{from: string, to: string, year: int}>> */
    private function moving(int $year): array
    {
        $moving = [];
        foreach (Feasts::MOVING as $kind) {
            foreach (array_unique(array_values(Feasts::places($kind))) ?: [null] as $place) {
                $moving[$place === null ? $kind : "$kind $place"] = Year::times(['kind' => $kind, 'place' => $place], 'north', $year - 1, $year + 2);
            }
        }

        return $moving;
    }

    /** An empty list of greetings stays an object on its way to the page. */
    private function look(array $look): array
    {
        return ['greeting' => (object) $look['greeting']] + $look;
    }
}
