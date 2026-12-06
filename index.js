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



app.use(express.static("public"));

async function updatedList() {
  
  const result2 = await db.query("SELECT bu.rating, bu.date_read, bu.review, b.id, b.title, b.type, b.author, b.isbn FROM book_user_feedback bu JOIN books b ON bu.book_id = b.id ORDER BY id ASC");
 
  books = result2.rows;
  
  return books;
}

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

app.get("/", async (req, res) => {
  try {
    await updatedList();
    res.render("index.ejs", {
      active: "home",
      books: books,
    });
    console.log(Date.now());
  } catch (err) {
    console.log(err);
  }
  
  
});

app.get("/createpost", (req, res) => {
  res.render("create.ejs", { active: "createpost", isEdit: false });
});

app.get("/view/:id", (req, res) => {
  const bookID = Number(req.params.id);
  
  //   using find method to find which element id object has the same value as bookID from request
  let book = books.find((p) => p.id === bookID);

  if (!book) {
    return res.status(404).send("book not found");
  }
  res.render("view.ejs", {
    active: "",
    title: book.title,
    authorName: book.author,
    date: book.date_read,
    post: book,
    content: book.review,
    id: book.id,
    isDeleteClicked: false,
    isEdit: false,
    
  });
});

app.get("/createbook/:id", (req, res) => {
  const bookID = Number(req.params.id);
  let book = books.find((p) => p.id === bookID);

  if (!book) {
    return res.status(404).send("book not found");
  }
  res.render("create.ejs", {
    active: "createbook",
    book,
    isEdit: true,
    id: book.id,
  });
});

app.post("/submit", upload.single("image"), (req, res) => {
  // const dateWritten = new Date();
  // date = dateWritten.getDate();
  books.push({
    id: Date.now(),
    date: req.body.date,
    image: "/uploads/" + req.file.filename,
    author: req.body.name,
    title: req.body.title,
    content: req.body.content,
  });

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

app.get("/delete/:id", (req, res) => {
  const bookID = Number(req.params.id);
  let book = books.find((p) => p.id === bookID);
  

  
  res.render("view.ejs", {
    active: "",
    title: book.title,
    authorName: book.author,
    date: book.date_read,
    post: book,
    content: book.content,
    id: book.id,
    isDeleteClicked: true,
    isEdit: false,
    
    
  });
});

app.post("/delete/:id", (req, res) => {
  const bookID = Number(req.params.id);
  let book = books.find((p) => p.id === bookID);
  //Create a new array which contains p.id !== bookID only
  // Delete this book from the database

  books = books.filter((p) => p.id !== bookID);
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
