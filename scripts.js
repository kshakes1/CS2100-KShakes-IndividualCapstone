const swappers = document.querySelectorAll("[data-screen]"); 
const screens = document.querySelectorAll('.screen');
const pokemonName = document.getElementById('pokemon-name');
const pokemonDexId = document.getElementById('pokedex-id');
const pokemonType = document.getElementById('pokemon-type');
const pokemonShiny = document.getElementById('shiny-value');
const openBoxButton = document.getElementById('open-box-button');
const resultCardImage = document.getElementById('result-card-photo');
const resultCard = document.getElementById("result-card");

// variables  and listeners for collection screen

const collectionGrid = document.getElementById("card-display-box");
const collectionMessage = document.getElementById('collection-empty-message');
const collectionSearch = document.getElementById("collection-searchbar");
const collectionType = document.getElementById("collection-type-dropdown");
const collectionSort = document.getElementById("collection-sortby-dropdown");
const collectionShiny = document.getElementById("collection-shiny-check");
let collectionEntries = [];

collectionSearch.addEventListener("input", displayCollection);
collectionType.addEventListener("change", displayCollection);
collectionSort.addEventListener("change", displayCollection);
collectionShiny.addEventListener("change", displayCollection);

const batchSize = 30;
let batchOffset = 0;
const speciesCount = 1025;

// variables and listeners for library screen

const libraryGrid = document.getElementById("library-display-box");
const librarySearch = document.getElementById("library-searchbar");
const libraryType = document.getElementById("library-type-dropdown");
const librarySort = document.getElementById("library-sortby-dropdown");
const libraryShiny = document.getElementById("library-shiny-check");
const loadMoreButton = document.getElementById("library-load-more-button");
const libraryMessage = document.getElementById('library-empty-message');
librarySearch.addEventListener("input", doLibraryFilter);

librarySort.addEventListener("change", doLibraryFilter);
libraryType.addEventListener("change", doLibraryFilter);
libraryShiny.addEventListener("change", doLibraryFilter);
loadMoreButton.addEventListener("click", loadLibraryBatch);
let fullLibraryList = [];
let currentLibraryList = [];

// variables for saving collection in local storage

const savedCollection = localStorage.getItem("collection");
const collection = savedCollection ? JSON.parse(savedCollection) : [];

// variables for daily limit and testing

const TESTING = true;
const openBoxMessage = document.getElementById("open-box-message");

if (!TESTING && hasOpenedToday()) {

    lockOpenBox();

}

// variables for trainer profile form

const trainerForm = document.getElementById("trainer-form");
const trainerName = document.getElementById("trainer-name");
const trainerType = document.getElementById("trainer-type");
const trainerId = document.getElementById("trainer-id");
const trainerNameError = document.getElementById("trainer-name-error");
const trainerTypeError = document.getElementById("trainer-type-error");
const trainerIdError = document.getElementById("trainer-id-error");
const trainerSuccess = document.getElementById("trainer-success");
const savedTrainer = localStorage.getItem("trainer");

if (savedTrainer) {

    const trainer = JSON.parse(savedTrainer);
    trainerName.value = trainer.name;
    trainerType.value = trainer.type;
    trainerId.value = trainer.id;

}

/**
 * hides each screen when correlating button is clicked
 */
swappers.forEach(swapper => {

    swapper.addEventListener("click", async () => {

        screens.forEach(screen => {

            screen.classList.add('hide');
        
        });
        
        const currentScreenId = swapper.dataset.screen;
        document.getElementById(currentScreenId).classList.remove('hide');

        if (currentScreenId === "collection-screen") {

            renderCollection();

        }

        if (currentScreenId === "library-screen") {

            if (fullLibraryList.length === 0) {

                await fillLibrary();

                loadLibraryBatch();

            }

        }

    });

});

/**
 * rolls for random pokemon when button is clicked
 */
openBoxButton.addEventListener("click", async () => {

    if (!TESTING && hasOpenedToday()) {

        return;

    }

    openBoxButton.disabled = true;

    try {

        openBoxMessage.textContent = "";

        const pokemonId = getRandomNumber(1025);
        const isShiny = getRandomNumber(TESTING ? 2 : 50) === 1; // 1 in 2 while testing, 1 in 50 for real
        const url = `https://pokeapi.co/api/v2/pokemon/${pokemonId}`;

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("PokeAPI error: " + response.status);
        }

        const data = await response.json();

        pokemonName.textContent = data.name;
        pokemonDexId.textContent = data.id;
        pokemonType.textContent = data.types.map(t => t.type.name).join(", ");
        pokemonShiny.textContent = isShiny ? "Yes" : "No";

        resultCardImage.src = isShiny 
                            ? data.sprites.other.home.front_shiny || data.sprites.front_shiny
                            : data.sprites.other.home.front_default || data.sprites.front_default;
        resultCardImage.alt = isShiny
                            ? `shiny ${data.name}`
                            : data.name;
        resultCard.classList.remove("hide");

        // saves data in collection and local storage
        collection.push({id: data.id, shiny: isShiny});
        localStorage.setItem("collection", JSON.stringify(collection));
        localStorage.setItem("lastOpened", new Date().toDateString());

    } catch (error) {

        console.error(error);
        openBoxMessage.textContent = "Couldn't open the box. Check your connection and try again!";

    } finally {

        openBoxButton.disabled = false;

    }

    if (!TESTING && hasOpenedToday()) {

        lockOpenBox();

    }

});

/**
 * validates trainer form on submit
 */
trainerForm.addEventListener("submit", (event) => {

    //name

    event.preventDefault();
    const name = trainerName.value.trim();

    if (name === "") {

        trainerNameError.textContent = "Please enter a name!";

    } else if (name.length < 3 || name.length > 15) {

        trainerNameError.textContent = "Name must be between 3-15 characters!";

    } else {

        trainerNameError.textContent = "";

    }

    //type

    const type = trainerType.value;

    if (type === "") {

        trainerTypeError.textContent = "Please choose a favourite type!";

    } else {

        trainerTypeError.textContent = "";

    }

    //id

    const id = trainerId.value.trim();

    if (id === "") {

        trainerIdError.textContent = "Please enter a trainer ID!";

    } else if (!/^\d{6}$/.test(id)) {

      trainerIdError.textContent = "Trainer ID must be exactly 6 digits!";
        
    } else {

        trainerIdError.textContent = "";

    }

    // success

    if (trainerNameError.textContent === "" && trainerIdError.textContent === "" && trainerTypeError.textContent === "") {

        trainerSuccess.textContent = "Profile Saved!";
        localStorage.setItem("trainer", JSON.stringify({name: name, type: type, id: id}));

    } else {

        trainerSuccess.textContent = "";
        
    }

});

/**
 * returns a random number from 1 to max, inclusive
 * @param {number} max - the endpoint of the range of random numbers
 * @returns {number} the random number picked
 */
function getRandomNumber(max) {

    return Math.floor(Math.random() * max) + 1;

}

/**
 * checks if a lootbox has been opened for the day
 * @returns {boolean} whether or not a lootbox has been opened today
 */
function hasOpenedToday() {

    return localStorage.getItem("lastOpened") === new Date().toDateString();

}

/**
 * disables the open lootbox button and displays a message
 * @returns {object}
 */
function lockOpenBox() {

    openBoxButton.disabled = true;
    openBoxMessage.textContent = "You've opened today's box. Come back tomorrow!";

}

/**
 * creates card using stored data
 * @returns {void}
 */
function createCard(data, isShiny) {

    const card = document.createElement("li");
    card.classList.add("card");

    const sprite = document.createElement("img");
    sprite.src = isShiny
                ? data.sprites.other.home.front_shiny || data.sprites.front_shiny
                : data.sprites.other.home.front_default || data.sprites.front_default;
    sprite.alt = isShiny ? `shiny ${data.name}` : data.name;

    const name = document.createElement("p");
    name.classList.add("card-name");
    name.textContent = data.name;

    const id = document.createElement("p");
    id.classList.add("card-id");
    id.textContent = `#${data.id}`;

    const type = document.createElement("p");
    type.classList.add("card-type");
    type.textContent = data.types.map (t => 
        t.type.name[0].toUpperCase() + 
        t.type.name.slice(1)).join(", ");

    card.append(sprite, name, id, type);

    const typeNames = data.types.map(t => t.type.name);
    card.style.setProperty("--type-1", `var(--${typeNames[0]})`);
    card.style.setProperty("--type-2", `var(--${typeNames[1] || typeNames[0]})`);

    return card;

}

/**
 * Fetches every saved Pokémon, then displays them.
 */
async function renderCollection() {

    const results = await Promise.all(
        collection.map(entry =>
            fetch(`https://pokeapi.co/api/v2/pokemon/${entry.id}`)
                .then(response => response.json())
        )
    );

    collectionEntries = results.map((data, i) => ({
        data: data,
        shiny: collection[i].shiny
    }));

    displayCollection();

}

/**
 * Filters and sorts the loaded collection, then draws the cards.
 */
function displayCollection() {

    const search = collectionSearch.value.trim().toLowerCase();
    const type = collectionType.value;
    const sortBy = collectionSort.value;
    const shinyOnly = collectionShiny.checked;

    let list = collectionEntries.filter(entry => entry.data.name.includes(search));

    if (type !== "all") {

        list = list.filter(entry => entry.data.types.some(t => t.type.name === type));

    }

    if (shinyOnly) {

        list = list.filter(entry => entry.shiny);

    }

    if (sortBy === "name") {

        list.sort((a, b) => a.data.name.localeCompare(b.data.name));

    } else {

        list.sort((a, b) => a.data.id - b.data.id);

    }

    if (collection.length === 0) {

        collectionMessage.textContent = "No Pokemon collected yet. Open your first box!";

    } else if (list.length === 0) {

        collectionMessage.textContent = "No Pokemon match these filters.";

    } else {

        collectionMessage.textContent = "";

    }

    collectionGrid.replaceChildren();
    list.forEach(entry => collectionGrid.append(createCard(entry.data, entry.shiny)));

}

async function loadLibraryBatch() {

    loadMoreButton.disabled = true;

    const batchList = currentLibraryList.slice(batchOffset, batchOffset + batchSize);

    const batchData = await Promise.all(

        batchList.map(item => 

            fetch(item.url)
                .then(response => response.json())

        )

    );

    batchData.forEach(entry => libraryGrid.append(createCard(entry, libraryShiny.checked)));
    batchOffset += batchList.length;

    loadMoreButton.disabled = batchOffset >= currentLibraryList.length;

}

async function fillLibrary() {

    const url = `https://pokeapi.co/api/v2/pokemon?limit=${speciesCount}&offset=0`;
    const response = await fetch(url);
    fullLibraryList = (await response.json()).results;
    currentLibraryList = fullLibraryList.slice();

}

function resetLibrary() {

    batchOffset = 0;
    libraryGrid.replaceChildren();
    loadLibraryBatch();

}

async function doLibraryFilter() {

    const search = librarySearch.value.trim().toLowerCase();
    const type = libraryType.value;
    const sortBy = librarySort.value;

    let list = fullLibraryList.filter(entry => entry.name.includes(search));

    if (type !== "all") {

        const typeUrl = `https://pokeapi.co/api/v2/type/${type}`;
        const typeResponse = await fetch(typeUrl);
        const typeData = await typeResponse.json();

        const typeNames = typeData.pokemon.map(data => data.pokemon.name);

        list = list.filter(entry => typeNames.includes(entry.name));

    }
    
    if (sortBy === "name") {

        list.sort((a, b) => a.name.localeCompare(b.name));

    }

    if (list.length === 0) {

        libraryMessage.textContent = "No Pokemon match these filters.";

    } else {

        libraryMessage.textContent = "";

    }

    currentLibraryList = list;
    resetLibrary();

}
