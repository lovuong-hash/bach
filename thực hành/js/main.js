
import { getPokemonSpecies, getPokemon, getPokemonByType } from "./api.js";

// ==============================
// DOM ELEMENTS
// ==============================

const pokemonList = document.getElementById("pokemonList");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const typeFilter = document.getElementById("typeFilter");
const sortFilter = document.getElementById("sortFilter");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageNumber = document.getElementById("pageNumber");
const pokemonCount = document.getElementById("pokemonCount");
const themeToggle = document.getElementById("themeToggle");
const genButtons = document.querySelectorAll(".gen-btn");

// ==============================
// CONFIGURATION
// ==============================

const LIMIT = 24;

const GENERATION_RANGES = {
    1: [1, 151],
    2: [152, 251],
    3: [252, 386],
    4: [387, 493],
    5: [494, 649],
    6: [650, 721],
    7: [722, 809],
    8: [810, 905],
    9: [906, 1025]
};

let allPokemon = [];
let currentFilteredList = [];
let currentPage = 1;
let currentGeneration = "all";

// ==============================
// THEME SYSTEM
// ==============================

let currentTheme = localStorage.getItem("theme") || "dark";

function applyTheme() {
    document.body.classList.toggle(
        "light-mode",
        currentTheme === "light"
    );

    if (themeToggle) {
        themeToggle.textContent =
            currentTheme === "light" ? "🌙" : "☀️";
    }
}

applyTheme();

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        currentTheme =
            currentTheme === "dark" ? "light" : "dark";

        localStorage.setItem("theme", currentTheme);
        applyTheme();
    });
}

// ==============================
// LOAD POKEMON
// ==============================

async function loadPokemon() {
    try {
        pokemonList.innerHTML = `
            <p class="text-center">Loading Pokémon...</p>
        `;

        const data = await getPokemonSpecies();

        allPokemon = data.results;

        applyFiltersAndSort();

    } catch (error) {
        pokemonList.innerHTML = `
            <p class="text-center">
                Cannot load Pokémon. Please try again.
            </p>
        `;

        console.error(error);
    }
}

// ==============================
// FILTER, SEARCH AND SORT
// ==============================

async function applyFiltersAndSort() {
    const selectedType = typeFilter.value;
    const sortValue = sortFilter.value;
    const keyword = searchInput.value.toLowerCase().trim();

    pokemonList.innerHTML = `
        <p class="text-center">Loading...</p>
    `;

    try {
        let baseList = allPokemon;

        // LỌC THEO GEN
        if (currentGeneration !== "all") {
            const range = GENERATION_RANGES[currentGeneration];

            if (range) {
                baseList = baseList.filter(pokemon => {
                    const id = Number(
                        pokemon.url.split("/").filter(Boolean).pop()
                    );

                    return id >= range[0] && id <= range[1];
                });
            }
        }

        // LỌC THEO TYPE
        if (selectedType !== "all") {
            const typeList = await getPokemonByType(selectedType);

            const typeIds = new Set(
                typeList.map(pokemon =>
                    Number(
                        pokemon.url.split("/").filter(Boolean).pop()
                    )
                )
            );

            baseList = baseList.filter(pokemon => {
                const id = Number(
                    pokemon.url.split("/").filter(Boolean).pop()
                );

                return typeIds.has(id);
            });
        }

        // TÌM KIẾM
        let result = baseList.filter(pokemon => {
            const id = pokemon.url.split("/").filter(Boolean).pop();

            return (
                pokemon.name.includes(keyword) ||
                id === keyword
            );
        });

        // SẮP XẾP
        if (sortValue === "name") {
            result.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
        } else {
            result.sort((a, b) => {
                const idA = Number(
                    a.url.split("/").filter(Boolean).pop()
                );

                const idB = Number(
                    b.url.split("/").filter(Boolean).pop()
                );

                return idA - idB;
            });
        }

        currentFilteredList = result;
        currentPage = 1;

        renderPokemon();

    } catch (error) {
        pokemonList.innerHTML = `
            <p class="text-center">
                Error applying filters.
            </p>
        `;

        console.error(error);
    }
}

// ==============================
// GENERATION FILTER
// ==============================

genButtons.forEach(button => {
    button.addEventListener("click", () => {

        genButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        const selectedGen = button.dataset.gen;

        currentGeneration =
            selectedGen === "all"
                ? "all"
                : String(selectedGen).replace("gen", "");

        applyFiltersAndSort();
    });
});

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

window.addFavorite = function(id, button) {
    let favorites = getFavorites();

    id = Number(id);

    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);

        button.classList.remove("active");
        button.innerHTML = "♡";
        button.title = "Add to Favorites";

    } else {
        favorites.push(id);

        button.classList.add("active");
        button.innerHTML = "♥";
        button.title = "Remove from Favorites";
    }

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );
};

// ==============================
// RENDER POKEMON
// ==============================

async function renderPokemon() {
    const start = (currentPage - 1) * LIMIT;

    const currentData = currentFilteredList.slice(
        start,
        start + LIMIT
    );

    if (currentData.length === 0) {
        pokemonList.innerHTML = `
            <p class="text-center">No Pokémon found.</p>
        `;

        pageNumber.textContent = "Page 0 / 0";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        pokemonCount.textContent = "0 Pokémon";

        return;
    }

    pokemonList.innerHTML = `
        <p class="text-center">Loading...</p>
    `;

    try {
        const details = await Promise.all(
            currentData.map(async item => {
                const id = item.url.split("/").filter(Boolean).pop();

                return await getPokemon(id);
            })
        );

        pokemonList.innerHTML = "";

        details.forEach(pokemon => {

            const image =
                pokemon.sprites.other["official-artwork"].front_default ||
                pokemon.sprites.front_default;

            const types = pokemon.types.map(
                item => item.type.name
            );

            const isFavorite = getFavorites().includes(pokemon.id);

            const card = document.createElement("div");

            card.className = "col-6 col-md-4 col-lg-3";

            card.innerHTML = `
                <div class="pokemon-card">

                    <button
                        class="favorite-btn ${isFavorite ? "active" : ""}"
                        onclick="addFavorite(${pokemon.id}, this)"
                        title="${isFavorite ? "Remove from Favorites" : "Add to Favorites"}">

                        ${isFavorite ? "♥" : "♡"}

                    </button>

                    <a
                        href="pokemon.html?id=${pokemon.id}"
                        class="pokemon-detail-link">

                        <img
                            src="${image || ""}"
                            alt="${pokemon.name}"
                        >

                        <p class="pokemon-id">
                            #${String(pokemon.id).padStart(4, "0")}
                        </p>

                        <h5>${pokemon.name}</h5>

                        <div>
                            ${types.map(type => `
                                <span class="type-badge type-${type}">
                                    ${type}
                                </span>
                            `).join("")}
                        </div>

                    </a>

                </div>
            `;

            pokemonList.appendChild(card);
        });

        // PHÂN TRANG
        const totalPages = Math.ceil(
            currentFilteredList.length / LIMIT
        ) || 1;

        pageNumber.textContent =
            `Page ${currentPage} / ${totalPages}`;

        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage >= totalPages;

        pokemonCount.textContent =
            `${currentFilteredList.length} Pokémon`;

    } catch (error) {
        pokemonList.innerHTML = `
            <p class="text-center">
                Error loading Pokémon details.
            </p>
        `;

        console.error(error);
    }
}

// ==============================
// PAGINATION
// ==============================

prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        renderPokemon();
    }
});

nextBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(
        currentFilteredList.length / LIMIT
    );

    if (currentPage < totalPages) {
        currentPage++;
        renderPokemon();
    }
});

// ==============================
// SEARCH AND FILTER EVENTS
// ==============================

searchBtn.addEventListener("click", applyFiltersAndSort);

searchInput.addEventListener("input", applyFiltersAndSort);

typeFilter.addEventListener("change", applyFiltersAndSort);

sortFilter.addEventListener("change", applyFiltersAndSort);

// ==============================
// START APPLICATION
// ==============================

loadPokemon();
