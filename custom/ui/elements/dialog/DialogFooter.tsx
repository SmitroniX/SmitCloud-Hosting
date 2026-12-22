import React, { useContext } from 'react';
import { DialogContext } from './';
import { useDeepCompareEffect } from '@/plugins/useDeepCompareEffect';

export default ({ children }: { children: React.ReactNode }) => {
    const { setFooter } = useContext(DialogContext);

    useDeepCompareEffect(() => {
        setFooter(
            <div
                className={'px-6 py-3.5 flex items-center justify-end space-x-2.5 rounded-b-2xl border-t'}
                style={{
                    background: 'rgba(7, 11, 20, 0.85)',
                    borderColor: 'rgba(148, 163, 184, 0.12)',
                }}
            >
                {children}
            </div>
        );
    }, [children]);

    return null;
};
