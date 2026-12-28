import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router';
import LandingPage from '@/features/landing/LandingPage.vue';
import BaseConvertPage from '@/BaseConvertPage.vue';
import Dashboard from '@/features/dashboard/Dashboard.vue';
import AimportPage from '@/features/aimport/AimportPage.vue';
import NotFound from '@/NotFound.vue';
import { hasJWT, authRequired } from '@/lib';
import { ElNotification } from 'element-plus';

const isElectron = window.env.IS_ELECTRON === 'true';
const router = createRouter({
    history: isElectron ? createWebHashHistory() : createWebHistory('/ezbids'),
    scrollBehavior(to) {
        if (to.path === '/' && to.hash === '#aimport') return { el: to.hash, top: 80 };
    },
    routes: [
        { path: '', name: 'base', component: LandingPage },
        { path: '/', component: LandingPage },
        { path: '/dashboard', name: 'dashboard', component: Dashboard },
        { path: '/aimport', name: 'aimport', component: AimportPage },
        { path: '/upload', redirect: { name: 'convert' } },
        { path: '/convert', name: 'convert', component: BaseConvertPage },
        { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFound },
    ],
});

router.beforeEach((to, from) => {
    if (authRequired() && !hasJWT() && to.name !== 'base' && to.name !== 'not-found') {
        ElNotification({
            title: 'Please login to continue',
            message: '',
            type: 'error',
        });
        return { name: 'base' }; // route back to landing page
    }
    return true;
});

export default router;
