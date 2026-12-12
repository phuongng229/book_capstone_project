// Declare titleInput variable to take title input and suggestions to take book-title-suggestion value
const titleInput = document.querySelector("#title");
const suggestions = document.querySelector("#book-title-suggestions");
const author = document.querySelector("#author");
const isbn = document.querySelector("#isbn");

// Declare searchTimer function to set it after each 300ms, read the input
let searchTimer;
let controller;

// When the user types a character in the title section, listen to this event

// Listen for the input 
titleInput.addEventListener("input", () => {

// Each time the user types a new character, this whole function runs again.
// clearTimeout cancels whatever search was scheduled by the PREVIOUS keystroke,
// so we don't end up calling the API for every single character typed.
clearTimeout(searchTimer);

// Cancel the request immediately
controller?.abort();

// Clear out whatever's left from the previous search
      suggestions.replaceChildren();
      suggestions.classList.remove("is-open");

  const query = titleInput.value.trim();

  // If query is less than 2 characters, return and clear searchTimer
  if (query.length < 2) {
    suggestions.replaceChildren();
    return;
  }
  
  // If the query >= 2, run setTimeout, everything inside setTimeout will run after 300ms. 300ms is important to avoid firing an API request on every single keystroke
  searchTimer = setTimeout(async () => {

    const requestController = new AbortController(); // Create an object AbortController with two jobs: abort() and signal
    controller = requestController; // Assign to controller
    // Create a params for the link: for example: title=Atomic+Habit&limit=8&fields=title,author_name,first_publish_year,isbn
    const params = new URLSearchParams({
      title: query,
      limit: "8",
      fields: "title,author_name,first_publish_year,isbn",
    // fields: "*", // to inspect all available fields for a single result
    });

    // Axios and fetch work the same. If wanting to handle 404, 500 land in catch automatically, using axios instead. However, fetch is built-in
    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?${params}`, {signal: requestController.signal} // Assign the signal to this fetch request
      );

      
      if (!response.ok) {
        throw new Error(`Open Library returned ${response.status}`);
      }

      const data = await response.json();
      console.log(data);

      

      // Loop through data.docs (using browser's console to check the result) and ?? [] means: is data.docs null or undefined, this falls back an empty array rather than crashing with an error
      for (const book of data.docs ?? []) {
        if (!book.title) continue; // If this book has no title, skip and move to the next book in the loop

        const item = document.createElement("li"); // Create a list item
        const button = document.createElement("button"); // Create a button

        button.type = "button";
        button.textContent = [
          book.title,
          book.author_name?.[0],
          book.first_publish_year,
          book.isbn?.[0],
        ].filter(Boolean).join(" — "); // Add each book into button array, filter undefined, null and join valid values by -

        button.addEventListener("click", () => { // Listen to the user click, after choosing, titleInput turns into book title and suggestions clear out
          titleInput.value = book.title;
          author.value = book.author_name;
          isbn.value = book.isbn?.[0];
          suggestions.replaceChildren();
          suggestions.classList.remove("is-open");
        });

        item.append(button);
        suggestions.append(item);
      }

      if (suggestions.childElementCount > 0) {
        suggestions.classList.add("is-open");
      }
    } catch (error) {
        if (error.name !== "AbortError") { // To avoid whenever a request is aborted by the controller showing the error Could not search Open Library
            console.error("Could not search Open Library:", error);
        }
      
    }
  }, 300);
  
});

// Remove suggestion once user has chosen a book
document.addEventListener("click", (event) => {
  if (!event.target.closest(".book-search")) {
    suggestions.classList.remove("is-open");
  }
  });

// Create.ejs: when user chooses a name, other names will be grey out
const memberLinks = document.querySelectorAll(".member-links a");

// Two variables are created to take the values of the chosen name
const selectedUserInput = document.querySelector("#selectedUserId");
const selectedUserName = document.querySelector("#selectedUserName");

memberLinks.forEach((clickedLink) => {
  clickedLink.addEventListener("click", () => {
    console.log("Clicked element: ", clickedLink);
    memberLinks.forEach((link) => {
      link.classList.toggle("is-dimmed", link !== clickedLink);
    });

    selectedUserInput.value = clickedLink.id;
    selectedUserName.value = clickedLink.getAttribute("data-user-name");

  });
});