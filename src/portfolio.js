import { reactive, watch } from 'vue'
import savedPortfolio from './portfolio-overrides.js'

// --- 🎨 Site Styling ---

// Colors (recommendation: choose a color suitable for dark and light modes)
// Should be inputted as a hex value. Use https://g.co/kgs/XCcs7T for choosing colors with hex.
const colors = {
    buttonColor: "#4305ba",
    LinkHighlightColor: "#4305ba"
}

// Transitions
const transitions = {
    active: true, // activate for all sections
    onlyLanding: false, // activate only for initial load of landing page
    showOnce: true, // transition only once
    thresholdOption: 0.2 // indicates at what percentage of the sections visibility the transition should start
}

// Splash Screen
const splashScreen = true // recommended: for best behavior after refresh

// --- 👋 Greeting Section ---
const greeting = {
    intro: "Halo 👋, Ayo kenalan. Nama saya",
    name: "Mochammad Farhan Fansuri",
    // og: "I'm a computer science senior with hefty experience in app development. Previously worked as a web developer at my university, where I built tools to support both students and educators. Currently, I'm developing an educational AI tool aimed at redefining how college students interact with AI.",
    message: "Saya adalah seorang fresh graduate lulusan prodi Informatika. Saya memiliki beberapa minat di bidang IT. Saya memiliki minat di bidan Web development, AI, dan Cybersecurity yang didukung melalui beberapa project",
    basedLocation: "Malang, Indonesia",
    resumeLink: "https://drive.google.com/file/d/1X-KAtsIX3cee9j7TG54rmsE5Ue1oAcOB/view?usp=sharing", // recommended: google drive file share link (change to "anyone on the internet can view")
    logo: {
        link: "images/logo.png", // use relative path from  parent directory -> ex: images/image.ext
        custom: false // takes precedence over image logo and allows for custom HTML logo (./components/Navbar.vue)
    },
    portraitLink: 'images/profile.jpeg'
}

const socialMediaLinks = {
    github: "https://github.com/FarhanFansuri2002",
    linkedin: "https://www.linkedin.com/in/farhanfansuri2002",
    medium: "http://medium.com/@farhanfansuri2023",
} // to add any additional social media links check out the README.md or src/icons.js file

// --- 😎 About Section ---
const about = {
    autobiography: [
        "Lulusan Teknik Informatika dengan pengalaman langsung dalam beberapa proyek pengembangan perangkat lunak. Berpengalaman dalam memimpin tim kecil dan meraih penghargaan dalam kompetisi IT. Memiliki kemampuan analitis dan pemecahan masalah yang kuat, serta mampu beradaptasi dengan cepat terhadap teknologi baru. Saya yakin bahwa latar belakang dan pengalaman saya akan memungkinkan saya untuk berkontribusi secara efektif.",
        "Saat ini saya tengah memperdalam pemahaman saya soal AI dan Cybersecurity."
    ], // Separated items are paragraphs
    techStack: [
        "JavaScript",
        "React",
        "Next.js",
        "Node.js",
        "Vue.js",
        "Python",
        "Golang",
        "MySQL",
        "MongoDB",
    ],
    photo1Link: "images/photo2.jpg",
    photo2Link: "images/portrait2.jpeg",
    photo3Link: "images/portrait3.jpeg"
}

// --- 🛡️ Experience Section ---
const experiences = [
    {
        position: "Fullstack Web Developer",
        current: true,
        company: {
            name: "PT SCHOOLTECH INDONESIA",
            link: "https://www.schooltechindonesia.com/"
        },
        duration: "November 2025 - Now",
        content: [
            {
                sectionHeader: "",
                bulletPoints: [
                    "Saya bertanggung jawab untuk mengembangkan dan memelihara aplikasi web full-stack menggunakan framework Vue.js untuk frontend dan Golang dengan framework Gin untuk backend.",
                ]
            }
        ],
        hashtags: [
            "Golang",
            "Vue.js",
            "HTML",
            "CSS",
            "Javascript",
            "HTML",
            "CSS",
            "Primeflex",
            "PrimeVue"
        ]
    },
    {
        position: "Fullstack Web Developer Intern",
        company: {
            name: "Qwords",
            link: "https://ibm-zcouncil.com/venues/ibm-office-austin-tx/"
        },
        duration: "Desember 2023 - Januari 2024",
        content: [
            {
                sectionHeader: "",
                bulletPoints: [
                    "Saya bertanggung jawab untuk mengembangkan dan memelihara aplikasi web full-stack menggunakan framework Laravel untuk backend dan Bootstrap untuk frontend. Peran saya mencakup merancang dan mengimplementasikan antarmuka yang ramah pengguna.",
                ]
            }
        ],
        hashtags: [
            "PHP",
            "Laravel",
            "HTML",
            "CSS",
            "Javascript",
            "HTML",
            "CSS",
            "Sass",
            "Bootstrap"
        ]
    },
    
]

const organizationExperiences = [
    {
        title: "Pengalaman Organisasi 1",
        organization: "Nama organisasi dapat diganti",
        role: "Anggota",
        period: "2024 - 2025",
        description: "Deskripsi sementara. Ganti dengan peran, kegiatan, dan kontribusi organisasi yang sebenarnya.",
        imageLink: "images/bangkit.jpg",
        imageAlt: "Gambar placeholder pengalaman organisasi 1"
    },
    {
        title: "Pengalaman Organisasi 2",
        organization: "Nama komunitas dapat diganti",
        role: "Volunteer",
        period: "2023 - 2024",
        description: "Deskripsi sementara. Tambahkan kegiatan dan dampak yang ingin ditampilkan.",
        imageLink: "images/webdevportfolio_pic.png",
        imageAlt: "Gambar placeholder pengalaman organisasi 2"
    }
]

const achievements = [
    {
        title: "Prestasi 1",
        issuer: "Nama penghargaan atau kompetisi",
        year: "2025",
        description: "Deskripsi sementara untuk pencapaian. Ganti dengan detail penghargaan yang sebenarnya.",
        imageLink: "images/version_edtech_pic.png",
        imageAlt: "Gambar placeholder prestasi 1"
    },
    {
        title: "Prestasi 2",
        issuer: "Nama penyelenggara",
        year: "2024",
        description: "Deskripsi sementara untuk pencapaian kedua. Tambahkan konteks dan hasil yang diraih.",
        imageLink: "images/portfolio_pic.png",
        imageAlt: "Gambar placeholder prestasi 2"
    }
]

// --- 💻 Work Section ---
const works = [
    {
        projectName: "HartZorg : Cardiovascular AI App ",
        yearCompleted: "2025",
        description: "Cardiovascular AI APP project adalah project berbasis AI yang digunakan untuk mendeteksi apakah seseorang berpotensi memiliki penyakit kardiovascular. Aplikasi tesebut dilengkapi dengan chatbot yang bisa membantu menjawab pertanyaan seputar cardiovascular.",
        techStack: "Tensorflow, Python, Streamlit",
        links: [
            {
                
                label: "",
                type: "git",
                url: "https://github.com/FarhanFansuri/capstone-app-5-healthcare"
            },
              {
                label: "",
                type: "external",
                url: "https://www.canva.com/design/DAGHGZxXinU/kKKZ_XRcWH5aZ4QDzvPEvg/edit?utm_content=DAGHGZxXinU&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton"
            }
        ],
        imageLink: "images/app.png",
        alignLeft: false
    },
    {
        projectName: "Mental Guardian Project",
        yearCompleted: "2024",
        description: "Mental Guardian adalah aplikasi android berbasis AI yang bertujuan untuk membantu pengguna dalam menjaga kesehatan mental mereka. Aplikasi ini menyediakan fitur seperti chatbot untuk dukungan emosional, pelacakan suasana hati, dan sumber daya kesehatan mental.",
        techStack: "Docker, Google Cloud, Python, Tensorflow, Flask, Android",
        links: [
            {
                label: "",
                type: "git",
                url: "https://github.com/MentalGuardians"
            },
              {
                label: "",
                type: "external",
                url: "https://www.canva.com/design/DAF5WzIMpec/GSrObcV_piVciX7sMbBv0g/edit?utm_content=DAF5WzIMpec&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton"
            }
        ],
        imageLink: "images/mental.png",
        alignLeft: true
    },
    {
        projectName: "Aplikasi Restauran Berbasis Web",
        yearCompleted: "2022",
        description: "Aplikasi web untuk manajemen restoran yang mencakup fitur seperti pemesanan makanan, manajemen menu, dan sistem pembayaran online. Aplikasi ini dirancang untuk meningkatkan efisiensi operasional restoran dan memberikan pengalaman pengguna yang lebih baik.",
        techStack: "Angular, TypeScript, Bootstrap, Node.js, Express.js, MongoDB",
        links: [
            {
                label: "",
                type: "git",
                url: "https://github.com/FarhanFansuri/Project-ZettaMiniProject"
            }
        ],
        imageLink: "images/restaurant_jawa.jpg",
        alignLeft: false
    },
    // {
    //     projectName: "TrackYourSubs IOS App",
    //     yearCompleted: "2022",
    //     description: "An IOS app to track you subscriptions and expenses, all the while presenting in a clean and professional look with a load of features. Some of the more evident features are: Budgeting (monthly / yearly option available), Current monthly & yearly total expense at a glance, Custom suggestions to meet budget, Organize (Categorization & Importance) and filter through subscriptions, Reminders via scheduled notifications, Stats page: pie chart visual, bar chart visual, and streak indicator.",
    //     techStack: "Swift, SwiftUI",
    //     links: [
    //         {
    //             label: "",
    //             type: "git",
    //             url: "https://github.com/mimaishel/TrackYourSubsDemo/"
    //         },
    //         {
    //             label: "",
    //             type: "external",
    //             url: "https://youtu.be/KsTx-F70OOk"
    //         }
    //     ],
    //     imageLink: "images/tracksubs_pic.png",
    //     alignLeft: false
    // },
    // {
    //     projectName: "Personal Portfolio App",
    //     yearCompleted: "2021",
    //     description: "Built a dynamic, live-editable personal portfolio website with an admin dashboard for real-time updates. Developed using Django (Python) for the backend, and HTML, CSS, and JavaScript for the frontend, following the MVC architecture, which enhanced my full-stack development skills.",
    //     techStack: "Django, Python, HTML, CSS, Bootstrap4, JS",
    //     links: [
    //         {
    //             label: "",
    //             type: "external",
    //             url: "https://site--maximshelepov--6tkhqqjrq9c5.code.run"
    //         }
    //     ],
    //     imageLink: "images/portfolio_pic.png",
    //     alignLeft: true
    // },
    // {
    //     projectName: "Sudoku Game & Solver",
    //     yearCompleted: "2021",
    //     description: "Built a Sudoku game UI incorporating the Java Swing library. Randomly generates a Sudoku puzzle and solves itself using the backtracking algorithm written in Java..",
    //     techStack: "Java",
    //     links: [
    //         {
    //             label: "",
    //             type: "git",
    //             url: "https://github.com/mimaishel/sudokusolver"
    //         },
    //         {
    //             label: "",
    //             type: "external",
    //             url: "https://youtu.be/lXOjOrjf5hU"
    //         }
    //     ],
    //     imageLink: "images/sudoku_pic.png",
    //     alignLeft: false
    // },
    // {
    //     projectName: "Trivia Quiz",
    //     yearCompleted: "2020",
    //     description: "Interested in taking a fun and interactive pop quiz? Using the HTML, CSS3, JavaScript, and jQuery I created a quiz that can be taken on numerous topics of your choice and gives instant feedback. The entire project is built mostly on JavaScript and all the functionality and events are controlled through functions such as ReadDisplay and Validate. The HTML portion of the online quiz only serves as the skeleton and template for elements that will be created via JS.",
    //     techStack: "JS, HTML, CSS",
    //     links: [
    //         {
    //             label: "",
    //             type: "git",
    //             url: "https://github.com/mimaishel/JS-API-Quiz"
    //         },
    //         {
    //             label: "",
    //             type: "external",
    //             url: "https://codepen.io/Max_the_coder/pen/yLXZOYL" //https://codepen.io/Max_the_coder/pen/yLXZOYL
    //         }
    //     ],
    //     imageLink: "images/trivia_pic.png",
    //     alignLeft: true
    // },
    // {
    //     projectName: "Coronavirus Report",
    //     yearCompleted: "2020",
    //     description: "Created a program that displays up-to-date COVID-19 data and shows results in a graphical / visual representation. Coded with the Python programming language and libraries such as Matplotlib, Requests, and CSV.",
    //     techStack: "Python",
    //     links: [
    //         {
    //             label: "",
    //             type: "git",
    //             url: "https://youtu.be/gw5kb1QKVp0"
    //         },
    //         {
    //             label: "",
    //             type: "external",
    //             url: "https://github.com/mimaishel/Covid-Cases-Visual"
    //         }
    //     ],
    //     imageLink: "images/covid_pic.png",
    //     alignLeft: false
    // }
]

const archiveLink = "https://github.com/mimaishel?tab=repositories"

const navigation = [
    { label: "Home", to: "/#landing-page", type: "route" },
    { label: "Portfolio", to: "/apps", type: "route" },
    { label: "Resume", to: "", type: "resume" }
]

// --- 📭 Contact Section ---
// 2 Options available - Choose 1
const contact = {
    externalLink: {
        shortTitle: "Get in Touch",
        note: [
            "Reach out if you have any questions or want to collaborate on a project.",
        ], // paragraph breaks will be entered after each item,
        link: {
            email: "farhanfansuri2023@gmail.com", // email takes precedance
            other: "https://forms.gle/W3MswTKsPWMxEbn58"
        },
        responseTimeMessage: ""
    },
    formEmbedLink: "" // inclusion of this link will take precedance
}

const defaultPortfolio = {
    colors,
    transitions,
    splashScreen,
    greeting,
    socialMediaLinks,
    navigation,
    about,
    experiences,
    organizationExperiences,
    achievements,
    works,
    archiveLink,
    contact
}

export const PORTFOLIO_STORAGE_KEY = 'portfolio_content'

const mergeDefaults = (defaults, saved) => {
    if (Array.isArray(defaults)) {
        return JSON.parse(JSON.stringify(Array.isArray(saved) ? saved : defaults))
    }

    if (defaults && typeof defaults === 'object') {
        const merged = { ...defaults, ...(saved && typeof saved === 'object' ? saved : {}) }
        for (const key of Object.keys(defaults)) {
            if (defaults[key] && typeof defaults[key] === 'object') {
                merged[key] = mergeDefaults(defaults[key], saved?.[key])
            }
        }
        return merged
    }

    return saved === undefined ? defaults : saved
}

const loadPortfolio = () => {
	let browserSaved = null
    try {
        const saved = localStorage.getItem(PORTFOLIO_STORAGE_KEY)
        browserSaved = saved ? JSON.parse(saved) : null
    } catch {
        browserSaved = null
    }

	return mergeDefaults(mergeDefaults(defaultPortfolio, browserSaved), savedPortfolio)
}

const portfolio = reactive(loadPortfolio())

watch(portfolio, (value) => {
    try {
        localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(value))
    } catch (error) {
        console.error('Unable to save portfolio content locally.', error)
    }
}, { deep: true })

export const restorePortfolio = () => {
    Object.assign(portfolio, mergeDefaults(defaultPortfolio, null))
}

export const replacePortfolio = (content) => {
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
        throw new Error('The imported file must contain a JSON object.')
    }

    Object.assign(portfolio, mergeDefaults(defaultPortfolio, content))
}

export default portfolio
