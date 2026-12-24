import './styles.css';
import { definePterodactylExtension } from '@pterodactyl/sdk';
import { begin } from './live';
import { InAccount, InBar, InMenu, OnList, SignIn, UnderSignIn } from './Parts';

export default definePterodactylExtension({
    setup({ config, slots, screens }) {
        slots.register('nav.items.before', InBar);
        slots.register('nav.items.after', InMenu);
        slots.register('dashboard.before', OnList);
        slots.register('account.overview.after', InAccount);
        for (const page of ['login', 'checkpoint', 'password', 'passwordReset'] as const) {
            slots.register(`auth.${page}.before`, SignIn);
            slots.register(`auth.${page}.after`, UnderSignIn);
        }
        screens.register('admin', () => import('./admin/Page'));
        begin(config);
    },
});
