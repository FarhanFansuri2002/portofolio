<script setup>
import { onMounted, ref } from 'vue'
import Navbar from '../components/Navbar.vue'
import WorkView from './WorkView.vue'
import portfolio from '../portfolio'

const darkModeActive = ref(false)

const applyTheme = () => {
    darkModeActive.value = localStorage.theme === 'dark'
    document.documentElement.classList.toggle('dark', darkModeActive.value)
    document.documentElement.classList.toggle('bg-slate-900', darkModeActive.value)
    document.documentElement.classList.toggle('bg-white', !darkModeActive.value)
}

const toggleDark = () => {
    localStorage.theme = darkModeActive.value ? 'light' : 'dark'
    applyTheme()
}

onMounted(applyTheme)
</script>

<template>
    <main class="min-h-screen bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-300">
        <Navbar :show-transition="true" :dark-mode-active="darkModeActive" @toggle-dark="toggleDark" />
        <div class="mx-6 sm:mx-10">
            <div class="container mx-auto max-w-full 2xl:max-w-6xl">
                <p class="pt-10 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Portfolio</p>
                <WorkView :content="portfolio.works" :transitions="portfolio.transitions" />
                <footer class="mb-5 hidden text-center md:block">
                    <p>Designed &amp; created by <a href="https://farhanfansuri.netlify.app/" class="hover:text-link-color" target="_blank" rel="noreferrer">Mochammad Farhan Fansuri</a></p>
                </footer>
            </div>
        </div>
    </main>
</template>