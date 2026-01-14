import pool from '../config/database.js'
import { convertPdfToWord } from './convertapiService.js'
import { saveConvertedFile } from './fileStorageService.js'

/**
 * Salvează informații despre conversie în baza de date
 * @param {string} userId - ID-ul utilizatorului
 * @param {string} originalFilename - Numele fișierului original
 * @param {number} fileSize - Dimensiunea fișierului în bytes
 * @param {string} status - Statusul conversiei (success, failed)
 * @param {string} convertedFilename - Numele fișierului convertit (opțional)
 * @param {string} filePath - Path-ul fișierului salvat (opțional)
 * @param {number} convertedFileSize - Dimensiunea fișierului convertit (opțional)
 * @returns {Promise<Object>} - Conversia salvată
 */
export const saveConversion = async (
  userId,
  originalFilename,
  fileSize,
  status,
  convertedFilename = null,
  filePath = null,
  convertedFileSize = null
) => {
  try {
    const query = `
      INSERT INTO conversions (
        user_id,
        original_filename,
        file_size,
        status,
        converted_filename,
        file_path,
        converted_file_size,
        created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      RETURNING *
    `

    const result = await pool.query(query, [
      userId,
      originalFilename,
      fileSize,
      status,
      convertedFilename,
      filePath,
      convertedFileSize,
    ])

    return result.rows[0]
  } catch (error) {
    console.error('Eroare la salvarea conversiei:', error)
    throw error
  }
}

/**
 * Actualizează o conversie existentă cu informații despre fișierul convertit
 * @param {number} conversionId - ID-ul conversiei
 * @param {string} convertedFilename - Numele fișierului convertit
 * @param {string} filePath - Path-ul fișierului salvat
 * @param {number} convertedFileSize - Dimensiunea fișierului convertit
 * @returns {Promise<Object>} - Conversia actualizată
 */
export const updateConversionWithFile = async (
  conversionId,
  convertedFilename,
  filePath,
  convertedFileSize
) => {
  try {
    const query = `
      UPDATE conversions
      SET
        converted_filename = $1,
        file_path = $2,
        converted_file_size = $3,
        status = 'success',
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
    `

    const result = await pool.query(query, [
      convertedFilename,
      filePath,
      convertedFileSize,
      conversionId,
    ])

    return result.rows[0]
  } catch (error) {
    console.error('Eroare la actualizarea conversiei:', error)
    throw error
  }
}

/**
 * Obține o conversie după ID
 * @param {number} conversionId - ID-ul conversiei
 * @returns {Promise<Object|null>} - Conversia sau null dacă nu există
 */
export const getConversionById = async (conversionId) => {
  try {
    const query = `
      SELECT * FROM conversions
      WHERE id = $1
    `

    const result = await pool.query(query, [conversionId])
    return result.rows[0] || null
  } catch (error) {
    console.error('Eroare la obținerea conversiei:', error)
    throw error
  }
}

/**
 * Obține istoricul conversiilor pentru un utilizator
 * @param {string} userId - ID-ul utilizatorului
 * @param {number} limit - Numărul maxim de rezultate
 * @param {number} offset - Offset pentru paginare
 * @returns {Promise<Array>} - Lista conversiilor
 */
export const getConversionsByUser = async (userId, limit = 10, offset = 0) => {
  try {
    const query = `
      SELECT * FROM conversions
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `

    const result = await pool.query(query, [userId, limit, offset])
    return result.rows
  } catch (error) {
    console.error('Eroare la obținerea conversiilor:', error)
    throw error
  }
}

/**
 * Șterge o conversie din baza de date și fișierul asociat de pe disk
 * @param {number} conversionId - ID-ul conversiei
 * @param {string} userId - ID-ul utilizatorului (pentru verificare de securitate)
 * @returns {Promise<boolean>} - true dacă ștergerea a reușit
 */
export const deleteConversion = async (conversionId, userId = null) => {
  try {
    // Obține conversia pentru a verifica dacă există și dacă utilizatorul are dreptul să o șteargă
    const conversion = await getConversionById(conversionId)

    if (!conversion) {
      throw new Error('Conversie negăsită')
    }

    // Verifică dacă utilizatorul are dreptul să șteargă conversia
    if (userId && conversion.user_id && conversion.user_id !== userId) {
      throw new Error('Nu ai permisiunea să ștergi această conversie')
    }

    // Șterge fișierul de pe disk dacă există
    if (conversion.file_path) {
      const { deleteConvertedFile } = await import('./fileStorageService.js')
      await deleteConvertedFile(conversion.file_path)
      console.log('🗑️ Fișier șters de pe disk:', conversion.file_path)
    }

    // Șterge conversia din baza de date
    const query = `
      DELETE FROM conversions
      WHERE id = $1
      RETURNING *
    `

    const result = await pool.query(query, [conversionId])

    if (result.rows.length === 0) {
      throw new Error('Conversia nu a putut fi ștearsă')
    }

    console.log('🗑️ Conversie ștearsă din DB:', conversionId)
    return true
  } catch (error) {
    console.error('Eroare la ștergerea conversiei:', error)
    throw error
  }
}

/**
 * Procesează conversia PDF to Word și salvează fișierul
 * @param {Buffer} fileBuffer - Buffer-ul fișierului PDF
 * @param {string} filename - Numele fișierului
 * @param {string} mimetype - Tipul MIME
 * @param {string} userId - ID-ul utilizatorului (opțional)
 * @returns {Promise<{conversion: Object, wordBuffer: Buffer}>} - Conversia salvată și buffer-ul fișierului
 */
export const processConversion = async (fileBuffer, filename, mimetype, userId = null) => {
  let conversion = null

  try {
    // Creează conversia în baza de date cu status 'pending' (chiar și fără userId)
    conversion = await saveConversion(userId, filename, fileBuffer.length, 'pending')
    console.log('💾 Conversie salvată în DB cu ID:', conversion.id)

    // Convertim PDF-ul în Word
    const wordBuffer = await convertPdfToWord(fileBuffer, filename, mimetype)

    // Salvează fișierul convertit pe disk
    const { filePath, filename: convertedFilename, relativePath } = await saveConvertedFile(
      wordBuffer,
      filename,
      conversion.id
    )
    console.log('💾 Fișier salvat pe disk:', relativePath)

    // Actualizează conversia cu informații despre fișierul salvat
    conversion = await updateConversionWithFile(
      conversion.id,
      convertedFilename,
      relativePath,
      wordBuffer.length
    )
    console.log('✅ Conversie actualizată cu succes:', conversion.id)

    return {
      conversion,
      wordBuffer,
    }
  } catch (error) {
    // Actualizează conversia cu status 'failed' dacă există
    if (conversion) {
      await updateConversionWithFile(
        conversion.id,
        null,
        null,
        null
      ).catch((err) => console.error('Eroare la actualizarea conversiei eșuate:', err))

      // Actualizează status-ul la 'failed'
      try {
        await pool.query(
          'UPDATE conversions SET status = $1 WHERE id = $2',
          ['failed', conversion.id]
        )
      } catch (err) {
        console.error('Eroare la actualizarea statusului conversiei:', err)
      }
    }

    throw error
  }
}
