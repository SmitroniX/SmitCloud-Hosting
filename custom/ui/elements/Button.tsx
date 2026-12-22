import React from 'react';
import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';
import Spinner from '@/components/elements/Spinner';

interface Props {
    isLoading?: boolean;
    size?: 'xsmall' | 'small' | 'large' | 'xlarge';
    color?: 'green' | 'red' | 'primary' | 'grey';
    isSecondary?: boolean;
}

const ButtonStyle = styled.button<Omit<Props, 'isLoading'>>`
    ${tw`relative inline-flex items-center justify-center rounded-lg font-semibold tracking-wide text-sm transition-all duration-150 border cursor-pointer`};

    ${(props) =>
        ((!props.isSecondary && !props.color) || props.color === 'primary') &&
        css<Props>`
            ${(props) =>
                !props.isSecondary &&
                `
                background: linear-gradient(180deg, #0ea5e9 0%, #0284c7 100%);
                border-color: rgba(56, 189, 248, 0.45);
                color: #f8fafc;
                box-shadow: 0 2px 10px -2px rgba(14, 165, 233, 0.45);
            `};

            &:hover:not(:disabled) {
                ${(props) =>
                    !props.isSecondary &&
                    `
                    background: linear-gradient(180deg, #38bdf8 0%, #0ea5e9 100%);
                    border-color: rgba(125, 211, 252, 0.65);
                `};
            }
        `};

    ${(props) =>
        props.color === 'grey' &&
        css`
            background: rgba(30, 41, 59, 0.9);
            border-color: rgba(148, 163, 184, 0.2);
            color: #e2e8f0;

            &:hover:not(:disabled) {
                background: rgba(51, 65, 85, 0.95);
                border-color: rgba(148, 163, 184, 0.35);
                color: #ffffff;
            }
        `};

    ${(props) =>
        props.color === 'green' &&
        css<Props>`
            ${(props) =>
                !props.isSecondary &&
                `
                background: linear-gradient(180deg, #10b981 0%, #059669 100%);
                border-color: rgba(52, 211, 153, 0.45);
                color: #ffffff;
            `};

            &:hover:not(:disabled) {
                ${(props) =>
                    !props.isSecondary &&
                    `
                    background: linear-gradient(180deg, #34d399 0%, #10b981 100%);
                `};
            }
        `};

    ${(props) =>
        props.color === 'red' &&
        css<Props>`
            ${(props) =>
                !props.isSecondary &&
                `
                background: linear-gradient(180deg, #f43f5e 0%, #e11d48 100%);
                border-color: rgba(251, 113, 133, 0.45);
                color: #ffffff;
            `};

            &:hover:not(:disabled) {
                ${(props) =>
                    !props.isSecondary &&
                    `
                    background: linear-gradient(180deg, #fb7185 0%, #f43f5e 100%);
                `};
            }
        `};

    ${(props) => props.size === 'xsmall' && tw`px-2.5 py-1 text-xs`};
    ${(props) => (!props.size || props.size === 'small') && tw`px-4 py-2 text-xs sm:text-sm`};
    ${(props) => props.size === 'large' && tw`px-5 py-3 text-sm`};
    ${(props) => props.size === 'xlarge' && tw`px-5 py-3.5 w-full text-sm`};

    ${(props) =>
        props.isSecondary &&
        css<Props>`
            background: rgba(15, 23, 42, 0.65);
            border-color: rgba(148, 163, 184, 0.22);
            color: #cbd5e1;

            &:hover:not(:disabled) {
                background: rgba(30, 41, 59, 0.85);
                border-color: rgba(148, 163, 184, 0.4);
                color: #f8fafc;
                ${(props) =>
                    props.color === 'red' &&
                    `background: rgba(244, 63, 94, 0.16); border-color: rgba(244, 63, 94, 0.5); color: #fda4af;`};
                ${(props) =>
                    props.color === 'primary' &&
                    `background: rgba(56, 189, 248, 0.14); border-color: rgba(56, 189, 248, 0.5); color: #7dd3fc;`};
                ${(props) =>
                    props.color === 'green' &&
                    `background: rgba(16, 185, 129, 0.14); border-color: rgba(16, 185, 129, 0.5); color: #6ee7b7;`};
            }
        `};

    &:active:not(:disabled) {
        transform: scale(0.98);
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`;

type ComponentProps = Omit<JSX.IntrinsicElements['button'], 'ref' | keyof Props> & Props;

const Button: React.FC<ComponentProps> = ({ children, isLoading, ...props }) => (
    <ButtonStyle {...props}>
        {isLoading && (
            <div css={tw`flex absolute justify-center items-center w-full h-full left-0 top-0`}>
                <Spinner size={'small'} />
            </div>
        )}
        <span css={isLoading ? tw`text-transparent` : undefined}>{children}</span>
    </ButtonStyle>
);

type LinkProps = Omit<JSX.IntrinsicElements['a'], 'ref' | keyof Props> & Props;

const LinkButton: React.FC<LinkProps> = (props) => <ButtonStyle as={'a'} {...props} />;

export { LinkButton, ButtonStyle };
export default Button;
