// 1. APPLICATION STATE

class Rezept {
    constructor(name, zutaten, kategorie, bewertung) {
        this.name = name;
        this.zutaten = zutaten;
        this.kategorie = kategorie;
        this.bewertung = bewertung;
    }
}

const state = {
    rezepte: [
        new Rezept('Spaghetti Carbonara', 'Pasta, Ei, Speck, Parmesan, Pfeffer', 'Hauptspeise', 5),
        new Rezept('Tom Yum Suppe', 'Garnelen, Zitronengras, Chili, Kokosmilch, Limette', 'Vorspeise', 4),
        new Rezept('Tiramisu', 'Mascarpone, Espresso, Löffelbiskuit, Kakao', 'Dessert', 5),
        new Rezept('Guacamole', 'Avocado, Limette, Zwiebel, Tomate, Koriander', 'Snack', 4)
    ]
};

// 2. STATE ACCESSORS/MUTATORS

function addRezept(name, zutaten, kategorie, bewertung) {
    state.rezepte.push(new Rezept(name, zutaten, kategorie, bewertung));
}

function deleteRezept(rezept) {
    const idx = state.rezepte.indexOf(rezept);

    if (idx !== -1) {
        state.rezepte.splice(idx, 1);
    }
}

function getFilteredRezepte(filterKategorie) {
    if (filterKategorie === 'Alle') {
        return state.rezepte.slice();
    }

    return state.rezepte.filter(function (rezept) {
        return rezept.kategorie === filterKategorie;
    });
}

// 3. DOM NODE REFERENCES

const rezeptName = document.getElementById('rezept-name');
const rezeptZutaten = document.getElementById('rezept-zutaten');
const rezeptKategorie = document.getElementById('rezept-kategorie');
const rezeptBewertung = document.getElementById('rezept-bewertung');
const addBtn = document.getElementById('add-btn');
const filterKategorie = document.getElementById('filter-kategorie');
const rezeptSummary = document.getElementById('rezept-summary');
const rezeptList = document.getElementById('rezept-list');
const statVorspeise = document.getElementById('stat-vorspeise');
const statHauptspeise = document.getElementById('stat-hauptspeise');
const statDessert = document.getElementById('stat-dessert');
const statSnack = document.getElementById('stat-snack');

// 4. DOM NODE CREATION FUNCTIONS

function createRezeptElement(rezept) {
    const listItem = document.createElement('li');
    listItem.classList.add('rezept-card');

    const kategorieBadge = document.createElement('span');
    kategorieBadge.classList.add('rezept-kategorie-badge');
    kategorieBadge.textContent = rezept.kategorie;
    kategorieBadge.setAttribute('data-kategorie', rezept.kategorie);
    listItem.append(kategorieBadge);

    const nameEl = document.createElement('h3');
    nameEl.classList.add('rezept-name');
    nameEl.textContent = rezept.name;
    listItem.append(nameEl);

    const zutatenEl = document.createElement('p');
    zutatenEl.classList.add('rezept-zutaten');
    zutatenEl.textContent = rezept.zutaten;
    listItem.append(zutatenEl);

    const bewertungEl = document.createElement('p');
    bewertungEl.classList.add('rezept-bewertung');

    let stars = '';
    for (let i = 0; i < rezept.bewertung; i++) {
        stars = stars + '★';
    }
    for (let i = 0; i < 5 - rezept.bewertung; i++) {
        stars = stars + '☆';
    }
    bewertungEl.textContent = stars;
    listItem.append(bewertungEl);

    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete-btn');
    deleteBtn.textContent = 'Löschen';
    deleteBtn.type = 'button';
    deleteBtn.addEventListener('click', (event) => onDeleteBtnClicked(rezept));

    listItem.append(deleteBtn);

    return listItem;
}

// 5. RENDER FUNCTION

function render() {
    rezeptList.innerHTML = '';

    const selectedKategorie = filterKategorie.value;
    const filtered = getFilteredRezepte(selectedKategorie);

    filtered.sort(function (a, b) {
        return b.bewertung - a.bewertung;
    });

    for (let i = 0; i < filtered.length; i++) {
        rezeptList.appendChild(createRezeptElement(filtered[i]));
    }

    rezeptSummary.textContent = state.rezepte.length + ' Rezepte gespeichert';

    statVorspeise.textContent = state.rezepte.filter(function (r) { return r.kategorie === 'Vorspeise'; }).length;
    statHauptspeise.textContent = state.rezepte.filter(function (r) { return r.kategorie === 'Hauptspeise'; }).length;
    statDessert.textContent = state.rezepte.filter(function (r) { return r.kategorie === 'Dessert'; }).length;
    statSnack.textContent = state.rezepte.filter(function (r) { return r.kategorie === 'Snack'; }).length;
}

// 6. EVENT HANDLERS

function onAddBtnClicked() {
    const name = rezeptName.value.trim();
    const zutaten = rezeptZutaten.value.trim();
    const kategorie = rezeptKategorie.value;
    let bewertung = Number(rezeptBewertung.value);

    if (name === '' || zutaten === '') {
        return;
    }

    if (bewertung < 1) {
        bewertung = 1;
    } else if (bewertung > 5) {
        bewertung = 5;
    }

    addRezept(name, zutaten, kategorie, bewertung);

    rezeptName.value = '';
    rezeptZutaten.value = '';
    rezeptKategorie.value = 'Hauptspeise';
    rezeptBewertung.value = '3';

    render();
}

function onDeleteBtnClicked(rezept) {
    deleteRezept(rezept);
    render();
}

function onFilterChanged() {
    render();
}

function onKeyDown(e) {
    if (e.key === 'Enter') {
        onAddBtnClicked();
    }
}

// 7. INIT BINDINGS (Basis)

addBtn.addEventListener('click', (event) => onAddBtnClicked());
filterKategorie.addEventListener('change', (event) => onFilterChanged());
rezeptName.addEventListener('keydown', (event) => onKeyDown(event));

// 8. INITIAL RENDER

render();

// ERWEITERUNG: API (TheMealDB)

// DOM Node References fuer die API-Erweiterung

const apiRandomBtn = document.getElementById('api-random-btn');
const apiLoading = document.getElementById('api-loading');
const apiError = document.getElementById('api-error');
const apiResult = document.getElementById('api-result');

// Helfer: Zutaten aus TheMealDB-Datensatz extrahieren

function extractIngredients(meal) {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
        const ingredient = meal['strIngredient' + i];
        const measure = meal['strMeasure' + i];

        if (ingredient && ingredient.trim() !== '') {
            const text = measure ? measure.trim() + ' ' + ingredient.trim() : ingredient.trim();
            ingredients.push(text);
        }
    }

    return ingredients.join(', ');
}

// Helfer: API-Kategorie auf unsere Kategorien abbilden

function mapCategory(apiCategory) {
    const dessertKeywords = ['Dessert', 'Cake', 'Pie', 'Ice', 'Chocolate', 'Pudding', 'Sweet'];
    const snackKeywords = ['Snack', 'Appetizer', 'Starter', 'Salad', 'Soup', 'Light'];

    for (let i = 0; i < dessertKeywords.length; i++) {
        if (apiCategory.toLowerCase().indexOf(dessertKeywords[i].toLowerCase()) !== -1) {
            return 'Dessert';
        }
    }

    for (let i = 0; i < snackKeywords.length; i++) {
        if (apiCategory.toLowerCase().indexOf(snackKeywords[i].toLowerCase()) !== -1) {
            return 'Snack';
        }
    }

    if (apiCategory.toLowerCase().indexOf('side') !== -1) {
        return 'Vorspeise';
    }

    return 'Hauptspeise';
}

// API-Aufruf: Zufallsrezept von TheMealDB laden

async function fetchRandomRecipe() {
    const url = 'https://www.themealdb.com/api/json/v1/1/random.php';

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('API antwortete mit Status ' + response.status);
    }

    const data = await response.json();

    if (!data.meals || data.meals.length === 0) {
        throw new Error('Kein Rezept gefunden');
    }

    return data.meals[0];
}

// API-Resultat im DOM anzeigen

function displayRandomRecipe(meal) {
    const name = meal.strMeal;
    const apiCategory = meal.strCategory || 'Sonstige';
    const kategorie = mapCategory(apiCategory);
    const zutaten = extractIngredients(meal);

    apiResult.innerHTML = '';

    const card = document.createElement('div');
    card.classList.add('api-result-card');

    const badge = document.createElement('span');
    badge.classList.add('rezept-kategorie-badge');
    badge.textContent = kategorie;
    badge.setAttribute('data-kategorie', kategorie);

    const title = document.createElement('h3');
    title.classList.add('api-result-name');
    title.textContent = name;

    const origin = document.createElement('p');
    origin.classList.add('api-result-origin');
    origin.textContent = 'Herkunft: ' + (meal.strArea || 'International') + '  |  Kategorie: ' + apiCategory;

    const ingredientsTitle = document.createElement('p');
    ingredientsTitle.classList.add('api-result-label');
    ingredientsTitle.textContent = 'Zutaten:';

    const ingredients = document.createElement('p');
    ingredients.classList.add('api-result-ingredients');
    ingredients.textContent = zutaten;

    const importBtn = document.createElement('button');
    importBtn.classList.add('api-import-btn');
    importBtn.textContent = 'In meine Sammlung übernehmen';
    importBtn.type = 'button';

    const ratingLabel = document.createElement('p');
    ratingLabel.classList.add('api-result-label');
    ratingLabel.textContent = 'Bewertung:';

    const ratingContainer = document.createElement('div');
    ratingContainer.classList.add('api-star-rating');

    let selectedRating = 3;
    let stars = [];

    for (let i = 1; i <= 5; i++) {
        const star = document.createElement('span');
        star.classList.add('api-star');

        if (i <= selectedRating) {
            star.classList.add('api-star--active');
        }

        star.textContent = '★';
        star.setAttribute('data-rating', i);

        star.addEventListener('click', function (event) {
            selectedRating = i;

            for (let j = 0; j < stars.length; j++) {
                if (j < selectedRating) {
                    stars[j].classList.add('api-star--active');
                } else {
                    stars[j].classList.remove('api-star--active');
                }
            }
        });

        stars.push(star);
        ratingContainer.append(star);
    }

    importBtn.addEventListener('click', (event) => {
        addRezept(name, zutaten, kategorie, selectedRating);

        apiResult.innerHTML = '';
        apiResult.classList.add('hidden');
        apiRandomBtn.disabled = false;

        render();
    });

    card.append(badge, title, origin, ingredientsTitle, ingredients, ratingLabel, ratingContainer, importBtn);
    apiResult.append(card);
    apiResult.classList.remove('hidden');
}

// Event-Handler fuer den API-Button

async function onRandomBtnClicked() {
    apiRandomBtn.disabled = true;
    apiError.classList.add('hidden');
    apiError.textContent = '';
    apiResult.innerHTML = '';
    apiResult.classList.add('hidden');
    apiLoading.classList.remove('hidden');

    try {
        const meal = await fetchRandomRecipe();

        apiLoading.classList.add('hidden');
        displayRandomRecipe(meal);
        apiRandomBtn.disabled = false;
    } catch (error) {
        apiLoading.classList.add('hidden');
        apiError.textContent = 'Fehler beim Laden: ' + error.message;
        apiError.classList.remove('hidden');
        apiRandomBtn.disabled = false;
    }
}

// Init Bindings fuer API-Erweiterung

apiRandomBtn.addEventListener('click', (event) => onRandomBtnClicked());
