import './runtimeEnv'; // first: sets window.env when no runtime-env.js / preload provided it
import { createApp } from 'vue';
import VueGtag from 'vue-gtag-next';
import App from './App.vue';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import {
    faSpinner,
    faAngleLeft,
    faAngleRight,
    faAngleDown,
    faEye,
    faCircleCheck,
    faArrowUpRightFromSquare,
    faCircleInfo,
    faUsers,
    faBook,
    faDownload,
    faQuestionCircle,
    faGlobe,
    faUser,
    faClock,
} from '@fortawesome/free-solid-svg-icons';
import 'element-plus/dist/index.css';
import './theme.css';
import store from './store';
import router from './routes';

// add icons
library.add(
    faSpinner,
    faGithub,
    faGlobe,
    faAngleLeft,
    faAngleRight,
    faAngleDown,
    faEye,
    faCircleCheck,
    faArrowUpRightFromSquare,
    faCircleInfo,
    faUsers,
    faBook,
    faDownload,
    faQuestionCircle,
    faUser,
    faClock
);

//move to ./types?
//tell typescript about some global properties we are adding
declare module 'vue' {
    export interface ComponentCustomProperties {
        $validate: (data: object, rule: object) => boolean;
        $store: typeof store;
    }
}

declare global {
    interface Window {
        electronAPI?: { getApiUrl: () => Promise<string> };
        // desktop app: URLs the main process routed to the in-app dialog (electron/inAppBrowsing.ts)
        ezbidsInApp?: { onOpen: (cb: (url: string) => void) => void };
        env: {
            API_HOST: string;
            IS_ELECTRON: string;
            BRAINLIFE_AUTHENTICATION: string;
            BRAINLIFE_IMPORT_URL?: string; // "Send to brainlife" target, see brainlifeImport.ts
        };
    }
}

async function init() {
    if (window.electronAPI?.getApiUrl) {
        const url = await window.electronAPI.getApiUrl();
        store.commit('setApihost', url);
    }

    const app = createApp(App);
    app.use(router);
    app.use(store);
    // Google Analytics only on the web site: the desktop app sends no telemetry (PI decision)
    if (window.env?.IS_ELECTRON !== 'true') {
        app.use(VueGtag, {
            property: {
                id: 'G-J5H19RMNCT',
            },
        });
    }

    app.component('font-awesome-icon', FontAwesomeIcon);
    app.mount('#app');
}

init();
