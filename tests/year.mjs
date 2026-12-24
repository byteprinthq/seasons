// The page counts the coming year itself. It must come to the same days as PHP: units.php leaves /tmp/seasons-year.json in the container.
// docker cp <panel>:/tmp/seasons-year.json . && node tests/year.mjs seasons-year.json
import { readFileSync } from 'node:fs';
import { ahead } from '../src/admin/year.ts';

const { want, ...days } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const got = ahead(days.plans, days).map((one) => [one.id, one.from, one.to]);
// PHP names the last day of a plan, the page the last day of a piece.
const same = want.length === got.length && want.every(([id, from], n) => id === got[n][0] && from === got[n][1]);
console.log(same ? `${got.length} pieces, the same in both` : `WRONG\n${JSON.stringify(want)}\n${JSON.stringify(got)}`);
process.exitCode = same ? 0 : 1;
