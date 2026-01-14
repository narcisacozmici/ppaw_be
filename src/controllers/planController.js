import {
  canUserConvert,
  getAllPlans,
  getPlanById,
  updateUserPlan,
} from '../services/planService.js'

/**
 * Obține toate planurile disponibile
 */
export const getPlansController = async (req, res, next) => {
  try {
    const plans = await getAllPlans()

    res.status(200).json({
      success: true,
      data: plans,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Obține un plan după ID
 */
export const getPlanController = async (req, res, next) => {
  try {
    const { id } = req.params
    const planId = parseInt(id)

    if (!planId || isNaN(planId)) {
      return res.status(400).json({
        success: false,
        message: 'ID plan invalid',
      })
    }

    const plan = await getPlanById(planId)

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan negăsit',
      })
    }

    res.status(200).json({
      success: true,
      data: plan,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Actualizează planul unui utilizator (simulare plată)
 */
export const upgradePlanController = async (req, res, next) => {
  try {
    const { userId, planId } = req.body

    if (!userId || !planId) {
      return res.status(400).json({
        success: false,
        message: 'userId și planId sunt obligatorii',
      })
    }

    // Simulare plată - în producție ar trebui să validezi plata reală
    // Aici presupunem că plata a fost cu succes
    const updatedUser = await updateUserPlan(userId, planId)

    res.status(200).json({
      success: true,
      data: updatedUser,
      message: 'Plan actualizat cu succes (plată simulată)',
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Verifică dacă utilizatorul poate face o conversie
 */
export const checkConversionLimitController = async (req, res, next) => {
  try {
    const { userId } = req.params

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId lipsește',
      })
    }

    const result = await canUserConvert(userId)

    res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    next(error)
  }
}
