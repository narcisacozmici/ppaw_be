import {
  deleteConversion,
  getConversionById,
  getConversionsByUser,
  processConversion,
  saveConversion
} from '../services/conversionService.js'
import { canUserConvert, incrementUserConversions } from '../services/planService.js'

/**
 * Convertește unul sau mai multe PDF-uri în Word
 */
export const convertPdfToWordController = async (req, res, next) => {
  try {
    // Suportă atât un singur fișier (req.file) cât și multiple (req.files)
    const files = req.files || (req.file ? [req.file] : [])

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Fișier(e) PDF lipsesc',
      })
    }

    // Obține userId din header (trimis din frontend)
    const userId = req.headers['x-user-id'] || req.user?.id || null

    console.log('📎 Fișiere primite:', {
      count: files.length,
      names: files.map((f) => f.originalname),
      userId: userId || 'null (fără utilizator)',
    })

    // Dacă avem un singur fișier, returnăm direct fișierul (compatibilitate cu codul vechi)
    if (files.length === 1) {
      const file = files[0]
      const { buffer, originalname, mimetype } = file

      // Verifică limita de conversii dacă există userId
      if (userId) {
        const limitCheck = await canUserConvert(userId)

        if (!limitCheck.canConvert) {
          // Dacă request-ul vine dintr-un form HTML, redirecționează
          if (req.headers['content-type']?.includes('multipart/form-data') && req.headers.referer) {
            return res.redirect(req.headers.referer + '?message=' + encodeURIComponent(limitCheck.reason || 'Ai atins limita de conversii') + '&messageType=error')
          }

          return res.status(403).json({
            success: false,
            message: limitCheck.reason || 'Ai atins limita de conversii pentru planul tău.',
            limitInfo: {
              conversionsUsed: limitCheck.conversionsUsed,
              maxConversions: limitCheck.maxConversions,
              plan: limitCheck.plan,
            },
          })
        }
      }

      // Procesăm conversia (salvează în DB și pe disk)
      const { conversion, wordBuffer } = await processConversion(
        buffer,
        originalname,
        mimetype,
        userId
      )

      // Incrementează contorul de conversii dacă există userId
      if (userId && conversion) {
        await incrementUserConversions(userId)
        console.log('📊 Contor conversii incrementat pentru utilizator:', userId)
      }

      // Dacă request-ul vine dintr-un form HTML, redirecționează cu mesaj de succes
      if (req.headers['content-type']?.includes('multipart/form-data') && req.headers.referer) {
        return res.redirect(req.headers.referer + '?message=' + encodeURIComponent('Conversie realizată cu succes! ID: ' + conversion.id) + '&messageType=success')
      }

      // Trimitem fișierul Word către client
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      )
      res.setHeader('Content-Disposition', `attachment; filename="converted.docx"`)

      // Dacă avem conversia salvată, returnăm și ID-ul pentru download ulterior
      if (conversion) {
        res.setHeader('X-Conversion-Id', conversion.id.toString())
      }

      return res.status(200).send(wordBuffer)
    }

    // Pentru multiple fișiere, procesăm fiecare și returnăm un JSON cu rezultate
    const results = []
    const errors = []

    for (const file of files) {
      try {
        const { buffer, originalname, mimetype } = file

        // Verifică limita de conversii pentru fiecare fișier dacă există userId
        if (userId) {
          const limitCheck = await canUserConvert(userId)

          if (!limitCheck.canConvert) {
            errors.push({
              filename: originalname,
              error: limitCheck.reason || 'Ai atins limita de conversii pentru planul tău.',
              limitInfo: {
                conversionsUsed: limitCheck.conversionsUsed,
                maxConversions: limitCheck.maxConversions,
                plan: limitCheck.plan,
              },
            })
            continue
          }
        }

        // Procesăm conversia (salvează în DB și pe disk)
        const { conversion, wordBuffer } = await processConversion(
          buffer,
          originalname,
          mimetype,
          userId
        )

        // Incrementează contorul de conversii dacă există userId
        if (userId && conversion) {
          await incrementUserConversions(userId)
        }

        results.push({
          filename: originalname,
          conversionId: conversion?.id || null,
          success: true,
          size: wordBuffer.length,
        })
      } catch (error) {
        console.error(`Eroare la conversia fișierului ${file.originalname}:`, error)
        errors.push({
          filename: file.originalname,
          error: error.message || 'Eroare la conversie',
        })
      }
    }

    // Returnăm rezultatele ca JSON
    return res.status(200).json({
      success: true,
      results,
      errors: errors.length > 0 ? errors : undefined,
      total: files.length,
      successful: results.length,
      failed: errors.length,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Descarcă un fișier convertit după ID
 */
export const downloadConversionController = async (req, res, next) => {
  try {
    const { id } = req.params
    const conversionId = parseInt(id)

    if (!conversionId || isNaN(conversionId)) {
      return res.status(400).json({
        success: false,
        message: 'ID conversie invalid',
      })
    }

    // Obține conversia din baza de date
    const conversion = await getConversionById(conversionId)

    if (!conversion) {
      return res.status(404).json({
        success: false,
        message: 'Conversie negăsită',
      })
    }

    if (conversion.status !== 'success' || !conversion.file_path) {
      return res.status(404).json({
        success: false,
        message: 'Fișierul convertit nu este disponibil',
      })
    }

    // TODO: Verifică dacă utilizatorul are dreptul să descarce acest fișier
    // const userId = req.user?.id
    // if (conversion.user_id && conversion.user_id !== userId) {
    //   return res.status(403).json({ success: false, message: 'Acces interzis' })
    // }

    // Citește fișierul de pe disk
    const { readConvertedFile } = await import('../services/fileStorageService.js')
    const fileBuffer = await readConvertedFile(conversion.file_path)

    // Trimite fișierul către client
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    )
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${conversion.converted_filename || 'converted.docx'}"`
    )

    res.status(200).send(fileBuffer)
  } catch (error) {
    next(error)
  }
}

/**
 * Servește un fișier convertit pentru preview (fără header de download)
 */
export const previewConversionController = async (req, res, next) => {
  try {
    const { id } = req.params
    const conversionId = parseInt(id)

    if (!conversionId || isNaN(conversionId)) {
      return res.status(400).json({
        success: false,
        message: 'ID conversie invalid',
      })
    }

    // Obține conversia din baza de date
    const conversion = await getConversionById(conversionId)

    if (!conversion) {
      return res.status(404).json({
        success: false,
        message: 'Conversie negăsită',
      })
    }

    if (conversion.status !== 'success' || !conversion.file_path) {
      return res.status(404).json({
        success: false,
        message: 'Fișierul convertit nu este disponibil',
      })
    }

    // Citește fișierul de pe disk
    const { readConvertedFile } = await import('../services/fileStorageService.js')
    const fileBuffer = await readConvertedFile(conversion.file_path)

    // Trimite fișierul pentru preview (fără attachment header)
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    )
    res.setHeader('Content-Disposition', `inline; filename="${conversion.converted_filename || 'converted.docx'}"`)
    res.setHeader('Access-Control-Allow-Origin', '*') // Permite accesul pentru preview

    res.status(200).send(fileBuffer)
  } catch (error) {
    next(error)
  }
}

/**
 * Obține istoricul conversiilor pentru utilizatorul curent
 */
export const getConversionsController = async (req, res, next) => {
  try {
    // Obține userId din header (trimis din frontend) sau din token JWT/sesiune
    const userId = req.headers['x-user-id'] || req.user?.id || null

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Utilizator neautentificat',
      })
    }

    const limit = parseInt(req.query.limit) || 100 // Mărim limita pentru a afișa toate conversiile
    const offset = parseInt(req.query.offset) || 0

    const conversions = await getConversionsByUser(userId, limit, offset)

    res.status(200).json({
      success: true,
      data: conversions,
      pagination: {
        limit,
        offset,
        count: conversions.length,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Simulează adăugarea unei conversii (fără conversie reală PDF to Word)
 * Util pentru testare și dezvoltare
 */
export const simulateConversionController = async (req, res, next) => {
  try {
    const { originalFilename, fileSize, userId } = req.body

    // Validare
    if (!originalFilename) {
      return res.status(400).json({
        success: false,
        message: 'originalFilename este obligatoriu',
      })
    }

    // Obține userId din body sau header
    const finalUserId = userId || req.headers['x-user-id'] || req.user?.id || null

    // Verifică limita de conversii dacă există userId
    if (finalUserId) {
      const limitCheck = await canUserConvert(finalUserId)

      if (!limitCheck.canConvert) {
        return res.status(403).json({
          success: false,
          message: limitCheck.reason || 'Ai atins limita de conversii pentru planul tău.',
          limitInfo: {
            conversionsUsed: limitCheck.conversionsUsed,
            maxConversions: limitCheck.maxConversions,
            plan: limitCheck.plan,
          },
        })
      }
    }

    // Dimensiunea fișierului (default 100KB dacă nu este specificată)
    const finalFileSize = fileSize || 102400

    // Generează numele fișierului convertit
    const convertedFilename = originalFilename.replace(/\.pdf$/i, '.docx')

    // Creează conversia în baza de date cu status 'success' (simulat)
    const conversion = await saveConversion(
      finalUserId,
      originalFilename,
      finalFileSize,
      'success',
      convertedFilename,
      `uploads/converted/simulated_${Date.now()}.docx`, // Path simulat
      finalFileSize * 0.8 // Dimensiune simulată (mai mică decât originalul)
    )

    console.log('🎭 Conversie simulată creată cu ID:', conversion.id)

    // Incrementează contorul de conversii dacă există userId
    if (finalUserId && conversion) {
      await incrementUserConversions(finalUserId)
      console.log('📊 Contor conversii incrementat pentru utilizator:', finalUserId)
    }

    // Dacă request-ul vine dintr-un form HTML, redirecționează
    if (req.headers['content-type']?.includes('application/x-www-form-urlencoded') && req.headers.referer) {
      return res.redirect(req.headers.referer + '?message=' + encodeURIComponent('Conversie simulată creată cu succes! ID: ' + conversion.id) + '&messageType=success')
    }

    res.status(201).json({
      success: true,
      message: 'Conversie simulată creată cu succes',
      data: conversion,
    })
  } catch (error) {
    // Dacă request-ul vine dintr-un form HTML, redirecționează cu eroare
    if (req.headers['content-type']?.includes('application/x-www-form-urlencoded') && req.headers.referer) {
      return res.redirect(req.headers.referer + '?message=' + encodeURIComponent(error.message || 'Eroare la crearea conversiei simulate') + '&messageType=error')
    }
    next(error)
  }
}

/**
 * Șterge o conversie după ID
 */
export const deleteConversionController = async (req, res, next) => {
  try {
    const { id } = req.params
    const conversionId = parseInt(id)

    if (!conversionId || isNaN(conversionId)) {
      return res.status(400).json({
        success: false,
        message: 'ID conversie invalid',
      })
    }

    // Obține userId din header (trimis din frontend) sau din token JWT/sesiune
    const userId = req.headers['x-user-id'] || req.user?.id || null

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Utilizator neautentificat',
      })
    }

    // Șterge conversia (inclusiv fișierul de pe disk)
    await deleteConversion(conversionId, userId)

    // Dacă request-ul vine dintr-un form HTML, redirecționează
    if (req.headers['content-type']?.includes('application/x-www-form-urlencoded') && req.headers.referer) {
      const referer = req.headers.referer
      // Dacă referer-ul conține userId, păstrează-l în redirect
      const url = new URL(referer)
      const userId = url.searchParams.get('userId') || req.body.userId
      if (userId) {
        return res.redirect(`/converter/conversions?userId=${userId}&message=${encodeURIComponent('Conversie ștearsă cu succes!')}&messageType=success`)
      }
      return res.redirect(referer + '?message=' + encodeURIComponent('Conversie ștearsă cu succes!') + '&messageType=success')
    }

    res.status(200).json({
      success: true,
      message: 'Conversie ștearsă cu succes',
    })
  } catch (error) {
    // Verifică tipul de eroare pentru a returna status code corect
    if (error.message === 'Conversie negăsită') {
      // Dacă request-ul vine dintr-un form HTML, redirecționează
      if (req.headers['content-type']?.includes('application/x-www-form-urlencoded') && req.headers.referer) {
        return res.redirect(req.headers.referer + '?message=' + encodeURIComponent(error.message) + '&messageType=error')
      }
      return res.status(404).json({
        success: false,
        message: error.message,
      })
    }

    if (error.message.includes('permisiunea')) {
      // Dacă request-ul vine dintr-un form HTML, redirecționează
      if (req.headers['content-type']?.includes('application/x-www-form-urlencoded') && req.headers.referer) {
        return res.redirect(req.headers.referer + '?message=' + encodeURIComponent(error.message) + '&messageType=error')
      }
      return res.status(403).json({
        success: false,
        message: error.message,
      })
    }

    // Dacă request-ul vine dintr-un form HTML, redirecționează
    if (req.headers['content-type']?.includes('application/x-www-form-urlencoded') && req.headers.referer) {
      return res.redirect(req.headers.referer + '?message=' + encodeURIComponent(error.message || 'Eroare la ștergerea conversiei') + '&messageType=error')
    }

    next(error)
  }
}
