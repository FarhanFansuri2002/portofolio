import { fileURLToPath, URL } from 'node:url'
import { writeFile } from 'node:fs/promises'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const portfolioOverridePath = fileURLToPath(new URL('./src/portfolio-overrides.js', import.meta.url))

const portfolioFilePlugin = {
	name: 'portfolio-file-save',
	configureServer(server) {
		server.middlewares.use((request, response, next) => {
			const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
			if (pathname !== '/__portfolio/save' && pathname !== '/__portfolio/reset') {
				return next()
			}

			const sendJson = (status, payload) => {
				response.statusCode = status
				response.setHeader('Content-Type', 'application/json')
				response.setHeader('Cache-Control', 'no-store')
				response.end(JSON.stringify(payload))
			}

			if (request.method !== 'POST') {
				return sendJson(405, { error: 'Method not allowed.' })
			}

			try {
				const origin = new URL(request.headers.origin)
				const isLocalOrigin = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
				if (!isLocalOrigin || origin.host !== request.headers.host) {
					return sendJson(403, { error: 'Requests must come from this local project.' })
				}
			} catch {
				return sendJson(403, { error: 'A valid same-origin request is required.' })
			}

			if (pathname === '/__portfolio/reset') {
				writeFile(portfolioOverridePath, 'export default {}\n', 'utf8')
					.then(() => sendJson(200, { ok: true }))
					.catch(() => sendJson(500, { error: 'Unable to reset the portfolio file.' }))
				return
			}

			const chunks = []
			let size = 0
			let tooLarge = false
			request.on('data', (chunk) => {
				size += chunk.length
				if (size > 1024 * 1024) {
					tooLarge = true
					return sendJson(413, { error: 'Portfolio content exceeds the 1 MB limit.' })
				}
				chunks.push(chunk)
			})

			request.on('end', async () => {
				if (tooLarge) return
				try {
					const content = JSON.parse(Buffer.concat(chunks).toString('utf8'))
					if (!content || Array.isArray(content) || typeof content !== 'object' ||
						!content.greeting || !Array.isArray(content.navigation) ||
						!Array.isArray(content.experiences) || !Array.isArray(content.works)) {
						return sendJson(400, { error: 'Portfolio content has an invalid structure.' })
					}

					const source = `export default ${JSON.stringify(content, null, 2)}\n`
					await writeFile(portfolioOverridePath, source, 'utf8')
					sendJson(200, { ok: true, file: 'src/portfolio-overrides.js' })
				} catch {
					sendJson(400, { error: 'Invalid JSON or unable to write the portfolio file.' })
				}
			})
		})
	}
}

// https://vitejs.dev/config/
export default defineConfig({
	base: '/', // base set to root to support custom domain.
	plugins: [vue(), portfolioFilePlugin],
	resolve: {
		alias: {
		'@': fileURLToPath(new URL('./src', import.meta.url))
		}
	}
})
