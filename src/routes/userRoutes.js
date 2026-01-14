import express from 'express'
import {
  getUserController,
  syncUserController,
  updateLastLoginController,
} from '../controllers/userController.js'

const router = express.Router()

/**
 * @route   POST /api/users/sync
 * @desc    Sincronizează datele utilizatorului din Clerk cu baza de date
 * @access  Public (poate fi făcut private cu middleware de autentificare)
 */
router.post('/sync', syncUserController)

/**
 * @route   GET /api/users/:id
 * @desc    Obține informațiile unui utilizator după ID
 * @access  Public (poate fi făcut private)
 */
router.get('/:id', getUserController)

/**
 * @route   PUT /api/users/:id/last-login
 * @desc    Actualizează data ultimei autentificări
 * @access  Public (poate fi făcut private)
 */
router.put('/:id/last-login', updateLastLoginController)

export default router
