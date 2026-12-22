import { useEffect, useState } from 'react';
import {
    Badge,
    Button,
    Card,
    CopyOnClick,
    Stat,
    bytesToString,
    ip,
    mbToBytes,
    toast,
    useCurrentServerRequired,
    useSendServerCommand,
    useServerResources,
} from '@pterodactyl/sdk';

interface McPingStatus {
    online?: boolean;
    version?: string;
    players?: { online: number; max: number };
    motd?: { clean?: string[] };
}

const QUICK_COMMANDS = [
    { label: 'Check TPS', cmd: 'tps' },
    { label: 'List Players', cmd: 'list' },
    { label: 'Set Day', cmd: 'time set day' },
    { label: 'Set Night', cmd: 'time set night' },
    { label: 'Clear Weather', cmd: 'weather clear' },
    { label: 'Save All', cmd: 'save-all' },
    { label: 'Whitelist Reload', cmd: 'whitelist reload' },
    { label: 'Spark Health', cmd: 'spark healthreport' },
];

export default function OverviewTab() {
    const server = useCurrentServerRequired();
    const attrs = server.attributes;
    const { data: resources } = useServerResources(attrs.uuid);
    const sendCommand = useSendServerCommand(attrs.uuid);

    const allocRel = attrs.relationships?.allocations;
    const allocList = allocRel && 'data' in allocRel ? allocRel.data : [];
    const defaultAlloc =
        allocList.find((a) => a.attributes.is_default) || allocList[0];
    const host =
        defaultAlloc?.attributes.ip_alias ||
        (defaultAlloc ? ip(defaultAlloc.attributes.ip) : 'hosting.smitronix.tech');
    const port = defaultAlloc?.attributes.port || 25565;
    const javaAddress = `${host}:${port}`;
    const bedrockAddress = `${host}:19132`;

    const [ping, setPing] = useState<McPingStatus | null>(null);
    const [loadingPing, setLoadingPing] = useState(true);
    const [customCmd, setCustomCmd] = useState('');

    const fetchPing = async () => {
        setLoadingPing(true);
        try {
            const res = await fetch(
                `https://api.mcsrvstat.us/2/${encodeURIComponent(host)}:${port}`
            );
            if (res.ok) {
                setPing((await res.json()) as McPingStatus);
            } else {
                setPing(null);
            }
        } catch {
            setPing(null);
        } finally {
            setLoadingPing(false);
        }
    };

    useEffect(() => {
        fetchPing();
    }, [host, port]);

    const runCommand = async (command: string) => {
        const trimmed = command.trim();
        if (!trimmed) return;
        try {
            await sendCommand.mutateAsync({ command: trimmed });
            toast.success(`Sent command: ${trimmed}`);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to send command (is the server online?)');
        }
    };

    const powerState = resources?.attributes.current_state || 'offline';
    const isOnline = powerState === 'running';
    const resStats = resources?.attributes.resources;

    const memLimit = attrs.limits.memory ? bytesToString(mbToBytes(attrs.limits.memory)) : 'Unlimited';
    const diskLimit = attrs.limits.disk ? bytesToString(mbToBytes(attrs.limits.disk)) : 'Unlimited';
    const cpuLimit = attrs.limits.cpu ? `${attrs.limits.cpu}%` : 'Unlimited';

    return (
        <div className={'scmc:flex scmc:flex-col scmc:gap-5'}>
            {/* Connection & Ping Hero Card */}
            <Card>
                <div className={'scmc:flex scmc:flex-col lg:scmc:flex-row lg:scmc:items-center scmc:justify-between scmc:gap-4'}>
                    <div>
                        <div className={'scmc:flex scmc:flex-wrap scmc:items-center scmc:gap-2.5'}>
                            <h2 className={'scmc:text-lg scmc:font-bold scmc:text-foreground'}>
                                {attrs.name}
                            </h2>
                            <Badge tone={isOnline ? 'success' : 'neutral'}>
                                {isOnline ? 'Running' : powerState}
                            </Badge>
                            {!loadingPing && ping?.online && (
                                <Badge tone={'info'}>
                                    {ping.players ? `${ping.players.online}/${ping.players.max} Players` : 'MC Ping OK'}
                                </Badge>
                            )}
                            {ping?.version && (
                                <Badge tone={'accent'}>{ping.version}</Badge>
                            )}
                        </div>
                        <p className={'scmc:mt-1 scmc:text-xs scmc:text-muted-foreground'}>
                            Click either address below to copy. Manage plugins, mods, server.properties, MOTD, and diagnostics from the tabs above.
                        </p>
                    </div>

                    <div className={'scmc:flex scmc:flex-wrap scmc:items-center scmc:gap-2'}>
                        <CopyOnClick text={javaAddress}>
                            <Button size={'small'} color={'grey'}>
                                Java: {javaAddress}
                            </Button>
                        </CopyOnClick>
                        <CopyOnClick text={bedrockAddress}>
                            <Button size={'small'} color={'grey'}>
                                Bedrock: {bedrockAddress}
                            </Button>
                        </CopyOnClick>
                        <Button
                            size={'small'}
                            isSecondary
                            isLoading={loadingPing}
                            onClick={fetchPing}
                        >
                            Refresh Ping
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Live Resource Stats */}
            <div className={'scmc:grid scmc:grid-cols-1 sm:scmc:grid-cols-2 lg:scmc:grid-cols-4 scmc:gap-4'}>
                <Stat
                    label={'CPU Load'}
                    value={resStats ? `${resStats.cpu_absolute.toFixed(1)}%` : '—'}
                    limit={`/ ${cpuLimit}`}
                />
                <Stat
                    label={'Memory'}
                    value={resStats ? bytesToString(resStats.memory_bytes) : '—'}
                    limit={`/ ${memLimit}`}
                />
                <Stat
                    label={'Disk Usage'}
                    value={resStats ? bytesToString(resStats.disk_bytes) : '—'}
                    limit={`/ ${diskLimit}`}
                />
                <Stat
                    label={'Players (Ping)'}
                    value={
                        loadingPing
                            ? 'Checking...'
                            : ping?.online && ping.players
                            ? `${ping.players.online} / ${ping.players.max}`
                            : 'Offline / Hidden'
                    }
                />
            </div>

            {/* Quick Console Commands */}
            <Card title={'Quick Console Commands'}>
                <div className={'scmc:flex scmc:flex-wrap scmc:gap-2 scmc:mb-4'}>
                    {QUICK_COMMANDS.map((item) => (
                        <Button
                            key={item.cmd}
                            size={'small'}
                            color={'grey'}
                            disabled={!isOnline || sendCommand.isPending}
                            onClick={() => runCommand(item.cmd)}
                        >
                            {item.label}
                        </Button>
                    ))}
                </div>

                <form
                    className={'scmc:flex scmc:gap-2'}
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (customCmd.trim()) {
                            runCommand(customCmd);
                            setCustomCmd('');
                        }
                    }}
                >
                    <input
                        type={'text'}
                        value={customCmd}
                        onChange={(e) => setCustomCmd(e.target.value)}
                        disabled={!isOnline}
                        placeholder={
                            isOnline
                                ? 'Send a custom Minecraft command (e.g. op Steve, difficulty hard)...'
                                : 'Start the server to send console commands'
                        }
                        className={
                            'scmc:flex-1 scmc:rounded-lg scmc:border scmc:border-input scmc:bg-sunken scmc:px-3 scmc:py-2 scmc:text-sm scmc:text-foreground scmc:placeholder:text-muted-foreground scmc:focus:outline-none scmc:focus:ring-2 scmc:focus:ring-ring'
                        }
                    />
                    <Button
                        type={'submit'}
                        size={'small'}
                        disabled={!isOnline || !customCmd.trim() || sendCommand.isPending}
                    >
                        Send
                    </Button>
                </form>
            </Card>
        </div>
    );
}
