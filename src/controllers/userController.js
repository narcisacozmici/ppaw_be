import { getUserById, updateLastLogin, upsertUser } from '../services/userService.js'

/**
 * Sincronizează datele utilizatorului din Clerk cu baza de date
 * Endpoint apelat când utilizatorul se autentifică sau când se actualizează profilul
 */
export const syncUserController = async (req, res, next) => {
  try {
    const { id, email, firstName, lastName, imageUrl } = req.body

    if (!id || !email) {
      return res.status(400).json({
        success: false,
        message: 'ID și email sunt obligatorii',
      })
    }

    // Sincronizează utilizatorul
    const user = await upsertUser({
      id,
      email,
      firstName,
      lastName,
      imageUrl,
    })

    res.status(200).json({
      success: true,
      data: user,
      message: 'Utilizator sincronizat cu succes',
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Obține informațiile unui utilizator după ID
 */
export const getUserController = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID utilizator lipsește',
      })
    }

    const user = await getUserById(id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilizator negăsit',
      })
    }

    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Actualizează data ultimei autentificări
 */
export const updateLastLoginController = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID utilizator lipsește',
      })
    }

    const user = await updateLastLogin(id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilizator negăsit',
      })
    }

    res.status(200).json({
      success: true,
      data: user,
      message: 'Ultima autentificare actualizată',
    })
  } catch (error) {
    next(error)
  }
}
