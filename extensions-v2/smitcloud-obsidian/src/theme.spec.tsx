import { afterEach, beforeAll, expect, test } from 'vitest';
import { Button } from '@pterodactyl/sdk';
import { preloadTheme, renderView, renderWithTheme, type RenderedView } from '@pterodactyl/sdk/testing';
import theme from './theme';

const themes = [theme];

let rendered: RenderedView | undefined;

beforeAll(() => preloadTheme(themes));
afterEach(() => rendered?.unmount());

test('frames the classic app layout with SmitCloud Obsidian wrapper', () => {
    rendered = renderView('layout.app', { themes, fixture: 'admin' });

    expect(rendered.container.querySelector('[data-smitcloud-obsidian-layout] main')).not.toBeNull();
});

test('renders refined rounded-lg buttons', () => {
    rendered = renderWithTheme(<Button>Save</Button>, { themes });

    expect(rendered.container.querySelector('button')?.className).toContain('rounded-lg');
});
