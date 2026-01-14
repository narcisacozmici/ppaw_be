import multer from 'multer'

// Configurare pentru upload de fișiere în memorie
const storage = multer.memoryStorage()

// Filtru pentru a accepta doar PDF-uri
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true)
  } else {
    cb(new Error('Doar fișiere PDF sunt permise'), false)
  }
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max
  },
})
