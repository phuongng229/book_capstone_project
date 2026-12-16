-- Family Book Review: database schema
-- Run with: psql -U your_postgres_user -d your_database_name -f schema.sql

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(20)
);

CREATE TABLE books (
  id SERIAL PRIMARY KEY,
  isbn VARCHAR(20),
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255)
);

CREATE TABLE book_user_feedback (
  user_id INTEGER NOT NULL REFERENCES users(id),
  book_id INTEGER NOT NULL REFERENCES books(id),
  rating NUMERIC(3,1) CHECK (rating BETWEEN 0 AND 10),
  date_read DATE NOT NULL,
  review TEXT,
  type VARCHAR(50),
  PRIMARY KEY (user_id, book_id)
);