import express from 'express'
import {
  convertPdfToWordController,
  deleteConversionController,
  downloadConversionController,
  getConversionsController,
  previewConversionController,
  simulateConversionController,
} from '../controllers/conversionController.js'
import {
  conversionsListPageController,
  converterPageController,
  getConversionByIdController,
} from '../controllers/conversionViewController.js'
import { upload } from '../middleware/upload.js'

const router = express.Router()

// Pagini PUG (views)
router.get('/converter', converterPageController)
router.get('/converter/conversions', conversionsListPageController)
router.get('/converter/get', getConversionByIdController)

/**
 * @route   POST /api/conversions/pdf-to-word
 * @desc    Convertește un PDF în Word (suportă unul sau mai multe fișiere)
 * @access  Public (poate fi făcut private cu middleware de autentificare)
 */
router.post('/pdf-to-word', upload.array('File', 10), convertPdfToWordController)

/**
 * @route   POST /api/conversions/simulate
 * @desc    Simulează adăugarea unei conversii (fără conversie reală PDF to Word)
 * @access  Public (util pentru testare)
 */
router.post('/api/conversions/simulate', simulateConversionController)

/**
 * @route   GET /api/conversions
 * @desc    Obține istoricul conversiilor pentru utilizatorul curent
 * @access  Private (necesită autentificare)
 */
router.get('/api/conversions', getConversionsController)

/**
 * @route   GET /api/conversions/:id/preview
 * @desc    Servește un fișier convertit pentru preview
 * @access  Public (poate fi făcut private cu middleware de autentificare)
 */
router.get('/api/conversions/:id/preview', previewConversionController)

/**
 * @route   GET /api/conversions/:id/download
 * @desc    Descarcă un fișier convertit după ID
 * @access  Public (poate fi făcut private cu middleware de autentificare)
 */
router.get('/api/conversions/:id/download', downloadConversionController)

/**
 * @route   DELETE /api/conversions/:id
 * @desc    Șterge o conversie după ID (inclusiv fișierul de pe disk)
 * @access  Private (necesită autentificare)
 */
router.delete('/api/conversions/:id', deleteConversionController)

// Rute pentru ștergere din form PUG (POST cu userId)
router.post('/api/conversions/:id/delete', async (req, res, next) => {
  // Adaugă userId din body la headers pentru controller
  if (req.body.userId) {
    req.headers['x-user-id'] = req.body.userId
  }
  // Convert POST to DELETE
  req.method = 'DELETE'
  deleteConversionController(req, res, next)
})

export default router
