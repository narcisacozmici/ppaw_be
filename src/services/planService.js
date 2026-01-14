import pool from '../config/database.js'

/**
 * Obține toate planurile disponibile
 * @returns {Promise<Array>} - Lista planurilor
 */
export const getAllPlans = async () => {
  try {
    const query = `
      SELECT * FROM plans
      ORDER BY price ASC
    `

    const result = await pool.query(query)
    return result.rows
  } catch (error) {
    console.error('Eroare la obținerea planurilor:', error)
    throw error
  }
}

/**
 * Obține un plan după ID
 * @param {number} planId - ID-ul planului
 * @returns {Promise<Object|null>} - Planul sau null
 */
export const getPlanById = async (planId) => {
  try {
    const query = `
      SELECT * FROM plans
      WHERE id = $1
    `

    const result = await pool.query(query, [planId])
    return result.rows[0] || null
  } catch (error) {
    console.error('Eroare la obținerea planului:', error)
    throw error
  }
}

/**
 * Obține un plan după nume
 * @param {string} planName - Numele planului (basic, pro, premium)
 * @returns {Promise<Object|null>} - Planul sau null
 */
export const getPlanByName = async (planName) => {
  try {
    const query = `
      SELECT * FROM plans
      WHERE name = $1
    `

    const result = await pool.query(query, [planName])
    return result.rows[0] || null
  } catch (error) {
    console.error('Eroare la obținerea planului:', error)
    throw error
  }
}

/**
 * Actualizează planul unui utilizator
 * @param {string} userId - ID-ul utilizatorului
 * @param {number} planId - ID-ul noului plan
 * @returns {Promise<Object>} - Utilizatorul actualizat
 */
export const updateUserPlan = async (userId, planId) => {
  try {
    // Verifică dacă planul există
    const plan = await getPlanById(planId)
    if (!plan) {
      throw new Error('Plan negăsit')
    }

    // Actualizează planul utilizatorului și resetează contorul de conversii
    const query = `
      UPDATE users
      SET
        plan_id = $1,
        conversions_used = 0,
        conversions_reset_at = DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month',
        updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `

    const result = await pool.query(query, [planId, userId])

    if (result.rows.length === 0) {
      throw new Error('Utilizator negăsit')
    }

    console.log(`✅ Plan actualizat pentru utilizator ${userId}: ${plan.display_name}`)
    return result.rows[0]
  } catch (error) {
    console.error('Eroare la actualizarea planului:', error)
    throw error
  }
}

/**
 * Verifică dacă utilizatorul poate face o conversie
 * @param {string} userId - ID-ul utilizatorului
 * @returns {Promise<{canConvert: boolean, reason?: string, plan: Object, conversionsUsed: number, maxConversions: number|null}>}
 */
export const canUserConvert = async (userId) => {
  try {
    const query = `
      SELECT
        u.id,
        u.conversions_used,
        u.conversions_reset_at,
        p.id as plan_id,
        p.name as plan_name,
        p.display_name as plan_display_name,
        p.max_conversions
      FROM users u
      JOIN plans p ON u.plan_id = p.id
      WHERE u.id = $1
    `

    const result = await pool.query(query, [userId])

    if (result.rows.length === 0) {
      return {
        canConvert: false,
        reason: 'Utilizator negăsit',
      }
    }

    const user = result.rows[0]

    // Verifică dacă trebuie să reseteze contorul (luna nouă)
    const resetAt = new Date(user.conversions_reset_at)
    const now = new Date()

    if (now >= resetAt) {
      // Resetează contorul pentru luna nouă
      await pool.query(
        `UPDATE users
         SET conversions_used = 0,
             conversions_reset_at = DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
         WHERE id = $1`,
        [userId]
      )
      user.conversions_used = 0
    }

    // Verifică limita
    if (user.max_conversions === null) {
      // Plan premium - nelimitat
      return {
        canConvert: true,
        plan: {
          id: user.plan_id,
          name: user.plan_name,
          displayName: user.plan_display_name,
        },
        conversionsUsed: user.conversions_used,
        maxConversions: null,
      }
    }

    if (user.conversions_used >= user.max_conversions) {
      return {
        canConvert: false,
        reason: `Ai atins limita de ${user.max_conversions} conversii pentru planul ${user.plan_display_name}. Upgrade la un plan superior pentru mai multe conversii.`,
        plan: {
          id: user.plan_id,
          name: user.plan_name,
          displayName: user.plan_display_name,
        },
        conversionsUsed: user.conversions_used,
        maxConversions: user.max_conversions,
      }
    }

    return {
      canConvert: true,
      plan: {
        id: user.plan_id,
        name: user.plan_name,
        displayName: user.plan_display_name,
      },
      conversionsUsed: user.conversions_used,
      maxConversions: user.max_conversions,
    }
  } catch (error) {
    console.error('Eroare la verificarea limitelor:', error)
    throw error
  }
}

/**
 * Incrementează contorul de conversii pentru un utilizator
 * @param {string} userId - ID-ul utilizatorului
 */
export const incrementUserConversions = async (userId) => {
  try {
    const query = `
      UPDATE users
      SET conversions_used = conversions_used + 1,
          updated_at = NOW()
      WHERE id = $1
      RETURNING conversions_used
    `

    const result = await pool.query(query, [userId])
    return result.rows[0]?.conversions_used || 0
  } catch (error) {
    console.error('Eroare la incrementarea conversiilor:', error)
    throw error
  }
}
