<?php

declare(strict_types=1);

namespace Seasons;

use Closure;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

/** What the owner sends, looked at before it is kept. The messages are names of words: the page says them in the reader's language. */
final class Check
{
    /** @return array<string, mixed> */
    public static function plans(array $sent, string $today): array
    {
        $day = function (string $field, mixed $value, Closure $fail): void {
            if (! is_string($value) || ! preg_match('/\A(\d\d)-(\d\d)\z/', $value, $part) || ! checkdate((int) $part[1], (int) $part[2], 2024)) {
                $fail('wrong.day');
            }
        };
        $line = function (string $field, mixed $value, Closure $fail): void {
            // One line, without signs that turn the direction of the text around it.
            if (is_string($value) && preg_match('/[\p{Cc}\x{2028}-\x{202E}\x{2060}-\x{206F}\x{FEFF}]/u', $value) !== 0) {
                $fail('wrong.line');
            }
        };
        $look = fn (string $at): array => [
            $at => ['required', 'array:effect,strength,top,cards,evening,greeting'],
            "$at.effect" => ['required', Rule::in(Plans::EFFECTS)],
            "$at.strength" => ['required', 'integer:strict', 'between:1,3'],
            "$at.top" => ['required', Rule::in(Plans::TOPS)],
            "$at.cards" => ['required', 'boolean:strict'],
            "$at.evening" => ['required', 'boolean:strict'],
            "$at.greeting" => ['present', 'array:'.implode(',', Plans::LANGUAGES)],
            "$at.greeting.*" => ['nullable', 'string', 'max:120', $line],
        ];
        $clean = Validator::make($sent, [
            'half' => ['required', Rule::in(['north', 'south'])],
            'where' => ['required', 'array:signin,inside,work'],
            'where.signin' => ['required', 'boolean:strict'], 'where.inside' => ['required', 'boolean:strict'], 'where.work' => ['required', 'boolean:strict'],
            'now' => ['required', 'array:on,until,look'],
            'now.on' => ['required', 'boolean:strict'],
            'now.until' => ['nullable', 'required_if:now.on,true', 'string', 'date_format:Y-m-d', ...(($sent['now']['on'] ?? false) === true ? ["after_or_equal:$today", 'before_or_equal:'.Year::move($today, 366)] : [])],
            ...$look('now.look'),
            'plans' => ['required', 'list', 'max:'.(count(Feasts::READY) + Plans::MOST)],
            'plans.*' => ['array:id,kind,name,place,on,from,to,shift,look'],
            'plans.*.id' => ['required', 'string', 'regex:/\A[a-z0-9-]{1,40}\z/', 'distinct:strict'],
            'plans.*.kind' => ['required', Rule::in([...array_keys(Feasts::READY), 'own'])],
            'plans.*.name' => ['nullable', 'required_if:plans.*.kind,own', 'string', 'max:40', $line],
            'plans.*.place' => ['nullable', 'string', 'size:2'],
            'plans.*.on' => ['required', 'boolean:strict'],
            'plans.*.from' => ['nullable', 'required_with:plans.*.to', $day],
            'plans.*.to' => ['nullable', 'required_with:plans.*.from', $day],
            'plans.*.shift' => ['nullable', 'array:year,days'],
            'plans.*.shift.year' => ['required_with:plans.*.shift', 'integer:strict', 'between:1400,2200'],
            'plans.*.shift.days' => ['required_with:plans.*.shift', 'integer:strict', 'between:-2,2'],
            ...$look('plans.*.look'),
        ], [
            'required' => 'wrong.empty', 'required_if' => 'wrong.empty', 'required_with' => 'wrong.empty', 'max' => 'wrong.long', 'date_format' => 'wrong.day', 'after_or_equal' => 'wrong.past', 'before_or_equal' => 'wrong.far', 'plans.max' => 'wrong.many',
        ])->after(function ($checked) use ($sent): void {
            if ($checked->errors()->isNotEmpty()) {
                return;
            }
            foreach (['effect', 'top'] as $part) {
                if ($sent['now']['look'][$part] === 'own') {
                    $checked->errors()->add("now.look.$part", 'wrong.other');
                }
            }
            if (count(array_filter($sent['plans'], fn (array $plan): bool => $plan['kind'] === 'own')) > Plans::MOST) {
                $checked->errors()->add('plans', 'wrong.many');
            }
            foreach (array_values($sent['plans']) as $n => $plan) {
                $own = $plan['kind'] === 'own';
                // A ready plan is there once and under its own name.
                if ($own === isset(Feasts::READY[$plan['id']]) || (! $own && $plan['id'] !== $plan['kind']) || $plan['id'] === 'now') {
                    $checked->errors()->add("plans.$n.id", 'wrong.other');
                }
                // What was drawn for a celebration belongs to its own plan.
                if (($plan['look']['effect'] === 'own' && (Feasts::READY[$plan['kind']][0] ?? '') !== 'own') || ($plan['look']['top'] === 'own' && ! in_array($plan['kind'], Feasts::LINES, true))) {
                    $checked->errors()->add("plans.$n.look", 'wrong.other');
                }
                $place = $plan['place'] ?? null;
                if ($place !== null && ! isset(Feasts::places($plan['kind'])[$place])) {
                    $checked->errors()->add("plans.$n.place", 'wrong.other');
                } elseif ($plan['on'] && $plan['kind'] === 'national' && $place === null) {
                    $checked->errors()->add("plans.$n.place", 'wrong.empty');
                }
                if ($plan['on'] && ($plan['from'] ?? null) === null && in_array($plan['kind'], ['own', 'birthday'], true)) {
                    $checked->errors()->add("plans.$n.from", 'wrong.empty');
                }
            }
        })->validate();

        $tidy = fn (array $look): array => [
            'effect' => $look['effect'], 'strength' => $look['strength'], 'top' => $look['top'], 'cards' => $look['cards'], 'evening' => $look['evening'],
            'greeting' => array_filter(array_map(fn (?string $text): string => trim((string) $text), $look['greeting']), fn (string $text): bool => $text !== ''),
        ];

        return [
            'half' => $clean['half'],
            'where' => $clean['where'],
            'now' => ['on' => $clean['now']['on'], 'until' => $clean['now']['until'] ?? null, 'look' => $tidy($clean['now']['look'])],
            'plans' => array_map(fn (array $plan): array => [
                'id' => $plan['id'], 'kind' => $plan['kind'], 'name' => $plan['kind'] === 'own' ? trim($plan['name']) : null, 'place' => $plan['place'] ?? null, 'on' => $plan['on'],
                'from' => in_array($plan['kind'], Feasts::MOVING, true) ? null : $plan['from'] ?? null, 'to' => in_array($plan['kind'], Feasts::MOVING, true) ? null : $plan['to'] ?? null,
                'shift' => in_array($plan['kind'], Feasts::MOVING, true) && ($plan['shift']['days'] ?? 0) !== 0 ? $plan['shift'] : null,
                'look' => $tidy($plan['look']),
            ], $clean['plans']),
        ];
    }
}
