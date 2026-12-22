import * as React from 'react';
import ContentBox from '@/components/elements/ContentBox';
import UpdatePasswordForm from '@/components/dashboard/forms/UpdatePasswordForm';
import UpdateEmailAddressForm from '@/components/dashboard/forms/UpdateEmailAddressForm';
import ConfigureTwoFactorForm from '@/components/dashboard/forms/ConfigureTwoFactorForm';
import PageContentBlock from '@/components/elements/PageContentBlock';
import MessageBox from '@/components/MessageBox';
import { useLocation } from 'react-router-dom';
import { useStoreState } from 'easy-peasy';

export default () => {
    const { state } = useLocation<undefined | { twoFactorRedirect?: boolean }>();
    const user = useStoreState((s) => s.user.data);

    return (
        <PageContentBlock title={'Account Overview'}>
            <div className={'mb-6'}>
                <h1 className={'text-2xl sm:text-3xl font-bold tracking-tight text-neutral-50'}>Account Security</h1>
                <p className={'mt-1 text-sm text-neutral-400'}>
                    Manage credentials, contact email, and two-factor authentication for{' '}
                    <span className={'text-neutral-200 font-medium'}>{user?.username || 'your account'}</span>.
                </p>
            </div>

            {state?.twoFactorRedirect && (
                <div className={'mb-6'}>
                    <MessageBox title={'2-Factor Required'} type={'error'}>
                        Your account must have two-factor authentication enabled in order to continue.
                    </MessageBox>
                </div>
            )}

            <div className={'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10'}>
                <ContentBox title={'Update Password'} showFlashes={'account:password'}>
                    <UpdatePasswordForm />
                </ContentBox>
                <ContentBox title={'Update Email Address'} showFlashes={'account:email'}>
                    <UpdateEmailAddressForm />
                </ContentBox>
                <ContentBox title={'Two-Step Verification'}>
                    <ConfigureTwoFactorForm />
                </ContentBox>
            </div>
        </PageContentBlock>
    );
};
