import * as React from 'react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCogs, faLayerGroup, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import SearchContainer from '@/components/dashboard/search/SearchContainer';
import tw from 'twin.macro';
import styled from 'styled-components/macro';
import http from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import Avatar from '@/components/Avatar';

const HeaderBar = styled.header`
    ${tw`w-full sticky top-0 z-30 border-b`};
    background: rgba(6, 9, 17, 0.84);
    border-color: rgba(148, 163, 184, 0.13);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
`;

const RightNavigation = styled.div`
    ${tw`flex items-center gap-1 sm:gap-1.5`};

    & > a,
    & > button,
    & > .navigation-link {
        ${tw`inline-flex items-center justify-center h-9 px-2.5 sm:px-3 rounded-lg no-underline text-neutral-400 text-sm font-medium cursor-pointer transition-all duration-150 border border-transparent`};

        &:hover {
            ${tw`text-neutral-100`};
            background: rgba(148, 163, 184, 0.09);
        }

        &.active {
            ${tw`text-cyan-300`};
            background: rgba(56, 189, 248, 0.12);
            border-color: rgba(56, 189, 248, 0.3);
        }
    }
`;

export default () => {
    const name = useStoreState((state: ApplicationStore) => state.settings.data?.name || 'SmitCloud Hosting');
    const username = useStoreState((state: ApplicationStore) => state.user.data?.username);
    const rootAdmin = useStoreState((state: ApplicationStore) => state.user.data?.rootAdmin ?? false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const onTriggerLogout = () => {
        setIsLoggingOut(true);
        http.post('/auth/logout').finally(() => {
            // @ts-expect-error this is valid
            window.location = '/';
        });
    };

    return (
        <HeaderBar>
            <SpinnerOverlay visible={isLoggingOut} />
            <div className={'mx-auto w-full flex items-center justify-between h-14 max-w-[1280px] px-3 sm:px-5 gap-3'}>
                <div id={'logo'} className={'flex items-center min-w-0'}>
                    <Link
                        to={'/'}
                        className={
                            'group flex items-center gap-2.5 no-underline text-neutral-100 hover:text-white transition-colors duration-150 min-w-0'
                        }
                    >
                        <span
                            className={
                                'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-400 group-hover:bg-sky-500/25 transition-colors'
                            }
                        >
                            <svg
                                xmlns={'http://www.w3.org/2000/svg'}
                                viewBox={'0 0 24 24'}
                                fill={'none'}
                                stroke={'currentColor'}
                                strokeWidth={'2'}
                                strokeLinecap={'round'}
                                strokeLinejoin={'round'}
                                className={'w-4 h-4'}
                                aria-hidden={'true'}
                            >
                                <path d={'M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z'} />
                            </svg>
                        </span>
                        <span className={'flex items-center gap-2 min-w-0'}>
                            <span className={'text-base sm:text-lg font-header font-bold tracking-tight truncate'}>
                                {name}
                            </span>
                            <span
                                className={
                                    'hidden md:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400'
                                }
                            >
                                <span className={'h-1.5 w-1.5 rounded-full bg-emerald-400 sc-pulse-online'} />
                                Live
                            </span>
                        </span>
                    </Link>
                </div>

                <RightNavigation>
                    <SearchContainer />
                    <Tooltip placement={'bottom'} content={'Dashboard'}>
                        <NavLink to={'/'} exact aria-label={'Dashboard'}>
                            <FontAwesomeIcon icon={faLayerGroup} className={'text-sm'} />
                            <span className={'hidden md:inline ml-2 text-xs font-medium'}>Servers</span>
                        </NavLink>
                    </Tooltip>
                    {rootAdmin && (
                        <Tooltip placement={'bottom'} content={'Admin Panel'}>
                            <a href={'/admin'} rel={'noreferrer'} aria-label={'Admin Panel'}>
                                <FontAwesomeIcon icon={faCogs} className={'text-sm'} />
                                <span className={'hidden lg:inline ml-2 text-xs font-medium'}>Admin</span>
                            </a>
                        </Tooltip>
                    )}
                    <Tooltip placement={'bottom'} content={'Account Settings'}>
                        <NavLink to={'/account'} aria-label={'Account Settings'}>
                            <span className={'flex items-center w-5 h-5 rounded-full overflow-hidden ring-1 ring-white/15'}>
                                <Avatar.User />
                            </span>
                            {username && (
                                <span className={'hidden lg:inline ml-2 text-xs font-medium max-w-[110px] truncate'}>
                                    {username}
                                </span>
                            )}
                        </NavLink>
                    </Tooltip>
                    <Tooltip placement={'bottom'} content={'Sign Out'}>
                        <button
                            type={'button'}
                            onClick={onTriggerLogout}
                            aria-label={'Sign Out'}
                            className={'hover:!text-rose-400 hover:!bg-rose-500/10'}
                        >
                            <FontAwesomeIcon icon={faSignOutAlt} className={'text-sm'} />
                        </button>
                    </Tooltip>
                </RightNavigation>
            </div>
        </HeaderBar>
    );
};
