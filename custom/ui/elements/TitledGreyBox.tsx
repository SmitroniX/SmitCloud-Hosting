import React, { memo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import tw from 'twin.macro';
import isEqual from 'react-fast-compare';

interface Props {
    icon?: IconProp;
    title: string | React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

const TitledGreyBox = ({ icon, title, children, className }: Props) => (
    <div
        css={tw`rounded-xl overflow-hidden shadow-lg border`}
        style={{
            background: 'rgba(12, 18, 32, 0.88)',
            borderColor: 'rgba(148, 163, 184, 0.13)',
            backdropFilter: 'blur(12px)',
        }}
        className={className}
    >
        <div
            css={tw`px-4 py-3 border-b`}
            style={{
                background: 'rgba(15, 23, 42, 0.72)',
                borderColor: 'rgba(148, 163, 184, 0.12)',
            }}
        >
            {typeof title === 'string' ? (
                <p css={tw`text-xs font-semibold uppercase tracking-wider text-neutral-200 flex items-center`}>
                    {icon && <FontAwesomeIcon icon={icon} css={tw`mr-2 text-cyan-400`} />}
                    {title}
                </p>
            ) : (
                title
            )}
        </div>
        <div css={tw`p-4`}>{children}</div>
    </div>
);

export default memo(TitledGreyBox, isEqual);
