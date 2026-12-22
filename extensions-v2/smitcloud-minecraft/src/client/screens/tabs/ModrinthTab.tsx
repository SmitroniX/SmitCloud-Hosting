import { useEffect, useState } from 'react';
import {
    Badge,
    Button,
    Card,
    Spinner,
    http,
    httpErrorToHuman,
    toast,
    useCurrentServerRequired,
    useDeleteServerFiles,
    useServerFiles,
    invalidateServerData,
} from '@pterodactyl/sdk';

type ProjectType = 'plugin' | 'mod' | 'datapack';

interface ModrinthHit {
    project_id: string;
    slug: string;
    title: string;
    description: string;
    author: string;
    downloads: number;
    icon_url?: string;
    categories: string[];
    versions: string[];
}

interface ModrinthVersion {
    id: string;
    name: string;
    version_number: string;
    game_versions: string[];
    loaders: string[];
    files: { url: string; filename: string; primary: boolean }[];
}

const TARGET_DIR: Record<ProjectType, string> = {
    plugin: '/plugins',
    mod: '/mods',
    datapack: '/world/datapacks',
};

const LOADERS: Record<ProjectType, string[]> = {
    plugin: ['paper', 'purpur', 'spigot', 'bukkit', 'velocity', 'bungeecord'],
    mod: ['fabric', 'forge', 'neoforge', 'quilt'],
    datapack: ['datapack'],
};

export default function ModrinthTab() {
    const server = useCurrentServerRequired();
    const [projectType, setProjectType] = useState<ProjectType>('plugin');
    const [loader, setLoader] = useState<string>('paper');
    const [query, setQuery] = useState('');
    const [hits, setHits] = useState<ModrinthHit[]>([]);
    const [loading, setLoading] = useState(false);
    const [installingId, setInstallingId] = useState<string | null>(null);

    const serverId = server.attributes.identifier;
    const serverUuid = server.attributes.uuid;
    const directory = TARGET_DIR[projectType];
    const { data: installedFiles, refetch: refetchFiles } = useServerFiles(serverId, directory);
    const deleteFiles = useDeleteServerFiles(serverUuid);

    useEffect(() => {
        setLoader(LOADERS[projectType][0]);
    }, [projectType]);

    const searchModrinth = async (searchTerm = query, activeType = projectType, activeLoader = loader) => {
        setLoading(true);
        try {
            const facets = JSON.stringify([
                [`project_type:${activeType === 'datapack' ? 'mod' : activeType}`],
                [`categories:${activeLoader}`],
            ]);
            const url = `https://api.modrinth.com/v2/search?query=${encodeURIComponent(
                searchTerm
            )}&limit=18&facets=${encodeURIComponent(facets)}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Modrinth API returned HTTP ${res.status}`);
            const data = (await res.json()) as { hits: ModrinthHit[] };
            setHits(data.hits || []);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to search Modrinth');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        searchModrinth(query, projectType, loader);
    }, [projectType, loader]);

    const installProject = async (hit: ModrinthHit) => {
        setInstallingId(hit.project_id);
        try {
            const vRes = await fetch(
                `https://api.modrinth.com/v2/project/${hit.project_id}/version?loaders=${encodeURIComponent(
                    JSON.stringify([loader])
                )}`
            );
            if (!vRes.ok) throw new Error('Could not fetch project versions from Modrinth.');
            const versions = (await vRes.json()) as ModrinthVersion[];
            const picked = versions[0];
            if (!picked || !picked.files?.length) {
                throw new Error(`No ${loader} release found for ${hit.title}.`);
            }
            const file = picked.files.find((f) => f.primary) || picked.files[0];

            // Ensure target directory exists (ignore error if already exists)
            const parts = directory.split('/').filter(Boolean);
            const dirName = parts[parts.length - 1];
            const parent = '/' + parts.slice(0, -1).join('/');
            await http
                .post(`/api/client/servers/${serverUuid}/files/create-folder`, {
                    root: parent,
                    name: dirName,
                })
                .catch(() => undefined);

            await http.post(`/api/client/servers/${serverUuid}/files/pull`, {
                url: file.url,
                directory,
                filename: file.filename,
                use_header: false,
                foreground: true,
            });

            toast.success(`Installed ${hit.title} (${picked.version_number}) into ${directory}`);
            await invalidateServerData(serverId, ['files']);
            refetchFiles();
        } catch (err) {
            toast.error(httpErrorToHuman(err));
        } finally {
            setInstallingId(null);
        }
    };

    const removeInstalled = async (name: string) => {
        try {
            await deleteFiles.mutateAsync({ directory, files: [name] });
            toast.success(`Removed ${name} from ${directory}`);
            refetchFiles();
        } catch (err) {
            toast.error(httpErrorToHuman(err));
        }
    };

    const files = (installedFiles?.data || []).filter((f) => f.attributes.is_file);

    return (
        <div className={'scmc:flex scmc:flex-col scmc:gap-5'}>
            {/* Search & Filter Bar */}
            <Card title={'Modrinth 1-Click Catalog'}>
                <div className={'scmc:flex scmc:flex-col md:scmc:flex-row scmc:gap-3 scmc:mb-4'}>
                    <div className={'scmc:flex scmc:gap-1.5'}>
                        {(['plugin', 'mod', 'datapack'] as ProjectType[]).map((t) => (
                            <Button
                                key={t}
                                size={'small'}
                                color={projectType === t ? 'primary' : 'grey'}
                                onClick={() => setProjectType(t)}
                            >
                                {t === 'plugin' ? 'Plugins' : t === 'mod' ? 'Mods' : 'Datapacks'}
                            </Button>
                        ))}
                    </div>

                    <select
                        aria-label={'Select loader'}
                        value={loader}
                        onChange={(e) => setLoader(e.target.value)}
                        className={
                            'scmc:rounded-lg scmc:border scmc:border-input scmc:bg-sunken scmc:px-3 scmc:py-1.5 scmc:text-sm scmc:text-foreground'
                        }
                    >
                        {LOADERS[projectType].map((l) => (
                            <option key={l} value={l}>
                                Loader: {l}
                            </option>
                        ))}
                    </select>

                    <form
                        className={'scmc:flex scmc:flex-1 scmc:gap-2'}
                        onSubmit={(e) => {
                            e.preventDefault();
                            searchModrinth(query, projectType, loader);
                        }}
                    >
                        <input
                            type={'text'}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={`Search Modrinth ${projectType}s (e.g. EssentialsX, LuckPerms, Spark, Geyser)...`}
                            className={
                                'scmc:flex-1 scmc:rounded-lg scmc:border scmc:border-input scmc:bg-sunken scmc:px-3 scmc:py-1.5 scmc:text-sm scmc:text-foreground scmc:placeholder:text-muted-foreground'
                            }
                        />
                        <Button type={'submit'} size={'small'} isLoading={loading}>
                            Search
                        </Button>
                    </form>
                </div>

                {loading ? (
                    <div className={'scmc:py-10 scmc:flex scmc:justify-center'}>
                        <Spinner />
                    </div>
                ) : hits.length === 0 ? (
                    <p className={'scmc:py-8 scmc:text-center scmc:text-sm scmc:text-muted-foreground'}>
                        No Modrinth {projectType}s matched your query.
                    </p>
                ) : (
                    <div className={'scmc:grid scmc:grid-cols-1 md:scmc:grid-cols-2 lg:scmc:grid-cols-3 scmc:gap-3'}>
                        {hits.map((hit) => (
                            <div
                                key={hit.project_id}
                                className={
                                    'scmc:flex scmc:flex-col scmc:justify-between scmc:rounded-xl scmc:border scmc:border-border scmc:bg-sunken/70 scmc:p-4 scmc:gap-3'
                                }
                            >
                                <div className={'scmc:flex scmc:items-start scmc:gap-3'}>
                                    {hit.icon_url ? (
                                        <img
                                            src={hit.icon_url}
                                            alt={hit.title}
                                            className={'scmc:h-10 scmc:w-10 scmc:rounded-lg scmc:object-cover scmc:shrink-0'}
                                        />
                                    ) : (
                                        <div className={'scmc:h-10 scmc:w-10 scmc:rounded-lg scmc:bg-popover scmc:shrink-0'} />
                                    )}
                                    <div className={'scmc:min-w-0 scmc:flex-1'}>
                                        <p className={'scmc:text-sm scmc:font-semibold scmc:text-foreground scmc:truncate'}>
                                            {hit.title}
                                        </p>
                                        <p className={'scmc:text-xs scmc:text-muted-foreground scmc:line-clamp-2 scmc:mt-0.5'}>
                                            {hit.description}
                                        </p>
                                    </div>
                                </div>
                                <div className={'scmc:flex scmc:items-center scmc:justify-between scmc:pt-2 scmc:border-t scmc:border-border/60'}>
                                    <Badge tone={'neutral'}>
                                        {(hit.downloads / 1000).toFixed(hit.downloads >= 10000 ? 0 : 1)}k DLs
                                    </Badge>
                                    <Button
                                        size={'xsmall'}
                                        isLoading={installingId === hit.project_id}
                                        disabled={installingId !== null}
                                        onClick={() => installProject(hit)}
                                    >
                                        1-Click Install
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Installed Files List */}
            <Card title={`Installed in ${directory} (${files.length})`}>
                {files.length === 0 ? (
                    <p className={'scmc:text-sm scmc:text-muted-foreground'}>
                        No files found in <code>{directory}</code> yet.
                    </p>
                ) : (
                    <div className={'scmc:divide-y scmc:divide-border/60'}>
                        {files.map((file) => (
                            <div
                                key={file.attributes.name}
                                className={'scmc:flex scmc:items-center scmc:justify-between scmc:py-2.5 scmc:gap-3'}
                            >
                                <span className={'scmc:font-mono scmc:text-xs scmc:text-foreground scmc:truncate'}>
                                    {file.attributes.name}
                                </span>
                                <Button
                                    size={'xsmall'}
                                    color={'red'}
                                    isSecondary
                                    disabled={deleteFiles.isPending}
                                    onClick={() => removeInstalled(file.attributes.name)}
                                >
                                    Delete
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}
