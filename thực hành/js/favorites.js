
import { getPokemon } from "./api.js";

const favoritesList = document.getElementById("favoritesList");
const favoriteCount = document.getElementById("favoriteCount");
const clearFavorites = document.getElementById("clearFavorites");

// ==============================
// FAVORITES SYSTEM
// ==============================

function getFavorites() {
    try {
        return JSON.parse(
            localStorage.getItem("favorites") || "[]"
        ).map(Number);
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );
}

// ==============================
// DISPLAY FAVORITES
// ==============================

async function displayFavorites() {
    const favorites = getFavorites();

    favoriteCount.textContent = favorites.length;

    favoritesList.innerHTML = "";

    if (favorites.length === 0) {
        favoritesList.innerHTML = `
            <div class="col-12">
                <div class="favorites-empty">
                    <div class="empty-icon">♡</div>
                    <h3>Your collection is empty</h3>
                    <p>
                        Discover your favorite Pokémon and
                        add them to your collection!
                    </p>
                    <a href="index.html" class="explore-btn">
                        Explore Pokémon
                    </a>
                </div>
            </div>
        `;

        return;
    }

    favoritesList.innerHTML = `
        <div class="col-12 text-center loading-favorites">
            <div class="spinner-border text-warning"></div>
            <p>Loading your collection...</p>
        </div>
    `;

    try {
        const pokemonData = await Promise.all(
            favorites.map(id => getPokemon(id))
        );

        favoritesList.innerHTML = "";

        pokemonData.forEach(pokemon => {
            const image =
                pokemon.sprites.other["official-artwork"].front_default ||
                pokemon.sprites.front_default;

            const types = pokemon.types.map(item => {
                const type = item.type.name;

                return `
                    <span class="type-badge type-${type}">
                        ${type}
                    </span>
                `;
            }).join("");

            const card = document.createElement("div");

            card.className = "col-6 col-md-4 col-lg-3 mb-4";

            card.innerHTML = `
                <div class="favorite-card">

                    <button
                        class="remove-favorite"
                        onclick="removeFavorite(${pokemon.id})"
                        title="Remove from Favorites">
                        ♥
                    </button>

                    <a
                        href="pokemon.html?id=${pokemon.id}"
                        class="favorite-link">

                        <div class="favorite-image">
                            <span class="favorite-id">
                                #${String(pokemon.id).padStart(4, "0")}
                            </span>

                            <img
                                src="${image || ""}"
                                alt="${pokemon.name}"
                                loading="lazy"
                            >
                        </div>

                        <div class="favorite-info">
                            <h5>${pokemon.name}</h5>

                            <div class="favorite-types">
                                ${types}
                            </div>
                        </div>

                    </a>

                    <div class="favorite-footer">
                        <a href="pokemon.html?id=${pokemon.id}">
                            View Details
                            <span>→</span>
                        </a>
                    </div>

                </div>
            `;

            favoritesList.appendChild(card);
        });

    } catch (error) {
        favoritesList.innerHTML = `
            <div class="col-12 text-center">
                <p class="text-danger">
                    Cannot load favorite Pokémon!
                </p>
                <button class="btn btn-warning" onclick="displayFavorites()">
                    Try Again
                </button>
            </div>
        `;

        console.error(error);
    }
}

// ==============================
// REMOVE FAVORITE
// ==============================

window.removeFavorite = function(id) {
    let favorites = getFavorites();

    favorites = favorites.filter(
        pokemonId => pokemonId !== Number(id)
    );

    saveFavorites(favorites);

    displayFavorites();
};

// Cho phép nút thử lại gọi hàm
window.displayFavorites = displayFavorites;

// ==============================
// CLEAR ALL FAVORITES
// ==============================

if (clearFavorites) {
    clearFavorites.addEventListener("click", () => {
        const favorites = getFavorites();

        if (favorites.length === 0) return;

        const confirmDelete = confirm(
            "Are you sure you want to remove all favorites?"
        );

        if (confirmDelete) {
            saveFavorites([]);
            displayFavorites();
        }
    });
}

// ==============================
// START
// ==============================

displayFavorites();
