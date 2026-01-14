import dotenv from 'dotenv'

dotenv.config()

export const CONVERTAPI_CONFIG = {
  secret: process.env.CONVERTAPI_SECRET,
  baseUrl: 'https://v2.convertapi.com',
}

export const getConvertApiSecret = () => {
  if (!CONVERTAPI_CONFIG.secret) {
    throw new Error('ConvertAPI secret key lipsește. Adaugă CONVERTAPI_SECRET în .env')
  }
  return CONVERTAPI_CONFIG.secret
}
