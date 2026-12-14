<template>
    <nav class="block w-full sticky top-0 z-10 transition-all duration-300" :class="{ '-translate-y-full absolute': !showNavbar }" id="navbar">
        <!-- Navbar Body -->
        <div class="flex flex-nowrap items-center justify-between px-4 pt-4 pb-2 sm:px-6 md:px-9 md:py-4 bg-white/[.95] text-slate-800 dark:bg-slate-900 dark:text-slate-200 backdrop-blur-sm transition-shadow duration-300" :class="{ 'shadow-lg dark:bg-slate-900/[.9]': !hideNavShadow }">
            <!-- Logo -->
            <router-link to="/#landing-page">
                <div class="transition-all motion-reduce:transition-none duration-500 opacity-100 blur-0">
                    <div v-if="!portfolio.greeting.logo.custom">
                        <img :src="getImageUrl(portfolio.greeting.logo.link)" class="block h-auto w-40 max-w-full origin-left drop-shadow-lg" id="logo-img"/>
                    </div>
                    <!-- Custom Logo -->
                    <div v-else>
                        <div class="flex items-center space-x-2 py-4 md:py-1 drop-shadow-lg bg-gradient-to-r from-[#fa3205] to-[#5301c5] bg-clip-text text-transparent">
                            <p>&lt;</p>
                            <p class="text-5xl md:text-7xl" id="custom-logo">M.S.</p>
                            <p>/></p>
                        </div>
                    </div>
                </div>
            </router-link>

            <button @click="dropDownActive = !dropDownActive" class="inline-flex shrink-0 items-center p-2 ml-3 text-sm text-gray-500 xl:hidden transition-all motion-reduce:transition-none duration-500 opacity-100 blur-0">
                <div v-if="!dropDownActive">
                    <Bars2Icon class="h-10 w-10 dark:fill-slate-300"/>
                </div>
                <div v-else>
                    <XMarkIcon class="h-10 w-10 dark:fill-slate-300"/>
                </div>
            </button>

            <div class="hidden w-full xl:block xl:w-auto items-center" id="navbar-default">
                <ul class="font-medium flex flex-col p-4 xl:p-0 mt-4 xl:flex-row xl:space-x-8 xl:mt-0">
                    <li v-for="(item, index) in portfolio.navigation" :key="`${item.type}-${index}`" class="transition-all motion-reduce:transition-none duration-500 translate-y-0 opacity-100">
                        <a v-if="item.type === 'resume'" :href="portfolio.greeting.resumeLink" target="_blank" rel="noreferrer" class="block py-2 px-6 bg-transparent border border-button-color shadow-sm shadow-button-color text-button-color transition ease-in-out hover:bg-button-color hover:text-white hover:dark:text-slate-300 focus:bg-button-color focus:text-white active:bg-button-color active:text-white duration-300">{{ item.label }}</a>
                        <a v-else-if="isExternalNavigation(item)" :href="item.to" target="_blank" rel="noreferrer" class="block py-2 pl-3 pr-4 text-slate-700 hover:text-link-color dark:text-slate-200">{{ item.label }}</a>
                        <router-link v-else :to="item.to || '/'" class="block py-2 pl-3 pr-4 text-slate-700 hover:text-link-color dark:text-slate-200">{{ item.label }}</router-link>
                    </li>
                    <li class="transition-all motion-reduce:transition-none duration-500 delay-[300ms] translate-y-0 opacity-100">
                        <button v-if="darkModeActive" class="block py-2" @click="$emit('toggle-dark')">
                            <MoonIcon class="h-7 w-7 text-slate-300 hover:text-button-color"/>
                        </button>
                        <button v-else @click="$emit('toggle-dark')" class="block py-2">
                            <SunIcon class="h-7 w-7 text-slate-400 hover:text-button-color"/>
                        </button>
                    </li>
                </ul>
            </div>
        </div>

        <!-- Navbar Dropdown Area -->
        <NavTransition>
            <div v-show="dropDownActive" class="block w-full absolute xl:hidden px-9 pb-4 bg-white/[.95] text-slate-800 dark:bg-slate-900/[.92] dark:text-slate-200 backdrop-blur-sm">
                <ul>
                    <li v-for="(item, index) in portfolio.navigation" :key="`${item.type}-${index}`">
                        <a v-if="item.type === 'resume'" :href="portfolio.greeting.resumeLink" target="_blank" rel="noreferrer" class="block w-full text-center bg-button-color py-2 px-6 mt-5 shadow-sm shadow-button-color focus:bg-button-color focus:text-white active:bg-button-color active:text-white text-white">{{ item.label }}</a>
                        <a v-else-if="isExternalNavigation(item)" class="block py-5 text-slate-700 hover:text-link-color dark:text-slate-200" :href="item.to" target="_blank" rel="noreferrer">{{ item.label }}</a>
                        <router-link v-else class="block py-5 text-slate-700 hover:text-link-color dark:text-slate-200" :to="item.to || '/'">{{ item.label }}</router-link>
                    </li>
                    <li>
                        <div class="block w-full text-center py-2 mt-5">
                            <button v-if="darkModeActive" class="block py-2" @click="$emit('toggle-dark')">
                                <MoonIcon class="h-7 w-7 text-slate-300 hover:text-button-color"/>
                            </button>
                            <button v-else @click="$emit('toggle-dark')" class="block py-2">
                                <SunIcon class="h-7 w-7 text-slate-400 hover:text-button-color"/>
                            </button>
                        </div>
                    </li>
                </ul>
            </div>
        </NavTransition>
    </nav>
</template>

<script setup>
import { Bars2Icon, XMarkIcon, MoonIcon, SunIcon } from '@heroicons/vue/24/solid'
import { ref, onMounted, onBeforeUnmount } from 'vue';
import NavTransition from './transitions/NavTransition.vue';
import portfolio from '../portfolio'
import FotoProfile from '../assets/images/profile.jpeg'

const dropDownActive = ref(false)
const showNavbar = ref(true)
const prevScrollPosition = ref(0)
const isExternalNavigation = (item) => item.type === 'url' || /^https?:\/\//i.test(item.to || '')

const hideNavShadow = ref(true)

const props = defineProps({
    showTransition: Boolean,
    darkModeActive: Boolean
})

onMounted(() => {
    window.addEventListener('scroll', onScroll)
})

onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
})

let onScroll = () => {
    const currScrollPosition = window.scrollY

    if (currScrollPosition <= 60) {
        hideNavShadow.value = true
    } else {
        hideNavShadow.value = false
    }

    if (currScrollPosition < 0 || Math.abs(currScrollPosition - prevScrollPosition.value) < 60) {
        return
    }

    showNavbar.value = currScrollPosition < prevScrollPosition.value
    prevScrollPosition.value = currScrollPosition
    dropDownActive.value = false
}

// Static Images
let getImageUrl = (path) => {
  return new URL(`../assets/${path}`, import.meta.url).href
}

</script>