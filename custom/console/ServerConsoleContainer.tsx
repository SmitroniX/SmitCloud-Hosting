import React, { memo, useState } from 'react';
import { ServerContext } from '@/state/server';
import Can from '@/components/elements/Can';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import isEqual from 'react-fast-compare';
import Spinner from '@/components/elements/Spinner';
import Features from '@feature/Features';
import Console from '@/components/server/console/Console';
import StatGraphs from '@/components/server/console/StatGraphs';
import PowerButtons from '@/components/server/console/PowerButtons';
import ServerDetailsBlock from '@/components/server/console/ServerDetailsBlock';
import { Alert } from '@/components/elements/alert';
import { ip } from '@/lib/formatters';
import copy from 'copy-to-clipboard';
import classNames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faCopy, faServer } from '@fortawesome/free-solid-svg-icons';

export type PowerAction = 'start' | 'stop' | 'restart' | 'kill';

const ServerConsoleContainer = () => {
    const name = ServerContext.useStoreState((state) => state.server.data!.name);
    const description = ServerContext.useStoreState((state) => state.server.data!.description);
    const node = ServerContext.useStoreState((state) => state.server.data!.node);
    const status = ServerContext.useStoreState((state) => state.status.value);
    const isInstalling = ServerContext.useStoreState((state) => state.server.isInstalling);
    const isTransferring = ServerContext.useStoreState((state) => state.server.data!.isTransferring);
    const eggFeatures = ServerContext.useStoreState((state) => state.server.data!.eggFeatures, isEqual);
    const isNodeUnderMaintenance = ServerContext.useStoreState((state) => state.server.data!.isNodeUnderMaintenance);
    const allocation = ServerContext.useStoreState((state) => {
        const match = state.server.data!.allocations.find((alloc) => alloc.isDefault);
        return !match ? null : `${match.alias || ip(match.ip)}:${match.port}`;
    });

    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (!allocation) return;
        copy(allocation);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const statusBadge =
        status === 'running'
            ? { label: 'Online', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35', dot: 'bg-emerald-400 sc-pulse-online' }
            : status === 'starting'
            ? { label: 'Starting', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35', dot: 'bg-amber-400' }
            : status === 'stopping'
            ? { label: 'Stopping', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35', dot: 'bg-amber-400' }
            : { label: 'Offline', cls: 'bg-neutral-800/90 text-neutral-400 border-neutral-700/80', dot: 'bg-rose-500' };

    return (
        <ServerContentBlock title={'Console'}>
            {(isNodeUnderMaintenance || isInstalling || isTransferring) && (
                <Alert type={'warning'} className={'mb-4'}>
                    {isNodeUnderMaintenance
                        ? 'The node of this server is currently under maintenance and all actions are unavailable.'
                        : isInstalling
                        ? 'This server is currently running its installation process and most actions are unavailable.'
                        : 'This server is currently being transferred to another node and all actions are unavailable.'}
                </Alert>
            )}

            {/* Server Header Bar */}
            <div
                className={
                    'mb-4 rounded-xl border border-neutral-800/90 bg-[#0c1220]/90 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-lg'
                }
            >
                <div className={'flex items-start gap-3.5 min-w-0'}>
                    <div
                        className={
                            'hidden sm:flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400'
                        }
                    >
                        <FontAwesomeIcon icon={faServer} className={'text-base'} />
                    </div>
                    <div className={'min-w-0'}>
                        <div className={'flex flex-wrap items-center gap-2'}>
                            <h1 className={'font-header font-bold text-xl sm:text-2xl text-neutral-50 leading-tight truncate'}>
                                {name}
                            </h1>
                            <span
                                className={classNames(
                                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider',
                                    statusBadge.cls
                                )}
                            >
                                <span className={classNames('h-1.5 w-1.5 rounded-full', statusBadge.dot)} />
                                {statusBadge.label}
                            </span>
                            {node && (
                                <span className={'hidden sm:inline-flex items-center rounded-md bg-neutral-800/90 border border-neutral-700/70 px-2 py-0.5 text-[11px] font-mono text-neutral-400'}>
                                    {node}
                                </span>
                            )}
                        </div>
                        <div className={'mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400'}>
                            {description && <p className={'line-clamp-1 text-neutral-400'}>{description}</p>}
                            {allocation && (
                                <button
                                    type={'button'}
                                    onClick={handleCopy}
                                    className={
                                        'inline-flex items-center gap-1.5 font-mono text-sky-300 hover:text-sky-200 transition-colors'
                                    }
                                    title={'Click to copy connection address'}
                                >
                                    <FontAwesomeIcon icon={copied ? faCheck : faCopy} className={'text-[10px]'} />
                                    <span>{copied ? 'Copied address!' : allocation}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className={'w-full lg:w-auto lg:min-w-[300px] flex-shrink-0'}>
                    <Can action={['control.start', 'control.stop', 'control.restart']} matchAny>
                        <PowerButtons className={'flex sm:justify-end gap-2'} />
                    </Can>
                </div>
            </div>

            <div className={'grid grid-cols-4 gap-3 sm:gap-4 mb-4'}>
                <div className={'flex col-span-4 lg:col-span-3'}>
                    <Spinner.Suspense>
                        <Console />
                    </Spinner.Suspense>
                </div>
                <ServerDetailsBlock className={'col-span-4 lg:col-span-1 order-last lg:order-none'} />
            </div>

            <div className={'grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4'}>
                <Spinner.Suspense>
                    <StatGraphs />
                </Spinner.Suspense>
            </div>
            <Features enabled={eggFeatures} />
        </ServerContentBlock>
    );
};

export default memo(ServerConsoleContainer, isEqual);
