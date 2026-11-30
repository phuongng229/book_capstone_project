import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

const db = new pg.Client({
  user: "postgres",
  password: "Postgres2206",
  host: "localhost",
  port: 5432,
  database: "world",
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let currentUserId = 1;

let users = [];

db.query("SELECT * FROM users", (err, res) => {
  if (err) {
    console.error("Error executing query", err.stack);
  } else {
    users = res.rows;
    
  }
});


async function checkVisisted() {
  const result = await db.query("SELECT country_code FROM visited_countries");
  
  let countries = [];
  result.rows.forEach((country) => {
    countries.push(country.country_code);
  });
  
  return countries;
}
app.get("/", async (req, res) => {
  const countries = await checkVisisted();
  res.render("index.ejs", {
    countries: countries,
    total: countries.length,
    users: users,
    color: "teal",
    map_color: "yellow",
  });
});

app.post("/add", async (req, res) => {
  const input = req.body["country"];

  try {
    const result = await db.query(
      "SELECT id, country_code FROM countries WHERE LOWER(country_name) LIKE '%' || $1 || '%';",
      [input.toLowerCase()],
    );
    console.log(result);
    const data = result.rows[0];
    console.log(data);
    const countryCode = data.country_code;
    const country_id = data.id;
    try {
      await db.query(
        "INSERT INTO visited_countries (user_id, country_id, country_code) VALUES ($1, $2, $3)",
        [currentUserId, country_id, countryCode],
      );
      res.redirect("/user"); // Redirect to app.get("/user")
    } catch (err) {
      console.log(err);
      const countries = await checkVisisted();
      res.render("index.ejs", {
        countries: countries,
        total: countries.length,
        error: "Country has already been added, try again.",
      });
    }
  } catch (err) {
    console.log(err);
    const countries = await checkVisisted();
    res.render("index.ejs", {
      countries: countries,
      total: countries.length,
      error: "Country name does not exist, try again.",
    });
  }
});

app.get("/user", async (req, res) => {
  
  console.log(currentUserId);
  const result = await db.query(
    "SELECT v.country_code, v.user_id, u.color FROM visited_countries v JOIN users u ON v.user_id = u.id WHERE user_id = $1",
    [currentUserId],
  );
  let user_countries = [];
  console.log(result);
  result.rows.forEach((country) => {
    user_countries.push(country.country_code);
  });
  console.log(user_countries);

  let map_color;
  if (result.rows.length !== 0) {
    map_color = result.rows[0].color;
  }

  res.render("index.ejs", {
    countries: user_countries,
    total: user_countries.length,
    users: users,
    color: "teal",
    map_color: map_color,
  });
});

// Should be used for only post function, in ejs: when clicking the add new button, it will take to /user to open new
app.post("/user", async (req, res) => {
  if (req.body.add === 'new') {
    res.render("new.ejs");
  } else {
    const data = db.query("SELECT * FROM users");
    users = (await data).rows;
    currentUserId = req.body.user;
    res.redirect("/user");
  }
  
});

app.post("/new", async (req, res) => {
  //Hint: The RETURNING keyword can return the data that was inserted.
  //https://www.postgresql.org/docs/current/dml-returning.html

  console.log(req.body);
  await db.query("INSERT INTO users (name, color) VALUES ($1, $2)", [req.body.name, req.body.color]);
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
  console.log(`Server running on http://localhost:${port}`);
});
