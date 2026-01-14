#!/bin/bash

# Script pentru crearea bazei de date PostgreSQL
# Folosește portul 5432 (sau portul specificat în .env)

DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-ppaw_db}
DB_USER=${DB_USER:-postgres}

echo "🔧 Creând baza de date '$DB_NAME' pe portul $DB_PORT ..."
# Creează baza de date (conectându-se la baza de date default 'postgres')
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Baza de date '$DB_NAME' a fost creată cu succes!"
else
    echo "⚠️  Baza de date '$DB_NAME' există deja sau a apărut o eroare."
fi

echo "📝 Rulează migrațiile..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f src/database/init.sql

if [ $? -eq 0 ]; then
    echo "✅ Migrațiile au fost rulate cu succes!"
else
    echo "❌ Eroare la rularea migrațiilor."
    exit 1
fi
