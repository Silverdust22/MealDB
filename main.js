const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const resultsContainer = document.getElementById("results-container");
const viewFavouritesButton = document.getElementById("view-favourites");
let newWindow = null;

// Function to display search results
const displayResults = (meals) => {
  resultsContainer.innerHTML = ""; // Clear previous results
  meals.forEach((meal) => {
    const mealElement = document.createElement("div");
    mealElement.classList.add("meal-card");

    mealElement.innerHTML = `
            <h2>${meal.strMeal}</h2>
            <img src="${meal.strMealThumb}" width="200" alt="${meal.strMeal}">
            <h3>Category: ${meal.strCategory}</h3>
            <h3>Area: ${meal.strArea}</h3>
            <h4>Instructions:</h4>
            <p class="instructions">${meal.strInstructions.slice(0, 300)}...</p>
            <button class="read-more-btn">Read More</button>
            <button class="fav-btn">❤️ Add to Favourites</button>
            <p>${meal.strYoutube ? `<a href="${meal.strYoutube}" target="_blank">Watch Video</a>` : "No video available"}</p>  
        `;
    const button = mealElement.querySelector(".read-more-btn");
    button.addEventListener("click", () => {
      const instructionsParagraph = mealElement.querySelector(".instructions");
      if (button.textContent === "Read More") {
        instructionsParagraph.textContent = meal.strInstructions;
        button.textContent = "Read Less";
      } else {
        instructionsParagraph.textContent =
          meal.strInstructions.slice(0, 300) + "...";
        button.textContent = "Read More";
      }
    });

    const favButton = mealElement.querySelector(".fav-btn");
    favButton.addEventListener("click", () => {
      let favourites = JSON.parse(localStorage.getItem("favourites")) || [];
      let currentMeal = meal;
      const alreadyExists = favourites.some((meal) => {
        return meal.idMeal === currentMeal.idMeal;
      });

      if (!alreadyExists) {
        favourites.push(meal);
        // Below: Convert the updated favourites array back into a JSON string and store it in localStorage under the key "favourites".
        // This allows the favourites list to persist across page reloads and be accessed later when rendering the favourites window.
        localStorage.setItem("favourites", JSON.stringify(favourites));
        // Below: If the favourites window is open and not closed, update it to reflect the new addition.
        if (newWindow && !newWindow.closed) {
          renderFavouritesWindow();
        }
        favButton.textContent = "✅ Added";
      } else {
        favButton.textContent = "❌ Already in Favourites";
      }
    });
    resultsContainer.appendChild(mealElement);
  });
};

// Function to search for meals by name
const searchMealByName = async (mealName) => {
  try {
    const response = await fetch(
      `https://themealdb.com/api/json/v1/1/search.php?s=${mealName}`,
    );

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    const data = await response.json();
    console.log(data);
    // Process the search results
    if (data.meals === null) {
      resultsContainer.innerHTML = "<p class='title'>Meal not found 🧑‍🍳</p>";
    } else {
      displayResults(data.meals);
    }
  } catch (error) {
    console.error("Error searching for meal:", error);
  }
};

// Function to render the favourites window
const renderFavouritesWindow = () => {
  console.log(newWindow);
  //Below: Get favourites from localStorage,convert JSON string into an array of objects,and if nothing exists,use empty array.
  const favourites = JSON.parse(localStorage.getItem("favourites")) || [];
  console.log(favourites);
  // Below: Check if the window is already open and not closed, if so reuse it, otherwise open a new one.
  const openWindow = () => {
    if (!newWindow || newWindow.closed) {
      newWindow = window.open("", "_blank");
    }
    return newWindow;
  };
  const win = openWindow();
  win.document.body.innerHTML = "";
  win.document.head.innerHTML = `
   <link rel="stylesheet" href="style.css">
`;
  win.document.title = "Favourite Meals";
  if (favourites.length === 0) {
    win.document.body.innerHTML = `
        <p class="title">No favourite meals yet🥘🍔🍜</p>
    `;
    return;
  }
  const viewFavouriteHeading = win.document.createElement("h1");
  viewFavouriteHeading.textContent = "Your Favourite Meals🥘🍔🍜🍨";
  viewFavouriteHeading.classList.add("title");
  win.document.body.append(viewFavouriteHeading);
  const viewFavouriteMeals = win.document.createElement("div");
  viewFavouriteMeals.id = "favourites-container";
  win.document.body.append(viewFavouriteMeals);
  favourites.forEach((meal) => {
    const mealCard = win.document.createElement("div");
    mealCard.classList.add("meal-card");
    mealCard.innerHTML = `
        <h2>${meal.strMeal}</h2>
        <img 
            src="${meal.strMealThumb}" 
            width="200"
            alt="${meal.strMeal}"
        >
        <h3>Category: ${meal.strCategory}</h3>
        <h3>Area: ${meal.strArea}</h3>
        <h4>Instructions:</h4>
        <p class="instructions">${meal.strInstructions.slice(0, 300)}...</p>
            <button class="read-more-btn">Read More</button>
            <button class="del-btn">❌ Remove from Favourites</button>
        <p>
            ${
              meal.strYoutube
                ? `<a href="${meal.strYoutube}" target="_blank">Watch Video</a>`
                : "No video available"
            }
        </p>
    `;
    const button = mealCard.querySelector(".read-more-btn");
    button.addEventListener("click", () => {
      const instructionsParagraph = mealCard.querySelector(".instructions");
      if (button.textContent === "Read More") {
        instructionsParagraph.textContent = meal.strInstructions;
        button.textContent = "Read Less";
      } else {
        instructionsParagraph.textContent =
          meal.strInstructions.slice(0, 300) + "...";
        button.textContent = "Read More";
      }
    });
    const delButton = mealCard.querySelector(".del-btn");
    delButton.addEventListener("click", () => {
      delButton.textContent = "Removing...";
     // Below: Simulate a delay to show the "Removing..." text before updating the favourites list and re-rendering the window.
      setTimeout(() => {
        // Below: Filter out the meal to be removed from the favourites array and update localStorage with the new array, then re-render the favourites window to reflect the change.
        const updatedFavourites = favourites.filter((fav) => {
          return fav.idMeal !== meal.idMeal;
        });
        // Below: Convert the updated favourites array back into a JSON string and store it in localStorage under the key "favourites".
        localStorage.setItem("favourites", JSON.stringify(updatedFavourites));
        renderFavouritesWindow();
      }, 500);
    });
    viewFavouriteMeals.append(mealCard);
  });
};

// Event listener for the search button
searchButton.addEventListener("click", () => {
  const searchTerm = searchInput.value;
  // Perform search logic here
  if (searchTerm.trim() !== "") {
    searchMealByName(searchTerm);
    searchInput.value = "";
  } else {
    resultsContainer.innerHTML = "<p class='title'>Please enter a meal name.</p>";
  }
});

// Event listener for the "View Favourites" button
viewFavouritesButton.addEventListener("click", () => {
  renderFavouritesWindow();
});
