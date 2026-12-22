import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import useEventListener from '@/plugins/useEventListener';
import SearchModal from '@/components/dashboard/search/SearchModal';
import Tooltip from '@/components/elements/tooltip/Tooltip';

export default () => {
    const [visible, setVisible] = useState(false);

    useEventListener('keydown', (e: KeyboardEvent) => {
        const tag = ((e.target as HTMLElement)?.tagName || '').toLowerCase();
        if (['input', 'textarea', 'select'].indexOf(tag) < 0) {
            if (!visible && ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'k' || e.key === '/'))) {
                e.preventDefault();
                setVisible(true);
            }
        }
    });

    return (
        <>
            {visible && <SearchModal appear visible={visible} onDismissed={() => setVisible(false)} />}
            <Tooltip placement={'bottom'} content={'Quick Search (Ctrl+K)'}>
                <button
                    type={'button'}
                    className={'navigation-link gap-2'}
                    aria-label={'Search servers'}
                    onClick={() => setVisible(true)}
                >
                    <FontAwesomeIcon icon={faSearch} className={'text-xs'} />
                    <span className={'hidden sm:inline text-xs text-neutral-400'}>Search</span>
                    <kbd
                        className={
                            'hidden md:inline-flex items-center rounded bg-neutral-800/90 border border-neutral-700/80 px-1.5 py-0.5 font-mono text-[10px] text-neutral-400'
                        }
                    >
                        ⌘K
                    </kbd>
                </button>
            </Tooltip>
        </>
    );
};
