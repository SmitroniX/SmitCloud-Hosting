import { skin, type PrimitiveState, type ThemeSkins } from '@pterodactyl/sdk/theme';

type ButtonState = PrimitiveState<'Button'>;

const fills: Record<ButtonState['color'], string> = {
    primary: 'bg-primary text-primary-foreground shadow-sm hover:not-disabled:bg-primary/90',
    grey: 'bg-popover text-foreground ring-1 ring-border hover:not-disabled:bg-secondary',
    green: 'bg-success text-white shadow-sm hover:not-disabled:bg-success/90',
    red: 'bg-destructive text-destructive-foreground shadow-sm hover:not-disabled:bg-destructive/90',
    orange: 'bg-caution text-caution-foreground shadow-sm hover:not-disabled:bg-caution/90',
};

export const skins: ThemeSkins = {
    Button: skin('Button', {
        root: ({ color, size, secondary }) =>
            [
                'relative inline-flex items-center justify-center gap-2 rounded-lg font-semibold tracking-tight transition-all duration-150 active:not-disabled:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed',
                size === 'xsmall' ? 'h-7 px-2.5 text-xs' : size === 'large' ? 'h-11 px-5 text-sm' : 'h-9 px-4 text-sm',
                size === 'xlarge' && 'h-11 w-full px-5 text-sm',
                secondary
                    ? 'bg-transparent text-foreground ring-1 ring-border hover:not-disabled:bg-popover hover:not-disabled:ring-primary/50'
                    : fills[color],
            ]
                .filter(Boolean)
                .join(' '),
    }),
    Card: skin('Card', {
        root: (_state, below) => below('ring-1 ring-border/80 shadow-lg backdrop-blur-md'),
    }),
    ListRow: skin('ListRow', {
        root: ({ interactive }, below) =>
            below(
                interactive
                    ? 'ring-1 ring-border/70 transition-all duration-150 hover:ring-primary/45 hover:bg-popover/85'
                    : 'ring-1 ring-border/70'
            ),
    }),
    Stat: skin('Stat', {
        root: (_state, below) => below('ring-1 ring-border/75 transition-colors hover:ring-primary/40'),
        value: (_state, below) => below('tabular-nums font-mono'),
    }),
    ChartCard: skin('ChartCard', {
        root: (_state, below) => below('ring-1 ring-border/75 shadow-md'),
    }),
};
