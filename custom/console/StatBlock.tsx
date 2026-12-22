import React from 'react';
import Icon from '@/components/elements/Icon';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import classNames from 'classnames';
import styles from './style.module.css';
import useFitText from 'use-fit-text';
import CopyOnClick from '@/components/elements/CopyOnClick';

interface StatBlockProps {
    title: string;
    copyOnClick?: string;
    color?: string | undefined;
    icon: IconDefinition;
    children: React.ReactNode;
    className?: string;
}

export default ({ title, copyOnClick, icon, color, className, children }: StatBlockProps) => {
    const { fontSize, ref } = useFitText({ minFontSize: 10, maxFontSize: 18 });

    const isAlert = color === 'bg-red-500';
    const isWarn = color === 'bg-yellow-500';

    const iconBg = isAlert
        ? 'bg-rose-500/20 border-rose-500/35 text-rose-400'
        : isWarn
        ? 'bg-amber-500/20 border-amber-500/35 text-amber-400'
        : 'bg-sky-500/12 border-sky-500/25 text-sky-400';

    const barColor = isAlert ? 'bg-rose-500' : isWarn ? 'bg-amber-400' : 'bg-sky-500/70';

    return (
        <CopyOnClick text={copyOnClick}>
            <div className={classNames(styles.stat_block, className, copyOnClick && 'cursor-pointer')}>
                <div className={classNames(styles.status_bar, barColor)} />
                <div className={classNames(styles.icon, 'border', iconBg)}>
                    <Icon icon={icon} className={'w-5 h-5'} />
                </div>
                <div className={'flex flex-col justify-center overflow-hidden w-full min-w-0'}>
                    <p className={'font-header font-medium uppercase tracking-wider leading-tight text-[11px] text-neutral-400'}>
                        {title}
                    </p>
                    <div
                        ref={ref}
                        className={'h-[1.6rem] w-full font-mono font-semibold text-neutral-50 truncate tabular-nums mt-0.5 flex items-center'}
                        style={{ fontSize }}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </CopyOnClick>
    );
};
