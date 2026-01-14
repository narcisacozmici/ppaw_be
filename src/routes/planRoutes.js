import express from 'express'
import {
  checkConversionLimitController,
  getPlanController,
  getPlansController,
  upgradePlanController,
} from '../controllers/planController.js'

const router = express.Router()

/**
 * @route   GET /api/plans
 * @desc    Obține toate planurile disponibile
 * @access  Public
 */
router.get('/', getPlansController)

/**
 * @route   GET /api/plans/:id
 * @desc    Obține un plan după ID
 * @access  Public
 */
router.get('/:id', getPlanController)

/**
 * @route   POST /api/plans/upgrade
 * @desc    Actualizează planul unui utilizator (simulare plată)
 * @access  Public (poate fi făcut private)
 */
router.post('/upgrade', upgradePlanController)

/**
 * @route   GET /api/plans/check-limit/:userId
 * @desc    Verifică dacă utilizatorul poate face o conversie
 * @access  Public (poate fi făcut private)
 */
router.get('/check-limit/:userId', checkConversionLimitController)

export default router
