const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resultsGrid = document.querySelector("#results-grid");
const contactForm = document.querySelector("#contact-form");

function showMessage(message) {
  if (!resultsGrid) return;
  resultsGrid.replaceChildren();
  const state = document.createElement("div");
  state.className = "empty-state";
  const text = document.createElement("p");
  text.textContent = message;
  state.append(text);
  resultsGrid.append(state);
}

function renderResults(results) {
  if (!resultsGrid) return;
  resultsGrid.replaceChildren();

  if (results.length === 0) {
    showMessage("No results found");
    return;
  }

  for (const result of results) {
    const card = document.createElement("article");
    card.className = "result-card";
    const image = document.createElement("img");
    image.src = result.imageUrl;
    image.alt = result.name;
    image.loading = "lazy";

    const content = document.createElement("div");
    content.className = "result-card-content";
    const title = document.createElement("h3");
    title.textContent = result.name;
    const description = document.createElement("p");
    description.textContent = result.description;
    content.append(title, description);
    card.append(image, content);
    resultsGrid.append(card);
  }
}

async function searchDestinations(keyword) {
  const normalizedKeyword = keyword.trim().toLowerCase();
  if (!normalizedKeyword) {
    showMessage("Enter a destination or try beach or temple.");
    return;
  }

  showMessage("Finding your next destination...");
  try {
    const response = await fetch("travel_recommendation_api.json");
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    let results;
    if (normalizedKeyword.includes("beach")) {
      results = data.beaches;
    } else if (normalizedKeyword.includes("temple")) {
      results = data.temples;
    } else if (normalizedKeyword.includes("countr")) {
      results = data.countries.flatMap((country) => country.cities);
    } else {
      results = [];
      for (const country of data.countries) {
        if (country.name.toLowerCase().includes(normalizedKeyword)) {
          results.push(...country.cities);
        } else {
          results.push(...country.cities.filter((city) =>
            city.name.toLowerCase().includes(normalizedKeyword)
          ));
        }
      }
    }
    renderResults(results);
  } catch (error) {
    console.error("Unable to load travel recommendations:", error);
    showMessage("Recommendations couldn't be loaded. Please try again.");
  }
}

if (searchForm && searchInput) {
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const keyword = searchInput.value;
    if (resultsGrid) {
      searchDestinations(keyword);
    } else {
      window.location.href = `index.html?q=${encodeURIComponent(keyword)}`;
    }
  });

  searchForm.addEventListener("reset", () => {
    if (resultsGrid) resultsGrid.replaceChildren();
    if (searchInput) searchInput.value = "";
  });

  const query = new URLSearchParams(window.location.search).get("q");
  if (query && resultsGrid) {
    searchInput.value = query;
    searchDestinations(query);
  }
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    window.alert("Thanks for reaching out! We'll be in touch soon.");
    contactForm.reset();
  });
}
