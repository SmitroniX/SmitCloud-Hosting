import type { ViewProps } from '@pterodactyl/sdk/theme';

export default function AppLayout({ Default }: ViewProps<'layout.app'>) {
    return (
        <div data-smitcloud-obsidian-layout='' className='min-h-dvh bg-background text-foreground'>
            <Default />
        </div>
    );
}
