
import { getPokemon } from "./api.js";

const pokemonDetail = document.getElementById("pokemonDetail");

// Lấy ID từ URL
const params = new URLSearchParams(window.location.search);
const pokemonId = params.get("id");

// Màu sắc từng hệ Pokémon
const typeColors = {
    normal: "#A8A878",
    fire: "#F08030",
    water: "#6890F0",
    electric: "#F8D030",
    grass: "#78C850",
    ice: "#98D8D8",
    fighting: "#C03028",
    poison: "#A040A0",
    ground: "#E0C068",
    flying: "#A890F0",
    psychic: "#F85888",
    bug: "#A8B820",
    rock: "#B8A038",
    ghost: "#705898",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    fairy: "#EE99AC"
};

// Tên các chỉ số
const statNames = {
    hp: "HP",
    attack: "Attack",
    defense: "Defense",
    "special-attack": "Sp. Attack",
    "special-defense": "Sp. Defense",
    speed: "Speed"
};

// ==============================
// LOAD POKEMON DETAIL
// ==============================

async function loadPokemonDetail() {
    try {
        if (!pokemonId || !/^\d+$/.test(pokemonId)) {
            throw new Error("Invalid Pokémon ID");
        }

        const pokemon = await getPokemon(pokemonId);

        displayPokemonDetail(pokemon);

        document.title =
            `${pokemon.name} | Pokémon Database Pro`;

    } catch (error) {
        pokemonDetail.innerHTML = `
            <div class="error-detail">
                <h2>Pokémon Not Found!</h2>
                <p>Cannot load Pokémon information.</p>
                <a href="index.html">Back to Pokédex</a>
            </div>
        `;

        console.error(error);
    }
}

// ==============================
// DISPLAY POKEMON DETAIL
// ==============================

function displayPokemonDetail(pokemon) {

    // Ảnh Pokémon
    const image =
        pokemon.sprites.other["official-artwork"].front_default
        || pokemon.sprites.front_default;

    // Lấy hệ chính
    const primaryType = pokemon.types[0].type.name;

    const mainColor = typeColors[primaryType] || "#ff9f1c";

    // Tạo danh sách hệ
    const typesHTML = pokemon.types.map(item => {
        const type = item.type.name;

        return `
            <span class="detail-type"
                style="background: ${typeColors[type] || "#64748b"}">

                ${type}

            </span>
        `;
    }).join("");

    // Tạo thanh chỉ số
    const statsHTML = pokemon.stats.map(item => {

        const name = item.stat.name;
        const value = item.base_stat;

        const percentage = Math.min(value / 180 * 100, 100);

        return `
            <div class="stat-item">

                <div class="stat-info">

                    <span>${statNames[name] || name}</span>

                    <strong>${value}</strong>

                </div>

                <div class="stat-bar">
                    <div
                        class="stat-fill"
                        style="
                            width: ${percentage}%;
                            background: ${mainColor};
                        ">
                    </div>
                </div>

            </div>
        `;

    }).join("");

    // Danh sách kỹ năng
    const abilitiesHTML = pokemon.abilities.map(item => {

        return `
            <span class="ability-badge">
                ${item.ability.name.replaceAll("-", " ")}
            </span>
        `;

    }).join("");

    // Một số chiêu thức
    const movesHTML = pokemon.moves.slice(0, 8).map(item => {

        return `
            <span class="move-badge">
                ${item.move.name.replaceAll("-", " ")}
            </span>
        `;

    }).join("");

    // Tổng chỉ số
    const totalStats = pokemon.stats.reduce(
        (sum, item) => sum + item.base_stat,
        0
    );

    // Hiển thị giao diện
    pokemonDetail.innerHTML = `

        <!-- HERO -->
        <section
            class="detail-hero"
            style="
                --pokemon-color: ${mainColor};
                background:
                    radial-gradient(
                        circle at 80% 40%,
                        ${mainColor}55,
                        transparent 45%
                    ),
                    linear-gradient(135deg, #222337, #171827);
            ">

            <div class="row align-items-center">

                <div class="col-md-6 detail-information">

                    <p class="detail-number">
                        NATIONAL POKÉDEX
                        #${String(pokemon.id).padStart(4, "0")}
                    </p>

                    <h1 class="pokemon-detail-name">
                        ${pokemon.name}
                    </h1>

                    <div class="detail-types">
                        ${typesHTML}
                    </div>

                    <p class="detail-description">
                        Discover the abilities and statistics
                        of this Pokémon.
                    </p>

                    <div class="quick-info">

                        <div class="quick-info-item">
                            <span>HEIGHT</span>
                            <strong>${(pokemon.height / 10).toFixed(1)} m</strong>
                        </div>

                        <div class="quick-info-item">
                            <span>WEIGHT</span>
                            <strong>${(pokemon.weight / 10).toFixed(1)} kg</strong>
                        </div>

                        <div class="quick-info-item">
                            <span>EXP</span>
                            <strong>${pokemon.base_experience ?? "N/A"}</strong>
                        </div>

                    </div>

                </div>

                <div class="col-md-6 text-center">

                    <div class="pokemon-image-container">

                        <div class="image-glow"></div>

                        <img
                            src="${image || ""}"
                            alt="${pokemon.name}"
                            class="detail-pokemon-image"
                        >

                    </div>

                </div>

            </div>

        </section>

        <!-- STATS -->
        <section class="detail-section">

            <div class="section-heading">
                <span>01</span>
                <h2>Base Statistics</h2>
            </div>

            <div class="detail-panel">

                <div class="total-stats">
                    <span>TOTAL BASE STATS</span>
                    <strong>${totalStats}</strong>
                </div>

                ${statsHTML}

            </div>

        </section>

        <!-- ABILITIES -->
        <section class="detail-section">

            <div class="section-heading">
                <span>02</span>
                <h2>Abilities</h2>
            </div>

            <div class="detail-panel">

                <div class="abilities-list">
                    ${abilitiesHTML}
                </div>

            </div>

        </section>

        <!-- MOVES -->
        <section class="detail-section">

            <div class="section-heading">
                <span>03</span>
                <h2>Moves</h2>
            </div>

            <div class="detail-panel">

                <div class="moves-list">
                    ${movesHTML}
                </div>

            </div>

        </section>

    `;
}

// ==============================
// START
// ==============================

loadPokemonDetail();
