<script setup>
import { computed, ref } from 'vue'
import portfolio, { replacePortfolio, restorePortfolio } from '../portfolio'

const sections = [
    { id: 'profile', label: 'Profil' },
    { id: 'about', label: 'Tentang' },
    { id: 'experience', label: 'Pengalaman' },
    { id: 'organizations', label: 'Organisasi' },
    { id: 'achievements', label: 'Prestasi' },
    { id: 'projects', label: 'Proyek' },
    { id: 'navigation', label: 'Navigasi' },
    { id: 'contact', label: 'Kontak' }
]
const activeSection = ref('profile')
const clone = (value) => JSON.parse(JSON.stringify(value))
const draft = ref(clone(portfolio))
const saving = ref(false)
const notice = ref('Perubahan belum diterapkan ke situs.')
const noticeIsError = ref(false)
const isDirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(portfolio))

const fieldClass = 'mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'
const labelClass = 'block text-sm font-medium text-slate-700 dark:text-slate-200'

const biographyText = computed({
    get: () => draft.value.about.autobiography.join('\n\n'),
    set: (value) => { draft.value.about.autobiography = value.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()) }
})
const newTechnology = ref('')
const contactNotesText = computed({
    get: () => draft.value.contact.externalLink.note.join('\n'),
    set: (value) => { draft.value.contact.externalLink.note = value.split('\n').filter((line) => line.trim()) }
})

const setNotice = (message, isError = false) => {
    notice.value = message
    noticeIsError.value = isError
}

const saveChanges = async () => {
    saving.value = true
    try {
        const response = await fetch('/__portfolio/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(draft.value)
        })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Gagal menulis file project.')

        replacePortfolio(draft.value)
        draft.value = clone(portfolio)
        setNotice(`Perubahan tersimpan di ${result.file}.`)
    } catch (error) {
        setNotice(`Gagal menyimpan: ${error.message}`, true)
    } finally {
        saving.value = false
    }
}

const discardChanges = () => {
    draft.value = clone(portfolio)
    setNotice('Perubahan yang belum disimpan dibatalkan.')
}

const addNavigationItem = () => {
    draft.value.navigation.push({ label: 'Tautan baru', to: '/', type: 'route' })
}

const newExperience = () => ({
    position: 'Posisi baru',
    current: false,
    company: { name: 'Nama perusahaan', link: '' },
    duration: '',
    content: [{ sectionHeader: '', bulletPoints: [''] }],
    hashtags: []
})

const newProject = () => ({
    projectName: 'Proyek baru',
    yearCompleted: '',
    description: '',
    techStack: '',
    links: [],
    imageLink: '',
    alignLeft: false
})

const addExperience = () => draft.value.experiences.unshift(newExperience())
const removeExperience = (index) => draft.value.experiences.splice(index, 1)
const newOrganization = () => ({
    title: 'Pengalaman organisasi baru',
    organization: '',
    role: '',
    period: '',
    description: '',
    imageLink: 'images/bangkit.jpg',
    imageAlt: 'Gambar pengalaman organisasi'
})
const addOrganization = () => draft.value.organizationExperiences.unshift(newOrganization())
const removeOrganization = (index) => draft.value.organizationExperiences.splice(index, 1)
const newAchievement = () => ({
    title: 'Prestasi baru',
    issuer: '',
    year: '',
    description: '',
    imageLink: 'images/version_edtech_pic.png',
    imageAlt: 'Gambar prestasi'
})
const addAchievement = () => draft.value.achievements.unshift(newAchievement())
const removeAchievement = (index) => draft.value.achievements.splice(index, 1)
const addProject = () => draft.value.works.unshift(newProject())
const removeProject = (index) => draft.value.works.splice(index, 1)

const addTechnology = () => {
    const technology = newTechnology.value.trim()
    if (!technology) return
    if (!draft.value.about.techStack.some((item) => item.toLowerCase() === technology.toLowerCase())) {
        draft.value.about.techStack.push(technology)
    }
    newTechnology.value = ''
}
const removeTechnology = (index) => draft.value.about.techStack.splice(index, 1)

const getExperienceBullets = (experience) => (experience.content ?? []).flatMap((section) => section.bulletPoints ?? []).join('\n')
const setExperienceBullets = (experience, value) => {
    experience.content = [{ sectionHeader: '', bulletPoints: value.split('\n').filter((line) => line.trim()) }]
}
const getHashtags = (experience) => (experience.hashtags ?? []).join(', ')
const setHashtags = (experience, value) => {
    experience.hashtags = value.split(',').map((tag) => tag.trim()).filter(Boolean)
}
const addProjectLink = (project) => project.links.push({ label: '', type: 'external', url: '' })
const removeProjectLink = (project, index) => project.links.splice(index, 1)

const mergeDraft = (base, incoming) => {
    if (Array.isArray(base)) return Array.isArray(incoming) ? clone(incoming) : clone(base)
    if (base && typeof base === 'object') {
        const merged = clone(base)
        for (const [key, value] of Object.entries(incoming ?? {})) {
            merged[key] = key in base ? mergeDraft(base[key], value) : clone(value)
        }
        return merged
    }
    return incoming === undefined ? base : incoming
}

const exportContent = () => {
    const file = new Blob([JSON.stringify(draft.value, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'portfolio-content.json'
    anchor.click()
    URL.revokeObjectURL(url)
    setNotice('Cadangan JSON berhasil diunduh.')
}

const importContent = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
        const imported = JSON.parse(await file.text())
        if (!imported || typeof imported !== 'object' || Array.isArray(imported)) {
            throw new Error('File harus berisi object JSON.')
        }
        draft.value = mergeDraft(draft.value, imported)
        setNotice('File dimuat sebagai draft. Tekan Simpan untuk menerapkannya.')
    } catch (error) {
        setNotice(`Impor gagal: ${error.message}`, true)
    } finally {
        event.target.value = ''
    }
}

const resetContent = async () => {
    if (!window.confirm('Pulihkan semua konten ke pengaturan awal?')) return
    try {
        const response = await fetch('/__portfolio/reset', { method: 'POST' })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Gagal mereset file project.')
        restorePortfolio()
        draft.value = clone(portfolio)
        setNotice('Konten awal berhasil dipulihkan dan disimpan.')
    } catch (error) {
        setNotice(`Gagal memulihkan: ${error.message}`, true)
    }
}
</script>

<template>
    <main class="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <header class="sticky top-0 z-20 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-teal-800 dark:text-teal-300">Portfolio CMS</p>
                    <h1 class="mt-1 text-xl font-bold">Pengelolaan Konten</h1>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <button class="border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800" :disabled="!isDirty" @click="discardChanges">Batalkan</button>
                    <button class="bg-teal-800 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-40" :disabled="!isDirty" @click="saveChanges">Simpan</button>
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
                <p class="mt-5 hidden text-xs leading-5 text-slate-500 lg:block dark:text-slate-400">Perubahan diterapkan setelah tombol Simpan ditekan.</p>
            </aside>

            <section class="min-w-0 border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <p class="mb-6 text-sm" :class="noticeIsError ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400'" role="status">{{ isDirty ? 'Ada perubahan yang belum disimpan.' : notice }}</p>

                <div v-if="activeSection === 'profile'" class="space-y-5">
                    <div>
                        <h2 class="text-lg font-bold">Profil utama</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Identitas yang tampil di halaman depan dan tautan sosial.</p>
                    </div>
                    <label :class="labelClass">Nama<input v-model="draft.greeting.name" :class="fieldClass" /></label>
                    <label :class="labelClass">Kalimat pembuka<input v-model="draft.greeting.intro" :class="fieldClass" /></label>
                    <label :class="labelClass">Deskripsi<textarea v-model="draft.greeting.message" rows="4" :class="fieldClass" /></label>
                    <div class="grid gap-5 sm:grid-cols-2">
                        <label :class="labelClass">Lokasi<input v-model="draft.greeting.basedLocation" :class="fieldClass" /></label>
                        <label :class="labelClass">Foto profil (path di assets)<input v-model="draft.greeting.portraitLink" :class="fieldClass" /></label>
                    </div>
                    <label :class="labelClass">Tautan resume<input v-model="draft.greeting.resumeLink" :class="fieldClass" /></label>
                    <div class="grid gap-5 sm:grid-cols-2">
                        <label v-for="(url, network) in draft.socialMediaLinks" :key="network" :class="labelClass">{{ network }}<input v-model="draft.socialMediaLinks[network]" :class="fieldClass" /></label>
                    </div>
                </div>

                <div v-else-if="activeSection === 'about'" class="space-y-5">
                    <div>
                        <h2 class="text-lg font-bold">Tentang</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Pisahkan paragraf dengan satu baris kosong, dan teknologi dengan baris baru.</p>
                    </div>
                    <label :class="labelClass">Biografi<textarea v-model="biographyText" rows="9" :class="fieldClass" /></label>
                    <div class="space-y-3">
                        <label for="new-technology" :class="labelClass">Teknologi yang digunakan</label>
                        <div class="flex flex-col gap-2 sm:flex-row">
                            <input id="new-technology" v-model="newTechnology" :class="fieldClass" placeholder="Contoh: TypeScript" @keydown.enter.prevent="addTechnology" />
                            <button class="shrink-0 bg-teal-800 px-4 py-2 text-sm text-white hover:bg-teal-900" @click="addTechnology">Tambah teknologi</button>
                        </div>
                        <ul class="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-700 dark:border-slate-700">
                            <li v-for="(technology, index) in draft.about.techStack" :key="`${technology}-${index}`" class="flex items-center justify-between gap-3 py-2 text-sm">
                                <span>{{ technology }}</span>
                                <button class="text-rose-700 hover:underline dark:text-rose-300" :aria-label="`Hapus ${technology}`" @click="removeTechnology(index)">Hapus</button>
                            </li>
                        </ul>
                    </div>
                    <div class="grid gap-5 sm:grid-cols-3">
                        <label :class="labelClass">Foto 1<input v-model="draft.about.photo1Link" :class="fieldClass" /></label>
                        <label :class="labelClass">Foto 2<input v-model="draft.about.photo2Link" :class="fieldClass" /></label>
                        <label :class="labelClass">Foto 3<input v-model="draft.about.photo3Link" :class="fieldClass" /></label>
                    </div>
                </div>

                <div v-else-if="activeSection === 'experience'" class="space-y-5">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 class="text-lg font-bold">Pengalaman kerja</h2>
                            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Isi detail pengalaman, lalu tekan Simpan.</p>
                        </div>
                        <button class="bg-teal-800 px-3 py-2 text-sm text-white hover:bg-teal-900" @click="addExperience">Tambah pengalaman</button>
                    </div>
                    <article v-for="(experience, index) in draft.experiences" :key="index" class="border border-slate-200 p-4 dark:border-slate-700 sm:p-5">
                        <div class="mb-4 flex items-center justify-between gap-3">
                            <h3 class="font-semibold">Pengalaman {{ index + 1 }}</h3>
                            <button class="text-sm text-rose-700 hover:underline dark:text-rose-300" @click="removeExperience(index)">Hapus</button>
                        </div>
                        <div class="grid gap-4 sm:grid-cols-2">
                            <label :class="labelClass">Posisi<input v-model="experience.position" :class="fieldClass" /></label>
                            <label :class="labelClass">Periode<input v-model="experience.duration" :class="fieldClass" placeholder="Januari 2024 - Sekarang" /></label>
                            <label :class="labelClass">Perusahaan<input v-model="experience.company.name" :class="fieldClass" /></label>
                            <label :class="labelClass">URL perusahaan<input v-model="experience.company.link" :class="fieldClass" placeholder="https://..." /></label>
                        </div>
                        <label class="mt-4 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"><input v-model="experience.current" type="checkbox" class="h-4 w-4 accent-teal-800" /> Pekerjaan saat ini</label>
                        <label :class="labelClass" class="mt-4">Deskripsi, satu poin per baris<textarea :value="getExperienceBullets(experience)" rows="4" :class="fieldClass" @input="setExperienceBullets(experience, $event.target.value)" /></label>
                        <label :class="labelClass" class="mt-4">Keahlian, pisahkan dengan koma<input :value="getHashtags(experience)" :class="fieldClass" placeholder="Vue.js, JavaScript, CSS" @input="setHashtags(experience, $event.target.value)" /></label>
                    </article>
                    <p v-if="draft.experiences.length === 0" class="py-8 text-center text-sm text-slate-500">Belum ada pengalaman.</p>
                </div>

                <div v-else-if="activeSection === 'organizations'" class="space-y-5">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 class="text-lg font-bold">Pengalaman organisasi</h2>
                            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Kelola peran organisasi dan gambar yang tampil di landing page.</p>
                        </div>
                        <button class="bg-teal-800 px-3 py-2 text-sm text-white hover:bg-teal-900" @click="addOrganization">Tambah organisasi</button>
                    </div>
                    <article v-for="(item, index) in draft.organizationExperiences" :key="index" class="border border-slate-200 p-4 dark:border-slate-700 sm:p-5">
                        <div class="mb-4 flex items-center justify-between gap-3">
                            <h3 class="font-semibold">Organisasi {{ index + 1 }}</h3>
                            <button class="text-sm text-rose-700 hover:underline dark:text-rose-300" @click="removeOrganization(index)">Hapus</button>
                        </div>
                        <div class="grid gap-4 sm:grid-cols-2">
                            <label :class="labelClass">Judul<input v-model="item.title" :class="fieldClass" /></label>
                            <label :class="labelClass">Nama organisasi<input v-model="item.organization" :class="fieldClass" /></label>
                            <label :class="labelClass">Peran<input v-model="item.role" :class="fieldClass" /></label>
                            <label :class="labelClass">Periode<input v-model="item.period" :class="fieldClass" placeholder="2024 - 2025" /></label>
                            <label :class="labelClass">Gambar (path di assets)<input v-model="item.imageLink" :class="fieldClass" placeholder="images/organization.jpg" /></label>
                            <label :class="labelClass">Teks alternatif gambar<input v-model="item.imageAlt" :class="fieldClass" /></label>
                        </div>
                        <label :class="labelClass" class="mt-4">Deskripsi<textarea v-model="item.description" rows="3" :class="fieldClass" /></label>
                    </article>
                    <p v-if="draft.organizationExperiences.length === 0" class="py-8 text-center text-sm text-slate-500">Belum ada pengalaman organisasi.</p>
                </div>

                <div v-else-if="activeSection === 'achievements'" class="space-y-5">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 class="text-lg font-bold">Prestasi</h2>
                            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Kelola pencapaian dan gambar yang tampil di landing page.</p>
                        </div>
                        <button class="bg-teal-800 px-3 py-2 text-sm text-white hover:bg-teal-900" @click="addAchievement">Tambah prestasi</button>
                    </div>
                    <article v-for="(item, index) in draft.achievements" :key="index" class="border border-slate-200 p-4 dark:border-slate-700 sm:p-5">
                        <div class="mb-4 flex items-center justify-between gap-3">
                            <h3 class="font-semibold">Prestasi {{ index + 1 }}</h3>
                            <button class="text-sm text-rose-700 hover:underline dark:text-rose-300" @click="removeAchievement(index)">Hapus</button>
                        </div>
                        <div class="grid gap-4 sm:grid-cols-2">
                            <label :class="labelClass">Nama prestasi<input v-model="item.title" :class="fieldClass" /></label>
                            <label :class="labelClass">Penyelenggara<input v-model="item.issuer" :class="fieldClass" /></label>
                            <label :class="labelClass">Tahun<input v-model="item.year" :class="fieldClass" /></label>
                            <label :class="labelClass">Gambar (path di assets)<input v-model="item.imageLink" :class="fieldClass" placeholder="images/achievement.png" /></label>
                            <label :class="labelClass">Teks alternatif gambar<input v-model="item.imageAlt" :class="fieldClass" /></label>
                        </div>
                        <label :class="labelClass" class="mt-4">Deskripsi<textarea v-model="item.description" rows="3" :class="fieldClass" /></label>
                    </article>
                    <p v-if="draft.achievements.length === 0" class="py-8 text-center text-sm text-slate-500">Belum ada prestasi.</p>
                </div>

                <div v-else-if="activeSection === 'projects'" class="space-y-5">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 class="text-lg font-bold">Proyek</h2>
                            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Kelola detail proyek dan tautannya, lalu tekan Simpan.</p>
                        </div>
                        <button class="bg-teal-800 px-3 py-2 text-sm text-white hover:bg-teal-900" @click="addProject">Tambah proyek</button>
                    </div>
                    <label :class="labelClass">Tautan arsip<input v-model="draft.archiveLink" :class="fieldClass" /></label>
                    <article v-for="(project, index) in draft.works" :key="index" class="border border-slate-200 p-4 dark:border-slate-700 sm:p-5">
                        <div class="mb-4 flex items-center justify-between gap-3">
                            <h3 class="font-semibold">Proyek {{ index + 1 }}</h3>
                            <button class="text-sm text-rose-700 hover:underline dark:text-rose-300" @click="removeProject(index)">Hapus</button>
                        </div>
                        <div class="grid gap-4 sm:grid-cols-2">
                            <label :class="labelClass">Nama proyek<input v-model="project.projectName" :class="fieldClass" /></label>
                            <label :class="labelClass">Tahun<input v-model="project.yearCompleted" :class="fieldClass" /></label>
                        </div>
                        <label :class="labelClass" class="mt-4">Deskripsi<textarea v-model="project.description" rows="4" :class="fieldClass" /></label>
                        <div class="mt-4 grid gap-4 sm:grid-cols-2">
                            <label :class="labelClass">Teknologi<input v-model="project.techStack" :class="fieldClass" placeholder="Vue.js, Tailwind CSS" /></label>
                            <label :class="labelClass">Gambar (path di assets)<input v-model="project.imageLink" :class="fieldClass" placeholder="images/project.png" /></label>
                        </div>
                        <label class="mt-4 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"><input v-model="project.alignLeft" type="checkbox" class="h-4 w-4 accent-teal-800" /> Letakkan teks di kiri</label>
                        <div class="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700">
                            <div class="mb-3 flex items-center justify-between gap-3">
                                <h4 class="text-sm font-semibold">Tautan proyek</h4>
                                <button class="text-sm text-teal-800 hover:underline dark:text-teal-300" @click="addProjectLink(project)">Tambah tautan</button>
                            </div>
                            <div v-for="(link, linkIndex) in project.links" :key="linkIndex" class="mb-3 grid gap-3 sm:grid-cols-[1fr_150px_1.5fr_auto] sm:items-end">
                                <label :class="labelClass">Label<input v-model="link.label" :class="fieldClass" placeholder="GitHub" /></label>
                                <label :class="labelClass">Jenis<select v-model="link.type" :class="fieldClass"><option value="git">GitHub</option><option value="external">Eksternal</option></select></label>
                                <label :class="labelClass">URL<input v-model="link.url" :class="fieldClass" placeholder="https://..." /></label>
                                <button class="pb-2 text-sm text-rose-700 hover:underline dark:text-rose-300" @click="removeProjectLink(project, linkIndex)">Hapus</button>
                            </div>
                            <p v-if="project.links.length === 0" class="text-sm text-slate-500">Belum ada tautan proyek.</p>
                        </div>
                    </article>
                    <p v-if="draft.works.length === 0" class="py-8 text-center text-sm text-slate-500">Belum ada proyek.</p>
                </div>

                <div v-else-if="activeSection === 'navigation'" class="space-y-5">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 class="text-lg font-bold">Navigasi</h2>
                            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Tambah, ubah, atau hapus tautan di navbar desktop dan mobile.</p>
                        </div>
                        <button class="border border-teal-800 px-3 py-2 text-sm text-teal-900 hover:bg-teal-50 dark:text-teal-200 dark:hover:bg-slate-800" @click="addNavigationItem">Tambah tautan</button>
                    </div>
                    <div v-for="(item, index) in draft.navigation" :key="index" class="grid gap-3 border-t border-slate-200 py-4 dark:border-slate-800 sm:grid-cols-[1fr_150px_1.5fr_auto] sm:items-end">
                        <label :class="labelClass">Label<input v-model="item.label" :class="fieldClass" /></label>
                        <label :class="labelClass">Jenis<select v-model="item.type" :class="fieldClass"><option value="route">Halaman</option><option value="url">URL eksternal</option><option value="resume">Resume</option></select></label>
                        <label v-if="item.type !== 'resume'" :class="labelClass">{{ item.type === 'route' ? 'Path' : 'URL' }}<input v-model="item.to" :class="fieldClass" :placeholder="item.type === 'route' ? '/apps' : 'https://...'" /></label>
                        <p v-else class="pb-2 text-xs text-slate-500">Menggunakan tautan resume pada bagian Profil.</p>
                        <button class="border border-rose-300 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950" @click="draft.navigation.splice(index, 1)">Hapus</button>
                    </div>
                </div>

                <div v-else class="space-y-5">
                    <div>
                        <h2 class="text-lg font-bold">Kontak</h2>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Atur pesan dan alamat yang ditampilkan pada bagian kontak.</p>
                    </div>
                    <label :class="labelClass">Judul<input v-model="draft.contact.externalLink.shortTitle" :class="fieldClass" /></label>
                    <label :class="labelClass">Pesan kontak<textarea v-model="contactNotesText" rows="4" :class="fieldClass" /></label>
                    <div class="grid gap-5 sm:grid-cols-2">
                        <label :class="labelClass">Email<input v-model="draft.contact.externalLink.link.email" :class="fieldClass" /></label>
                        <label :class="labelClass">Tautan alternatif<input v-model="draft.contact.externalLink.link.other" :class="fieldClass" /></label>
                    </div>
                    <label :class="labelClass">Pesan waktu respons<input v-model="draft.contact.externalLink.responseTimeMessage" :class="fieldClass" /></label>
                    <label :class="labelClass">URL embed formulir (opsional)<input v-model="draft.contact.formEmbedLink" :class="fieldClass" /></label>
                </div>
            </section>
        </div>
    </main>
</template>