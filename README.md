# Backend API - PDF to Word Converter

Backend API pentru conversie PDF to Word folosind Express.js, Node.js și PostgreSQL.

## Structura Proiectului

```
BE/
├── src/
│   ├── config/          # Configurații (database, convertapi)
│   ├── controllers/     # Controlere pentru rute
│   ├── services/        # Logica de business
│   ├── routes/          # Definiții de rute
│   ├── middleware/      # Middleware personalizat
│   ├── database/        # Migrații și scripturi SQL
│   └── server.js        # Entry point
├── .env.example         # Exemplu de variabile de mediu
├── .gitignore
├── package.json
└── README.md
```

## Instalare

1. Instalează dependențele:

```bash
npm install
```

2. Creează fișierul `.env` bazat pe `.env.example`:

```bash
cp .env.example .env
```

3. Configurează variabilele de mediu în `.env`:

- `PORT` - Portul serverului (default: 3001)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - Configurația PostgreSQL
- `CONVERTAPI_SECRET` - Cheia secretă ConvertAPI

4. Creează baza de date PostgreSQL:

```sql
CREATE DATABASE narcisa_ioana_db;
```

5. Rulează migrațiile:

```bash
psql -U postgres -d narcisa_ioana_db -f src/database/migrations/001_create_conversions_table.sql
```

## Rulare

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

## API Endpoints

### Health Check

```
GET /api/health
```

### Convert PDF to Word

```
POST /api/conversions/pdf-to-word
Content-Type: multipart/form-data
Body: File (PDF file)
```

### Get Conversions History

```
GET /api/conversions?limit=10&offset=0
```

## Best Practices Implementate

- ✅ Separarea responsabilităților (Controllers, Services, Routes)
- ✅ Middleware pentru error handling și logging
- ✅ Configurație centralizată
- ✅ Validare a input-urilor
- ✅ Logging pentru debugging
- ✅ Graceful shutdown
- ✅ Structură scalabilă pentru adăugarea de noi funcționalități

## Notițe

- Baza de date este opțională - serverul va continua să funcționeze chiar dacă nu există conexiune la DB
- Autentificarea utilizatorilor poate fi adăugată ulterior prin middleware JWT sau Clerk
- Conversiile sunt salvate în DB doar dacă există un `userId` valid
