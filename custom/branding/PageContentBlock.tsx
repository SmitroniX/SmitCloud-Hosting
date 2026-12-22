import React, { useEffect } from 'react';
import ContentContainer from '@/components/elements/ContentContainer';
import { CSSTransition } from 'react-transition-group';
import tw from 'twin.macro';
import FlashMessageRender from '@/components/FlashMessageRender';

export interface PageContentBlockProps {
    title?: string;
    className?: string;
    showFlashKey?: string;
}

const PageContentBlock: React.FC<PageContentBlockProps> = ({ title, showFlashKey, className, children }) => {
    useEffect(() => {
        if (title) {
            document.title = `${title} — SmitCloud Hosting`;
        }
    }, [title]);

    return (
        <CSSTransition timeout={150} classNames={'fade'} appear in>
            <>
                <ContentContainer css={tw`my-5 sm:my-8`} className={className}>
                    {showFlashKey && <FlashMessageRender byKey={showFlashKey} css={tw`mb-4`} />}
                    {children}
                </ContentContainer>
                <ContentContainer css={tw`mb-6 mt-10`}>
                    <div
                        className={'pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500'}
                        style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}
                    >
                        <div className={'flex items-center gap-2'}>
                            <span className={'inline-block w-1.5 h-1.5 rounded-full bg-emerald-400'} />
                            <a
                                rel={'noopener nofollow noreferrer'}
                                href={'https://smitronix.tech'}
                                target={'_blank'}
                                className={'no-underline font-medium text-neutral-400 hover:text-cyan-400 transition-colors'}
                            >
                                SmitCloud Hosting
                            </a>
                            <span>&bull;</span>
                            <span>Infrastructure Control Plane</span>
                        </div>
                        <p className={'text-neutral-500 text-xs'}>
                            Powered by Pterodactyl&reg; &copy; 2015&ndash;{new Date().getFullYear()}
                        </p>
                    </div>
                </ContentContainer>
            </>
        </CSSTransition>
    );
};

export default PageContentBlock;
