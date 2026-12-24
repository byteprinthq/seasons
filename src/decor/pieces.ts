// What falls, rises or glides, each drawn for its own celebration, in a square from -24 to 24.
import { each, moved, n, oval, petals, star, to } from './draw';
import type { Shape } from './shapes';

const { PI } = Math;
type Set = (dark: boolean) => Shape[];
/** On a light page something white needs a fine rim to be seen. */
const rim = (shape: Shape, dark: boolean, ink = '#93a1b3'): Shape => (dark ? shape : [{ d: shape.filter((one) => !one.width).map((one) => one.d).join(''), ink, width: 2.4 }, ...shape]);

// Eid al-Fitr: wrapped sweets, filled biscuits, small presents.
const sweet = (ink: string, deep: string, light: string): Shape => [
    { d: 'M-9 0L-22-9C-19-3-19 3-22 9ZM9 0L22-9C19-3 19 3 22 9Z', ink: deep }, { d: 'M-10 0L-19-3M-10 0L-19 3M10 0L19-3M10 0L19 3', ink: light, width: 1.1 },
    { d: oval(0, 0, 11), ink }, { d: 'M-8-7C-4-3-4 3-8 7M0-11C5-5 5 5 0 11M8-7C10-3 10 3 8 7', ink: light, width: 2.4 },
];
const toffee = (ink: string, light: string): Shape => [
    { d: 'M-11-7H11V7H-11Z', ink, width: 3 }, { d: 'M-11-7H11V7H-11Z', ink },
    { d: 'M-12-8L-20-11L-18-4L-21 0L-18 4L-20 11L-12 8ZM12-8L20-11L18-4L21 0L18 4L20 11L12 8Z', ink: light },
    { d: 'M-4-8V8M4-8V8', ink: light, width: 2 },
];
/** Maamoul, the biscuit of the feast, with the pattern of its wooden mould. */
const maamoul: Shape = [
    { d: star(0, 0, 14, 18.6, 16.6), ink: '#c58d47', width: 2 }, { d: star(0, 0, 14, 18.6, 16.6), ink: '#e6bd7c' },
    { d: petals(0, 0, 8, 13, 0.34, 0, 4), ink: '#c58d47' }, { d: oval(0, 0, 3.4), ink: '#c58d47' }, { d: 'M-12-10Q-8-14-3-15', ink: '#f8e0b2', width: 1.8 },
];
const present = (ink: string, deep: string, silk: string): Shape => [
    { d: 'M0-13C-4-22-15-22-14-15.6C-13.4-11-5-11 0-13ZM0-13C4-22 15-22 14-15.6C13.4-11 5-11 0-13Z', ink: silk },
    { d: 'M-15-5H15V16C15 18 14 19 12 19H-12C-14 19-15 18-15 16Z', ink }, { d: 'M4-5H15V16C15 18 14 19 12 19H4Z', ink: deep, a: 0.4 },
    { d: 'M-17-13H17C18-13 18.6-12.4 18.6-11.4V-5H-18.6V-11.4C-18.6-12.4-18-13-17-13Z', ink: deep },
    // One ribbon only, at the side.
    { d: 'M-10.6-13H-5V19H-10.6Z', ink: silk },
];
const scrap = (ink: string): Shape[] => [[{ d: 'M-5-9L6-6L4 9L-6 6Z', ink, width: 2 }, { d: 'M-5-9L6-6L4 9L-6 6Z', ink }], [{ d: 'M-13 2C-9-6-4-6-1 0C2 6 7 6 12-2', ink, width: 4 }]];
export const fitr: Set = () => [sweet('#d8487f', '#a62a5b', '#ffd3e2'), maamoul, toffee('#1f9a8a', '#f5cf68'), ...scrap('#f0b63e'), present('#7a4fb0', '#533185', '#f5cf68'), sweet('#f0a02e', '#c26d12', '#fff0c4'), ...scrap('#2ba695'), maamoul, toffee('#d8487f', '#f8e6ef'), present('#1f9a8a', '#12665b', '#f7a8c4'), ...scrap('#d8487f'), sweet('#3f86cc', '#255a92', '#d7eafc')];

/** Points of golden light: four sizes of one small star with six rays, and round ones. */
const dust = (ink: string, heart: string): Shape[] => [[{ d: oval(0, 0, 15), ink, a: 0.2 }, { d: star(0, 0, 6, 16, 3.6), ink }, { d: oval(0, 0, 3), ink: heart }], [{ d: oval(0, 0, 11), ink, a: 0.18 }, { d: oval(0, 0, 4.4), ink: heart }], [{ d: star(0, 0, 6, 12, 2.8), ink: heart }]];
export const gold: Set = (dark) => (dark ? dust('#e9bd5a', '#fff1c4') : dust('#c98d1e', '#a86f0c'));
export const starlight: Set = (dark) => [5, 5, 6].map((points, i) => [{ d: oval(0, 0, 17 - i * 3), ink: dark ? '#b9cff2' : '#8ba3cc', a: 0.14 }, { d: star(0, 0, points, 12 - i * 3, 5 - i * 1.4), ink: dark ? '#e6effb' : '#6f88b4' }]);

// Mawlid: jasmine and small green leaves.
export const jasmine: Set = (dark) => {
    const [white, shade] = dark ? ['#fbfaf2', '#cfdcc4'] : ['#ffffff', '#a9bf9d'];
    return [
        [...(dark ? [] : [{ d: petals(0, 0, 5, 21, 0.4), ink: '#a9bf9d', width: 1.6 }]), { d: petals(0, 0, 5, 20, 0.4), ink: white }, { d: each(5, (a) => `M${to(a, 4, 0, 0)}L${to(a, 13, 0, 0)}`), ink: shade, width: 1.5 }, { d: oval(0, 0, 3), ink: '#e9c454' }],
        [{ d: 'M0 20C-12 10-12-8 0-20C12-8 12 10 0 20Z', ink: '#5fa06a' }, { d: 'M0 20C12 10 12-8 0-20Z', ink: '#3b7848', a: 0.6 }, { d: 'M0-14V22', ink: '#d9ecd2', width: 1.3 }],
        [...(dark ? [] : [{ d: 'M0 18C-10 8-10-8 0-18C10-8 10 8 0 18Z', ink: '#a9bf9d', width: 1.6 }]), { d: 'M0 18C-10 8-10-8 0-18C10-8 10 8 0 18Z', ink: white }, { d: 'M0 16V-8', ink: shade, width: 1.6 }],
    ];
};

// Saint Nicholas: walnuts, tangerines, gingerbread stars.
export const treats: Set = () => [
    [{ d: 'M0-18C14-18 18-6 17 3C16 13 8 18 0 18C-8 18-16 13-17 3C-18-6-14-18 0-18Z', ink: '#b98044' }, { d: 'M0-18C14-18 18-6 17 3C16 13 8 18 0 18C7 8 8-8 0-18Z', ink: '#8a5626', a: 0.55 }, { d: 'M0-17V17M-7-14C-12-7-8-3-12 3C-9 7-11 11-7 14M7-14C12-7 8-3 12 3C9 7 11 11 7 14M-5-6Q-2-2-5 3', ink: '#e3b47c', width: 1.7 }],
    [{ d: oval(0, 2, 17, 15.6), ink: '#ef8b2c' }, { d: 'M8-11.6C20-6 21 10 8 16C3 18-4 18-8 16C6 15 14 4 8-11.6Z', ink: '#c5611a', a: 0.5 }, { d: 'M0-13C2-22 12-24 19-20C16-13 7-10 0-13Z', ink: '#4f9a4f' }, { d: 'M0-13L14-19', ink: '#2f6d36', width: 1.3 }, { d: 'M-11-1Q-10-7-5-9', ink: '#ffc27a', width: 2.4 }, { d: 'M4 6l.1 .1M8 1l.1 .1M-2 11l.1 .1', ink: '#c5611a', width: 1.8 }],
    [{ d: star(0, 1, 5, 20, 11.6), ink: '#a9672f', width: 3.6 }, { d: star(0, 1, 5, 20, 11.6), ink: '#a9672f' }, { d: star(0, 1, 5, 15.4, 9), ink: '#fdf2de', width: 1.7 }, { d: each(5, (a) => oval(Math.sin(a) * 6.4, 1 - Math.cos(a) * 6.4, 1.7)), ink: '#fdf2de' }],
    [{ d: oval(0, 0, 17), ink: '#8f3f22' }, { d: oval(0, 0, 14.6), ink: '#c56a37' }, { d: petals(0, 0, 5, 11.6, 0.4), ink: '#f3dcb4' }, { d: oval(0, 0, 3), ink: '#c0392f' }],
];

// Orthodox Easter: catkins of the willow.
export const catkins: Set = () => [
    [{ d: 'M-3 22C-2 8 2-8 8-22', ink: '#7a5233', width: 2.4 }, ...[[-3, 9, -1], [4, 1, 1], [1, -8, -1], [9, -15, 1]].flatMap(([x, y, side]): Shape => [{ d: `M${x} ${y! + 4}C${n(x! + side! * 3)} ${y! + 3} ${n(x! + side! * 11)} ${y! - 2} ${n(x! + side! * 10)} ${y! - 9}C${n(x! + side! * 3)} ${y! - 9} ${n(x! - side!)} ${y! - 3} ${x} ${y! + 4}Z`, ink: '#d5d6d2' }, { d: `M${x} ${y! + 4}C${n(x! + side! * 5)} ${y} ${n(x! + side! * 8)} ${y! - 4} ${n(x! + side! * 10)} ${y! - 9}`, ink: '#ffffff', width: 1.6 }, { d: `M${x} ${y! + 5}L${n(x! + side! * 4)} ${y! + 1}`, ink: '#9c5f33', width: 3 }])],
    [{ d: 'M0 17C-10 12-12-6 0-19C12-6 10 12 0 17Z', ink: '#d5d6d2' }, { d: 'M-4 9C-6 0-4-8 0-14M2 11C3 2 3-4 2-10', ink: '#ffffff', width: 1.8 }, { d: 'M-7 10C-4 20 4 20 7 10C3 13-3 13-7 10Z', ink: '#9c5f33' }],
    [{ d: 'M0 20C-7 10-7-8 2-21C9-8 7 10 0 20Z', ink: '#8fbf62' }, { d: 'M0 20C7 10 9-8 2-21Z', ink: '#629541', a: 0.6 }, { d: 'M1-15L0 23', ink: '#e2f0c6', width: 1.2 }],
];

// Carnival and New Year: paper streamers that curl, and round scraps from a punch.
const streamer = (ink: string, deep: string): Shape => [
    { d: 'M-21-6C-21-16-9-17-9-6S3 4 3-6S15-17 15-6S22 5 22 0', ink: deep, width: 6 }, { d: 'M-21-6C-21-16-9-17-9-6M3-6C3-16 15-17 15-6', ink, width: 6 },
];
const punched = (ink: string): Shape => [{ d: oval(0, 0, 11), ink }];
export const streamers = (inks: [string, string][]): Shape[] => inks.flatMap(([ink, deep]) => [streamer(ink, deep), punched(ink), [{ d: 'M-18 14C-12 2-20-6-8-10C2-13 0 2 9 0C18-2 12-14 20-17', ink, width: 5 }], punched(ink)]);

// Valentine's Day: hearts folded from paper, and letters.
const H = 'M0 19C-10 11-21 3-21-8C-21-16-15-20-9.6-19C-4.6-18-1-14 0-10C1-14 4.6-18 9.6-19C15-20 21-16 21-8C21 3 10 11 0 19Z';
const heart = (ink: string, deep: string, light: string): Shape[] => [
    [{ d: H, ink }, { d: 'M0-10C1-14 4.6-18 9.6-19C15-20 21-16 21-8C21 3 10 11 0 19Z', ink: deep, a: 0.6 }, { d: 'M-15.6-6Q-15-13-9.6-13.6', ink: light, width: 2.6 }],
    [{ d: H, ink: deep }, { d: moved([{ d: H, ink }], 0, -0.6, 0.66)[0]!.d, ink: light }],
];
const letter: Shape = [
    { d: 'M-21-13H21V14H-21Z', ink: '#fbf2e6', width: 2 }, { d: 'M-21-13H21V14H-21Z', ink: '#fbf2e6' },
    { d: 'M-22-13L0 6L22-13Z', ink: '#efdcc8' }, { d: 'M-22-13L0 6L22-13', ink: '#cdb198', width: 1.4 }, { d: moved([{ d: H, ink: '' }], 0, 4, 0.36)[0]!.d, ink: '#d63c56' },
];
export const hearts: Set = () => [...heart('#e4506a', '#a82845', '#ffb3bf'), letter, ...heart('#f39bb0', '#cf5f7f', '#fff0f3'), ...heart('#c42f4a', '#7e1830', '#f58a9c')];

// Mother's Day: carnations seen from above, and single petals with a notched rim.
const bloom = (ink: string, deep: string, light: string): Shape[] => [
    [{ d: star(0, 0, 14, 20, 16.4), ink, width: 2 }, { d: star(0, 0, 14, 20, 16.4), ink }, { d: star(0, 0, 11, 14.6, 11, 0.2), ink: deep, a: 0.5 }, { d: star(0, 0, 10, 12, 9, 0.1), ink: light }, { d: star(0, 0, 7, 7, 4.4, 0.3), ink: deep, a: 0.8 }, { d: star(0, 0, 6, 4, 2.4), ink: light }],
    ...[0, 1].map((k): Shape => [{ d: k ? 'M0 17C-9 8-17-4-15-11L-10-10L-7-15L-2-12L2-17L6-12L11-14L12-8L16-7C14 2 8 10 0 17Z' : 'M0 15C-12 9-19-1-17-6L-11-7L-9-12L-3-10L1-14L5-10L11-12L13-6L18-4C16 4 9 11 0 15Z', ink }, { d: 'M0 15C-3 6-5-2-5-8M0 15C2 6 4 0 6-7', ink: deep, width: 1.4 }]),
];
export const carnations: Set = () => [...bloom('#ec7f9b', '#b8476a', '#f9bccb'), ...bloom('#f8d3da', '#d98fa3', '#fff5f5'), ...bloom('#d9486b', '#8f2240', '#f08aa2')];

// Father's Day: aeroplanes folded from paper. They fly to the right; the page turns them round when they come from the other side.
const plane = (wing: string, under: string, fold: string): Shape => [{ d: 'M22-3L-20-17L-9-2Z', ink: wing }, { d: 'M22-3L-9-2L-12 11L-4 4Z', ink: under }, { d: 'M22-3L-4 4L6 13Z', ink: fold }, { d: 'M22-3L-9-2', ink: under, width: 1 }];
export const planes: Set = (dark) => [rim(plane(dark ? '#f1f5f9' : '#ffffff', dark ? '#93a5b8' : '#8fa3b9', dark ? '#cbd7e3' : '#c3d0de'), dark), plane('#5b9bd8', '#2d5f94', '#83b8ea'), plane('#d9b27c', '#94703f', '#ecd0a3'), plane('#4fae94', '#26705c', '#83cdb8')];

// Saint Patrick's Day: clover with three leaves.
const clover = (ink: string, deep: string, light: string): Shape => {
    const lobe = (a: number) => `M0 1C${to(a - 0.95, 9)} ${to(a - 0.72, 19)} ${to(a - 0.26, 20)}Q${to(a - 0.06, 20)} ${to(a, 15.6)}Q${to(a + 0.06, 20)} ${to(a + 0.26, 20)}C${to(a + 0.72, 19)} ${to(a + 0.95, 9)} 0 1Z`;
    return [{ d: 'M0 1C2 9 1 16-5 22', ink: deep, width: 3 }, { d: each(3, lobe), ink }, { d: each(3, (a) => `M${to(a, 3)}L${to(a, 13.6)}`), ink: light, width: 1.5 }, { d: each(3, (a) => `M${to(a - 0.5, 14)}Q${to(a - 0.36, 9)} ${to(a - 0.1, 6)}M${to(a + 0.5, 14)}Q${to(a + 0.36, 9)} ${to(a + 0.1, 6)}`), ink: light, width: 1.1, a: 0.7 }];
};
export const clovers: Set = () => [clover('#3f9e4f', '#246b34', '#a5dba0'), clover('#66b84f', '#3b7f30', '#d3efb8'), clover('#2a7d4c', '#17502f', '#86c79a'), [{ d: oval(0, 0, 14), ink: '#b07f1f' }, { d: oval(-1.4, -0.8, 12.4), ink: '#eebf45' }, { d: oval(-1.4, -0.8, 9), ink: '#c5922a', width: 1.4 }, { d: moved(clover('#c5922a', '#c5922a', '#c5922a').slice(0, 2), -1.4, -1, 0.34)[1]!.d, ink: '#c5922a' }, { d: 'M-9-5Q-7-9-3-10', ink: '#fff0bf', width: 1.7 }]];

// Halloween: bats, with wings up and wings down.
export const bats: Set = (dark) => {
    const [ink, eye] = dark ? ['#8a7ba8', '#ffd45e'] : ['#4a4160', '#ffd45e'];
    return [
        [{ d: 'M0-5C-2-5-3-6-4-9L-5-4C-9-11-16-13-23-11C-20-7-20-3-21 2C-17-1-13 0-11 4C-9 1-6 2-4 6C-3 9-1 11 0 12C1 11 3 9 4 6C6 2 9 1 11 4C13 0 17-1 21 2C20-3 20-7 23-11C16-13 9-11 5-4L4-9C3-6 2-5 0-5Z', ink }, { d: oval(-1.8, -1.6, 1) + oval(1.8, -1.6, 1), ink: eye }],
        [{ d: 'M0-6C-2-6-3-7-4-10L-5-5C-10-7-17-3-21 6C-17 5-14 6-13 10C-10 6-7 5-5 8C-4 10-2 12 0 13C2 12 4 10 5 8C7 5 10 6 13 10C14 6 17 5 21 6C17-3 10-7 5-5L4-10C3-7 2-6 0-6Z', ink }, { d: oval(-1.8, -2.6, 1) + oval(1.8, -2.6, 1), ink: eye }],
    ];
};

// Thanksgiving: oak leaves, acorns, ears of wheat.
const oak = (ink: string, deep: string): Shape => [
    { d: 'M0-22C5-22 7-18 5-15C11-16 13-10 9-7C15-7 16 0 10 2C14 5 12 11 6 10C5 14 2 16 0 17C-2 16-5 14-6 10C-12 11-14 5-10 2C-16 0-15-7-9-7C-13-10-11-16-5-15C-7-18-5-22 0-22Z', ink }, { d: 'M0-22C5-22 7-18 5-15C11-16 13-10 9-7C15-7 16 0 10 2C14 5 12 11 6 10C5 14 2 16 0 17Z', ink: deep, a: 0.5 },
    { d: 'M0-16V23M0-8L6-12M0 0L9-4M0 8L7 6M0-8L-6-12M0 0L-9-4M0 8L-7 6', ink: deep, width: 1.5 },
];
const acorn: Shape = [{ d: 'M-10-3C-11 9-6 17 0 21C6 17 11 9 10-3Z', ink: '#c08a3e' }, { d: 'M3-3H10C11 9 6 17 0 21C4 14 5 6 3-3Z', ink: '#8a5a20', a: 0.5 }, { d: 'M-13-3C-13-12-7-15 0-15C7-15 13-12 13-3C8-1-8-1-13-3Z', ink: '#7a5230' }, { d: 'M-9-5l.1 .1M-4-5l.1 .1M1-5l.1 .1M6-5l.1 .1M-6.6-9.4l.1 .1M-1.6-9.4l.1 .1M3.4-9.4l.1 .1', ink: '#b18657', width: 2.4 }, { d: 'M0-15C0-19 2-21 4-22', ink: '#7a5230', width: 2.6 }, { d: 'M-6 3Q-6 9-3 13', ink: '#ecc488', width: 1.9 }];
const wheat: Shape = [{ d: 'M0 23C0 8 1-2 2-10', ink: '#c39536', width: 1.8 }, { d: [-1, 1].map((side) => [-14, -8, -2, 4].map((y, i) => { const x = 2 - (i + 1) * 0.4; return `M${n(x)} ${y + 6}C${n(x + side * 7)} ${y + 5} ${n(x + side * 8)} ${y - 1} ${n(x + side * 6)} ${y - 5}C${n(x + side * 2)} ${y - 3} ${n(x)} ${y + 1} ${n(x)} ${y + 6}Z`; }).join('')).join('') + 'M2-12C-1-16 0-20 2.4-23C5-20 5-16 2-12Z', ink: '#e8be5c' }, { d: 'M7-19L11-24M-3-19L-6-24M8-12L14-18M-5-12L-10-17M8-6L15-11M-6-6L-12-10', ink: '#e8be5c', width: 1 }];
export const harvest: Set = () => [oak('#c9672a', '#7f3a12'), acorn, wheat, oak('#dba03a', '#99641a'), wheat, oak('#9a3f2a', '#5f2116'), acorn];

// Day of the Dead: marigolds and their petals.
const marigold = (ink: string, deep: string, light: string): Shape[] => [
    [{ d: petals(0, 0, 13, 20, 0.23), ink: deep }, { d: petals(0, 0, 12, 16.6, 0.25, 0.13), ink }, { d: petals(0, 0, 10, 12, 0.3, 0.05), ink: light }, { d: petals(0, 0, 8, 7.6, 0.36, 0.2), ink }, { d: oval(0, 0, 2.4), ink: deep }],
    [{ d: 'M0 18C-10 10-14-6-9-14C-6-18-3-14 0-16C3-14 6-18 9-14C14-6 10 10 0 18Z', ink }, { d: 'M0 16C-3 6-4-4-3-12M0 16C3 6 4-4 3-12', ink: deep, width: 1.4 }],
    [{ d: 'M-3 17C-13 6-10-10-1-19C8-12 9 6-3 17Z', ink: light }, { d: 'M-3 15C-3 4-2-6-1-14', ink: deep, width: 1.4 }],
];
export const marigolds: Set = () => [...marigold('#f08c1f', '#c25d0c', '#ffb443'), ...marigold('#f5b52c', '#cf850f', '#ffd76a')];

// Oktoberfest: hops.
export const hops: Set = () => [
    [{ d: 'M0-21V-13', ink: '#4f7d35', width: 2.4 }, { d: 'M0-15C9-15 14-8 13 1C12 11 5 18 0 22C-5 18-12 11-13 1C-14-8-9-15 0-15Z', ink: '#7fa948' }, ...[[-9, [-5, 5]], [-2, [-9, 0, 9]], [5, [-6, 6]], [11, [0]]].map(([y, xs]): Shape[number] => ({ d: (xs as number[]).map((x) => `M${x - 6} ${y}C${x - 6} ${(y as number) + 7} ${x - 2} ${(y as number) + 10} ${x} ${(y as number) + 11}C${x + 2} ${(y as number) + 10} ${x + 6} ${(y as number) + 7} ${x + 6} ${y}Q${x} ${(y as number) - 5} ${x - 6} ${y}Z`).join(''), ink: (y as number) % 2 ? '#a9cc6a' : '#94bb58' })), { d: 'M-5-4V2M5-4V2M-9 4V8M0 4V9M9 4V8M-6 10V14M6 10V14', ink: '#5f8c36', width: 1.2 }],
    [{ d: 'M0 22V-2', ink: '#4f7d35', width: 2 }, { d: 'M0 10C-6 12-13 12-20 7C-17 3-15 0-15-3C-19-5-21-9-21-13C-14-14-9-12-6-9C-5-14-3-18 0-22C3-18 5-14 6-9C9-12 14-14 21-13C21-9 19-5 15-3C15 0 17 3 20 7C13 12 6 12 0 10Z', ink: '#5f9640' }, { d: 'M0 10V-15M0 8L-14-9M0 8L14-9M0 9L-14 6M0 9L14 6', ink: '#b9d98f', width: 1.3 }],
];

// Lunar New Year: plum blossom, and red envelopes.
const plum = (ink: string, deep: string, heartInk: string): Shape[] => [
    [{ d: each(5, (a) => oval(Math.sin(a) * 10.6, -Math.cos(a) * 10.6, 9)), ink }, { d: each(5, (a) => `M${to(a, 3)}L${to(a, 9)}`), ink: deep, width: 2 }, { d: each(10, (a) => `M${to(a + 0.3, 3)}L${to(a + 0.3, 8)}`), ink: heartInk, width: 0.9 }, { d: each(10, (a) => oval(Math.sin(a + 0.3) * 8.4, -Math.cos(a + 0.3) * 8.4, 1.1)) + oval(0, 0, 2.2), ink: heartInk }],
    [{ d: 'M0 15C-13 13-18 0-11-9C-5-16 7-16 12-8C18 2 12 13 0 15Z', ink }, { d: 'M0 15C-4 6-3-2 1-9', ink: deep, width: 2 }],
    [{ d: 'M-2 15C-12 8-12-8-2-16C7-10 9 6-2 15Z', ink }, { d: 'M-2 15C-1 5-1-2-2-10', ink: deep, width: 1.8 }],
];
const envelope: Shape = [{ d: 'M-12-20H12C13-20 14-19 14-18V18C14 19 13 20 12 20H-12C-13 20-14 19-14 18V-18C-14-19-13-20-12-20Z', ink: '#d2342b' }, { d: 'M-14-18C-14-19-13-20-12-20H12C13-20 14-19 14-18V-12Q0-2-14-12Z', ink: '#a81f1a' }, { d: oval(0, -6, 5), ink: '#f0c25a' }, { d: petals(0, 8, 5, 7, 0.46), ink: '#f0c25a' }, { d: 'M-10 17H10', ink: '#f0c25a', width: 1.4 }];
export const plums: Set = () => [...plum('#ee7f95', '#c2405f', '#ffe9a8'), envelope, ...plum('#fbd3d9', '#e58ba0', '#d79a2c'), ...plum('#d94a5e', '#93203a', '#ffe08a')];

// Mid-Autumn: lanterns as children carry them, a rabbit, a lotus and a star fruit.
export const midautumn: Set = (dark) => [
    rim([{ d: 'M-7-9C-14-18-13-25-8-24C-4-23-3-15-2-10ZM3-10C2-18 5-25 10-23C14-21 11-13 7-8Z', ink: '#f7ead0' }, { d: 'M-8-12C-11-17-10-21-8-21M6-12C6-17 7-20 9-20', ink: '#ef9a8e', width: 2 }, { d: 'M0-13C8-13 12-8 12-2C18 1 20 7 17 13C14 18 6 19 0 19C-8 19-14 17-15 11C-16 6-13 2-10 0C-13-6-9-13 0-13Z', ink: '#fbf1da' }, { d: 'M12-2C18 1 20 7 17 13C14 18 6 19 0 19C10 15 15 7 12-2Z', ink: '#e3b978', a: 0.65 }, { d: oval(1, 8, 7, 6), ink: '#ffcf6b' }, { d: oval(-4.6, -5, 1.4) + oval(4.6, -5, 1.4), ink: '#7a3b2c' }, { d: 'M-1.4-1.6H1.4L0 0Z', ink: '#e0695c', width: 1 }, { d: 'M0-13V-8', ink: '#d2553d', width: 1.2 }], dark, '#c99a63'),
    [{ d: 'M0 14C-18 14-24 4-23-4C-15-4-6 2 0 14ZM0 14C18 14 24 4 23-4C15-4 6 2 0 14Z', ink: '#d65f86' }, { d: 'M0 14C-14 8-18-6-15-15C-6-11 1 0 0 14ZM0 14C14 8 18-6 15-15C6-11-1 0 0 14Z', ink: '#ef8fab' }, { d: 'M0 14C-9 5-9-11 0-21C9-11 9 5 0 14Z', ink: '#fbc6d2' }, { d: 'M0 13C-4 6-4-3 0-9C4-3 4 6 0 13Z', ink: '#ffd873' }, { d: 'M-15 14C-8 19 8 19 15 14C8 13-8 13-15 14Z', ink: '#5a9c6c' }],
    [{ d: star(0, 0, 5, 21, 11.4), ink: '#e6a62e', width: 2 }, { d: star(0, 0, 5, 21, 11.4), ink: '#f6cf59' }, { d: each(5, (a) => `M0 0L${to(a, 21)}L${to(a + PI / 5, 11.4)}Z`), ink: '#e08b2a', a: 0.7 }, { d: oval(0, 0, 4.6), ink: '#fff2bd' }, { d: 'M0 21V23M-3 14L-4 23M3 14L4 23', ink: '#c9502f', width: 1.4 }],
    [{ d: 'M-6-18H6V-15H-6ZM-6 14H6V17H-6Z', ink: '#8a5a34' }, { d: 'M-6-15H6C17-13 20-6 20-0.5C20 5 17 12 6 14H-6C-17 12-20 5-20-0.5C-20-6-17-13-6-15Z', ink: '#de4e34' }, { d: 'M-3-15C-8-6-8 5-3 14H3C8 5 8-6 3-15Z', ink: '#ffb45a' }, { d: 'M-6-15C-16-6-16 5-6 14M6-15C16-6 16 5 6 14', ink: '#a52d1b', width: 1.3 }, { d: 'M0 17V23M-2 17L-3 22M2 17L3 22', ink: '#e6b23e', width: 1.5 }],
];

// Holi: clouds of coloured powder, thrown.
const powder = (ink: string, light: string, seed: number): Shape => {
    const at = (i: number, r: number) => { const a = i * 2.399 + seed; return [Math.sin(a) * r, -Math.cos(a) * r] as const; };
    // Grains, close together in the middle and ever fewer outwards, with a soft heart. A cloud and no blot.
    const grains = (from: number, many: number, spread: number, big: number) => Array.from({ length: many }, (_, i) => { const [x, y] = at(i + from, spread * Math.sqrt((i + 0.5) / many) * (0.82 + ((i * 7) % 5) * 0.09)); return oval(n(x), n(y), n(big * (1.15 - (0.75 * i) / many) * (0.7 + ((i * 3) % 4) * 0.16))); }).join('');
    return [
        { d: grains(0, 14, 12, 4.6), ink, a: 0.3 }, { d: grains(5, 16, 15, 3), ink: light, a: 0.42 },
        { d: grains(2, 46, 21, 1.15), ink, a: 0.95 }, { d: grains(31, 34, 18, 0.95), ink: light },
    ];
};
export const colours: Set = () => [['#e2387d', '#ff8fbb'], ['#f2a51f', '#ffd677'], ['#2fae6b', '#8be0ac'], ['#3b86dc', '#9ac8ff'], ['#8f4fd0', '#caa3f2'], ['#ee5a35', '#ffab8c']].map(([ink, light], i) => powder(ink!, light!, i * 1.3));

// Nowruz: hyacinth florets, sprouts of wheat.
export const spring: Set = () => [...['#8f7bd6', '#f0a3bd', '#6f9fe0'].map((ink, i): Shape => [{ d: petals(0, 0, 6, 20, 0.34), ink }, { d: each(6, (a) => `M${to(a, 4)}L${to(a, 17)}`), ink: ['#5b479f', '#c0597e', '#3a66a6'][i]!, width: 1.6 }, { d: oval(0, 0, 3.4), ink: '#fbf0c8' }]), [{ d: 'M-2 22C-3 8-10-4-16-9C-13 4-8 14-2 22ZM0 22C-1 4 2-12 7-21C9-6 6 10 0 22ZM1 22C4 12 10 4 18 1C15 10 9 18 1 22Z', ink: '#7dbb55' }, { d: 'M-2 20C-5 8-9 0-13-5M1 18C3 4 5-8 6-16', ink: '#4c8a33', width: 1.2 }]];

// Hanukkah: spinning tops and coins of chocolate in gold foil. The tops carry no letters.
const top = (front: string, side: string, light: string): Shape => [
    { d: 'M-2.4-22H2.4V-12H-2.4Z', ink: '#d9a83e' }, { d: 'M-13-11L2-8V9L-4 21L-13 7Z', ink: front }, { d: 'M2-8L13-12V5L-4 21L2 9Z', ink: side }, { d: 'M-13-11L-2-15L13-12L2-8Z', ink: light },
    { d: 'M-5.6-3L-2.4 1.4L-5.6 6L-8.8 1Z', ink: '#f3cf6d' }, { d: 'M7.6-5L10 -1.6L7.6 2.4L5.2-1Z', ink: '#f3cf6d', a: 0.75 },
];
export const tops: Set = (dark) => [top('#3b6fb5', '#234a80', '#7ba7e0'), [{ d: star(0, 0, 24, 18, 16.6), ink: '#b98524' }, { d: oval(0, 0, 14.4), ink: '#eebf45' }, { d: oval(0, 0, 11), ink: '#c5922a', width: 1.4 }, { d: petals(0, 1, 5, 7.6, 0.4), ink: '#c5922a' }, { d: 'M-9.6-6Q-7-10-3-11', ink: '#fff2c6', width: 1.8 }], rim(top('#eef2f7', '#a9b8cb', '#ffffff'), dark), top('#4f9fc4', '#2c6b8c', '#a5d9ef')];

// A birthday: balloons.
const balloon = (ink: string, deep: string, light: string, form: 0 | 1): Shape => [
    { d: 'M0 13C3 17-3 19 0 24', ink: '#9aa5b1', width: 1.1 }, { d: 'M0 9L3.4 14H-3.4Z', ink: deep },
    ...(form ? [{ d: 'M0 11C-9 5-15-1-15-10C-15-17-11-21-6.6-20.6C-3-20.2-1-17 0-14.6C1-17 3-20.2 6.6-20.6C11-21 15-17 15-10C15-1 9 5 0 11Z', ink }, { d: 'M6.6-20.6C11-21 15-17 15-10C15-1 9 5 0 11C-1 10.4-2 9.6-3 9C8 3 13-8 6.6-20.6Z', ink: deep, a: 0.5 }] : [{ d: 'M0 10.6C-9 7-14-1-14-9C-14-17-8-23 0-23C8-23 14-17 14-9C14-1 9 7 0 10.6Z', ink }, { d: 'M6-21.6C11-19 14-14.6 14-9C14-1 9 7 0 10.6C-1.6 10-3 9.2-4.4 8.4C8 4 12-10 6-21.6Z', ink: deep, a: 0.5 }]),
    { d: 'M-9.6-10Q-9.4-15.6-5.6-17.8', ink: light, width: 2.4 },
];
export const balloons: Set = () => [balloon('#ef6a5b', '#a93528', '#ffc4b8', 0), balloon('#f3b63f', '#b97c12', '#fff0c6', 0), balloon('#e46f9c', '#a53a66', '#ffd1e1', 1), balloon('#4fb58d', '#257557', '#c2f0db', 0), balloon('#4e9be0', '#255f98', '#cbe6ff', 0), balloon('#a97be0', '#6a419c', '#ead8ff', 1)];

/** National days: short ribbons and scraps in the colours of the country. */
export const ribbons = (inks: string[]): Shape[] => inks.flatMap((ink) => [
    [{ d: 'M-20-8C-12-14-6-2 2-6S16-12 20-7V5C14 0 9 4 2 7S-12 0-20 5Z', ink }, { d: 'M-6-5.4C-3-4 0-5 2-6V7C-1 8-4 7-6 5.6Z', ink: '#000000', a: 0.14 }],
    [{ d: 'M-6-13L8-9L5 13L-8 9Z', ink, width: 2 }, { d: 'M-6-13L8-9L5 13L-8 9Z', ink }],
    [{ d: oval(0, 0, 10), ink }],
]);
