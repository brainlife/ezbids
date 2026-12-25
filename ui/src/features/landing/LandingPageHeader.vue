<template>
    <header class="site-band">
        <div class="wrap site">
            <a class="brand" href="#" aria-label="ezBIDS home" @click.prevent="$router.push('/')">
                <BrandLockup tone="dark" />
            </a>
            <nav class="nav" aria-label="Primary">
                <a href="https://brainlife.io/docs/using_ezBIDS/" target="_blank" rel="noopener" data-external="allow">
                    Docs<span class="sr-only"> (opens in a new tab)</span>
                </a>
                <a :href="$router.resolve({ name: 'base', hash: '#aimport' }).href" target="_blank" rel="noopener" data-external="allow">
                    aimport<span class="sr-only"> (opens in a new tab)</span>
                </a>
                <details class="brainlife-nav" @focusout="closeBrainlifeOnBlur" @keydown.esc="closeBrainlifeOnEscape">
                    <summary>Brainlife</summary>
                    <ul>
                        <li v-for="page in brainlifePages" :key="page.path">
                            <a :href="brainlifeOrigin + page.path" target="_blank" rel="noopener" data-external="allow">
                                {{ page.label }}
                                <span class="new-tab-icon" aria-hidden="true">↗</span>
                                <span class="sr-only">(opens in a new tab)</span>
                            </a>
                        </li>
                    </ul>
                </details>
                <button class="btn" @click="redirectToBrainlifeAuth">
                    {{ !hasAuth || hasJWT ? 'Get started' : 'Sign in' }}
                </button>
            </nav>
        </div>
    </header>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { mapState } from 'vuex';
import { hasJWT, authRequired } from '@/lib';
import BrandLockup from '@/components/brand/BrandLockup.vue';

export default defineComponent({
    components: { BrandLockup },
    data() {
        return {
            brainlifeOrigin: import.meta.env.DEV ? 'http://localhost:1313' : 'https://brainlife.io',
            brainlifePages: [
                { label: 'About', path: '/about/' },
                { label: 'Team', path: '/team/' },
                { label: 'Users', path: '/users/' },
                { label: 'Mobile', path: '/mobile/' },
            ],
        };
    },
    computed: {
        ...mapState(['config']),
        hasAuth() {
            return authRequired();
        },
        hasJWT() {
            return hasJWT();
        },
    },
    methods: {
        closeBrainlifeOnBlur(event: FocusEvent) {
            const dropdown = event.currentTarget as HTMLDetailsElement;
            if (!dropdown.contains(event.relatedTarget as Node | null)) dropdown.open = false;
        },
        closeBrainlifeOnEscape(event: KeyboardEvent) {
            const dropdown = event.currentTarget as HTMLDetailsElement;
            if (!dropdown.open) return;
            dropdown.open = false;
            dropdown.querySelector('summary')?.focus();
        },
        redirectToBrainlifeAuth() {
            if (!authRequired() || hasJWT()) {
                this.$router.push('/dashboard');
                return;
            }

            sessionStorage.setItem('auth_redirect', `${window.location.href}dashboard`);
            window.location.href = (
                this.config as {
                    apihost: string;
                    authSignIn: string;
                    authSignOut: string;
                    debug: boolean;
                }
            ).authSignIn;
        },
    },
});
</script>

<style scoped>
/* landing-next SiteHeader: a translucent band over the hero, logo left, links right */
.site-band {
    position: sticky;
    top: 0;
    z-index: 10;
    background: var(--hero);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--hero-line);
}
.site {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding-block: 12px;
}
.brand {
    text-decoration: none !important;
}
.nav {
    display: flex;
    align-items: center;
    gap: 22px;
    font-size: 0.95rem;
    font-weight: 500;
}
.nav a {
    color: var(--hero-ink);
    opacity: 0.92;
    line-height: 1;
}
.nav a:hover {
    opacity: 1;
    color: var(--hero-accent);
    text-decoration: none;
}
.brainlife-nav {
    position: relative;
}
.brainlife-nav summary {
    cursor: pointer;
    color: var(--hero-ink);
    white-space: nowrap;
}
.brainlife-nav summary:hover,
.brainlife-nav[open] summary {
    color: var(--hero-accent);
}
.brainlife-nav ul {
    position: absolute;
    right: 0;
    top: 100%;
    min-width: 9rem;
    margin: 8px 0 0;
    padding: 5px;
    list-style: none;
    background: var(--hero);
    border: 1px solid var(--hero-line);
    border-radius: 6px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
}
.brainlife-nav a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px;
    border-radius: 4px;
}
.brainlife-nav a:hover,
.brainlife-nav a:focus-visible {
    background: var(--hero-line);
}
.new-tab-icon {
    font-size: 0.85em;
}
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}
.nav .btn {
    color: var(--hero-ink);
    border-color: rgba(238, 243, 246, 0.35);
    padding: 8px 14px;
    margin-left: 6px;
    line-height: 1;
}
.nav .btn:hover {
    border-color: var(--hero-accent);
    color: var(--hero-accent);
}
@media (max-width: 760px) {
    .nav {
        gap: 12px;
    }
    .nav > a {
        display: none;
    }
}
</style>
