import * as React from 'react';
import tw, { TwStyle } from 'twin.macro';
import styled from 'styled-components/macro';

export type FlashMessageType = 'success' | 'info' | 'warning' | 'error';

interface Props {
    title?: string;
    children: string;
    type?: FlashMessageType;
}

const styling = (type?: FlashMessageType): TwStyle | string => {
    switch (type) {
        case 'error':
            return 'background: rgba(244, 63, 94, 0.14); border-color: rgba(244, 63, 94, 0.4); color: #ffe4e6;';
        case 'info':
            return 'background: rgba(14, 165, 233, 0.14); border-color: rgba(56, 189, 248, 0.4); color: #e0f2fe;';
        case 'success':
            return 'background: rgba(16, 185, 129, 0.14); border-color: rgba(16, 185, 129, 0.4); color: #d1fae5;';
        case 'warning':
            return 'background: rgba(245, 158, 11, 0.14); border-color: rgba(245, 158, 11, 0.4); color: #fef3c7;';
        default:
            return 'background: rgba(30, 41, 59, 0.75); border-color: rgba(148, 163, 184, 0.25); color: #f1f5f9;';
    }
};

const getBackground = (type?: FlashMessageType): TwStyle | string => {
    switch (type) {
        case 'error':
            return tw`bg-rose-500 text-white`;
        case 'info':
            return tw`bg-sky-500 text-white`;
        case 'success':
            return tw`bg-emerald-500 text-white`;
        case 'warning':
            return tw`bg-amber-500 text-black`;
        default:
            return tw`bg-neutral-600 text-white`;
    }
};

const Container = styled.div<{ $type?: FlashMessageType }>`
    ${tw`px-3.5 py-2.5 border items-center leading-normal rounded-xl flex w-full text-sm shadow-sm`};
    backdrop-filter: blur(12px);
    ${(props) => styling(props.$type)};
`;
Container.displayName = 'MessageBox.Container';

const MessageBox = ({ title, children, type }: Props) => (
    <Container css={tw`lg:inline-flex`} $type={type} role={'alert'}>
        {title && (
            <span
                className={'title'}
                css={[
                    tw`flex rounded-md uppercase px-2 py-0.5 text-xs font-bold tracking-wider mr-3 leading-tight flex-shrink-0`,
                    getBackground(type),
                ]}
            >
                {title}
            </span>
        )}
        <span css={tw`mr-2 text-left flex-auto`}>{children}</span>
    </Container>
);
MessageBox.displayName = 'MessageBox';

export default MessageBox;
