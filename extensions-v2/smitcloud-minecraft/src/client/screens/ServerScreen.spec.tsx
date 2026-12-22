import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createExtensionTestHost, createTestServer } from '@pterodactyl/sdk/testing';
import ServerScreen from './ServerScreen';

const host = createExtensionTestHost({ extensionId: 'smitcloud-minecraft', server: createTestServer() });
afterEach(() => {
    cleanup();
    host.dispose();
});

test('renders the SmitCloud Minecraft Hub tabs inside the panel host', async () => {
    render(<ServerScreen />, { wrapper: host.Wrapper });
    expect(await screen.findByText('SmitCloud Minecraft Hub')).toBeTruthy();
    expect(screen.getByText('Plugins & Mods')).toBeTruthy();
    expect(screen.getByText('Server Properties')).toBeTruthy();
    expect(screen.getByText('MOTD Studio')).toBeTruthy();
    expect(screen.getByText('Crash Doctor & JVM')).toBeTruthy();
});
