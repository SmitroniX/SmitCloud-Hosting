import React, { useEffect, useState } from 'react';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import { ServerContext } from '@/state/server';
import useFlash from '@/plugins/useFlash';
import Spinner from '@/components/elements/Spinner';
import { Link } from 'react-router-dom';
import copy from 'copy-to-clipboard';
import classNames from 'classnames';
import axios from 'axios';
import {
    SearchIcon,
    ClipboardCopyIcon,
    CubeIcon,
    PuzzleIcon,
    ArchiveIcon,
    GlobeAltIcon,
    ShieldCheckIcon,
    UsersIcon,
    HeartIcon,
    PhotographIcon,
    CollectionIcon,
    LightningBoltIcon,
    MapIcon,
    ChatAlt2Icon,
    AdjustmentsIcon,
    BanIcon,
    ServerIcon,
    ChevronRightIcon,
    RefreshIcon,
    KeyIcon,
    UserGroupIcon,
} from '@heroicons/react/solid';

interface HubTool {
    title: string;
    path: string;
    category: 'software' | 'config' | 'community' | 'diagnostics';
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    iconStyle: string;
    badge?: string;
}

const HUB_TOOLS: HubTool[] = [
    // Software & Content
    {
        title: 'Software & Version',
        path: '/minecraft/version',
        category: 'software',
        description: 'Switch between Paper, Purpur, Fabric, Forge, Spigot, and Vanilla with 1-click installer.',
        icon: LightningBoltIcon,
        iconStyle: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        badge: 'Core Engine',
    },
    {
        title: 'Plugin Manager',
        path: '/minecraft/plugins',
        category: 'software',
        description: 'Browse, search, and 1-click install over 50,000+ plugins directly from Modrinth.',
        icon: PuzzleIcon,
        iconStyle: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
        badge: 'Modrinth API',
    },
    {
        title: 'Mod Manager',
        path: '/minecraft/mods',
        category: 'software',
        description: 'Manage Fabric, Forge, NeoForge, and Quilt mods. Toggle, upload, and auto-detect loader.',
        icon: CubeIcon,
        iconStyle: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    },
    {
        title: 'Modpacks',
        path: '/minecraft/modpacks',
        category: 'software',
        description: 'Install full server modpacks like ATM10, Better MC, Cobblemon, and RLCraft.',
        icon: CollectionIcon,
        iconStyle: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
        badge: 'Full Packs',
    },
    {
        title: 'Datapacks & Tweaks',
        path: '/minecraft/datapacks',
        category: 'software',
        description: 'Install Vanilla Tweaks (Multiplayer Sleep, Armor Statues, Graves, Double Shulkers).',
        icon: ArchiveIcon,
        iconStyle: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    },
    {
        title: 'Worlds & Maps',
        path: '/minecraft/worlds',
        category: 'software',
        description: 'Manage Nether, End, and custom dimensions. 1-click import popular custom maps.',
        icon: GlobeAltIcon,
        iconStyle: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    },

    // Configuration & Networking
    {
        title: 'Server Properties',
        path: '/minecraft/properties',
        category: 'config',
        description: 'Visual editor for server.properties: PvP, difficulty, gamemode, render distance, and seed.',
        icon: AdjustmentsIcon,
        iconStyle: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    },
    {
        title: 'MOTD & Icon Studio',
        path: '/minecraft/motd',
        category: 'config',
        description: 'Custom 2-line MOTD with color palette and automatic 64x64 PNG server-icon resizer.',
        icon: PhotographIcon,
        iconStyle: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        badge: 'Live Preview',
    },
    {
        title: 'Custom Domains',
        path: '/minecraft/domain',
        category: 'config',
        description: 'Connect custom domains and SRV records without needing to expose server ports.',
        icon: GlobeAltIcon,
        iconStyle: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
    },
    {
        title: 'Bedrock Crossplay',
        path: '/minecraft/geyser',
        category: 'config',
        description: 'Enable GeyserMC & Floodgate so iOS, Android, Xbox, and PS players can join your Java server.',
        icon: ServerIcon,
        iconStyle: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        badge: 'GeyserMC',
    },
    {
        title: 'Hybrid Auth & Auto-Login',
        path: '/minecraft/auth',
        category: 'config',
        description: 'Auto-login for official Mojang Java and Xbox Bedrock players with offline password vault.',
        icon: KeyIcon,
        iconStyle: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        badge: 'Auto-Login',
    },
    {
        title: '3D Live Web Map',
        path: '/minecraft/map',
        category: 'config',
        description: '1-Click install BlueMap or Dynmap with an embedded in-panel 3D world viewer.',
        icon: MapIcon,
        iconStyle: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
        badge: 'BlueMap',
    },

    // Players & Community
    {
        title: 'Roles & TabList Studio',
        path: '/minecraft/roles',
        category: 'community',
        description: 'Enterprise LuckPerms permissions, rank inheritance, and synchronized TabList / 3D nametag formatting.',
        icon: UserGroupIcon,
        iconStyle: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
        badge: 'LuckPerms + TAB',
    },
    {
        title: 'Player Manager',
        path: '/minecraft/players',
        category: 'community',
        description: 'View active and offline players, inspect 27-slot NBT inventory, coordinates, and health.',
        icon: UsersIcon,
        iconStyle: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
        badge: 'NBT Inspector',
    },
    {
        title: 'Moderation & Whitelist',
        path: '/minecraft/moderation',
        category: 'community',
        description: 'Visual whitelist manager, Operator levels (1-4), and Player/IP ban lists with skins.',
        icon: BanIcon,
        iconStyle: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    },
    {
        title: 'Discord & Alerts',
        path: '/minecraft/discord',
        category: 'community',
        description: 'Rich Discord webhooks, live mockup preview, and 1-click DiscordSRV 2-way chat bot.',
        icon: ChatAlt2Icon,
        iconStyle: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
        badge: 'DiscordSRV',
    },

    // Diagnostics & Performance
    {
        title: 'Health & TPS Monitor',
        path: '/minecraft/health',
        category: 'diagnostics',
        description: 'Real-time 20.0 TPS gauge, RAM usage meter, player count sparklines, and performance tips.',
        icon: HeartIcon,
        iconStyle: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        badge: 'Live Gauges',
    },
    {
        title: 'Crash Doctor',
        path: '/minecraft/doctor',
        category: 'diagnostics',
        description: 'Automated log scanner for latest.log: diagnoses Java mismatches, OOM, and corrupted chunks.',
        icon: ShieldCheckIcon,
        iconStyle: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
        badge: 'Auto-Diagnosis',
    },
    {
        title: 'JVM Optimizer',
        path: '/minecraft/optimizer',
        category: 'diagnostics',
        description: 'Apply Aikar\'s Flags to eliminate GC stutter freezes, and tune simulation distances.',
        icon: LightningBoltIcon,
        iconStyle: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
        badge: 'Aikar\'s Flags',
    },
    {
        title: 'DDoS Shield',
        path: '/minecraft/ddos',
        category: 'diagnostics',
        description: 'Anti-bot connection limits, rate limiting, and automated packet filtering protection.',
        icon: ShieldCheckIcon,
        iconStyle: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
        badge: 'L4/L7 Defense',
    },
];

export default () => {
    const server = ServerContext.useStoreState((state) => state.server.data!);
    const { clearFlashes } = useFlash();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [publicStatus, setPublicStatus] = useState<any>(null);
    const [loadingStatus, setLoadingStatus] = useState(true);
    const [copiedIp, setCopiedIp] = useState(false);
    const [copiedBedrock, setCopiedBedrock] = useState(false);

    const primaryAllocation = server.allocations?.find((a) => a.isDefault) || server.allocations?.[0];
    const serverAddress = primaryAllocation?.alias || primaryAllocation?.ip || 'hosting.smitronix.tech';
    const serverPort = primaryAllocation?.port || 25565;

    useEffect(() => {
        clearFlashes('minecraft-hub');
        fetchLivePing();
    }, [server.uuid]);

    const fetchLivePing = async () => {
        try {
            setLoadingStatus(true);
            const res = await axios.get(
                `https://api.mcsrvstat.us/2/${encodeURIComponent(serverAddress)}:${serverPort}`,
                { timeout: 6000 }
            );
            setPublicStatus(res.data);
        } catch {
            setPublicStatus(null);
        } finally {
            setLoadingStatus(false);
        }
    };

    const handleCopyIp = () => {
        copy(`${serverAddress}:${serverPort}`);
        setCopiedIp(true);
        setTimeout(() => setCopiedIp(false), 2000);
    };

    const handleCopyBedrock = () => {
        copy(`${serverAddress}:19132`);
        setCopiedBedrock(true);
        setTimeout(() => setCopiedBedrock(false), 2000);
    };

    const counts = {
        all: HUB_TOOLS.length,
        software: HUB_TOOLS.filter((t) => t.category === 'software').length,
        config: HUB_TOOLS.filter((t) => t.category === 'config').length,
        community: HUB_TOOLS.filter((t) => t.category === 'community').length,
        diagnostics: HUB_TOOLS.filter((t) => t.category === 'diagnostics').length,
    };

    const filteredTools = HUB_TOOLS.filter((t) => {
        const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
            !q ||
            t.title.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            (t.badge || '').toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
    });

    return (
        <ServerContentBlock title={'Minecraft Control Center'} showFlashKey={'minecraft-hub'}>
            <div className={'flex flex-col gap-6'}>
                {/* Command Center Header */}
                <div className={'rounded-2xl border border-neutral-800/90 bg-[#0c1220]/90 p-6 sm:p-7 shadow-xl backdrop-blur-xl'}>
                    <div className={'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5'}>
                        <div className={'flex items-start gap-4'}>
                            <div className={'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400'}>
                                <CubeIcon className={'h-6 w-6'} />
                            </div>
                            <div>
                                <div className={'flex flex-wrap items-center gap-2.5'}>
                                    <h1 className={'text-xl sm:text-2xl font-bold tracking-tight text-neutral-50'}>
                                        Minecraft Control Center
                                    </h1>
                                    {loadingStatus ? (
                                        <span className={'inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-300 border border-sky-500/30'}>
                                            <Spinner size={'small'} />
                                            Checking Ping
                                        </span>
                                    ) : publicStatus?.online ? (
                                        <span className={'inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/35'}>
                                            <span className={'h-1.5 w-1.5 rounded-full bg-emerald-400 sc-pulse-online'} />
                                            Server Online
                                        </span>
                                    ) : (
                                        <span className={'inline-flex items-center gap-1.5 rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-semibold text-neutral-400 border border-neutral-700'}>
                                            Standby / Offline
                                        </span>
                                    )}
                                </div>
                                <p className={'mt-1 text-xs sm:text-sm text-neutral-400 max-w-2xl'}>
                                    Unified Minecraft management suite with {HUB_TOOLS.length} integrated tools for software, plugins, networking, moderation, and diagnostics.
                                </p>
                            </div>
                        </div>

                        <div className={'flex flex-wrap items-center gap-2 shrink-0'}>
                            <button
                                type={'button'}
                                onClick={handleCopyIp}
                                className={'inline-flex items-center gap-2 rounded-lg bg-[#070b14] hover:bg-neutral-900 border border-neutral-800 hover:border-sky-500/40 px-3.5 py-2 text-xs font-mono font-medium text-sky-300 transition-colors'}
                            >
                                <ClipboardCopyIcon className={'h-3.5 w-3.5'} />
                                {copiedIp ? 'Copied Java IP!' : `${serverAddress}:${serverPort}`}
                            </button>
                            <button
                                type={'button'}
                                onClick={handleCopyBedrock}
                                className={'inline-flex items-center gap-2 rounded-lg bg-[#070b14] hover:bg-neutral-900 border border-neutral-800 hover:border-emerald-500/40 px-3.5 py-2 text-xs font-mono font-medium text-emerald-300 transition-colors'}
                            >
                                <ClipboardCopyIcon className={'h-3.5 w-3.5'} />
                                {copiedBedrock ? 'Copied Bedrock!' : 'Bedrock :19132'}
                            </button>
                            <button
                                type={'button'}
                                onClick={fetchLivePing}
                                disabled={loadingStatus}
                                className={'p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors'}
                                title={'Refresh Ping'}
                                aria-label={'Refresh server ping'}
                            >
                                <RefreshIcon className={classNames('h-4 w-4', { 'animate-spin': loadingStatus })} />
                            </button>
                        </div>
                    </div>

                    {/* Quick Stat Strip */}
                    <div className={'grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-neutral-800/80 text-xs'}>
                        <div className={'rounded-xl bg-[#070b14]/80 border border-neutral-800/80 p-3.5'}>
                            <span className={'text-neutral-500 block text-[10px] uppercase font-semibold tracking-wider'}>Online Players</span>
                            <span className={'text-lg font-mono font-bold text-neutral-50 mt-0.5 block tabular-nums'}>
                                {publicStatus?.players ? `${publicStatus.players.online} / ${publicStatus.players.max}` : '0 / 50'}
                            </span>
                        </div>
                        <div className={'rounded-xl bg-[#070b14]/80 border border-neutral-800/80 p-3.5'}>
                            <span className={'text-neutral-500 block text-[10px] uppercase font-semibold tracking-wider'}>Software Version</span>
                            <span className={'text-lg font-mono font-bold text-sky-400 mt-0.5 block truncate'}>
                                {publicStatus?.version || 'Minecraft 1.21'}
                            </span>
                        </div>
                        <div className={'rounded-xl bg-[#070b14]/80 border border-neutral-800/80 p-3.5'}>
                            <span className={'text-neutral-500 block text-[10px] uppercase font-semibold tracking-wider'}>Active Tools</span>
                            <span className={'text-lg font-mono font-bold text-neutral-100 mt-0.5 block tabular-nums'}>
                                {HUB_TOOLS.length} Modules
                            </span>
                        </div>
                        <div className={'rounded-xl bg-[#070b14]/80 border border-neutral-800/80 p-3.5'}>
                            <span className={'text-neutral-500 block text-[10px] uppercase font-semibold tracking-wider'}>TPS Target</span>
                            <span className={'text-lg font-mono font-bold text-emerald-400 mt-0.5 block tabular-nums'}>
                                20.0 TPS
                            </span>
                        </div>
                    </div>
                </div>

                {/* Filter & Search Controls */}
                <div className={'flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3'}>
                    <div className={'flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0c1220] border border-neutral-800 text-xs font-medium'}>
                        {[
                            { id: 'all', label: `All (${counts.all})` },
                            { id: 'software', label: `Software (${counts.software})` },
                            { id: 'config', label: `Configuration (${counts.config})` },
                            { id: 'community', label: `Community (${counts.community})` },
                            { id: 'diagnostics', label: `Diagnostics (${counts.diagnostics})` },
                        ].map((cat) => (
                            <button
                                key={cat.id}
                                type={'button'}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={classNames('px-3 py-1.5 rounded-lg transition-colors', {
                                    'bg-sky-500 text-neutral-950 font-bold': selectedCategory === cat.id,
                                    'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/80': selectedCategory !== cat.id,
                                })}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    <div className={'relative w-full lg:w-80'}>
                        <SearchIcon className={'absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500'} />
                        <input
                            type={'text'}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={'Search tools (mods, whitelist, tps)...'}
                            aria-label={'Search Minecraft tools'}
                            className={'w-full rounded-xl bg-[#070b14] border border-neutral-800 pl-10 pr-4 py-2 text-xs sm:text-sm text-neutral-100 placeholder-neutral-500 focus:border-sky-400 focus:outline-none transition-colors'}
                        />
                    </div>
                </div>

                {/* Tools Grid */}
                {filteredTools.length === 0 ? (
                    <div
                        role={'status'}
                        className={'rounded-2xl border border-neutral-800 bg-[#0c1220]/80 py-12 px-6 text-center'}
                    >
                        <p className={'text-sm font-semibold text-neutral-200'}>No modules match your search</p>
                        <p className={'mt-1 text-xs text-neutral-400'}>
                            Try another keyword or switch back to the All category.
                        </p>
                        <button
                            type={'button'}
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                            }}
                            className={'mt-4 rounded-lg bg-sky-500/15 border border-sky-500/30 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 transition-colors'}
                        >
                            Reset filters
                        </button>
                    </div>
                ) : (
                    <div className={'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'}>
                        {filteredTools.map((tool) => {
                            const Icon = tool.icon;
                            return (
                                <Link
                                    key={tool.path}
                                    to={`/server/${server.id}${tool.path}`}
                                    className={'group flex flex-col rounded-xl border border-neutral-800/90 bg-[#0c1220]/85 p-5 transition-all duration-150 hover:border-sky-500/40 hover:bg-[#111a2e]/90 justify-between'}
                                >
                                    <div>
                                        <div className={'flex items-start justify-between gap-3 mb-3'}>
                                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tool.iconStyle}`}>
                                                <Icon className={'h-5 w-5'} />
                                            </div>
                                            {tool.badge && (
                                                <span className={'px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-neutral-900 text-neutral-300 border border-neutral-800'}>
                                                    {tool.badge}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className={'text-sm font-semibold text-neutral-100 group-hover:text-sky-300 transition-colors'}>
                                            {tool.title}
                                        </h3>
                                        <p className={'text-xs text-neutral-400 mt-1.5 leading-relaxed'}>
                                            {tool.description}
                                        </p>
                                    </div>

                                    <div className={'mt-4 pt-3 border-t border-neutral-800/70 flex items-center justify-between text-xs font-medium text-sky-400 group-hover:text-sky-300'}>
                                        <span>Open Module</span>
                                        <ChevronRightIcon className={'h-4 w-4 transform group-hover:translate-x-1 transition-transform'} />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </ServerContentBlock>
    );
};
