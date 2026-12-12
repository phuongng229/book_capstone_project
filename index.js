import express from "express";
import bodyParser from "body-parser";
import multer from "multer";
import pg from "pg";

const db = new pg.Client({
  user: "postgres",
  password: "Postgres2206",
  host: "localhost",
  port: 5432,
  database: "book",
});
db.connect();

const app = express();
const port = 3000;
let books = [];
let isEdit = false;
let isDeleteClicked = false;
let isUser = false;
let currentUserId = 1;
let users = [];

app.use(express.static("public"));

// Take books information of each user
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

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads");
  },

  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

app.use(bodyParser.urlencoded({ extended: true }));

// Homepage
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

// Create book by clicking Add Book button on the nav-bar
app.get("/createbook", (req, res) => {
  res.render("create.ejs", {
    active: "createbook",
    isEdit: false,
    users: users,
    isUser: false,
  });
});

// View each book inside each user book list
app.get("/:name/view/:id", async (req, res) => {
  await updatedList();
  const bookID = Number(req.params.id);

  currentUserId = req.params.id;

  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );
  const user = result.rows[0];

  //   using find method to find which element id object has the same value as bookID from request
  let book = books.find((p) => p.id === bookID);

  if (!book) {
    return res.status(404).send("book not found");
  }
  res.render("view.ejs", {
    active: "user",
    title: book.title,
    authorName: book.author,
    date: book.date_read,
    post: book,
    content: book.review,
    id: book.id,
    isDeleteClicked: false,
    isEdit: false,
    isUser: true,
    user: user,
  });
});

// Edit book information of the chosen user by going to the book's details and then clicking on "Edit button"
app.get("/:userId/editBookReview/:id", async (req, res) => {
  await updatedList();
  const bookID = Number(req.params.id);
  let book = books.find((p) => p.id === bookID);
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
    return res.status(404).send("book not found");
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

app.post("/submit", async (req, res) => {
  const result = req.body;
  console.log(req.body);
  const exist = await db.query("SELECT title FROM books WHERE title = $1", [result.title]);
  if (!exist) {
    await db.query("INSERT INTO books(isbn, title, author, type) VALUES ($1, $2, $3, $4)", [result.image, result.title, result.author, result.type]);
  }
  
  
  const bookIdResult = await db.query("SELECT id from BOOKS WHERE title = $1", [result.title]);
  const bookId = bookIdResult.rows[0];
  
  const userId = Number(req.body.userId);
  const rating = Number(req.body.rating);
  await db.query("INSERT INTO book_user_feedback(user_id, book_id, rating, date_read, review, type) VALUES ($1, $2, $3, $4, $5, $6)", [userId, bookId.id, rating, result.date, result.content, result.type]);


  
  // await db.query("INSERT INTO book_user_feedback(user_id, book_id")
  res.redirect("/");
});

app.post("/update/:id", upload.single("image"), (req, res) => {
  const bookID = Number(req.params.id);
  let book = books.find((p) => p.id === bookID);

  if (!book) {
    return res.status(404).send("book not found");
  }

  if (req.file) {
    let newImage = "/uploads/" + req.file.filename;
    book.image = newImage;
  }

  book.date = req.body.date;
  book.author = req.body.name;
  book.title = req.body.title;
  book.content = req.body.content;

  res.redirect("/view/" + book.id);
});

app.get("/delete/:id", async (req, res) => {
  await updatedList();
  const bookID = Number(req.params.id);
  let book = books.find((p) => p.id === bookID);

  res.render("view.ejs", {
    active: "",
    title: book.title,
    authorName: book.author,
    date: book.date_read,
    post: book,
    content: book.review,
    id: book.id,
    isDeleteClicked: true,
    isEdit: false,
  });
});

app.post("/delete/:id", async (req, res) => {
  try {
    const bookID = Number(req.params.id);
    let book = books.find((p) => p.id === bookID);
    //Create a new array which contains p.id !== bookID only
    // Delete this book from the database

    await db.query("DELETE FROM books WHERE id = $1", [bookID]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});

// When user clicks user name on the homepage, it will take them to this href. This href will show a list of book review by the chosen user.
app.get("/:name/:id", async (req, res) => {
  console.log(req.body);
  currentUserId = req.params.id;

  const result = await db.query(
    "SELECT name, color, id FROM users WHERE id = $1",
    [currentUserId],
  );

  try {
    await updatedList();
    console.log(books);
    const user = result.rows[0];
    console.log(user);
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
