import express from 'express'

const router = express.Router()

/**
 * @route   GET /api/docs
 * @desc    Afișează documentația API cu toate rutele disponibile
 * @access  Public
 */
router.get('/', (req, res) => {
  const sections = [
    {
      title: '🔄 Conversions',
      routes: [
        {
          method: 'POST',
          path: '/api/conversions/pdf-to-word',
          description: 'Convertește unul sau mai multe fișiere PDF în Word. Suportă upload de până la 10 fișiere simultan.',
          access: 'Public',
          headers: ['X-User-Id (opțional)'],
          body: 'multipart/form-data (File[])',
          example: 'POST /api/conversions/pdf-to-word\nContent-Type: multipart/form-data\nX-User-Id: user_xxx\n\nFormData:\n  File: [PDF file(s)]',
        },
        {
          method: 'POST',
          path: '/api/conversions/simulate',
          description: 'Simulează adăugarea unei conversii în baza de date fără a face conversia reală PDF to Word. Util pentru testare și dezvoltare. Verifică limitele de conversii și incrementează contorul.',
          access: 'Public',
          headers: ['X-User-Id (opțional)'],
          body: 'JSON { originalFilename, fileSize (opțional), userId (opțional) }',
          example: 'POST /api/conversions/simulate\nContent-Type: application/json\nX-User-Id: user_xxx\n\n{\n  "originalFilename": "document.pdf",\n  "fileSize": 102400,\n  "userId": "user_xxx"\n}',
        },
        {
          method: 'GET',
          path: '/api/conversions',
          description: 'Obține istoricul conversiilor pentru utilizatorul curent. Returnează lista tuturor conversiilor salvate.',
          access: 'Private',
          headers: ['X-User-Id (required)'],
          example: 'GET /api/conversions\nX-User-Id: user_xxx',
        },
        {
          method: 'GET',
          path: '/api/conversions/:id/preview',
          description: 'Servește un fișier convertit pentru preview (fără header de download).',
          access: 'Public',
          params: [':id (conversion ID)'],
          example: 'GET /api/conversions/123/preview',
        },
        {
          method: 'GET',
          path: '/api/conversions/:id/download',
          description: 'Descarcă un fișier convertit după ID. Returnează fișierul Word (.docx).',
          access: 'Public',
          params: [':id (conversion ID)'],
          example: 'GET /api/conversions/123/download',
        },
        {
          method: 'DELETE',
          path: '/api/conversions/:id',
          description: 'Șterge o conversie după ID. Șterge atât înregistrarea din baza de date, cât și fișierul de pe disk.',
          access: 'Private',
          params: [':id (conversion ID)'],
          headers: ['X-User-Id (required)'],
          example: 'DELETE /api/conversions/123\nX-User-Id: user_xxx',
        },
      ],
    },
    {
      title: '👤 Users',
      routes: [
        {
          method: 'POST',
          path: '/api/users/sync',
          description: 'Sincronizează datele utilizatorului din Clerk cu baza de date. Creează sau actualizează utilizatorul.',
          access: 'Public',
          body: 'JSON { id, email, firstName, lastName, imageUrl }',
          example: 'POST /api/users/sync\nContent-Type: application/json\n\n{\n  "id": "user_xxx",\n  "email": "user@example.com",\n  "firstName": "John",\n  "lastName": "Doe",\n  "imageUrl": "https://..."\n}',
        },
        {
          method: 'GET',
          path: '/api/users/:id',
          description: 'Obține informațiile unui utilizator după ID. Include planul curent și limitele de conversii.',
          access: 'Public',
          params: [':id (user ID)'],
          example: 'GET /api/users/user_xxx',
        },
        {
          method: 'PUT',
          path: '/api/users/:id/last-login',
          description: 'Actualizează data ultimei autentificări pentru un utilizator.',
          access: 'Public',
          params: [':id (user ID)'],
          example: 'PUT /api/users/user_xxx/last-login',
        },
      ],
    },
    {
      title: '💳 Plans',
      routes: [
        {
          method: 'GET',
          path: '/api/plans',
          description: 'Obține toate planurile disponibile (Basic, Pro, Premium) cu prețuri și features.',
          access: 'Public',
          example: 'GET /api/plans',
        },
        {
          method: 'GET',
          path: '/api/plans/:id',
          description: 'Obține un plan specific după ID.',
          access: 'Public',
          params: [':id (plan ID)'],
          example: 'GET /api/plans/1',
        },
        {
          method: 'POST',
          path: '/api/plans/upgrade',
          description: 'Actualizează planul unui utilizator (simulare plată). Resetează contorul de conversii.',
          access: 'Public',
          body: 'JSON { userId, planId }',
          example: 'POST /api/plans/upgrade\nContent-Type: application/json\n\n{\n  "userId": "user_xxx",\n  "planId": 2\n}',
        },
        {
          method: 'GET',
          path: '/api/plans/check-limit/:userId',
          description: 'Verifică dacă utilizatorul poate face o conversie în funcție de planul său și conversiile folosite.',
          access: 'Public',
          params: [':userId (user ID)'],
          example: 'GET /api/plans/check-limit/user_xxx',
        },
      ],
    },
    {
      title: '🏥 Health Check',
      routes: [
        {
          method: 'GET',
          path: '/api/health',
          description: 'Verifică statusul serverului. Returnează timestamp și mesaj de confirmare.',
          access: 'Public',
          example: 'GET /api/health',
        },
      ],
    },
  ]

  res.render('api-docs', { sections })
})

export default router
