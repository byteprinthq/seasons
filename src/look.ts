/** What a day looks like, as the owner chose it. */
/** "own" is what was drawn for one celebration, see src/decor/festive.ts. Only the plan of a celebration has it. */
export const EFFECTS = ['snow', 'leaves', 'blossom', 'rain', 'fireflies', 'fanous', 'lanterns', 'confetti', 'fireworks', 'own', 'none'] as const;
export const TOPS = ['none', 'lights', 'colours', 'garland', 'pennants', 'own'] as const;
export type Effect = (typeof EFFECTS)[number];
export type Top = (typeof TOPS)[number];
export interface Look {
    effect: Effect;
    strength: number;
    top: Top;
    cards: boolean;
    /** The moving part only from six in the evening until six in the morning, by the clock of the reader. */
    evening: boolean;
    /** Whose own drawings, and the colours of the country on a national day. */
    style?: string;
    inks?: string[];
}
