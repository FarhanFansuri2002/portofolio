<script setup>
import { computed, ref, watch } from 'vue'
import portfolio, { replacePortfolio, restorePortfolio } from '../portfolio'

const sections = [
    { id: 'profile', label: 'Profil' },
    { id: 'about', label: 'Tentang' },
    { id: 'experience', label: 'Pengalaman' },
    { id: 'projects', label: 'Proyek' },
    { id: 'navigation', label: 'Navigasi' },
    { id: 'contact', label: 'Kontak' }
]
const activeSection = ref('profile')
const experienceJson = ref(JSON.stringify(portfolio.experiences, null, 2))
const projectsJson = ref(JSON.stringify(portfolio.works, null, 2))
const notice = ref('Perubahan tersimpan otomatis di browser ini.')
const noticeIsError = ref(false)

const fieldClass = 'mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'
const labelClass = 'block text-sm font-medium text-slate-700 dark:text-slate-200'

const biographyText = computed({
    get: () => portfolio.about.autobiography.join('\n\n'),
    set: (value) => { portfolio.about.autobiography = value.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()) }
})
const techStackText = computed({
    get: () => portfolio.about.techStack.join('\n'),
    set: (value) => { portfolio.about.techStack = value.split('\n').map((item) => item.trim()).filter(Boolean) }
})
const contactNotesText = computed({
    get: () => portfolio.contact.externalLink.note.join('\n'),
    set: (value) => { portfolio.contact.externalLink.note = value.split('\n').filter((line) => line.trim()) }
})

watch(() => portfolio.experiences, (value) => {
    experienceJson.value = JSON.stringify(value, null, 2)
}, { deep: true })
watch(() => portfolio.works, (value) => {
    projectsJson.value = JSON.stringify(value, null, 2)
}, { deep: true })

const applyArray = (key, source) => {
    try {
        const parsed = JSON.parse(source.value)
        if (!Array.isArray(parsed)) {
            throw new Error('Data harus berupa JSON array.')
        }
        portfolio[key].splice(0, portfolio[key].length, ...parsed)
        notice.value = 'Daftar berhasil diperbarui.'
        noticeIsError.value = false
    } catch (error) {
        notice.value = `JSON belum valid: ${error.message}`
        noticeIsError.value = true
    }
}

const addNavigationItem = () => {
    portfolio.navigation.push({ label: 'Tautan baru', to: '/', type: 'route' })
}

const exportContent = () => {
    const file = new Blob([JSON.stringify(portfolio, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'portfolio-content.json'
    anchor.click()
    URL.revokeObjectURL(url)
    notice.value = 'Cadangan JSON berhasil diunduh.'
    noticeIsError.value = false
}

const importContent = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
        replacePortfolio(JSON.parse(await file.text()))
        notice.value = 'Konten berhasil dipulihkan dari file JSON.'
        noticeIsError.value = false
    } catch (error) {
        notice.value = `Impor gagal: ${error.message}`
        noticeIsError.value = true
    } finally {
        event.target.value = ''
    }
}

const resetContent = () => {
    if (!window.confirm('Pulihkan semua konten ke pengaturan awal?')) return
    restorePortfolio()
    notice.value = 'Konten awal berhasil dipulihkan.'
    noticeIsError.value = false
}
</script>

<template>
    <main class="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <header class="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-teal-800 dark:text-teal-300">Portfolio CMS</p>
                    <h1 class="mt-1 text-xl font-bold">Pengelolaan Konten</h1>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <button class="border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800" @click="exportContent">Unduh JSON</button>
                    <label class="cursor-pointer border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                        Impor JSON
                        <input class="sr-only" type="file" accept="application/json,.json" @change="importContent" />
                    </label>
                    <button class="border border-rose-300 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950" @click="resetContent">Pulihkan awal</button>
                    <router-link to="/" class="bg-teal-800 px-3 py-2 text-sm text-white hover:bg-teal-900">Lihat situs</router-link>
                </div>
            </div>
        </header>

        <div class="mx-auto grid max-w-7xl gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[210px_minmax(0,1fr)]">
            <aside class="lg:sticky lg:top-6 lg:self-start">
                <nav class="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Bagian konten">
                    <button
                        v-for="section in sections"
                        :key="section.id"
                        class="shrink-0 border-l-2 px-3 py-2 text-left text-sm lg:w-full"
                        :class="activeSection === section.id ? 'border-teal-700 bg-white font-semibold text-teal-900 dark:bg-slate-900 dark:text-teal-200' : 'border-transparent text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-900'"
                        @click="activeSection = section.id"
                    >{{ section.label }}</button>
                </nav>
                <p class="mt-5 hidden text-xs leading-5 text-slate-500 lg:block dark:text-slate-400">Editor hanya tersedia saat development. Perubahan disimpan di penyimpanan browser lokal.</p>
            </aside>

            <section class="min-w-0 border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <p class="mb-6 text-sm" :class="noticeIsError ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400'" role="status">{{ notice }}</p>

                <div v-if="activeSection === 'profile'" class="space-y-5">
                    <div>
                        <h2 class="text-lg font-bold">Profil utama</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Identitas yang tampil di halaman depan dan tautan sosial.</p>
                    </div>
                    <label :class="labelClass">Nama<input v-model="portfolio.greeting.name" :class="fieldClass" /></label>
                    <label :class="labelClass">Kalimat pembuka<input v-model="portfolio.greeting.intro" :class="fieldClass" /></label>
                    <label :class="labelClass">Deskripsi<textarea v-model="portfolio.greeting.message" rows="4" :class="fieldClass" /></label>
                    <div class="grid gap-5 sm:grid-cols-2">
                        <label :class="labelClass">Lokasi<input v-model="portfolio.greeting.basedLocation" :class="fieldClass" /></label>
                        <label :class="labelClass">Foto profil (path di assets)<input v-model="portfolio.greeting.portraitLink" :class="fieldClass" /></label>
                    </div>
                    <label :class="labelClass">Tautan resume<input v-model="portfolio.greeting.resumeLink" :class="fieldClass" /></label>
                    <div class="grid gap-5 sm:grid-cols-2">
                        <label v-for="(url, network) in portfolio.socialMediaLinks" :key="network" :class="labelClass">{{ network }}<input v-model="portfolio.socialMediaLinks[network]" :class="fieldClass" /></label>
                    </div>
                </div>

                <div v-else-if="activeSection === 'about'" class="space-y-5">
                    <div>
                        <h2 class="text-lg font-bold">Tentang</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Pisahkan paragraf dengan satu baris kosong, dan teknologi dengan baris baru.</p>
                    </div>
                    <label :class="labelClass">Biografi<textarea v-model="biographyText" rows="9" :class="fieldClass" /></label>
                    <label :class="labelClass">Tech stack<textarea v-model="techStackText" rows="6" :class="fieldClass" /></label>
                    <div class="grid gap-5 sm:grid-cols-3">
                        <label :class="labelClass">Foto 1<input v-model="portfolio.about.photo1Link" :class="fieldClass" /></label>
                        <label :class="labelClass">Foto 2<input v-model="portfolio.about.photo2Link" :class="fieldClass" /></label>
                        <label :class="labelClass">Foto 3<input v-model="portfolio.about.photo3Link" :class="fieldClass" /></label>
                    </div>
                </div>

                <div v-else-if="activeSection === 'experience'" class="space-y-4">
                    <div>
                        <h2 class="text-lg font-bold">Pengalaman kerja</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Edit daftar sebagai JSON array. Setiap item mengikuti struktur pengalaman yang sudah ada.</p>
                    </div>
                    <textarea v-model="experienceJson" class="min-h-[28rem] w-full border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-5 text-emerald-100 outline-none focus:border-teal-700 dark:border-slate-700" spellcheck="false" aria-label="Data pengalaman kerja dalam JSON" />
                    <button class="bg-teal-800 px-4 py-2 text-sm text-white hover:bg-teal-900" @click="applyArray('experiences', experienceJson)">Terapkan daftar</button>
                </div>

                <div v-else-if="activeSection === 'projects'" class="space-y-4">
                    <div>
                        <h2 class="text-lg font-bold">Proyek</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Edit daftar proyek sebagai JSON array. Tautan arsip dapat diubah di bawah.</p>
                    </div>
                    <textarea v-model="projectsJson" class="min-h-[28rem] w-full border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-5 text-emerald-100 outline-none focus:border-teal-700 dark:border-slate-700" spellcheck="false" aria-label="Daftar proyek dalam JSON" />
                    <button class="bg-teal-800 px-4 py-2 text-sm text-white hover:bg-teal-900" @click="applyArray('works', projectsJson)">Terapkan daftar</button>
                    <label :class="labelClass">Tautan arsip<input v-model="portfolio.archiveLink" :class="fieldClass" /></label>
                </div>

                <div v-else-if="activeSection === 'navigation'" class="space-y-5">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 class="text-lg font-bold">Navigasi</h2>
                            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Tambah, ubah, atau hapus tautan di navbar desktop dan mobile.</p>
                        </div>
                        <button class="border border-teal-800 px-3 py-2 text-sm text-teal-900 hover:bg-teal-50 dark:text-teal-200 dark:hover:bg-slate-800" @click="addNavigationItem">Tambah tautan</button>
                    </div>
                    <div v-for="(item, index) in portfolio.navigation" :key="index" class="grid gap-3 border-t border-slate-200 py-4 dark:border-slate-800 sm:grid-cols-[1fr_150px_1.5fr_auto] sm:items-end">
                        <label :class="labelClass">Label<input v-model="item.label" :class="fieldClass" /></label>
                        <label :class="labelClass">Jenis<select v-model="item.type" :class="fieldClass"><option value="route">Halaman</option><option value="url">URL eksternal</option><option value="resume">Resume</option></select></label>
                        <label v-if="item.type !== 'resume'" :class="labelClass">{{ item.type === 'route' ? 'Path' : 'URL' }}<input v-model="item.to" :class="fieldClass" :placeholder="item.type === 'route' ? '/apps' : 'https://...'" /></label>
                        <p v-else class="pb-2 text-xs text-slate-500">Menggunakan tautan resume pada bagian Profil.</p>
                        <button class="border border-rose-300 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950" @click="portfolio.navigation.splice(index, 1)">Hapus</button>
                    </div>
                </div>

                <div v-else class="space-y-5">
                    <div>
                        <h2 class="text-lg font-bold">Kontak</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Atur pesan dan alamat yang ditampilkan pada bagian kontak.</p>
                    </div>
                    <label :class="labelClass">Judul<input v-model="portfolio.contact.externalLink.shortTitle" :class="fieldClass" /></label>
                    <label :class="labelClass">Pesan kontak<textarea v-model="contactNotesText" rows="4" :class="fieldClass" /></label>
                    <div class="grid gap-5 sm:grid-cols-2">
                        <label :class="labelClass">Email<input v-model="portfolio.contact.externalLink.link.email" :class="fieldClass" /></label>
                        <label :class="labelClass">Tautan alternatif<input v-model="portfolio.contact.externalLink.link.other" :class="fieldClass" /></label>
                    </div>
                    <label :class="labelClass">Pesan waktu respons<input v-model="portfolio.contact.externalLink.responseTimeMessage" :class="fieldClass" /></label>
                    <label :class="labelClass">URL embed formulir (opsional)<input v-model="portfolio.contact.formEmbedLink" :class="fieldClass" /></label>
                </div>
            </section>
        </div>
    </main>
</template>