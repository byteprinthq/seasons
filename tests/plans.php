<?php
// With Plans. Seasons has no page of a server: what Plans closes is the decoration on the pages of a server, and only the browser draws it.
// The owner's page and everybody's own choice are not steered by Plans. Run from a copy of this folder: php tests/plans.php
declare(strict_types=1);

$root = dirname(__DIR__);
$read = static fn (string $path): string => (string) @file_get_contents("$root/$path");
$wrong = $asked = 0;
$is = function (string $name, mixed $want, mixed $got) use (&$wrong, &$asked): void {
    $asked++;
    if ($want !== $got) { $wrong++; echo "WRONG $name: wanted ".json_encode($want).', got '.json_encode($got)."\n"; }
};
$declared = json_decode($read('plans.json'), true) ?? [];
$is('plans.json', ['version' => 1, 'games' => 'all', 'closing' => 'stays', 'limits' => []], $declared);
foreach (['en', 'ar', 'de', 'fr', 'es', 'ru', 'zh-Hans', 'zh'] as $language) {
    $words = is_file($file = "$root/resources/lang/$language/plans.php") ? require $file : [];
    $is("$language: what stays when it is closed", true, trim((string) ($words['closing.stays'] ?? '')) !== '');
}
$parts = $read('src/Parts.tsx');
$is('the pages of a server ask Plans', true, str_contains($parts, "useOpen('seasons',"));
$is('a closed server gets no leaf in the bar or menu', true, str_contains($parts, '!open || !look'));
foreach (glob("$root/php/*.php") as $file) {
    $is('the owner and the account are not steered: '.basename($file), false, str_contains((string) file_get_contents($file), 'Plans\\Plans'));
}

echo "$asked asked, $wrong wrong\n";
exit($wrong ? 1 : 0);
