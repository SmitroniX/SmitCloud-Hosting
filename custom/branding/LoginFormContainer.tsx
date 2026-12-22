import React, { forwardRef } from 'react';
import { Form } from 'formik';
import styled from 'styled-components/macro';
import { breakpoint } from '@/theme';
import FlashMessageRender from '@/components/FlashMessageRender';
import tw from 'twin.macro';

type Props = React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & {
    title?: string;
};

const Container = styled.div`
    ${tw`w-full px-4 mx-auto`};

    ${breakpoint('sm')`
        max-width: 480px;
    `};

    ${breakpoint('md')`
        max-width: 740px;
        ${tw`py-8`}
    `};
`;

export default forwardRef<HTMLFormElement, Props>(({ title, ...props }, ref) => (
    <Container>
        {title && (
            <h1 css={tw`text-2xl sm:text-3xl text-center text-neutral-50 font-bold tracking-tight mb-5`}>{title}</h1>
        )}
        <FlashMessageRender css={tw`mb-4`} />
        <Form {...props} ref={ref}>
            <div className={'sc-auth-card'} css={tw`md:flex w-full p-6 sm:p-8 items-center gap-6`}>
                <div
                    css={tw`flex-none select-none pb-6 mb-6 md:pb-0 md:mb-0 md:w-60 text-center border-b md:border-b-0 md:border-r md:pr-6`}
                    style={{ borderColor: 'rgba(148, 163, 184, 0.14)' }}
                >
                    <div css={tw`flex flex-col items-center justify-center`}>
                        <div
                            css={tw`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border`}
                            style={{
                                background: 'rgba(14, 165, 233, 0.12)',
                                borderColor: 'rgba(56, 189, 248, 0.35)',
                                boxShadow: '0 0 32px -8px rgba(56, 189, 248, 0.45)',
                            }}
                        >
                            <svg
                                xmlns={'http://www.w3.org/2000/svg'}
                                viewBox={'0 0 24 24'}
                                fill={'none'}
                                stroke={'#38bdf8'}
                                strokeWidth={'1.85'}
                                strokeLinecap={'round'}
                                strokeLinejoin={'round'}
                                css={tw`w-9 h-9`}
                                aria-hidden={'true'}
                            >
                                <path d={'M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z'} />
                            </svg>
                        </div>
                        <p css={tw`text-xl font-extrabold tracking-tight text-neutral-50`}>SmitCloud</p>
                        <p css={tw`text-xs text-neutral-400 mt-1`}>Cloud &amp; Game Server Control Plane</p>
                        <div
                            className={'mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400 border'}
                            style={{
                                background: 'rgba(16, 185, 129, 0.1)',
                                borderColor: 'rgba(16, 185, 129, 0.25)',
                            }}
                        >
                            <span className={'inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 sc-pulse-online'} />
                            Systems Operational
                        </div>
                    </div>
                </div>
                <div css={tw`flex-1 min-w-0`}>{props.children}</div>
            </div>
        </Form>
        <p css={tw`text-center text-neutral-500 text-xs mt-6`}>
            &copy; {new Date().getFullYear()}&nbsp;
            <a
                rel={'noopener nofollow noreferrer'}
                href={'https://smitronix.tech'}
                target={'_blank'}
                css={tw`no-underline text-sky-400 hover:text-sky-300 font-medium transition-colors`}
            >
                SmitCloud Hosting
            </a>
            &nbsp;&bull;&nbsp;Powered by Pterodactyl&reg;
        </p>
    </Container>
));
