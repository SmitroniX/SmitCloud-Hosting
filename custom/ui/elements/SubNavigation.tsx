import styled from 'styled-components/macro';
import tw from 'twin.macro';

const SubNavigation = styled.nav`
    ${tw`w-full overflow-x-auto border-b`};
    scrollbar-width: none;
    -ms-overflow-style: none;
    &::-webkit-scrollbar {
        display: none;
    }
    background: rgba(9, 14, 26, 0.78);
    border-color: rgba(148, 163, 184, 0.12);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);

    & > div {
        ${tw`flex items-center text-sm mx-auto px-3 sm:px-4 gap-1 py-1.5`};
        max-width: 1280px;

        & > a,
        & > div {
            ${tw`inline-flex items-center py-2 px-3 rounded-lg text-neutral-400 font-medium no-underline whitespace-nowrap transition-all duration-150 border border-transparent`};

            &:hover {
                ${tw`text-neutral-100`};
                background: rgba(148, 163, 184, 0.08);
            }

            &:active,
            &.active {
                ${tw`text-cyan-300 font-semibold`};
                background: rgba(56, 189, 248, 0.12);
                border-color: rgba(56, 189, 248, 0.3);
            }
        }
    }
`;

export default SubNavigation;
