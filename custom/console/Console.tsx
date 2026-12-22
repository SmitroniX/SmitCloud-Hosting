import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ITerminalOptions, Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { SearchAddon } from 'xterm-addon-search';
import { SearchBarAddon } from 'xterm-addon-search-bar';
import { WebLinksAddon } from 'xterm-addon-web-links';
import { Unicode11Addon } from 'xterm-addon-unicode11';
import { ScrollDownHelperAddon } from '@/plugins/XtermScrollDownHelperAddon';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import { ServerContext } from '@/state/server';
import { usePermissions } from '@/plugins/usePermissions';
import useEventListener from '@/plugins/useEventListener';
import { debounce } from 'debounce';
import { usePersistedState } from '@/plugins/usePersistedState';
import { SocketEvent, SocketRequest } from '@/components/server/events';
import classNames from 'classnames';
import {
    ChevronDoubleRightIcon,
    LightningBoltIcon,
    PaperAirplaneIcon,
    SearchIcon,
    TerminalIcon,
    TrashIcon,
} from '@heroicons/react/solid';

import 'xterm/css/xterm.css';
import styles from './style.module.css';

const theme = {
    background: '#050810',
    cursor: '#38bdf8',
    cursorAccent: '#050810',
    black: '#0f172a',
    red: '#fb7185',
    green: '#34d399',
    yellow: '#fbbf24',
    blue: '#60a5fa',
    magenta: '#c084fc',
    cyan: '#38bdf8',
    white: '#f1f5f9',
    brightBlack: '#475569',
    brightRed: '#f43f5e',
    brightGreen: '#10b981',
    brightYellow: '#f59e0b',
    brightBlue: '#3b82f6',
    brightMagenta: '#a855f7',
    brightCyan: '#0ea5e9',
    brightWhite: '#ffffff',
    selection: 'rgba(56, 189, 248, 0.28)',
};

const terminalProps: ITerminalOptions = {
    disableStdin: true,
    cursorStyle: 'underline',
    allowTransparency: true,
    fontSize: 12,
    fontFamily: '"JetBrains Mono", Menlo, Monaco, Consolas, monospace',
    lineHeight: 1.3,
    rows: 30,
    scrollback: 5000,
    scrollSensitivity: 1,
    theme: theme,
};

export default () => {
    const TERMINAL_PRELUDE = '\u001b[1m\u001b[36mcontainer@smitcloud~ \u001b[0m';
    const ref = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const terminal = useMemo(() => new Terminal({ ...terminalProps }), []);
    const fitAddon = useMemo(() => new FitAddon(), []);
    const searchAddon = useMemo(() => new SearchAddon(), []);
    const searchBar = useMemo(() => new SearchBarAddon({ searchAddon }), [searchAddon]);
    const webLinksAddon = useMemo(() => new WebLinksAddon(), []);
    const unicode11Addon = useMemo(() => new Unicode11Addon(), []);
    const scrollDownHelperAddon = useMemo(() => new ScrollDownHelperAddon(), []);
    const { connected, instance } = ServerContext.useStoreState((state) => state.socket);
    const [canSendCommands] = usePermissions(['control.console']);
    const serverId = ServerContext.useStoreState((state) => state.server.data!.id);
    const isTransferring = ServerContext.useStoreState((state) => state.server.data!.isTransferring);
    const [history, setHistory] = usePersistedState<string[]>(`${serverId}:command_history`, []);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [fontSize, setFontSize] = usePersistedState<number>('console_font_size', 12);

    const zIndex = `
    .xterm-search-bar__addon {
        z-index: 20;
    }`;

    useEffect(() => {
        if (terminal.element) {
            terminal.setOption('fontSize', fontSize);
            try {
                fitAddon.fit();
            } catch (e) {}
        }
    }, [fontSize, terminal, fitAddon]);

    const handleClear = () => {
        terminal.clear();
    };

    const handleSearch = () => {
        try {
            searchBar.show();
        } catch (e) {}
    };

    const cycleFontSize = () => {
        setFontSize((prev) => (prev === 12 ? 14 : prev === 14 ? 11 : 12));
    };

    const sendCommand = (cmd?: string) => {
        const command = cmd !== undefined ? cmd : inputRef.current?.value || '';
        if (command.trim().length > 0) {
            setHistory((prevHistory) => [command, ...prevHistory!].slice(0, 32));
            setHistoryIndex(-1);

            instance && instance.send('send command', command);
            if (inputRef.current) {
                inputRef.current.value = '';
            }
        }
    };

    const handleConsoleOutput = (line: string, prelude = false) =>
        terminal.writeln((prelude ? TERMINAL_PRELUDE : '') + line.replace(/(?:\r\n|\r|\n)$/im, '') + '\u001b[0m');

    const handleTransferStatus = (status: string) => {
        switch (status) {
            case 'failure':
                terminal.writeln(TERMINAL_PRELUDE + 'Transfer has failed.\u001b[0m');
                return;
        }
    };

    const handleDaemonErrorOutput = (line: string) =>
        terminal.writeln(
            TERMINAL_PRELUDE + '\u001b[1m\u001b[41m' + line.replace(/(?:\r\n|\r|\n)$/im, '') + '\u001b[0m'
        );

    const handlePowerChangeEvent = (state: string) =>
        terminal.writeln(TERMINAL_PRELUDE + 'Server marked as ' + state + '...\u001b[0m');

    const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowUp') {
            const newIndex = Math.min(historyIndex + 1, history!.length - 1);

            setHistoryIndex(newIndex);
            e.currentTarget.value = history![newIndex] || '';
            e.preventDefault();
        }

        if (e.key === 'ArrowDown') {
            const newIndex = Math.max(historyIndex - 1, -1);

            setHistoryIndex(newIndex);
            e.currentTarget.value = history![newIndex] || '';
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            sendCommand(e.currentTarget.value);
        }
    };

    useEffect(() => {
        if (connected && ref.current && !terminal.element) {
            terminal.loadAddon(fitAddon);
            terminal.loadAddon(searchAddon);
            terminal.loadAddon(searchBar);
            terminal.loadAddon(webLinksAddon);
            terminal.loadAddon(unicode11Addon);
            terminal.loadAddon(scrollDownHelperAddon);

            terminal.open(ref.current);
            terminal.setOption('fontSize', fontSize);
            terminal.unicode.activeVersion = '11';

            const termEl = terminal.element as HTMLElement | undefined;
            if (termEl?.style) {
                termEl.style.overscrollBehavior = 'contain';
                termEl.style.touchAction = 'none';
            }

            setTimeout(() => {
                try {
                    fitAddon.fit();
                } catch (e) {}
            }, 50);

            searchBar.addNewStyle(zIndex);

            terminal.attachCustomKeyEventHandler((e: KeyboardEvent) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
                    document.execCommand('copy');
                    return false;
                } else if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                    e.preventDefault();
                    searchBar.show();
                    return false;
                } else if (e.key === 'Escape') {
                    searchBar.hidden();
                }
                return true;
            });
        }
    }, [terminal, connected]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        let startY = 0;

        const onTouchStart = (e: TouchEvent) => {
            if (e.touches && e.touches.length > 0) {
                startY = e.touches[0].pageY;
            }
        };

        const onTouchMove = (e: TouchEvent) => {
            if (e.cancelable) {
                e.preventDefault();
            }
            e.stopPropagation();

            if (e.touches && e.touches.length > 0 && terminal.element) {
                const currentY = e.touches[0].pageY;
                const deltaY = startY - currentY;
                startY = currentY;

                const target = e.target as HTMLElement | null;
                if (target && !target.closest('.xterm-screen') && !target.closest('.xterm-viewport')) {
                    const viewport = terminal.element.querySelector('.xterm-viewport');
                    if (viewport && deltaY !== 0) {
                        viewport.scrollTop += deltaY;
                    }
                }
            }
        };

        const onWheel = (e: WheelEvent) => {
            if (e.cancelable) {
                e.preventDefault();
            }
            e.stopPropagation();

            const target = e.target as HTMLElement | null;
            if (target && !target.closest('.xterm-screen') && !target.closest('.xterm-viewport') && terminal.element) {
                const viewport = terminal.element.querySelector('.xterm-viewport');
                if (viewport && e.deltaY !== 0) {
                    viewport.scrollTop += e.deltaY;
                }
            }
        };

        el.addEventListener('touchstart', onTouchStart, { passive: true });
        el.addEventListener('touchmove', onTouchMove, { passive: false });
        el.addEventListener('wheel', onWheel, { passive: false });

        return () => {
            el.removeEventListener('touchstart', onTouchStart);
            el.removeEventListener('touchmove', onTouchMove);
            el.removeEventListener('wheel', onWheel);
        };
    }, [terminal]);

    useEffect(() => {
        if (!ref.current || typeof ResizeObserver === 'undefined') return;

        const observer = new ResizeObserver(
            debounce(() => {
                if (terminal.element) {
                    try {
                        fitAddon.fit();
                    } catch (e) {}
                }
            }, 100)
        );

        observer.observe(ref.current);

        return () => {
            observer.disconnect();
        };
    }, [terminal, fitAddon]);

    useEventListener(
        'resize',
        debounce(() => {
            if (terminal.element) {
                try {
                    fitAddon.fit();
                } catch (e) {}
            }
        }, 100)
    );

    useEffect(() => {
        const listeners: Record<string, (s: string) => void> = {
            [SocketEvent.STATUS]: handlePowerChangeEvent,
            [SocketEvent.CONSOLE_OUTPUT]: handleConsoleOutput,
            [SocketEvent.INSTALL_OUTPUT]: handleConsoleOutput,
            [SocketEvent.TRANSFER_LOGS]: handleConsoleOutput,
            [SocketEvent.TRANSFER_STATUS]: handleTransferStatus,
            [SocketEvent.DAEMON_MESSAGE]: (line) => handleConsoleOutput(line, true),
            [SocketEvent.DAEMON_ERROR]: handleDaemonErrorOutput,
        };

        if (connected && instance) {
            if (!isTransferring) {
                terminal.clear();
            }

            Object.keys(listeners).forEach((key: string) => {
                instance.addListener(key, listeners[key]);
            });
            instance.send(SocketRequest.SEND_LOGS);
        }

        return () => {
            if (instance) {
                Object.keys(listeners).forEach((key: string) => {
                    instance.removeListener(key, listeners[key]);
                });
            }
        };
    }, [connected, instance]);

    return (
        <div className={classNames(styles.terminal, 'relative')}>
            <SpinnerOverlay visible={!connected} size={'large'} />

            {/* Terminal Window Header Bar */}
            <div className={'flex items-center justify-between px-3.5 sm:px-4 py-2.5 bg-[#0b1120] border-b border-neutral-800/90 text-xs select-none'}>
                <div className={'flex items-center space-x-2.5'}>
                    <div className={'flex items-center space-x-1.5'} aria-hidden={'true'}>
                        <span className={'w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block'} />
                        <span className={'w-2.5 h-2.5 rounded-full bg-amber-400/80 inline-block'} />
                        <span className={'w-2.5 h-2.5 rounded-full bg-emerald-400/80 inline-block'} />
                    </div>
                    <span className={'text-neutral-400 font-mono text-[11px] sm:text-xs flex items-center gap-1.5'}>
                        <TerminalIcon className={'w-3.5 h-3.5 text-sky-400 inline'} />
                        <span className={'hidden sm:inline text-neutral-500'}>server@smitcloud:</span>
                        <span className={'text-sky-300 font-semibold'}>~</span>
                        <span className={'text-neutral-300 font-mono'}>console</span>
                    </span>
                </div>

                <div className={'flex items-center space-x-1.5'}>
                    <button
                        type={'button'}
                        onClick={cycleFontSize}
                        title={`Console font size (${fontSize}px)`}
                        aria-label={'Cycle console font size'}
                        className={'text-neutral-400 hover:text-sky-300 px-1.5 py-0.5 rounded font-mono text-[11px] hover:bg-white/5 transition-colors'}
                    >
                        {fontSize}px
                    </button>
                    <button
                        type={'button'}
                        onClick={handleSearch}
                        title={'Search in console (Ctrl+F)'}
                        aria-label={'Search in console'}
                        className={'text-neutral-400 hover:text-sky-400 p-1.5 rounded hover:bg-white/5 transition-colors'}
                    >
                        <SearchIcon className={'w-3.5 h-3.5'} />
                    </button>
                    <button
                        type={'button'}
                        onClick={handleClear}
                        title={'Clear console'}
                        aria-label={'Clear console'}
                        className={'text-neutral-400 hover:text-rose-400 p-1.5 rounded hover:bg-white/5 transition-colors'}
                    >
                        <TrashIcon className={'w-3.5 h-3.5'} />
                    </button>
                    <div
                        className={classNames(
                            'flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-mono font-medium border ml-1',
                            connected
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        )}
                    >
                        <span
                            className={classNames(
                                'w-1.5 h-1.5 rounded-full',
                                connected ? 'bg-emerald-400 sc-pulse-online' : 'bg-rose-400'
                            )}
                        />
                        <span>{connected ? 'LIVE' : 'OFFLINE'}</span>
                    </div>
                </div>
            </div>

            {/* Terminal Body */}
            <div
                ref={containerRef}
                className={classNames(styles.container, { 'rounded-b-2xl': !canSendCommands })}
            >
                <div className={'h-full'}>
                    <div id={styles.terminal} ref={ref} />
                </div>
            </div>

            {/* Quick Command Bar */}
            {canSendCommands && (
                <div className={'flex items-center gap-1.5 px-3 py-2 bg-[#080d19] border-t border-neutral-800/80 overflow-x-auto no-scrollbar text-xs select-none'}>
                    <span className={'text-[10px] font-mono text-sky-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1 font-semibold'}>
                        <LightningBoltIcon className={'w-3 h-3 text-sky-400'} /> Quick:
                    </span>
                    {[
                        { label: 'TPS', cmd: 'tps' },
                        { label: 'Spark Health', cmd: 'spark healthreport' },
                        { label: 'Day', cmd: 'time set day' },
                        { label: 'Night', cmd: 'time set night' },
                        { label: 'Clear Weather', cmd: 'weather clear' },
                        { label: 'Survival', cmd: 'gamemode survival @a' },
                        { label: 'Creative', cmd: 'gamemode creative @p' },
                        { label: 'Save All', cmd: 'save-all' },
                        { label: 'Reload', cmd: 'reload confirm' },
                        { label: 'Players', cmd: 'list' },
                    ].map((item) => (
                        <button
                            key={item.cmd}
                            type={'button'}
                            disabled={!instance || !connected}
                            onClick={() => sendCommand(item.cmd)}
                            className={'shrink-0 px-2.5 py-1 rounded-md bg-neutral-900/90 hover:bg-sky-500/15 text-neutral-300 hover:text-sky-300 border border-neutral-800 hover:border-sky-500/35 text-[11px] font-mono transition-all duration-150 disabled:opacity-40 active:scale-95'}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Command Input Bar */}
            {canSendCommands && (
                <div className={'relative w-full border-t border-neutral-800/90 bg-[#0b1120]'}>
                    <div className={'absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-sky-400 select-none z-10'}>
                        <ChevronDoubleRightIcon className={'w-4 h-4'} />
                    </div>
                    <input
                        ref={inputRef}
                        className={classNames('peer', styles.command_input)}
                        type={'text'}
                        placeholder={'Type a server command and press Enter...'}
                        aria-label={'Console command input'}
                        disabled={!instance || !connected}
                        onKeyDown={handleCommandKeyDown}
                        autoCorrect={'off'}
                        autoCapitalize={'none'}
                    />
                    <button
                        type={'button'}
                        title={'Send Command'}
                        aria-label={'Send Command'}
                        disabled={!instance || !connected}
                        onClick={() => sendCommand()}
                        className={classNames(
                            'absolute right-2.5 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-8 h-8 rounded-lg',
                            'text-sky-400 hover:text-white hover:bg-sky-500/20 active:scale-95 transition-all duration-150',
                            'disabled:opacity-30 disabled:pointer-events-none'
                        )}
                    >
                        <PaperAirplaneIcon className={'w-4 h-4 rotate-90'} />
                    </button>
                </div>
            )}
        </div>
    );
};
