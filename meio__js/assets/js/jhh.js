const pokemonList = document.getElementById('pokemonList');
const loadMoreButton = document.getElementById('loadMoreButton');

const maxRecords = 500;
const limit = 20;
let offset = 0;

function loadPokemonItens(offset, limit) {
    pokeApi.getPokemons(offset, limit).then((pokemons = []) => {
        const newHtml = pokemons.map((pokemon) => `
            <li class="pokemon ${pokemon.type}" 
                data-number="${pokemon.number}" 
                data-name="${pokemon.name}" 
                data-types="${pokemon.types.join(',')}" 
                data-photo="${pokemon.photo}">
                <span class="number">#${pokemon.number}</span>
                <span class="name">${pokemon.name}</span>

                <div class="detail">
                    <ol class="types">
                        ${pokemon.types.map((type) => `<li class="type ${type}">${type}</li>`).join('')}
                    </ol>
                    <img src="${pokemon.photo}" alt="${pokemon.name}">
                </div>
            </li>
        `).join('');

        pokemonList.innerHTML += newHtml;

        const items = document.querySelectorAll('.pokemon');

        items.forEach(item => {
            item.addEventListener('click', () => {
                const number = item.getAttribute('data-number');
                const name = item.getAttribute('data-name');
                const types = item.getAttribute('data-types').split(',');
                const photo = item.getAttribute('data-photo');


                const existingModal = document.getElementById('pokemonModal');
                if (existingModal) existingModal.remove();

                document.body.style.overflow = "hidden";

                // Monta o modal
                document.body.insertAdjacentHTML('beforeend', `
                    <div id="pokemonModal" class="modal ${types[0]}">
                        <div class="modal-content">
                            <div class="modal-secund-content">
                                <button id="closeModal" class="close" type="button"><i class="bi bi-arrow-left"></i></button>
                                <div class="modal-third-content">
                                    <h2 id="modalName" class="modal_nome">${name}</h2>
                                    <p class="modal_numero"><strong>#</strong> ${number}</p>
                                    <p class="modal_tipo">
                                        <strong></strong> 
                                        ${types.map(t => `<span class="type-badge ${t.trim()}">${t.trim()} </span>`).join('')}
                                    </p>
                                </div>
                                <img id="modalPhoto" class="modal_photo" src="${photo}" alt="${name}">
                            </div>
                            <div id="modalStatus" class="modal_status"></div>
                        </div>
                    </div>
                `);

                // Chama API para detalhes
                fetch(`https://pokeapi.co/api/v2/pokemon/${number}`)
                    .then(res => res.json())
                    .then(data => {
                        const species = data.species.name;
                        const height = (data.height / 10).toFixed(2) + " m";
                        const weight = (data.weight / 10).toFixed(1) + " kg";
                        const abilities = data.abilities.map(a => a.ability.name).join(', ');

                        const statusDiv = document.getElementById('modalStatus');
                        statusDiv.innerHTML = `
                            <span class="status-1">Species:</span><span class="status-2"><strong> ${species}</strong></span>
                            <span class="status-1">Height:</span><span class="status-2"><strong> ${height}</strong></span>
                            <span class="status-1">Weight:</span><span class="status-2"><strong> ${weight}</strong></span>
                            <span class="status-1">Abilities:</span><span class="status-2"><strong> ${abilities}</strong></span>
                        `;
                    });

                // Fechar modal
                document.getElementById('closeModal').addEventListener('click', () => {
                    const modal = document.getElementById('pokemonModal');
                    if (modal) {
                        modal.remove();
                        document.body.style.overflow = "auto";
                    }
                });
            });
        });
    });
}

loadPokemonItens(offset, limit);

loadMoreButton.addEventListener('click', () => {
    offset += limit;

    const qtdRecord = offset + limit;

    if (qtdRecord >= maxRecords) {
        const newLimit = maxRecords - offset;
        loadPokemonItens(offset, newLimit);

        loadMoreButton.parentElement.removeChild(loadMoreButton);
    } else {
        loadPokemonItens(offset, limit);
    }
});

