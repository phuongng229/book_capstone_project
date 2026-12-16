const filterButton = document.querySelector(".book-search > button");
const filterMenu = document.querySelector("#book-filter");

if (filterButton && filterMenu) {
  filterButton.addEventListener("click", () => {
    filterMenu.classList.toggle("is-open");
  });
}

// Remove suggestion once user has chosen a filter
document.addEventListener("click", (event) => {
  if (!event.target.closest(".book-search")) {
    filterMenu.classList.remove("is-open");
  }
  });