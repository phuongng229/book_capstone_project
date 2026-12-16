# Family Book Review

A web app for family members to keep track of books they have read and share reviews.

## Features

- Add family members and choose a color for each person.
- Add book reviews with a title, author, ISBN, date, type, rating, and written review.
- View, edit, and delete reviews.
- Browse books by family member.
- Display book covers using the Open Library cover service.

## Technologies

- Node.js and Express
- EJS templates
- PostgreSQL with `pg`
- Bootstrap and custom CSS
- Open Library book covers

## Requirements

- Node.js
- PostgreSQL

## Setup

1. Install the project dependencies:

   ```bash
   npm install
   ```

2. Create a PostgreSQL database, then create the tables by running the included schema file:

   ```bash
   psql -U your_postgres_user -d your_database_name -f schema.sql
   ```

   This creates three tables:

   - `users`: id, name, color
   - `books`: id, isbn, title, author
   - `book_user_feedback`: user_id, book_id, rating, date_read, review, type

3. Create a `.env` file in the project folder:

   ```bash
   DB_USER=your_postgres_user
   DB_PASSWORD=your_postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=your_database_name
   ```

   Keep `.env` private; do not commit your database password.

4. Start the server:

   ```bash
   node index.js
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Main Pages

- `/` — choose a family member
- `/add-family-member` — add a family member
- `/createbook` — add a book review
- `/:name/:id` — view a family member's books
- `/:name/:userId/view/:bookId` — view a book review