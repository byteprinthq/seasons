<?php

declare(strict_types=1);

namespace Seasons;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Pterodactyl\Facades\Extensions;

/** "Without decoration", kept with the person's account and for nobody but themselves. */
final class MineController
{
    public function save(Request $request): Response
    {
        $off = $request->validate(['off' => ['required', 'boolean']])['off'];
        Extensions::settings('seasons')->forUser($request->user())->set('off', (bool) $off);

        return response()->noContent();
    }
}
