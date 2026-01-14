import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import pool from './config/database.js'
import { errorHandler } from './middleware/errorHandler.js'
import { requestLogger } from './middleware/logger.js'
import routes from './routes/index.js'
import { ensureUploadsDir } from './services/fileStorageService.js'

// Load environment variables
dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// Configure PUG
app.set('view engine', 'pug')
app.set('views', path.join(__dirname, 'views'))

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(requestLogger)

// Routes
app.use('/api', routes)
app.use('/', routes) // Rute pentru pagini PUG

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Backend API pentru conversie PDF to Word',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      convert: '/api/conversions/pdf-to-word',
      conversions: '/api/conversions',
    },
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rută negăsită',
  })
})

// Error handler (trebuie să fie ultimul middleware)
app.use(errorHandler)

// Start server
const server = app.listen(PORT, async () => {
  console.log(`🚀 Backend server rulează pe http://localhost:${PORT}`)
  console.log(`📝 Asigură-te că ai CONVERTAPI_SECRET în .env`)

  // Creează folderul pentru uploads
  try {
    await ensureUploadsDir()
    console.log('✅ Folderul pentru fișiere convertite este pregătit')
  } catch (error) {
    console.warn('⚠️  Nu s-a putut crea folderul pentru uploads:', error.message)
  }

  // Test database connection
  try {
    await pool.query('SELECT NOW()')
    console.log('✅ Conexiunea cu baza de date este activă')
  } catch (error) {
    console.warn('⚠️  Nu s-a putut conecta la baza de date:', error.message)
    console.warn('⚠️  Serverul va continua să ruleze fără baza de date')
  }
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(async () => {
    console.log('HTTP server closed')
    await pool.end()
    console.log('Database pool closed')
    process.exit(0)
  })
})

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server')
  server.close(async () => {
    console.log('HTTP server closed')
    await pool.end()
    console.log('Database pool closed')
    process.exit(0)
  })
})

export default app
