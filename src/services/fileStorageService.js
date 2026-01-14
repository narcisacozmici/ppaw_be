import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Folder pentru stocarea fișierelor convertite
const UPLOADS_DIR = path.join(__dirname, '../../uploads/converted')

/**
 * Asigură că folderul pentru uploads există
 */
export const ensureUploadsDir = async () => {
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true })
  } catch (error) {
    console.error('Eroare la crearea folderului uploads:', error)
    throw error
  }
}

/**
 * Salvează un fișier convertit pe disk
 * @param {Buffer} fileBuffer - Buffer-ul fișierului
 * @param {string} originalFilename - Numele fișierului original
 * @param {number} conversionId - ID-ul conversiei
 * @returns {Promise<{filePath: string, filename: string}>} - Path-ul și numele fișierului salvat
 */
export const saveConvertedFile = async (fileBuffer, originalFilename, conversionId) => {
  await ensureUploadsDir()

  // Generează numele fișierului: conversion_{id}_{timestamp}.docx
  const timestamp = Date.now()
  const baseName = path.basename(originalFilename, path.extname(originalFilename))
  const filename = `conversion_${conversionId}_${timestamp}.docx`
  const filePath = path.join(UPLOADS_DIR, filename)

  // Salvează fișierul
  await fs.writeFile(filePath, fileBuffer)

  return {
    filePath,
    filename,
    relativePath: `uploads/converted/${filename}`,
  }
}

/**
 * Citește un fișier convertit de pe disk
 * @param {string} filePath - Path-ul fișierului
 * @returns {Promise<Buffer>} - Buffer-ul fișierului
 */
export const readConvertedFile = async (filePath) => {
  try {
    // Dacă filePath este relativ, construiește path-ul complet
    const fullPath = filePath.startsWith('/') || filePath.includes(':')
      ? filePath
      : path.join(__dirname, '../../', filePath)

    const buffer = await fs.readFile(fullPath)
    return buffer
  } catch (error) {
    console.error('Eroare la citirea fișierului:', error)
    throw new Error('Fișierul nu a fost găsit')
  }
}

/**
 * Șterge un fișier convertit de pe disk
 * @param {string} filePath - Path-ul fișierului
 */
export const deleteConvertedFile = async (filePath) => {
  try {
    const fullPath = filePath.startsWith('/') || filePath.includes(':')
      ? filePath
      : path.join(__dirname, '../../', filePath)

    await fs.unlink(fullPath)
  } catch (error) {
    console.error('Eroare la ștergerea fișierului:', error)
    // Nu aruncăm eroare, doar logăm
  }
}
