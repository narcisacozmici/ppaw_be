import pool from '../config/database.js'

/**
 * Creează sau actualizează un utilizator în baza de date
 * @param {Object} userData - Datele utilizatorului din Clerk
 * @param {string} userData.id - Clerk user ID
 * @param {string} userData.email - Email-ul utilizatorului
 * @param {string} userData.firstName - Prenumele
 * @param {string} userData.lastName - Numele
 * @param {string} userData.imageUrl - URL-ul imaginii de profil
 * @returns {Promise<Object>} - Utilizatorul salvat/actualizat
 */
export const upsertUser = async (userData) => {
  try {
    const { id, email, firstName, lastName, imageUrl } = userData

    const fullName = [firstName, lastName].filter(Boolean).join(' ') || null

    const query = `
      INSERT INTO users (
        id,
        email,
        first_name,
        last_name,
        full_name,
        image_url,
        plan_id,
        conversions_used,
        conversions_reset_at,
        updated_at,
        last_login_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, 1, 0, DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month', NOW(), NOW())
      ON CONFLICT (id)
      DO UPDATE SET
        email = EXCLUDED.email,
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        full_name = EXCLUDED.full_name,
        image_url = EXCLUDED.image_url,
        updated_at = NOW(),
        last_login_at = NOW()
      RETURNING *
    `

    const result = await pool.query(query, [
      id,
      email,
      firstName || null,
      lastName || null,
      fullName,
      imageUrl || null,
    ])

    console.log('✅ Utilizator sincronizat în DB:', result.rows[0].id)
    return result.rows[0]
  } catch (error) {
    console.error('Eroare la sincronizarea utilizatorului:', error)
    throw error
  }
}

/**
 * Obține un utilizator după ID
 * @param {string} userId - Clerk user ID
 * @returns {Promise<Object|null>} - Utilizatorul sau null dacă nu există
 */
export const getUserById = async (userId) => {
  try {
    const query = `
      SELECT * FROM users
      WHERE id = $1
    `

    const result = await pool.query(query, [userId])
    return result.rows[0] || null
  } catch (error) {
    console.error('Eroare la obținerea utilizatorului:', error)
    throw error
  }
}

/**
 * Obține un utilizator după email
 * @param {string} email - Email-ul utilizatorului
 * @returns {Promise<Object|null>} - Utilizatorul sau null dacă nu există
 */
export const getUserByEmail = async (email) => {
  try {
    const query = `
      SELECT * FROM users
      WHERE email = $1
    `

    const result = await pool.query(query, [email])
    return result.rows[0] || null
  } catch (error) {
    console.error('Eroare la obținerea utilizatorului:', error)
    throw error
  }
}

/**
 * Actualizează data ultimei autentificări
 * @param {string} userId - Clerk user ID
 */
export const updateLastLogin = async (userId) => {
  try {
    const query = `
      UPDATE users
      SET last_login_at = NOW(), updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `

    const result = await pool.query(query, [userId])
    return result.rows[0]
  } catch (error) {
    console.error('Eroare la actualizarea ultimei autentificări:', error)
    throw error
  }
}

/**
 * Obține toți utilizatorii (pentru admin)
 * @param {number} limit - Numărul maxim de rezultate
 * @param {number} offset - Offset pentru paginare
 * @returns {Promise<Array>} - Lista utilizatorilor
 */
export const getAllUsers = async (limit = 50, offset = 0) => {
  try {
    const query = `
      SELECT * FROM users
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `

    const result = await pool.query(query, [limit, offset])
    return result.rows
  } catch (error) {
    console.error('Eroare la obținerea utilizatorilor:', error)
    throw error
  }
}
