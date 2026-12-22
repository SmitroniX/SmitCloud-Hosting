import { useMemo } from 'react';
import {
    Alert,
    Badge,
    Button,
    Card,
    CopyOnClick,
    Spinner,
    httpErrorToHuman,
    toast,
    useCurrentServerRequired,
    useServerFileContent,
    useWriteServerFile,
} from '@pterodactyl/sdk';

interface Finding {
    id: string;
    severity: 'danger' | 'warning';
    title: string;
    explanation: string;
    fix: string;
    canAutoFixEula?: boolean;
}

const AIKAR_FLAGS =
    '-XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:MaxGCPauseMillis=200 -XX:+UnlockExperimentalVMOptions -XX:+DisableExplicitGC -XX:+AlwaysPreTouch -XX:G1NewSizePercent=30 -XX:G1MaxNewSizePercent=40 -XX:G1HeapRegionSize=8M -XX:G1ReservePercent=20 -XX:G1HeapWastePercent=5 -XX:G1MixedGCCountTarget=4 -XX:InitiatingHeapOccupancyPercent=15 -XX:G1MixedGCLiveThresholdPercent=90 -XX:G1RSetUpdatingPauseTimePercent=5 -XX:SurvivorRatio=32 -XX:+PerfDisableSharedMem -XX:MaxTenuringThreshold=1';

function analyzeLog(log: string): Finding[] {
    const findings: Finding[] = [];

    if (/You need to agree to the EULA/i.test(log)) {
        findings.push({
            id: 'eula',
            severity: 'warning',
            title: 'Minecraft EULA Not Accepted',
            explanation: 'The server stopped because eula.txt does not contain eula=true.',
            fix: 'Use the 1-Click Accept EULA button below and restart the server.',
            canAutoFixEula: true,
        });
    }

    if (/OutOfMemoryError|Java heap space/i.test(log)) {
        findings.push({
            id: 'oom',
            severity: 'danger',
            title: 'Out of Memory (OOM Crash)',
            explanation: 'The JVM exhausted its allocated heap memory.',
            fix: 'Reduce view-distance/simulation-distance, trim heavy plugins/mods, or increase server memory.',
        });
    }

    if (/UnsupportedClassVersionError|compiled by a more recent version of the Java Runtime/i.test(log)) {
        findings.push({
            id: 'java-version',
            severity: 'danger',
            title: 'Java Version Mismatch',
            explanation: 'A server JAR or plugin requires a newer Java runtime (e.g. Java 21 for MC 1.20.5+).',
            fix: 'Open the Startup tab and switch the Docker Image to Java 21.',
        });
    }

    if (/FAILED TO BIND TO PORT|Address already in use/i.test(log)) {
        findings.push({
            id: 'port-bind',
            severity: 'danger',
            title: 'Port Binding Failure',
            explanation: 'server-ip or server-port in server.properties conflicts with the container allocation.',
            fix: 'Ensure server-ip is blank in server.properties and server-port matches your primary allocation.',
        });
    }

    if (/SessionLock\$ExceptionLock|session\.lock/i.test(log)) {
        findings.push({
            id: 'session-lock',
            severity: 'warning',
            title: 'World Session Lock Detected',
            explanation: 'A stale world/session.lock file prevented the world from opening.',
            fix: 'Stop the server completely, delete /world/session.lock in Files, and start again.',
        });
    }

    if (/UnknownDependencyException|Missing dependency/i.test(log)) {
        findings.push({
            id: 'missing-dep',
            severity: 'warning',
            title: 'Missing Plugin / Mod Dependency',
            explanation: 'One or more installed plugins or mods require a library dependency that is not installed.',
            fix: 'Install the required dependency (e.g. Vault, ProtocolLib, Fabric API) from the Plugins & Mods tab.',
        });
    }

    return findings;
}

export default function DiagnosticsTab() {
    const server = useCurrentServerRequired();
    const { data: latestLog, isLoading, error, refetch } = useServerFileContent(server.attributes.identifier, '/logs/latest.log');
    const writeFile = useWriteServerFile(server.attributes.uuid);

    const findings = useMemo(() => (typeof latestLog === 'string' ? analyzeLog(latestLog) : []), [latestLog]);

    const acceptEula = async () => {
        try {
            await writeFile.mutateAsync({ file: '/eula.txt', content: 'eula=true\n' });
            toast.success('eula.txt updated to eula=true! You can start the server now.');
        } catch (err) {
            toast.error(httpErrorToHuman(err));
        }
    };

    return (
        <div className={'scmc:flex scmc:flex-col scmc:gap-5'}>
            {/* Crash Doctor */}
            <Card
                title={'Crash Doctor (/logs/latest.log)'}
                actions={
                    <div className={'scmc:flex scmc:gap-2'}>
                        <Button size={'small'} color={'green'} isLoading={writeFile.isPending} onClick={acceptEula}>
                            Accept EULA
                        </Button>
                        <Button size={'small'} isSecondary onClick={() => refetch()}>
                            Re-Scan Log
                        </Button>
                    </div>
                }
            >
                {isLoading ? (
                    <div className={'scmc:py-8 scmc:flex scmc:justify-center'}>
                        <Spinner />
                    </div>
                ) : error ? (
                    <p className={'scmc:text-sm scmc:text-muted-foreground'}>
                        No <code>/logs/latest.log</code> found yet. Start the server once to generate logs.
                    </p>
                ) : findings.length === 0 ? (
                    <div className={'scmc:flex scmc:items-center scmc:gap-2.5'}>
                        <Badge tone={'success'}>Healthy</Badge>
                        <span className={'scmc:text-sm scmc:text-foreground'}>
                            No critical crash signatures detected in <code>/logs/latest.log</code>.
                        </span>
                    </div>
                ) : (
                    <div className={'scmc:flex scmc:flex-col scmc:gap-3'}>
                        {findings.map((f) => (
                            <Alert key={f.id} type={f.severity}>
                                <div className={'scmc:flex scmc:flex-col scmc:gap-1'}>
                                    <p className={'scmc:font-semibold'}>{f.title}</p>
                                    <p className={'scmc:text-xs scmc:opacity-90'}>{f.explanation}</p>
                                    <p className={'scmc:text-xs scmc:font-medium'}>Fix: {f.fix}</p>
                                </div>
                            </Alert>
                        ))}
                    </div>
                )}
            </Card>

            {/* Aikar's JVM Optimizer */}
            <Card
                title={"Aikar's JVM Garbage Collection Flags"}
                actions={
                    <CopyOnClick text={AIKAR_FLAGS}>
                        <Button size={'small'} color={'primary'}>
                            Copy Flags
                        </Button>
                    </CopyOnClick>
                }
            >
                <p className={'scmc:text-sm scmc:text-muted-foreground scmc:mb-3'}>
                    Eliminate lag spikes and GC pauses on Paper/Purpur/Fabric servers by adding these flags to your
                    Startup JVM arguments (recommended for 4 GB+ RAM servers).
                </p>
                <pre
                    className={
                        'scmc:overflow-x-auto scmc:rounded-xl scmc:border scmc:border-border scmc:bg-sunken scmc:p-3.5 scmc:font-mono scmc:text-xs scmc:text-foreground'
                    }
                >
                    {AIKAR_FLAGS}
                </pre>
            </Card>
        </div>
    );
}
