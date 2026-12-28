<template>
    <div class="lv3 not-found-page">
        <LandingPageHeader />
        <main class="not-found-main">
            <div class="wrap">
                <p class="not-found-code">404</p>
                <h1>Page not found</h1>
                <p>The page you’re looking for may have moved.</p>
                <router-link class="btn" :to="{ name: 'base' }">Back to ezBIDS</router-link>
            </div>
        </main>
        <LandingPageFooter />
    </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import LandingPageFooter from '@/features/landing/LandingPageFooter.vue';
import LandingPageHeader from '@/features/landing/LandingPageHeader.vue';
import '@/features/landing/landing/landing.css';

export default defineComponent({
    components: { LandingPageFooter, LandingPageHeader },
});
</script>

<style scoped>
.not-found-page {
    display: flex;
    flex-direction: column;
    min-height: 100%;
}
.not-found-main {
    display: grid;
    flex: 1;
    place-items: center;
    background: var(--hero);
    color: var(--hero-ink);
    padding-block: clamp(64px, 12vw, 144px);
    text-align: center;
    border-bottom: 4px solid transparent;
    border-image: linear-gradient(
        to right,
        var(--blue) 25%,
        var(--red) 25% 50%,
        var(--orange) 50% 75%,
        var(--yellow) 75%
    ) 1;
}
.not-found-main h1 {
    margin: 0;
    font-size: clamp(2.5rem, 6vw, 4.5rem);
    line-height: 1.05;
    letter-spacing: -0.045em;
}
.not-found-main p {
    color: var(--hero-muted);
}
.not-found-main .not-found-code {
    color: var(--hero-accent);
    font: 600 0.95rem var(--mono);
    letter-spacing: 0.12em;
}
.not-found-main .btn {
    margin-top: 12px;
    color: var(--hero-accent-ink);
    background: var(--hero-accent);
    border-color: var(--hero-accent);
}
</style>
