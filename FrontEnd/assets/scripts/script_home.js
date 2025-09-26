//----------------------------------------------------------------------
// Récupération et affichage des oeuvres et catégories
async function initGallery() {
    try {
        // Récupérer les oeuvres
        const worksResponse = await fetch("http://127.0.0.1:5678/api/works");
        if (!worksResponse.ok) throw new Error(`Erreur HTTP (works) : ${worksResponse.status}`);
        const works = await worksResponse.json();

        // Récupérer les catégories
        const categoriesResponse = await fetch("http://127.0.0.1:5678/api/categories");
        if (!categoriesResponse.ok) throw new Error(`Erreur HTTP (categories) : ${categoriesResponse.status}`);
        const categories = await categoriesResponse.json();

        // Supprimer les doublons de catégories
        const uniqueCategories = [...new Map(categories.map(cat => [cat.id, cat])).values()];

        // Afficher les oeuvres
        displayWorks(works);

        // Afficher les filtres
        displayCategories(uniqueCategories, works);

        } catch (error) {
        console.error("Erreur lors de l'initialisation :", error);
    }
}

//----------------------------------------------------------------------
// Affichage des oeuvres
function displayWorks(works) {
    const gallery = document.querySelector(".gallery");
    gallery.innerHTML = "";

    works.forEach(({ id, imageUrl, title }) => {
        const figure = document.createElement("figure");
        figure.dataset.id = id; //stock l'id de l'oeuvre dans l'élément pour la suppression
        figure.innerHTML = `<img src="${imageUrl}" alt="${title}"><figcaption>${title}</figcaption>`;
        gallery.appendChild(figure);
    });
}

//----------------------------------------------------------------------
// Affichage des catégories et filtres
function displayCategories(categories, works) {
    const container = document.querySelector(".container-filter");
    container.innerHTML = "";

    const setActive = button => {
        container.querySelectorAll(".button-filter").forEach(btn => btn.classList.remove("active-filter"));
        button.classList.add("active-filter");
    };

    // Bouton "Tous"
    const allButton = document.createElement("button");
    allButton.className = "button-filter";
    allButton.textContent = "Tous";
    allButton.onclick = () => { displayWorks(works); setActive(allButton); };
    container.appendChild(allButton);

    // Boutons par catégorie
    categories.forEach(({ id, name }) => {
        const btn = document.createElement("button");
        btn.className = "button-filter";
        btn.textContent = name;
        btn.onclick = () => { displayWorks(works.filter(w => w.categoryId === id)); setActive(btn); };
        container.appendChild(btn);
    });

    setActive(allButton);
}

//----------------------------------------------------------------------
// Lancer la galerie
initGallery();


//----------------------------------------------------------------------
// Détecte la page active et créé la class active sur le a actif
document.addEventListener("DOMContentLoaded", () => {
    const currentPage = window.location.pathname.split("/").pop();
    document.querySelectorAll("nav a").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });
});


//------------------------------------------------------------------
// Initialisation de l’état login/logout
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const modeEditBar = document.querySelector(".bar-edit");
    const btnModifier = document.querySelector(".btn-modifier");
    const loginLogoutLink = document.getElementById("login-logout");
    const filters = document.querySelector(".container-filter");

    if (token) {
        // Si utilisateur connecté alors on affiche édition
        modeEditBar.style.display = "flex";
        btnModifier.style.display = "inline-block";
        filters.style.display = "none";

        // Transformation login/logout
        loginLogoutLink.textContent = "logout";
        loginLogoutLink.addEventListener("click", (e) => {
            e.preventDefault();
            logout();
        });
    } else {
        // Si utilisateur déconnecté alors on cache édition
        modeEditBar.style.display = "none";
        btnModifier.style.display = "none";
        filters.style.display = "flex"

        // Lien reste "login"
        loginLogoutLink.textContent = "login";
        loginLogoutLink.setAttribute("href", "login.html");
    }
});

// Logout
function logout() {
    localStorage.removeItem("token");
    window.location.href = "home.html";
}

// ----------------------------------------------------------------------
// Création dynamique de la modale
const modal = document.createElement("aside");
modal.id = "modal-gallery";
modal.classList.add("modal");
modal.setAttribute("aria-hidden", "true");
modal.setAttribute("role", "dialog");

// Contenu de la modale
const modalContent = document.createElement("div");
modalContent.classList.add("modal-content");

// Bouton fermer
const closeBtn = document.createElement("span");
closeBtn.classList.add("close");
closeBtn.innerHTML = "&times;";
closeBtn.addEventListener("click", closeModal);

// Titre
const modalTitle = document.createElement("h3");
modalTitle.textContent = "Galerie photo";

// Container des images
const modalImagesContainer = document.createElement("div");
modalImagesContainer.classList.add("modal-images");

// Wrapper pour le bouton ajouter
const wrapperAjoutPhoto = document.createElement("div");
wrapperAjoutPhoto.classList.add("wrapperAjoutPhoto");

// Bouton ajouter
const btnAjoutPhoto = document.createElement("button");
btnAjoutPhoto.classList.add("btn-ajoutPhoto");
btnAjoutPhoto.textContent = "Ajouter une photo";
wrapperAjoutPhoto.appendChild(btnAjoutPhoto);
wrapperAjoutPhoto.style.display = "none";

// Assemblage de la modale
modalContent.append(closeBtn, modalTitle, modalImagesContainer, wrapperAjoutPhoto);
modal.appendChild(modalContent);
document.body.appendChild(modal);

// ----------------------------------------------------------------------
// Récupération des oeuvres
async function fetchWorks() {
    try {
        const res = await fetch("http://127.0.0.1:5678/api/works");
        if (!res.ok) throw new Error(`Erreur HTTP : ${res.status}`);
        return await res.json();
    } catch (err) {
        console.error("Erreur lors de la récupération des oeuvres :", err);
        return [];
    }
}

// ----------------------------------------------------------------------
// Récupération des catégories
async function fetchCategories() {
    try {
        const res = await fetch("http://127.0.0.1:5678/api/categories");
        if (!res.ok) throw new Error(`Erreur HTTP : ${res.status}`);
        return await res.json();
    } catch (err) {
        console.error("Erreur récupération catégories :", err);
        return [];
    }
}

// ----------------------------------------------------------------------
// Affichage des oeuvres dans la modale avec la corbeille
function displayWorksInModal(works) {
    modalImagesContainer.innerHTML = "";
    works.forEach(({ id, imageUrl, title }) => {
        const figure = document.createElement("figure");
        figure.dataset.id = id;
        figure.innerHTML = `
            <img src="${imageUrl}" alt="${title}">
            <button class="btn-delete"><i class="fa-solid fa-trash-can"></i></button>
        `;
        modalImagesContainer.appendChild(figure);

        // Bouton supprimer avec confirmation
        figure.querySelector(".btn-delete").addEventListener("click", () => {
            const confirmDelete = confirm("Voulez-vous vraiment supprimer cette œuvre ?");
            if (confirmDelete) {
                deleteWork(id, figure);
            }
        });
    });
}

// ----------------------------------------------------------------------
// Bouton modifier
const btnModifier = document.querySelector(".btn-modifier");
btnModifier?.addEventListener("click", async () => {
    const works = await fetchWorks();
    displayWorksInModal(works);
    modal.style.display = "block";
    wrapperAjoutPhoto.style.display = "flex";
});

// ----------------------------------------------------------------------
// Vue "Ajouter une photo"
btnAjoutPhoto.addEventListener("click", showAddPhotoView);

async function showAddPhotoView() {
    modalImagesContainer.style.display = "none";
    wrapperAjoutPhoto.style.display = "none";
    modalTitle.textContent = "Ajout photo";

    // Bouton retour
    const backBtn = document.createElement("i");
    backBtn.className = "fa-solid fa-arrow-left back-btn";
    modalContent.appendChild(backBtn);

    // Formulaire
    const form = document.createElement("form");
    form.classList.add("add-photo-form");
    form.innerHTML = `
        <div class="upload-zone">
            <i class="fa-regular fa-image"></i>
            <input type="file" id="image-input" accept="image/png, image/jpeg" hidden>
            <button type="button" id="btn-select-image">+ Ajouter Photo</button>
            <p class="info">jpg, png : 4mo max</p>
        </div>

        <label for="title">Titre</label>
        <input type="text" id="title" required>

        <label for="category">Catégorie</label>
        <select id="category" required></select>

        <div class="separator"></div>

        <div class="wrapperBtnValidate">
            <button type="submit" id="btn-validate" disabled>Valider</button>
        </div>
    `;
    modalContent.appendChild(form);

    // Remplir le select catégories
    const categories = await fetchCategories();
    const select = form.querySelector("#category");

    const placeholderOption = document.createElement("option");
    placeholderOption.value = "";
    placeholderOption.disabled = true;
    placeholderOption.selected = true;
    select.appendChild(placeholderOption);

    categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.id;
        option.textContent = cat.name;
        select.appendChild(option);
    });

    // Gestion du fichier
    const uploadZone = form.querySelector(".upload-zone");
    const icon = uploadZone.querySelector("i");
    const btnSelectImage = uploadZone.querySelector("#btn-select-image");
    const imageInput = uploadZone.querySelector("#image-input");
    const uploadInfo = uploadZone.querySelector(".info");
    let selectedFile = null;
    let previewImg = null;

    btnSelectImage.addEventListener("click", () => imageInput.click());

    imageInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file && (file.type === "image/jpeg" || file.type === "image/png") && file.size <= 4 * 1024 * 1024) {
            selectedFile = file;

            // Masquer les éléments initiaux
            icon.style.display = "none";
            btnSelectImage.style.display = "none";
            uploadInfo.style.display = "none";

            // Créer un aperçu si pas encore créé
            if (!previewImg) {
                previewImg = document.createElement("img");
                previewImg.classList.add("preview-img");
                uploadZone.appendChild(previewImg);
            }
            previewImg.src = URL.createObjectURL(file);
            previewImg.style.width = "auto";
            previewImg.style.height = "100%";
            previewImg.style.objectFit = "cover";

            checkFormValidity();
        } else {
            alert("Fichier invalide. Formats acceptés : jpg/png, taille max 4Mo.");
            imageInput.value = "";
            selectedFile = null;
            checkFormValidity();
        }
    });

    // Vérification des champs
    const titleInput = form.querySelector("#title");
    const categorySelect = form.querySelector("#category");
    const btnValidate = form.querySelector("#btn-validate");

    function checkFormValidity() {
        if (selectedFile && titleInput.value.trim() !== "" && categorySelect.value !== "") {
            btnValidate.disabled = false;
        } else {
            btnValidate.disabled = true;
        }
    }
    titleInput.addEventListener("input", checkFormValidity);
    categorySelect.addEventListener("change", checkFormValidity);

    // Retour à la galerie
    backBtn.addEventListener("click", () => {
        form.remove();
        backBtn.remove();
        modalTitle.textContent = "Galerie photo";
        modalImagesContainer.style.display = "grid";
        wrapperAjoutPhoto.style.display = "flex";
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (btnValidate.disabled) return;

        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("image", selectedFile);
        formData.append("title", titleInput.value);
        formData.append("category", categorySelect.value);

        try {
            const res = await fetch("http://127.0.0.1:5678/api/works", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if (res.ok) {
                alert("Projet ajouté avec succès !");
                // Recharge les oeuvres pour mise à jour
                const works = await fetchWorks();
                displayWorks(works);
                displayWorksInModal(works);

                // Reset du formulaire sans fermer la modale
                form.reset();
                selectedFile = null;
                categorySelect.value = "";

                // Supprimer l’aperçu et réafficher les éléments initiaux
                if (previewImg) {
                    previewImg.remove();
                    previewImg = null;
                }
                icon.style.display = "block";
                btnSelectImage.style.display = "inline-block";
                uploadInfo.style.display = "block";

                btnValidate.disabled = true;

            } else {
                const errorData = await res.json();
                alert("Erreur lors de l’ajout : " + (errorData.message || res.status));
            }
        } catch (err) {
            console.error("Erreur :", err);
            alert("Impossible d’envoyer le projet.");
        }
    });
}

// ----------------------------------------------------------------------
// Fermer la modale
function closeModal() {
    modal.style.display = "none";
    wrapperAjoutPhoto.style.display = "flex";
    modalImagesContainer.style.display = 'grid';

    // Supprimer la vue "Ajouter une photo" si elle existe
    const addPhotoForm = modal.querySelector(".add-photo-form");
    if (addPhotoForm) addPhotoForm.remove();

    const backBtn = modal.querySelector(".back-btn");
    if (backBtn) backBtn.remove();

    // Remettre le titre par défaut
    modalTitle.textContent = "Galerie photo";

}
window.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
});

// ----------------------------------------------------------------------
// Supprimer une oeuvre
async function deleteWork(id, figure) {
    const token = localStorage.getItem("token");
    try {
        const res = await fetch(`http://127.0.0.1:5678/api/works/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${token}` },
        });

        if (res.ok) {
            figure.remove();
            const galleryFigure = document.querySelector(`.gallery figure[data-id="${id}"]`);
            galleryFigure?.remove();
            console.log(`Oeuvre ${id} supprimée`);
        } else {
            console.error(`Échec de suppression (status ${res.status})`);
        }
    } catch (err) {
        console.error("Erreur lors de la suppression :", err);
    }
}
