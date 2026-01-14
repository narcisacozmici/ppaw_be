-- Script SQL pentru crearea bazei de date
-- Rulează acest script conectându-te la PostgreSQL pe portul 5432:
-- psql -h localhost -p 5432 -U postgres -f scripts/create-database.sql

-- Creează baza de date (dacă nu există)
SELECT 'CREATE DATABASE ppaw_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ppaw_db')\gexec

-- Conectează-te la noua bază de date
\c ppaw_db

-- Rulează scriptul de inițializare
\i src/database/init.sql
