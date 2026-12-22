import { useEffect, useState } from 'react';
import {
    Button,
    Card,
    httpErrorToHuman,
    toast,
    useCurrentServerRequired,
    useServerFileContent,
    useWriteServerFile,
} from '@pterodactyl/sdk';
import { parseProperties, serializeProperties } from './PropertiesTab';

const COLOR_MAP: Record<string, string> = {
    '0': '#000000',
    '1': '#0000AA',
    '2': '#00AA00',
    '3': '#00AAAA',
    '4': '#AA0000',
    '5': '#AA00AA',
    '6': '#FFAA00',
    '7': '#AAAAAA',
    '8': '#555555',
    '9': '#5555FF',
    a: '#55FF55',
    b: '#55FFFF',
    c: '#FF5555',
    d: '#FF55FF',
    e: '#FFFF55',
    f: '#FFFFFF',
};

const PALETTE = [
    { code: '§b', name: 'Aqua', hex: '#55FFFF' },
    { code: '§3', name: 'Cyan', hex: '#00AAAA' },
    { code: '§a', name: 'Green', hex: '#55FF55' },
    { code: '§e', name: 'Yellow', hex: '#FFFF55' },
    { code: '§6', name: 'Gold', hex: '#FFAA00' },
    { code: '§c', name: 'Red', hex: '#FF5555' },
    { code: '§d', name: 'Pink', hex: '#FF55FF' },
    { code: '§f', name: 'White', hex: '#FFFFFF' },
    { code: '§7', name: 'Gray', hex: '#AAAAAA' },
    { code: '§l', name: 'Bold', hex: '#38bdf8' },
    { code: '§o', name: 'Italic', hex: '#38bdf8' },
    { code: '§r', name: 'Reset', hex: '#94a3b8' },
];

function renderMcLine(line: string) {
    const normalized = line.replace(/&([0-9a-fk-or])/gi, '§$1');
    const tokens = normalized.split(/(§[0-9a-fk-or])/gi);
    let color = '#AAAAAA';
    let bold = false;
    let italic = false;

    return tokens.map((tok, i) => {
        if (tok.startsWith('§') && tok.length === 2) {
            const c = tok[1].toLowerCase();
            if (COLOR_MAP[c]) color = COLOR_MAP[c];
            else if (c === 'l') bold = true;
            else if (c === 'o') italic = true;
            else if (c === 'r') {
                color = '#AAAAAA';
                bold = false;
                italic = false;
            }
            return null;
        }
        return (
            <span
                key={i}
                style={{
                    color,
                    fontWeight: bold ? 700 : 400,
                    fontStyle: italic ? 'italic' : 'normal',
                }}
            >
                {tok}
            </span>
        );
    });
}

export default function MotdTab() {
    const server = useCurrentServerRequired();
    const { data: rawProps } = useServerFileContent(server.attributes.identifier, '/server.properties');
    const writeFile = useWriteServerFile(server.attributes.uuid);

    const [line1, setLine1] = useState('§b§lSmitCloud Hosting §7— §fMinecraft Server');
    const [line2, setLine2] = useState('§aSurvival & Crossplay Ready §8| §e20.0 TPS');
    const [activeLine, setActiveLine] = useState<1 | 2>(1);

    useEffect(() => {
        if (typeof rawProps === 'string') {
            const props = parseProperties(rawProps);
            if (props.motd) {
                const decoded = props.motd.replace(/\\u00A7/gi, '§').replace(/\\n/g, '\n');
                const [l1 = '', l2 = ''] = decoded.split('\n');
                setLine1(l1);
                setLine2(l2);
            }
        }
    }, [rawProps]);

    const insertCode = (code: string) => {
        if (activeLine === 1) setLine1((v) => v + code);
        else setLine2((v) => v + code);
    };

    const saveMotd = async () => {
        const combined = line2.trim() ? `${line1}\\n${line2}` : line1;
        const encoded = combined.replace(/§/g, '\\u00A7');
        try {
            const next = serializeProperties(rawProps || '', { motd: encoded });
            await writeFile.mutateAsync({ file: '/server.properties', content: next });
            toast.success('MOTD saved to server.properties!');
        } catch (err) {
            toast.error(httpErrorToHuman(err));
        }
    };

    return (
        <div className={'scmc:flex scmc:flex-col scmc:gap-5'}>
            <Card
                title={'Live Minecraft Server List Preview'}
                actions={
                    <Button size={'small'} isLoading={writeFile.isPending} onClick={saveMotd}>
                        Save to server.properties
                    </Button>
                }
            >
                <div
                    className={'scmc:rounded-xl scmc:border scmc:border-border scmc:p-4 scmc:font-mono scmc:text-sm scmc:mb-5'}
                    style={{ background: '#141414' }}
                >
                    <div className={'scmc:flex scmc:items-center scmc:justify-between scmc:mb-1'}>
                        <span className={'scmc:text-white scmc:font-bold'}>{server.attributes.name}</span>
                        <span className={'scmc:text-xs scmc:text-neutral-400'}>20/100</span>
                    </div>
                    <div className={'scmc:leading-snug'}>{renderMcLine(line1)}</div>
                    <div className={'scmc:leading-snug'}>{renderMcLine(line2)}</div>
                </div>

                {/* Color & Format Palette */}
                <div className={'scmc:flex scmc:flex-wrap scmc:gap-1.5 scmc:mb-4'}>
                    {PALETTE.map((item) => (
                        <button
                            key={item.code}
                            type={'button'}
                            onClick={() => insertCode(item.code)}
                            className={
                                'scmc:inline-flex scmc:items-center scmc:gap-1.5 scmc:rounded-lg scmc:border scmc:border-border scmc:bg-sunken scmc:px-2.5 scmc:py-1 scmc:text-xs scmc:text-foreground hover:scmc:border-primary'
                            }
                        >
                            <span
                                className={'scmc:inline-block scmc:h-2.5 scmc:w-2.5 scmc:rounded-full'}
                                style={{ backgroundColor: item.hex }}
                            />
                            {item.name}
                        </button>
                    ))}
                </div>

                <div className={'scmc:grid scmc:grid-cols-1 scmc:gap-3'}>
                    <div>
                        <label className={'scmc:block scmc:text-xs scmc:font-semibold scmc:text-muted-foreground scmc:mb-1'}>
                            Line 1
                        </label>
                        <input
                            type={'text'}
                            value={line1}
                            onFocus={() => setActiveLine(1)}
                            onChange={(e) => setLine1(e.target.value)}
                            className={
                                'scmc:w-full scmc:rounded-lg scmc:border scmc:border-input scmc:bg-sunken scmc:px-3 scmc:py-2 scmc:font-mono scmc:text-sm scmc:text-foreground'
                            }
                        />
                    </div>
                    <div>
                        <label className={'scmc:block scmc:text-xs scmc:font-semibold scmc:text-muted-foreground scmc:mb-1'}>
                            Line 2
                        </label>
                        <input
                            type={'text'}
                            value={line2}
                            onFocus={() => setActiveLine(2)}
                            onChange={(e) => setLine2(e.target.value)}
                            className={
                                'scmc:w-full scmc:rounded-lg scmc:border scmc:border-input scmc:bg-sunken scmc:px-3 scmc:py-2 scmc:font-mono scmc:text-sm scmc:text-foreground'
                            }
                        />
                    </div>
                </div>
            </Card>
        </div>
    );
}
