import { getConversionById, getConversionsByUser } from '../services/conversionService.js'

/**
 * Afișează pagina principală de conversie
 */
export const converterPageController = (req, res) => {
  res.render('converter', {
    message: req.query.message ? {
      type: req.query.messageType || 'info',
      text: decodeURIComponent(req.query.message),
    } : null,
    conversions: null,
    conversion: null,
  })
}

/**
 * Afișează lista de conversii
 */
export const conversionsListPageController = async (req, res, next) => {
  try {
    const userId = req.query.userId

    if (!userId) {
      return res.render('conversions-list', {
        userId: null,
        conversions: [],
        message: req.query.message ? {
          type: req.query.messageType || 'info',
          text: decodeURIComponent(req.query.message),
        } : null,
      })
    }

    const conversions = await getConversionsByUser(userId, 100, 0)

    res.render('conversions-list', {
      userId,
      conversions,
      message: req.query.message ? {
        type: req.query.messageType || 'info',
        text: decodeURIComponent(req.query.message),
      } : null,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Obține o conversie după ID (pentru form GET)
 */
export const getConversionByIdController = async (req, res, next) => {
  try {
    const { id } = req.query

    if (!id) {
      return res.redirect('/converter?message=ID-ul conversiei este obligatoriu&messageType=error')
    }

    const conversionId = parseInt(id)

    if (isNaN(conversionId)) {
      return res.redirect('/converter?message=ID-ul conversiei trebuie să fie un număr&messageType=error')
    }

    const conversion = await getConversionById(conversionId)

    if (!conversion) {
      return res.redirect('/converter?message=Conversie negăsită&messageType=error')
    }

    res.render('converter', {
      message: {
        type: 'success',
        text: 'Conversie găsită cu succes!',
      },
      conversions: null,
      conversion,
    })
  } catch (error) {
    next(error)
  }
}
