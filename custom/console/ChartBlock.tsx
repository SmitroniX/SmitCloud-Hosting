import React from 'react';
import classNames from 'classnames';
import styles from '@/components/server/console/style.module.css';

interface ChartBlockProps {
    title: string;
    legend?: React.ReactNode;
    children: React.ReactNode;
}

export default ({ title, legend, children }: ChartBlockProps) => (
    <div className={classNames(styles.chart_container, 'group')}>
        <div className={'flex items-center justify-between px-4 pb-2'}>
            <h3 className={'font-header text-xs font-semibold uppercase tracking-wider text-neutral-300 transition-colors duration-150 group-hover:text-neutral-50'}>
                {title}
            </h3>
            {legend && <div className={'text-xs flex items-center gap-1.5'}>{legend}</div>}
        </div>
        <div className={'z-10 px-2'}>{children}</div>
    </div>
);
