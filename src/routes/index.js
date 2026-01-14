import express from 'express'
import conversionRoutes from './conversionRoutes.js'
import docsRoutes from './docsRoutes.js'
import planRoutes from './planRoutes.js'
import userRoutes from './userRoutes.js'

const router = express.Router()

// Health check endpoint
router.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  })
})

// API routes (toate rutele API trebuie să aibă prefix /api)
router.use('/api/conversions', conversionRoutes)
router.use('/api/users', userRoutes)
router.use('/api/plans', planRoutes)
router.use('/api/docs', docsRoutes)

// Rute pentru pagini PUG (fără prefix /api)
router.use('/', conversionRoutes)

export default router
