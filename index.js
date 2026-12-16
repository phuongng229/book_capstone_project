import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const db = new pg.Client({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});
db.connect();

const app = express();
const port = 3000;
let books = [];
let isEdit = false;
let isDeleteClicked = false;
let isUser = false;
let currentUserId = 1;
let bookId = 1;
let users = [];

app.use(express.static("public"));

// Take all books information of each user
async function updatedList() {
  const result2 = await db.query(
    "SELECT u.id, u.name, bu.rating, bu.date_read, bu.review, b.id, b.title, bu.type, b.author, b.isbn FROM book_user_feedback bu JOIN books b ON bu.book_id = b.id JOIN users u ON bu.user_id = u.id WHERE bu.user_id = $1",
    [currentUserId],
  );

  books = result2.rows;

  return books;
}

// Return users list
db.query("SELECT * FROM users", (err, res) => {
  if (err) {
    console.error("Error executing query", err.stack);
  } else {
    users = res.rows;
    console.log(users);
  }
});

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, "public/uploads");
//   },

//   filename: function (req, file, cb) {
//     const uniqueName = Date.now() + "-" + file.originalname;
//     cb(null, uniqueName);
//   },
// });

// const upload = multer({ storage });

app.use(bodyParser.urlencoded({ extended: true }));

// HOMEPAGE
app.get("/", async (req, res) => {
  try {
    res.render("index.ejs", {
      active: "home",
      books: books,
      users: users,
      isUser: false,
    });
    console.log(Date.now());
  } catch (err) {
    console.log(err);
  }
});

// When user clicks user name on the homepage, it will take them to this href. This href will show a list of book review by the chosen user.
app.get("/:name/:id", async (req, res) => {
  
  currentUserId = req.params.id;

  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );

  try {
    await updatedList();
    
    const user = result.rows[0];
    
    res.render("user_books.ejs", {
      active: "user",
      books: books,
      isUser: true,
      user: user,
    });
    console.log(Date.now());
  } catch (err) {
    console.log(err);
  }
});

// User wants to add more new members by clicking Add Family Member button
app.get("/add-family-member", (req, res) => {
  try {
    res.render("new.ejs");
  } catch (error) {
    console.log(error);
  }
});

// Create book by clicking Add Book button on the nav-bar
app.get("/createbook", (req, res) => {
  res.render("create.ejs", {
    active: "createbook",
    isEdit: false,
    users: users,
    isUser: false,
  });
});

// USERS BOOK LISTS FILTER
// When clicking on the Filter rank button
app.get("/:name/:userId/filter/rating", async (req, res) => {
  currentUserId = req.params.userId;

  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );

  try {
    const result2 = await db.query(
    "SELECT u.id, u.name, bu.rating, bu.date_read, bu.review, b.id, b.title, bu.type, b.author, b.isbn FROM book_user_feedback bu JOIN books b ON bu.book_id = b.id JOIN users u ON bu.user_id = u.id WHERE bu.user_id = $1 ORDER BY bu.rating ASC NULLS LAST",
    [currentUserId],
  );

  const booksByRating = result2.rows;

    
    const user = result.rows[0];
    
    res.render("user_books.ejs", {
      active: "user",
      books: booksByRating,
      isUser: true,
      user: user,
    });
    console.log(Date.now());
  } catch (err) {
    console.log(err);
  }
});

// When clicking on the Filter alphabetical button
app.get("/:name/:userId/filter/alphabetical", async (req, res) => {
  currentUserId = req.params.userId;

  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );

  try {
    const result2 = await db.query(
    "SELECT u.id, u.name, bu.rating, bu.date_read, bu.review, b.id, b.title, bu.type, b.author, b.isbn FROM book_user_feedback bu JOIN books b ON bu.book_id = b.id JOIN users u ON bu.user_id = u.id WHERE bu.user_id = $1 ORDER BY b.title ASC NULLS LAST",
    [currentUserId],
  );

  const booksByRating = result2.rows;

    
    const user = result.rows[0];
    
    res.render("user_books.ejs", {
      active: "user",
      books: booksByRating,
      isUser: true,
      user: user,
    });
    console.log(Date.now());
  } catch (err) {
    console.log(err);
  }
});

// When clicking on the Filter recency button
app.get("/:name/:userId/filter/latest", async (req, res) => {
  currentUserId = req.params.userId;

  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );

  try {
    const result2 = await db.query(
    "SELECT u.id, u.name, bu.rating, bu.date_read, bu.review, b.id, b.title, bu.type, b.author, b.isbn FROM book_user_feedback bu JOIN books b ON bu.book_id = b.id JOIN users u ON bu.user_id = u.id WHERE bu.user_id = $1 ORDER BY bu.date_read ASC NULLS LAST",
    [currentUserId],
  );

  const booksByRating = result2.rows;

    
    const user = result.rows[0];
    
    res.render("user_books.ejs", {
      active: "user",
      books: booksByRating,
      isUser: true,
      user: user,
    });
    console.log(Date.now());
  } catch (err) {
    console.log(err);
  }
});

// BOOK DETAILS PAGE
// View each book inside each user book list
app.get("/:name/:userId/view/:bookId", async (req, res) => {
  bookId = Number(req.params.bookId);
  currentUserId = Number(req.params.userId);

  const bookData = await db.query(
    "SELECT bu.user_id, u.name, bu.rating, bu.date_read, bu.review, bu.book_id, b.title, bu.type, b.author, b.isbn FROM book_user_feedback bu JOIN books b ON bu.book_id = b.id JOIN users u ON bu.user_id = u.id WHERE bu.user_id = $1 AND bu.book_id = $2",
    [currentUserId, bookId],
  );

  const book_user = bookData.rows[0];

  console.log(book_user);
  
  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );
  const user = result.rows[0];

  //   using find method to find which element id object has the same value as bookID from request
  // let book = books.find((p) => p.id === bookId);

  if (!book_user) {
    return res.status(404).send("Book not found");
  }
  res.render("view.ejs", {
    active: "user",
    book: book_user,
    isDeleteClicked: false,
    isEdit: false,
    isUser: true,
    user: user,
    
  });
});

// BOOK DETAILS PAGE: DELETE BOOK
// Pop up the delete message
app.get("/:userName/:userId/delete/:bookId", async (req, res) => {
  bookId = Number(req.params.bookId);
  currentUserId = Number(req.params.userId);

  const bookData = await db.query(
    "SELECT bu.user_id, u.name, bu.rating, bu.date_read, bu.review, bu.book_id, b.title, bu.type, b.author, b.isbn FROM book_user_feedback bu JOIN books b ON bu.book_id = b.id JOIN users u ON bu.user_id = u.id WHERE bu.user_id = $1 AND bu.book_id = $2",
    [currentUserId, bookId],
  );

  const book_user = bookData.rows[0];

  console.log(book_user);
  
  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );
  const user = result.rows[0];

  //   using find method to find which element id object has the same value as bookID from request
  // let book = books.find((p) => p.id === bookId);

  if (!book_user) {
    return res.status(404).send("Book not found");
  }

  res.render("view.ejs", {
    
    active: "user",
    book: book_user,
    isDeleteClicked: true,
    isEdit: false,
    isUser: true,
    user: user,
  });
});

// WHEN CLICKING YES, DELETE IT BUTTON. 
// It will delete entirely the book review of this current user
app.post("/:userName/:userId/delete/:bookId", async (req, res) => {
  try {
    bookId = Number(req.params.bookId);
    currentUserId = Number(req.params.userId);
    
    const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );

  const user = result.rows[0];

  await db.query("DELETE FROM book_user_feedback WHERE user_id = $1 AND book_id = $2", [currentUserId, bookId]);
  
    
    res.redirect("/" + user.name + "/" + currentUserId);
  } catch (err) {
    console.log(err);
  }
});


// EDIT BOOK PAGE
// Edit book information of the chosen user by going to the book's details and then clicking on "Edit button"
app.get("/:name/:userId/editBookReview/:id", async (req, res) => {
  await updatedList();
  bookId = Number(req.params.id);
  let book = books.find((p) => p.id === bookId);
  console.log(book);

  currentUserId = Number(req.params.userId);
   
  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );
  const user = result.rows[0];

  // Intl.DateTimeFormat is a built-in JVS tool for formatting dates according to special locales and rules, en-CA: has the exact format: YYYY-MM-DD
  const dateForInput = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(book.date_read));

  if (!book) {
    return res.status(404).send("Book not found");
  }
  res.render("create.ejs", {
    active: "createbook",
    post: book,
    date_read: dateForInput,
    isEdit: true,
    id: book.id,
    isUser: false,
    users: users,
    user: user,
  });
});

// ADD BOOK PAGE
// Click submit to insert a new book review into the database
app.post("/submit", async (req, res) => {
  const result = req.body;
  console.log(result);
  const resultdata = await db.query("SELECT title, author FROM books WHERE title = $1 AND author = $2", [result.title, result.author]);
  const exist = resultdata.rows;
  console.log(exist);
  if (exist.length === 0) {
    await db.query("INSERT INTO books(isbn, title, author) VALUES ($1, $2, $3)", [result.image, result.title, result.author]);
  }
  
  
  const bookIdResult = await db.query("SELECT id from BOOKS WHERE title = $1", [result.title]);
  bookId = bookIdResult.rows[0];
  console.log(bookId);
  
  const userId = Number(req.body.userId);
  const rating = Number(req.body.rating);
  await db.query("INSERT INTO book_user_feedback(user_id, book_id, rating, date_read, review, type) VALUES ($1, $2, $3, $4, $5, $6)", [userId, bookId.id, rating, result.date, result.content, result.type]);
  
  // await db.query("INSERT INTO book_user_feedback(user_id, book_id")
  res.redirect("/");
});

// EDIT PAGE
// Update information into the database
app.post("/:userName/:userId/update/:bookId", async (req, res) => {
  bookId = Number(req.params.bookId);
  const userId = Number(req.params.userId);
  console.log(req.body);
 
  const bookData = await db.query("SELECT user_id, book_id FROM book_user_feedback WHERE user_id = $1 AND book_id = $2", [userId, bookId])
  const book = bookData.rows;
  if (!book) {
    return res.status(404).send("Book not found");
  }

  await db.query("UPDATE book_user_feedback SET date_read = $1, type = $2, rating = $3, review = $4 WHERE user_id = $5 AND book_id = $6", [req.body.date, req.body.type, req.body.rating, req.body.content, userId, bookId]);

  res.redirect("/" + req.params.userName + "/" + req.params.userId + "/" + "view/" + bookId);
});


// CREATE NEW USER PAGE
// User fills out new user name and choose their color, click new to add this information into the database
app.post("/new", async (req, res) => {
  //Hint: The RETURNING keyword can return the data that was inserted.
  //https://www.postgresql.org/docs/current/dml-returning.html

  console.log(req.body);
  await db.query("INSERT INTO users (name, color) VALUES ($1, $2)", [
    req.body.name,
    req.body.color,
  ]);
  const data = db.query("SELECT * FROM users");
  users = (await data).rows;
  res.redirect("/");
});

// Equal to when entering Ctrl C to end the process, it will end the connection first, then ending the process
process.on("SIGINT", async () => {
  await db.end();
  process.exit();
});

app.listen(port, () => {
  console.log(`Listening to the port ${port}`);
});
