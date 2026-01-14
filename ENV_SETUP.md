# Configurare Variabile de Mediu

Creează un fișier `.env` în folderul `BE/` cu următoarele variabile:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=narcisa_ioana_db
DB_USER=postgres
DB_PASSWORD=your_password

# ConvertAPI Configuration
CONVERTAPI_SECRET=your_convertapi_secret_key
```

## Explicație Variabile

- `PORT`: Portul pe care va rula serverul backend (default: 3001)
- `NODE_ENV`: Mediu de rulare (development, production)
- `DB_HOST`: Adresa serverului PostgreSQL
- `DB_PORT`: Portul PostgreSQL (default: 5432)
- `DB_NAME`: Numele bazei de date
- `DB_USER`: Utilizatorul PostgreSQL
- `DB_PASSWORD`: Parola pentru utilizatorul PostgreSQL
- `CONVERTAPI_SECRET`: Cheia secretă de la ConvertAPI
