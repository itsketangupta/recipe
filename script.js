const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const recipeList = document.getElementById("recipeList");
const recipeModal = document.getElementById("recipeModal");
const modalContent = document.getElementById("modalContent");
const closeModal = document.getElementById("closeModal");

searchBtn.addEventListener("click", async () => {
    const query = searchInput.value.trim();
    if (!query) {
        recipeList.innerHTML = "<p>Please enter a recipe name!</p>";
        return;
    }

    recipeList.innerHTML = "<p>Loading recipes... (It can take more time!!).</p>";

    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
        const data = await res.json();

        if (!data.meals) {
            recipeList.innerHTML = "<p>No recipes found!.</p>";
            return;
        }

        renderRecipeCards(data.meals);
    } catch (error) {
        recipeList.innerHTML = "<p>Something went wrong.</p>";
        console.error(error);
    }
});

function renderRecipeCards(meals) {
    recipeList.innerHTML = meals.map(meal => `
        <div class="recipe-card" data-id="${meal.idMeal}">
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <h3>${meal.strMeal}</h3>
            <p><b>${meal.strCategory}</b></p>
        </div>
    `).join("");

    document.querySelectorAll(".recipe-card").forEach(card => {
        card.addEventListener("click", () => showFullRecipe(card.dataset.id));
    });
}

async function showFullRecipe(id) {
    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await res.json();
        const meal = data.meals[0];

        let ingredients = "";
        for (let i = 1; i <= 60; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ingredient && ingredient.trim() !== "") {
                ingredients += `<li>${ingredient} - ${measure}</li>`;
            }
        }

        modalContent.innerHTML = `
            <h2>${meal.strMeal}</h2>
            <img src="${meal.strMealThumb}" style="width:100%; border-radius:10px; margin:10px 0;">
            <p><b>Category:</b> ${meal.strCategory}</p>
            <p><b>Area:</b> ${meal.strArea}</p>
            <h3>Ingredients:</h3>
            <ul class="ingredients">${ingredients}</ul>
            <h3>Instructions:</h3>
            <p>${meal.strInstructions}</p>
            ${meal.strYoutube ? `<p><a href="${meal.strYoutube}" target="_blank">🎬 Watch Video</a></p>` : ""}
        `;

        recipeModal.style.display = "flex";
    } catch (error) {
        console.error(error);
    }
}

closeModal.addEventListener("click", () => {
    recipeModal.style.display = "none";
});

window.addEventListener("click", e => {
    if (e.target === recipeModal) {
        recipeModal.style.display = "none";
    }
});

window.addEventListener("load", async () => {
    recipeList.innerHTML = "<p>Loading random recipes... (It can take more time!!).</p>";

    const meals = [];
    for (let i = 0; i < 60; i++) {
        try {
            const res = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
            const data = await res.json();
            meals.push(data.meals[0]);
        } catch (err) {
            console.error("Error fetching random recipe:", err);
        }
    }

    renderRecipeCards(meals);
});
