export const errorHandler = (err, req, res, next) => {
  console.error('❌ Eroare:', err)

  // Eroare de validare
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: err.message || 'Date invalide',
    })
  }

  // Eroare de autentificare
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      message: 'Neautorizat',
    })
  }

  // Eroare default
  const statusCode = err.statusCode || 500
  const message = err.message || 'Eroare internă a serverului'

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}
