<script setup>
const props = defineProps({
    organizations: Array,
    achievements: Array
})

const getImageUrl = (path) => new URL(`../assets/${path}`, import.meta.url).href
</script>

<template>
    <section id="organization-experience" class="mb-24 w-full">
        <div class="relative flex items-center py-5">
            <h2 class="pr-5 text-2xl font-bold sm:text-3xl">Pengalaman Organisasi</h2>
            <div class="flex-grow border-t border-black dark:border-white"></div>
        </div>
        <div class="grid gap-5 md:grid-cols-2">
            <article v-for="(item, index) in organizations" :key="`organization-${index}`" class="overflow-hidden border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                <img :src="getImageUrl(item.imageLink)" :alt="item.imageAlt" class="aspect-[16/9] w-full object-cover" loading="lazy" />
                <div class="p-5">
                    <p class="text-sm font-semibold text-teal-700 dark:text-teal-300">{{ item.role }} · {{ item.period }}</p>
                    <h3 class="mt-2 text-xl font-bold">{{ item.title }}</h3>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ item.organization }}</p>
                    <p class="mt-3 text-base text-slate-600 dark:text-slate-300">{{ item.description }}</p>
                </div>
            </article>
        </div>
    </section>

    <section id="achievements" class="mb-24 w-full">
        <div class="relative flex items-center py-5">
            <h2 class="pr-5 text-2xl font-bold sm:text-3xl">Prestasi</h2>
            <div class="flex-grow border-t border-black dark:border-white"></div>
        </div>
        <div class="grid gap-5 md:grid-cols-2">
            <article v-for="(item, index) in achievements" :key="`achievement-${index}`" class="overflow-hidden border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                <img :src="getImageUrl(item.imageLink)" :alt="item.imageAlt" class="aspect-[16/9] w-full object-cover" loading="lazy" />
                <div class="p-5">
                    <p class="text-sm font-semibold text-teal-700 dark:text-teal-300">{{ item.year }}</p>
                    <h3 class="mt-2 text-xl font-bold">{{ item.title }}</h3>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ item.issuer }}</p>
                    <p class="mt-3 text-base text-slate-600 dark:text-slate-300">{{ item.description }}</p>
                </div>
            </article>
        </div>
    </section>
</template>