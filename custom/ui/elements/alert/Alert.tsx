import { ExclamationIcon, ShieldExclamationIcon } from '@heroicons/react/outline';
import React from 'react';
import classNames from 'classnames';

interface AlertProps {
    type: 'warning' | 'danger';
    className?: string;
    children: React.ReactNode;
}

export default ({ type, className, children }: AlertProps) => {
    return (
        <div
            role={'alert'}
            className={classNames(
                'flex items-center border text-neutral-100 rounded-xl shadow-md px-4 py-3 text-sm',
                {
                    'border-rose-500/40 bg-rose-500/15': type === 'danger',
                    'border-amber-500/40 bg-amber-500/15': type === 'warning',
                },
                className
            )}
        >
            {type === 'danger' ? (
                <ShieldExclamationIcon className={'w-5 h-5 text-rose-400 mr-3 flex-shrink-0'} />
            ) : (
                <ExclamationIcon className={'w-5 h-5 text-amber-400 mr-3 flex-shrink-0'} />
            )}
            <div className={'flex-1'}>{children}</div>
        </div>
    );
};
