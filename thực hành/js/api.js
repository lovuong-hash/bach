const API_URL = "https://pokeapi.co/api/v2";

// Lấy danh sách toàn bộ loài Pokémon
export async function getPokemonSpecies() {
    const response = await fetch(`${API_URL}/pokemon-species?limit=2000`);
    if (!response.ok) throw new Error("Không thể tải danh sách Pokémon");
    return await response.json();
}

// Lấy danh sách Pokémon theo hệ (Type)
export async function getPokemonByType(typeName) {
    const response = await fetch(`${API_URL}/type/${typeName}`);
    if (!response.ok) throw new Error("Không thể tải danh sách theo hệ");
    const data = await response.json();
    // PokéAPI trả về cấu trúc mảng bọc bên trong object pokemon
    return data.pokemon.map(p => p.pokemon);
}

// Lấy thông tin chi tiết 1 Pokémon
export async function getPokemon(id) {
    const response = await fetch(`${API_URL}/pokemon/${id}`);
    if (!response.ok) throw new Error("Không thể tải chi tiết Pokémon");
    return await response.json();
}