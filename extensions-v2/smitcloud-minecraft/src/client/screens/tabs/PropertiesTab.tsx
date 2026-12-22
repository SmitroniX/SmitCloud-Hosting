import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Spinner,
    httpErrorToHuman,
    toast,
    useCurrentServerRequired,
    useServerFileContent,
    useWriteServerFile,
} from '@pterodactyl/sdk';

interface PropSchema {
    key: string;
    label: string;
    type: 'text' | 'number' | 'boolean' | 'select';
    options?: string[];
    help?: string;
}

const CORE_PROPERTIES: PropSchema[] = [
    { key: 'motd', label: 'Server MOTD', type: 'text', help: 'Message shown in the multiplayer server list.' },
    { key: 'max-players', label: 'Max Players', type: 'number' },
    { key: 'gamemode', label: 'Default Gamemode', type: 'select', options: ['survival', 'creative', 'adventure', 'spectator'] },
    { key: 'difficulty', label: 'Difficulty', type: 'select', options: ['peaceful', 'easy', 'normal', 'hard'] },
    { key: 'pvp', label: 'Enable PvP', type: 'boolean' },
    { key: 'online-mode', label: 'Online Mode (Mojang Auth)', type: 'boolean', help: 'Disable only for proxies or offline/hybrid auth.' },
    { key: 'white-list', label: 'Whitelist Enabled', type: 'boolean' },
    { key: 'allow-flight', label: 'Allow Flight', type: 'boolean' },
    { key: 'hardcore', label: 'Hardcore Mode', type: 'boolean' },
    { key: 'enable-command-block', label: 'Command Blocks', type: 'boolean' },
    { key: 'view-distance', label: 'View Distance (chunks)', type: 'number' },
    { key: 'simulation-distance', label: 'Simulation Distance (chunks)', type: 'number' },
    { key: 'spawn-protection', label: 'Spawn Protection Radius', type: 'number' },
    { key: 'level-name', label: 'World Folder Name', type: 'text' },
    { key: 'level-seed', label: 'World Seed', type: 'text' },
];

export function parseProperties(raw: string): Record<string, string> {
    const map: Record<string, string> = {};
    for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const idx = line.indexOf('=');
        if (idx > 0) {
            const k = line.slice(0, idx).trim();
            const v = line.slice(idx + 1).trim();
            map[k] = v;
        }
    }
    return map;
}

export function serializeProperties(raw: string, updates: Record<string, string>): string {
    const remaining = new Map(Object.entries(updates));
    const lines = raw.split(/\r?\n/).map((line) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return line;
        const idx = line.indexOf('=');
        if (idx <= 0) return line;
        const key = line.slice(0, idx).trim();
        if (remaining.has(key)) {
            const val = remaining.get(key) ?? '';
            remaining.delete(key);
            return `${key}=${val}`;
        }
        return line;
    });
    for (const [k, v] of remaining.entries()) {
        lines.push(`${k}=${v}`);
    }
    return lines.join('\n');
}

export default function PropertiesTab() {
    const server = useCurrentServerRequired();
    const { data: rawContent, isLoading, error, refetch } = useServerFileContent(server.attributes.identifier, '/server.properties');
    const writeFile = useWriteServerFile(server.attributes.uuid);
    const [values, setValues] = useState<Record<string, string>>({});

    useEffect(() => {
        if (typeof rawContent === 'string') {
            setValues(parseProperties(rawContent));
        }
    }, [rawContent]);

    const save = async () => {
        try {
            const nextContent = serializeProperties(rawContent || '', values);
            await writeFile.mutateAsync({ file: '/server.properties', content: nextContent });
            toast.success('Saved server.properties! Restart the server for changes to take effect.');
            refetch();
        } catch (err) {
            toast.error(httpErrorToHuman(err));
        }
    };

    if (isLoading) {
        return (
            <div className={'scmc:py-12 scmc:flex scmc:justify-center'}>
                <Spinner />
            </div>
        );
    }

    if (error) {
        return (
            <Alert type={'warning'}>
                Could not load <code>/server.properties</code>. Start your Minecraft server once to generate it.
            </Alert>
        );
    }

    return (
        <Card
            title={'server.properties Visual Editor'}
            actions={
                <Button size={'small'} isLoading={writeFile.isPending} onClick={save}>
                    Save Changes
                </Button>
            }
        >
            <div className={'scmc:grid scmc:grid-cols-1 md:scmc:grid-cols-2 scmc:gap-4'}>
                {CORE_PROPERTIES.map((prop) => {
                    const current = values[prop.key] ?? '';
                    return (
                        <div
                            key={prop.key}
                            className={'scmc:rounded-xl scmc:border scmc:border-border/70 scmc:bg-sunken/60 scmc:p-3.5'}
                        >
                            <div className={'scmc:flex scmc:items-center scmc:justify-between scmc:gap-2 scmc:mb-1.5'}>
                                <label
                                    htmlFor={`prop-${prop.key}`}
                                    className={'scmc:text-sm scmc:font-semibold scmc:text-foreground'}
                                >
                                    {prop.label}
                                </label>
                                <span className={'scmc:font-mono scmc:text-xs scmc:text-muted-foreground'}>
                                    {prop.key}
                                </span>
                            </div>

                            {prop.type === 'boolean' ? (
                                <div className={'scmc:flex scmc:gap-2 scmc:mt-2'}>
                                    <Button
                                        size={'xsmall'}
                                        color={current === 'true' ? 'green' : 'grey'}
                                        onClick={() => setValues((v) => ({ ...v, [prop.key]: 'true' }))}
                                    >
                                        Enabled
                                    </Button>
                                    <Button
                                        size={'xsmall'}
                                        color={current !== 'true' ? 'red' : 'grey'}
                                        onClick={() => setValues((v) => ({ ...v, [prop.key]: 'false' }))}
                                    >
                                        Disabled
                                    </Button>
                                </div>
                            ) : prop.type === 'select' ? (
                                <select
                                    id={`prop-${prop.key}`}
                                    value={current}
                                    onChange={(e) => setValues((v) => ({ ...v, [prop.key]: e.target.value }))}
                                    className={
                                        'scmc:w-full scmc:rounded-lg scmc:border scmc:border-input scmc:bg-background scmc:px-3 scmc:py-1.5 scmc:text-sm scmc:text-foreground'
                                    }
                                >
                                    {(prop.options || []).map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    id={`prop-${prop.key}`}
                                    type={prop.type === 'number' ? 'number' : 'text'}
                                    value={current}
                                    onChange={(e) => setValues((v) => ({ ...v, [prop.key]: e.target.value }))}
                                    className={
                                        'scmc:w-full scmc:rounded-lg scmc:border scmc:border-input scmc:bg-background scmc:px-3 scmc:py-1.5 scmc:text-sm scmc:font-mono scmc:text-foreground'
                                    }
                                />
                            )}

                            {prop.help && (
                                <p className={'scmc:mt-1.5 scmc:text-xs scmc:text-muted-foreground'}>{prop.help}</p>
                            )}
                        </div>
                    );
                })}
            </div>
        </Card>
    );
}
