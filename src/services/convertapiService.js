import FormData from 'form-data'
import fetch from 'node-fetch'
import { Readable } from 'stream'
import { getConvertApiSecret } from '../config/convertapi.js'

/**
 * Convertește un PDF în Word folosind ConvertAPI
 * @param {Buffer} fileBuffer - Buffer-ul fișierului PDF
 * @param {string} filename - Numele fișierului original
 * @param {string} mimetype - Tipul MIME al fișierului
 * @returns {Promise<Buffer>} - Buffer-ul fișierului Word convertit
 */
export const convertPdfToWord = async (fileBuffer, filename, mimetype) => {
  const CONVERTAPI_SECRET = getConvertApiSecret()

  // Pregătim form data pentru ConvertAPI
  const formData = new FormData()
  const fileStream = Readable.from(fileBuffer)

  formData.append('File', fileStream, {
    filename: filename || 'document.pdf',
    contentType: mimetype || 'application/pdf',
  })
  formData.append('StoreFile', 'true')

  console.log('📤 Trimitem request la ConvertAPI...', {
    filename,
    size: fileBuffer.length,
    mimetype,
  })

  // Facem request la ConvertAPI
  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/docx', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CONVERTAPI_SECRET}`,
      ...formData.getHeaders(),
    },
    body: formData,
  })

  console.log('📥 Status răspuns:', response.status, response.statusText)
  console.log('📥 Content-Type:', response.headers.get('content-type'))

  if (!response.ok) {
    const errorText = await response.text()
    console.error('❌ Eroare ConvertAPI:', errorText)

    let errorData
    try {
      errorData = JSON.parse(errorText)
    } catch {
      errorData = { message: errorText || 'Eroare la conversie' }
    }

    throw new Error(errorData.message || 'Eroare la conversie')
  }

  // Verificăm dacă răspunsul este JSON sau direct fișierul
  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    // ConvertAPI returnează JSON cu URL-ul fișierului
    const result = await response.json()
    console.log('📄 Răspuns JSON:', JSON.stringify(result, null, 2))

    if (!result.Files || result.Files.length === 0) {
      throw new Error('Nu s-a putut genera fișierul Word')
    }

    // Descărcăm fișierul Word de la URL-ul returnat
    const wordFileUrl = result.Files[0].Url
    console.log('📥 Descărcăm fișierul de la:', wordFileUrl)

    const wordResponse = await fetch(wordFileUrl)

    if (!wordResponse.ok) {
      throw new Error('Nu s-a putut descărca fișierul Word')
    }

    // Returnăm buffer-ul fișierului Word
    return await wordResponse.buffer()
  } else {
    // ConvertAPI returnează direct fișierul
    console.log('📄 ConvertAPI returnează direct fișierul')
    return await response.buffer()
  }
}
