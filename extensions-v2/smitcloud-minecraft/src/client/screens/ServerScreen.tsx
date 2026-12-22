import { useState } from 'react';
import { Button, PageHeading, ServerContentBlock } from '@pterodactyl/sdk';
import OverviewTab from './tabs/OverviewTab';
import ModrinthTab from './tabs/ModrinthTab';
import PropertiesTab from './tabs/PropertiesTab';
import MotdTab from './tabs/MotdTab';
import DiagnosticsTab from './tabs/DiagnosticsTab';

type TabId = 'overview' | 'modrinth' | 'properties' | 'motd' | 'diagnostics';

const TABS: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Overview & Commands' },
    { id: 'modrinth', label: 'Plugins & Mods' },
    { id: 'properties', label: 'Server Properties' },
    { id: 'motd', label: 'MOTD Studio' },
    { id: 'diagnostics', label: 'Crash Doctor & JVM' },
];

export default function ServerScreen() {
    const [activeTab, setActiveTab] = useState<TabId>('overview');

    return (
        <ServerContentBlock title={'Minecraft Hub'}>
            <div className={'scmc:flex scmc:flex-col scmc:gap-5'}>
                <PageHeading
                    title={'SmitCloud Minecraft Hub'}
                    description={'Unified server management for Modrinth plugins & mods, properties, MOTD, and diagnostics.'}
                />

                <div
                    role={'tablist'}
                    aria-label={'Minecraft Hub Sections'}
                    className={'scmc:flex scmc:flex-wrap scmc:gap-2 scmc:pb-1'}
                >
                    {TABS.map((tab) => (
                        <Button
                            key={tab.id}
                            role={'tab'}
                            aria-selected={activeTab === tab.id}
                            size={'small'}
                            color={activeTab === tab.id ? 'primary' : 'grey'}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </Button>
                    ))}
                </div>

                {activeTab === 'overview' && <OverviewTab />}
                {activeTab === 'modrinth' && <ModrinthTab />}
                {activeTab === 'properties' && <PropertiesTab />}
                {activeTab === 'motd' && <MotdTab />}
                {activeTab === 'diagnostics' && <DiagnosticsTab />}
            </div>
        </ServerContentBlock>
    );
}
