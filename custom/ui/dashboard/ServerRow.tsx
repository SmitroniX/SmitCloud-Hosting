import React, { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCheck,
    faCopy,
    faEthernet,
    faHdd,
    faMemory,
    faMicrochip,
    faServer,
} from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { Server } from '@/api/server/getServer';
import getServerResourceUsage, { ServerPowerState, ServerStats } from '@/api/server/getServerResourceUsage';
import { bytesToString, ip, mbToBytes } from '@/lib/formatters';
import GreyRowBox from '@/components/elements/GreyRowBox';
import Spinner from '@/components/elements/Spinner';
import styled from 'styled-components/macro';
import tw from 'twin.macro';
import copy from 'copy-to-clipboard';
import classNames from 'classnames';

const isAlarmState = (current: number, limit: number): boolean => limit > 0 && current / (limit * 1024 * 1024) >= 0.9;

const calcPercent = (current: number, limit: number): number => {
    if (!limit || limit <= 0) return 0;
    return Math.min(100, Math.max(0, (current / limit) * 100));
};

const StatusIndicatorBox = styled(GreyRowBox)<{ $status: ServerPowerState | undefined }>`
    ${tw`grid grid-cols-12 gap-4 relative p-4 sm:p-5`};

    & .status-rail {
        ${tw`w-1 absolute left-0 top-3 bottom-3 rounded-r-full transition-all duration-200`};
        background: ${({ $status }) =>
            !$status || $status === 'offline'
                ? '#f43f5e'
                : $status === 'running'
                ? '#10b981'
                : '#f59e0b'};
    }
`;

const MetricBar = ({ percent, alarm }: { percent: number; alarm: boolean }) => (
    <div className={'mt-1.5 h-1.5 w-full rounded-full bg-neutral-800/90 overflow-hidden'}>
        <div
            className={classNames('h-full rounded-full transition-all duration-300', {
                'bg-rose-500': alarm,
                'bg-amber-400': !alarm && percent >= 75,
                'bg-sky-400': !alarm && percent < 75,
            })}
            style={{ width: `${Math.max(percent, 2)}%` }}
        />
    </div>
);

type Timer = ReturnType<typeof setInterval>;

export default ({ server, className }: { server: Server; className?: string }) => {
    const interval = useRef<Timer>(null) as React.MutableRefObject<Timer>;
    const [isSuspended, setIsSuspended] = useState(server.status === 'suspended');
    const [stats, setStats] = useState<ServerStats | null>(null);
    const [copied, setCopied] = useState(false);

    const getStats = () =>
        getServerResourceUsage(server.uuid)
            .then((data) => setStats(data))
            .catch((error) => console.error(error));

    useEffect(() => {
        setIsSuspended(stats?.isSuspended || server.status === 'suspended');
    }, [stats?.isSuspended, server.status]);

    useEffect(() => {
        if (isSuspended || server.isNodeUnderMaintenance) return;

        getStats().then(() => {
            interval.current = setInterval(() => getStats(), 30000);
        });

        return () => {
            interval.current && clearInterval(interval.current);
        };
    }, [isSuspended, server.isNodeUnderMaintenance]);

    const alarms = { cpu: false, memory: false, disk: false };
    if (stats) {
        alarms.cpu = server.limits.cpu === 0 ? false : stats.cpuUsagePercent >= server.limits.cpu * 0.9;
        alarms.memory = isAlarmState(stats.memoryUsageInBytes, server.limits.memory);
        alarms.disk = server.limits.disk === 0 ? false : isAlarmState(stats.diskUsageInBytes, server.limits.disk);
    }

    const diskLimit = server.limits.disk !== 0 ? bytesToString(mbToBytes(server.limits.disk)) : 'Unlimited';
    const memoryLimit = server.limits.memory !== 0 ? bytesToString(mbToBytes(server.limits.memory)) : 'Unlimited';
    const cpuLimit = server.limits.cpu !== 0 ? `${server.limits.cpu}%` : 'Unlimited';

    const defaultAllocation = server.allocations.find((alloc) => alloc.isDefault);
    const addressText = defaultAllocation
        ? `${defaultAllocation.alias || ip(defaultAllocation.ip)}:${defaultAllocation.port}`
        : 'Unassigned';

    const handleCopyAddress = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!defaultAllocation) return;
        copy(addressText);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const statusLabel = isSuspended
        ? 'Suspended'
        : server.isNodeUnderMaintenance
        ? 'Maintenance'
        : !stats
        ? 'Connecting'
        : stats.status === 'running'
        ? 'Online'
        : stats.status === 'starting'
        ? 'Starting'
        : stats.status === 'stopping'
        ? 'Stopping'
        : 'Offline';

    const statusBadgeClass = isSuspended
        ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
        : server.isNodeUnderMaintenance
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
        : stats?.status === 'running'
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
        : stats?.status === 'starting' || stats?.status === 'stopping'
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
        : 'bg-neutral-800/90 text-neutral-400 border-neutral-700/80';

    const statusDotClass =
        stats?.status === 'running' && !isSuspended && !server.isNodeUnderMaintenance
            ? 'bg-emerald-400 sc-pulse-online'
            : stats?.status === 'starting' || stats?.status === 'stopping' || server.isNodeUnderMaintenance
            ? 'bg-amber-400'
            : 'bg-rose-500';

    const cpuPct = stats && server.limits.cpu > 0 ? calcPercent(stats.cpuUsagePercent, server.limits.cpu) : 0;
    const memPct =
        stats && server.limits.memory > 0
            ? calcPercent(stats.memoryUsageInBytes, mbToBytes(server.limits.memory))
            : 0;
    const diskPct =
        stats && server.limits.disk > 0 ? calcPercent(stats.diskUsageInBytes, mbToBytes(server.limits.disk)) : 0;

    return (
        <StatusIndicatorBox as={Link} to={`/server/${server.id}`} className={className} $status={stats?.status}>
            <div className={'status-rail'} aria-hidden={'true'} />

            {/* Server Identity */}
            <div className={'flex items-center col-span-12 md:col-span-5 lg:col-span-5 pl-2 min-w-0'}>
                <div className={'icon mr-3.5'}>
                    <FontAwesomeIcon icon={faServer} className={'text-base'} />
                </div>
                <div className={'min-w-0 flex-1'}>
                    <div className={'flex flex-wrap items-center gap-2'}>
                        <p className={'text-base font-semibold text-neutral-50 truncate'}>{server.name}</p>
                        <span
                            className={classNames(
                                'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
                                statusBadgeClass
                            )}
                        >
                            <span className={classNames('h-1.5 w-1.5 rounded-full', statusDotClass)} />
                            {statusLabel}
                        </span>
                    </div>
                    {!!server.description && (
                        <p className={'text-xs text-neutral-400 mt-0.5 line-clamp-1'}>{server.description}</p>
                    )}
                    <div className={'mt-1.5 flex items-center gap-2 lg:hidden'}>
                        <button
                            type={'button'}
                            onClick={handleCopyAddress}
                            className={
                                'inline-flex items-center gap-1.5 rounded-md bg-neutral-900/90 border border-neutral-700/70 px-2 py-0.5 text-[11px] font-mono text-neutral-300 hover:border-sky-400/50 hover:text-sky-300 transition-colors'
                            }
                            title={'Click to copy server address'}
                        >
                            <FontAwesomeIcon icon={copied ? faCheck : faCopy} className={'text-[10px] text-sky-400'} />
                            <span>{copied ? 'Copied!' : addressText}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Connection Address (Desktop) */}
            <div className={'hidden lg:flex lg:col-span-2 items-center justify-center'}>
                <button
                    type={'button'}
                    onClick={handleCopyAddress}
                    className={
                        'inline-flex items-center gap-2 rounded-lg bg-[#070b14] border border-neutral-800 hover:border-sky-400/40 px-2.5 py-1.5 text-xs font-mono text-neutral-300 hover:text-sky-300 transition-colors max-w-full'
                    }
                    title={'Click to copy address'}
                >
                    <FontAwesomeIcon
                        icon={copied ? faCheck : faEthernet}
                        className={copied ? 'text-emerald-400 text-xs' : 'text-neutral-500 text-xs'}
                    />
                    <span className={'truncate'}>{copied ? 'Copied!' : addressText}</span>
                </button>
            </div>

            {/* Live Resource Telemetry */}
            <div className={'col-span-12 md:col-span-7 lg:col-span-5 flex items-center justify-end'}>
                {!stats || isSuspended || server.isNodeUnderMaintenance ? (
                    isSuspended ? (
                        <div className={'w-full text-center md:text-right'}>
                            <span
                                className={
                                    'inline-flex items-center rounded-lg bg-rose-500/15 border border-rose-500/35 px-3 py-1 text-xs font-medium text-rose-300'
                                }
                            >
                                {server.status === 'suspended' ? 'Suspended' : 'Connection Error'}
                            </span>
                        </div>
                    ) : server.isNodeUnderMaintenance ? (
                        <div className={'w-full text-center md:text-right'}>
                            <span
                                className={
                                    'inline-flex items-center rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-xs font-medium text-amber-300'
                                }
                            >
                                Node Under Maintenance
                            </span>
                        </div>
                    ) : server.isTransferring || server.status ? (
                        <div className={'w-full text-center md:text-right'}>
                            <span
                                className={
                                    'inline-flex items-center rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-1 text-xs font-medium text-neutral-300'
                                }
                            >
                                {server.isTransferring
                                    ? 'Transferring'
                                    : server.status === 'installing'
                                    ? 'Installing'
                                    : server.status === 'restoring_backup'
                                    ? 'Restoring Backup'
                                    : 'Unavailable'}
                            </span>
                        </div>
                    ) : (
                        <div className={'w-full flex justify-center md:justify-end pr-4'}>
                            <Spinner size={'small'} />
                        </div>
                    )
                ) : (
                    <div className={'grid grid-cols-3 gap-3 w-full'}>
                        {/* CPU */}
                        <div className={'rounded-lg bg-[#070b14]/70 border border-neutral-800/80 px-2.5 py-2'}>
                            <div className={'flex items-center justify-between text-[11px] text-neutral-400'}>
                                <span className={'flex items-center gap-1'}>
                                    <FontAwesomeIcon
                                        icon={faMicrochip}
                                        className={alarms.cpu ? 'text-rose-400' : 'text-sky-400'}
                                    />
                                    CPU
                                </span>
                                <span className={'font-mono text-[10px] text-neutral-500'}>{cpuLimit}</span>
                            </div>
                            <p
                                className={classNames(
                                    'mt-1 font-mono text-xs font-semibold tabular-nums',
                                    alarms.cpu ? 'text-rose-300' : 'text-neutral-100'
                                )}
                            >
                                {stats.cpuUsagePercent.toFixed(1)}%
                            </p>
                            {server.limits.cpu > 0 && <MetricBar percent={cpuPct} alarm={alarms.cpu} />}
                        </div>

                        {/* Memory */}
                        <div className={'rounded-lg bg-[#070b14]/70 border border-neutral-800/80 px-2.5 py-2'}>
                            <div className={'flex items-center justify-between text-[11px] text-neutral-400'}>
                                <span className={'flex items-center gap-1'}>
                                    <FontAwesomeIcon
                                        icon={faMemory}
                                        className={alarms.memory ? 'text-rose-400' : 'text-emerald-400'}
                                    />
                                    RAM
                                </span>
                                <span className={'font-mono text-[10px] text-neutral-500 truncate ml-1'}>
                                    {memoryLimit}
                                </span>
                            </div>
                            <p
                                className={classNames(
                                    'mt-1 font-mono text-xs font-semibold tabular-nums truncate',
                                    alarms.memory ? 'text-rose-300' : 'text-neutral-100'
                                )}
                            >
                                {bytesToString(stats.memoryUsageInBytes)}
                            </p>
                            {server.limits.memory > 0 && <MetricBar percent={memPct} alarm={alarms.memory} />}
                        </div>

                        {/* Disk */}
                        <div className={'rounded-lg bg-[#070b14]/70 border border-neutral-800/80 px-2.5 py-2'}>
                            <div className={'flex items-center justify-between text-[11px] text-neutral-400'}>
                                <span className={'flex items-center gap-1'}>
                                    <FontAwesomeIcon
                                        icon={faHdd}
                                        className={alarms.disk ? 'text-rose-400' : 'text-amber-400'}
                                    />
                                    Disk
                                </span>
                                <span className={'font-mono text-[10px] text-neutral-500 truncate ml-1'}>
                                    {diskLimit}
                                </span>
                            </div>
                            <p
                                className={classNames(
                                    'mt-1 font-mono text-xs font-semibold tabular-nums truncate',
                                    alarms.disk ? 'text-rose-300' : 'text-neutral-100'
                                )}
                            >
                                {bytesToString(stats.diskUsageInBytes)}
                            </p>
                            {server.limits.disk > 0 && <MetricBar percent={diskPct} alarm={alarms.disk} />}
                        </div>
                    </div>
                )}
            </div>
        </StatusIndicatorBox>
    );
};
