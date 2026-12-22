import styled from 'styled-components/macro';
import tw from 'twin.macro';

export default styled.div<{ $hoverable?: boolean }>`
    ${tw`flex rounded-xl no-underline text-neutral-200 items-center p-4 border transition-all duration-200 overflow-hidden`};
    background: rgba(12, 18, 32, 0.85);
    border-color: rgba(148, 163, 184, 0.13);
    backdrop-filter: blur(12px);
    box-shadow: 0 4px 16px -4px rgba(0, 0, 0, 0.4);

    ${(props) =>
        props.$hoverable !== false &&
        `
        &:hover {
            background: rgba(17, 26, 46, 0.92);
            border-color: rgba(56, 189, 248, 0.35);
            box-shadow: 0 8px 24px -6px rgba(0, 0, 0, 0.55);
        }
    `};

    & .icon {
        ${tw`rounded-xl w-12 h-12 flex-shrink-0 flex items-center justify-center p-3 transition-colors duration-200`};
        background: rgba(56, 189, 248, 0.1);
        border: 1px solid rgba(56, 189, 248, 0.2);
        color: #38bdf8;
    }
`;
