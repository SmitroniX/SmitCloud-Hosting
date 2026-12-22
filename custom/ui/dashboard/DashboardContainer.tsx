import React, { useEffect, useMemo, useState } from 'react';
import { Server } from '@/api/server/getServer';
import getServers from '@/api/getServers';
import ServerRow from '@/components/dashboard/ServerRow';
import PageContentBlock from '@/components/elements/PageContentBlock';
import useFlash from '@/plugins/useFlash';
import { useStoreState } from 'easy-peasy';
import { usePersistedState } from '@/plugins/usePersistedState';
import Switch from '@/components/elements/Switch';
import tw from 'twin.macro';
import useSWR from 'swr';
import { PaginatedResult } from '@/api/http';
import Pagination from '@/components/elements/Pagination';
import { useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faServer, faTimes } from '@fortawesome/free-solid-svg-icons';
import { ip } from '@/lib/formatters';

const ServerRowSkeleton = () => (
    <div
        className={'rounded-xl border border-neutral-800/80 bg-[#0c1220]/80 p-4 animate-pulse'}
        role={'status'}
        aria-busy={'true'}
        aria-label={'Loading servers'}
    >
        <div className={'flex items-center justify-between gap-4'}>
            <div className={'flex items-center gap-3.5 min-w-0 flex-1'}>
                <div className={'h-11 w-11 rounded-xl bg-neutral-800 flex-shrink-0'} />
                <div className={'space-y-2 flex-1 max-w-xs'}>
                    <div className={'h-4 w-44 rounded bg-neutral-800'} />
                    <div className={'h-3 w-28 rounded bg-neutral-800/70'} />
                </div>
            </div>
            <div className={'hidden sm:flex items-center gap-6'}>
                <div className={'h-8 w-24 rounded-lg bg-neutral-800/70'} />
                <div className={'h-8 w-24 rounded-lg bg-neutral-800/70'} />
                <div className={'h-8 w-24 rounded-lg bg-neutral-800/70'} />
            </div>
        </div>
    </div>
);

export default () => {
    const { search } = useLocation();
    const defaultPage = Number(new URLSearchParams(search).get('page') || '1');

    const [page, setPage] = useState(!isNaN(defaultPage) && defaultPage > 0 ? defaultPage : 1);
    const [filterText, setFilterText] = useState('');
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const uuid = useStoreState((state) => state.user.data!.uuid);
    const username = useStoreState((state) => state.user.data?.username);
    const rootAdmin = useStoreState((state) => state.user.data!.rootAdmin);
    const [showOnlyAdmin, setShowOnlyAdmin] = usePersistedState(`${uuid}:show_all_servers`, false);

    const { data: servers, error } = useSWR<PaginatedResult<Server>>(
        ['/api/client/servers', showOnlyAdmin && rootAdmin, page],
        () => getServers({ page, type: showOnlyAdmin && rootAdmin ? 'admin' : undefined })
    );

    useEffect(() => {
        setPage(1);
    }, [showOnlyAdmin]);

    useEffect(() => {
        if (!servers) return;
        if (servers.pagination.currentPage > 1 && !servers.items.length) {
            setPage(1);
        }
    }, [servers?.pagination.currentPage]);

    useEffect(() => {
        window.history.replaceState(null, document.title, `/${page <= 1 ? '' : `?page=${page}`}`);
    }, [page]);

    useEffect(() => {
        if (error) clearAndAddHttpError({ key: 'dashboard', error });
        if (!error) clearFlashes('dashboard');
    }, [error]);

    const totalServers = servers?.pagination.total ?? 0;

    const filterItems = useMemo(() => {
        const q = filterText.trim().toLowerCase();
        return (items: Server[]) => {
            if (!q) return items;
            return items.filter((server) => {
                const defaultAlloc = server.allocations.find((a) => a.isDefault);
                const addr = defaultAlloc ? `${defaultAlloc.alias || ip(defaultAlloc.ip)}:${defaultAlloc.port}` : '';
                return (
                    server.name.toLowerCase().includes(q) ||
                    (server.description || '').toLowerCase().includes(q) ||
                    server.node.toLowerCase().includes(q) ||
                    addr.toLowerCase().includes(q)
                );
            });
        };
    }, [filterText]);

    return (
        <PageContentBlock title={'Dashboard'} showFlashKey={'dashboard'}>
            {/* Dashboard Header & Toolbar */}
            <div className={'mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'}>
                <div>
                    <div className={'flex items-center gap-2.5'}>
                        <h1 className={'text-2xl sm:text-3xl font-bold tracking-tight text-neutral-50'}>
                            {showOnlyAdmin ? 'All Hosted Servers' : 'Your Servers'}
                        </h1>
                        {servers && (
                            <span
                                className={
                                    'inline-flex items-center rounded-full bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-xs font-mono font-semibold text-sky-300 tabular-nums'
                                }
                            >
                                {totalServers}
                            </span>
                        )}
                    </div>
                    <p className={'mt-1 text-sm text-neutral-400'}>
                        {username
                            ? `Signed in as ${username}. Manage instances, live telemetry, and deployments.`
                            : 'Manage your server instances, telemetry, and deployments.'}
                    </p>
                </div>

                <div className={'flex flex-wrap items-center gap-3'}>
                    {/* Quick Filter Input */}
                    <div className={'relative flex-1 sm:flex-initial sm:w-64'}>
                        <FontAwesomeIcon
                            icon={faSearch}
                            className={'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500'}
                        />
                        <input
                            type={'text'}
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                            placeholder={'Filter by name, IP, node...'}
                            aria-label={'Filter servers'}
                            className={
                                'w-full rounded-lg bg-[#070b14] border border-neutral-700/70 pl-9 pr-8 py-2 text-xs sm:text-sm text-neutral-100 placeholder-neutral-500 focus:border-sky-400 focus:outline-none transition-colors'
                            }
                        />
                        {filterText && (
                            <button
                                type={'button'}
                                onClick={() => setFilterText('')}
                                aria-label={'Clear filter'}
                                className={'absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-200'}
                            >
                                <FontAwesomeIcon icon={faTimes} className={'text-xs'} />
                            </button>
                        )}
                    </div>

                    {rootAdmin && (
                        <div
                            className={
                                'flex items-center gap-2.5 rounded-lg border border-neutral-800 bg-[#0c1220]/90 px-3 py-1.5'
                            }
                        >
                            <span className={'text-xs font-medium text-neutral-300 whitespace-nowrap'}>
                                {showOnlyAdmin ? "Others' servers" : 'My servers'}
                            </span>
                            <Switch
                                name={'show_all_servers'}
                                defaultChecked={showOnlyAdmin}
                                onChange={() => setShowOnlyAdmin((s) => !s)}
                            />
                        </div>
                    )}
                </div>
            </div>

            {!servers ? (
                <div className={'space-y-3'}>
                    <ServerRowSkeleton />
                    <ServerRowSkeleton />
                    <ServerRowSkeleton />
                </div>
            ) : (
                <Pagination data={servers} onPageSelect={setPage}>
                    {({ items }) => {
                        const visible = filterItems(items);
                        return visible.length > 0 ? (
                            <div className={'space-y-3'}>
                                {visible.map((server) => (
                                    <ServerRow key={server.uuid} server={server} />
                                ))}
                            </div>
                        ) : (
                            <div
                                role={'status'}
                                className={
                                    'rounded-2xl border border-neutral-800/80 bg-[#0c1220]/75 py-14 px-6 text-center'
                                }
                            >
                                <div
                                    className={
                                        'mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-800/80 text-neutral-400'
                                    }
                                >
                                    <FontAwesomeIcon icon={faServer} className={'text-lg'} />
                                </div>
                                <h2 className={'text-base font-semibold text-neutral-100'}>
                                    {filterText ? 'No matching servers' : 'No servers found'}
                                </h2>
                                <p css={tw`mt-1 text-sm text-neutral-400 max-w-md mx-auto`}>
                                    {filterText
                                        ? `No servers matched "${filterText}". Try clearing your search filter.`
                                        : showOnlyAdmin
                                        ? 'There are no other servers to display.'
                                        : 'There are no servers associated with your account yet.'}
                                </p>
                                {filterText && (
                                    <button
                                        type={'button'}
                                        onClick={() => setFilterText('')}
                                        className={
                                            'mt-4 inline-flex items-center rounded-lg bg-sky-500/15 border border-sky-500/30 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 transition-colors'
                                        }
                                    >
                                        Clear filter
                                    </button>
                                )}
                            </div>
                        );
                    }}
                </Pagination>
            )}
        </PageContentBlock>
    );
};
