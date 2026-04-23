// ici ca va etre ma partie pour recup mes balise html

const blaguesContainer = document.getElementById('blaguesContainer');
const boutonNouvelleBlague = document.getElementById('boutonNouvelleBlague');
const boutonBlagueSuivante = document.getElementById('boutonBlagueSuivante');

const popupReponse = document.getElementById('popupReponse');
const contenuReponse = document.getElementById('contenuReponse');
const fermerPopup = document.getElementById('fermerPopup');

const ajouterBlagueBDDButton = document.getElementById('ajouterBlagueBDD');
const addJokeModal = document.getElementById('addJokeModal');
const closeModalSpan = document.querySelector('.close-modal');

const addbtn = document.querySelector('#ajout-btn');
const newBlagueInput = document.querySelector('#NewBlague');
const newResponseInput = document.querySelector('#NewResponse');

const imageReponseSrc = './assete/img/response.png';


// donnée pour l'ordre, les melanges etc
// 2. Données
// ===============================
let toutesLesBlagues = [];     
let blaguesOrdonnees = [];    
let currentJokeIndex = 0;     

// mis en local 
const blaguesStatiques = [
    { id: 1, blagues: "Quelle est la femelle du hamster ?", response: "L’Amsterdam" },
    { id: 2, blagues: "Que dit un oignon quand il se cogne ?", response: "Aïe" },
    { id: 3, blagues: "Quel est l'animal le plus heureux ?", response: "Le hibou, parce que sa femme est chouette." },
    { id: 4, blagues: "Pourquoi le football c'est rigolo ?", response: "Parce que Thierry en rit" },
    { id: 5, blagues: "Quel est le sport le plus fruité ?", response: "La boxe..." },
    { id: 6, blagues: "Que se fait un Schtroumpf quand il tombe ?", response: "Un Bleu" },
    { id: 7, blagues: "Quel est le comble pour un marin ?", response: "Avoir le nez qui coule" },
    { id: 8, blagues: "Qu'est ce que les enfants usent le plus à l'école ?", response: "Le professeur" },
    { id: 9, blagues: "Quel est le sport le plus silencieux ?", response: "Le para-chuuuut" },
    { id: 10, blagues: "Quel est le comble pour un joueur de bowling ?", response: "C’est de perdre la boule" }
];


// démarrage de l’application

document.addEventListener('DOMContentLoaded', async () => {

    if (!blaguesContainer || !boutonNouvelleBlague || !popupReponse) {
        console.error("Éléments HTML manquants.");
        return;
    }

    await chargerToutesLesBlagues();   // await pour chargé la blague
    afficherBlagueAleatoire();         // donc ca l'affiche aleratoirement

    // Boutons principaux
    boutonNouvelleBlague.addEventListener('click', afficherBlagueAleatoire);
    boutonBlagueSuivante.addEventListener('click', afficherBlagueSuivante);
    fermerPopup.addEventListener('click', fermerLaPopup);

    // Ajout de blague
    addbtn.onclick = handleAddJoke;

    //  partie modale que j'ai moyennement compris
    ajouterBlagueBDDButton.addEventListener('click', () => addJokeModal.style.display = 'flex');
    closeModalSpan.addEventListener('click', () => addJokeModal.style.display = 'none');
    addJokeModal.addEventListener('click', e => {
        if (e.target === addJokeModal) addJokeModal.style.display = 'none';
    });
});



//  chargement des blagues
async function chargerToutesLesBlagues() {
    toutesLesBlagues = [...blaguesStatiques];
    blaguesOrdonnees = [...blaguesStatiques];

    try {
        const response = await fetch('http://localhost:5000/getAll');
        const data = await response.json();

        // On ajoute les blagues venant de la base de données
        if (data.data?.length) {
            const jokesFromDb = data.data.map(joke => ({
                id: joke.id,
                blagues: joke.blagues,
                response: joke.response
            }));

            toutesLesBlagues.push(...jokesFromDb);
            blaguesOrdonnees.push(...jokesFromDb);
        }

    } catch (error) {
        console.error("Erreur chargement DB :", error);
    }

    shuffleArray(toutesLesBlagues); //shufflearray pour les melanger
}

// Affiche une blague au hasard
function afficherBlagueAleatoire() {
    blaguesContainer.innerHTML = '';
    const index = Math.floor(Math.random() * toutesLesBlagues.length);
    renderJoke(toutesLesBlagues[index]);
}

// Affiche les blagues une par une dans l’ordre
function afficherBlagueSuivante() {
    blaguesContainer.innerHTML = '';

    if (currentJokeIndex >= blaguesOrdonnees.length) {
        currentJokeIndex = 0;
    }

    renderJoke(blaguesOrdonnees[currentJokeIndex]);
    currentJokeIndex++;
}

// Crée les éléments HTML d’une blague
function renderJoke(blague) {
    const div = document.createElement('div');
    div.className = 'blague-container';

    const p = document.createElement('p');
    p.textContent = `${blague.id ?? ''} ${blague.blagues}`;

    const img = document.createElement('img');
    img.src = imageReponseSrc;
    img.className = 'reponse-image';
    img.onclick = () => afficherReponse(blague.response);

    div.append(p, img);
    blaguesContainer.appendChild(div);
}



// 6. Popup qui affiche la rep

function afficherReponse(reponse) {
    contenuReponse.textContent = reponse;
    popupReponse.style.display = 'block';
}

function fermerLaPopup() {
    popupReponse.style.display = 'none';
}


// shuffle le tableau

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}


// ajouter sois meme la blague (compliqué a comprendre)
async function handleAddJoke() {
    const blagueValue = newBlagueInput.value.trim();
    const responseValue = newResponseInput.value.trim();

    if (!blagueValue || !responseValue) {
        alert("Remplis les deux champs !");
        return;
    }

    try {
        const response = await fetch('http://localhost:5000/insert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ blague: blagueValue, response: responseValue })
        });

        const result = await response.json();

        if (result.success) {
            const nouvelleBlague = {
                id: result.data.id,
                blagues: blagueValue,
                response: responseValue
            };

            toutesLesBlagues.push(nouvelleBlague);
            blaguesOrdonnees.push(nouvelleBlague);

            shuffleArray(toutesLesBlagues);
            afficherBlagueAleatoire();

            newBlagueInput.value = '';
            newResponseInput.value = '';
            addJokeModal.style.display = 'none';
        }

    } catch (error) {
        console.error("Erreur ajout blague :", error);
    }
}
