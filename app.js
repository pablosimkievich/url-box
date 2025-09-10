document.addEventListener('DOMContentLoaded', () => {
    const newListTitleInput = document.getElementById('new-list-title');
    const addListBtn = document.getElementById('add-list-btn');
    const listsContainer = document.getElementById('lists-container');
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalUrlsContainer = document.getElementById('modal-urls-container');
    const newUrlInput = document.getElementById('new-url-input');
    const addUrlBtn = document.getElementById('add-url-btn');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const themeButtons = document.querySelectorAll('.theme-btn');
    const appContainer = document.getElementById('app-container');
    const confirmModal = document.getElementById('confirm-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');

    let lists = [];
    let currentListId = null;

    // --- MANEJO DE DATOS ---
    function loadData() {
        const storedLists = localStorage.getItem('url-box-lists');
        if (storedLists) {
            lists = JSON.parse(storedLists);
        }
        renderLists();
        newListTitleInput.focus();
    }

    function saveData() {
        localStorage.setItem('url-box-lists', JSON.stringify(lists));
    }

    // --- RENDERIZADO ---
    function renderLists() {
        listsContainer.innerHTML = '';
        lists.forEach(list => {
            const box = document.createElement('div');
            box.className = 'url-box effect-3d p-4';
            box.dataset.id = list.id;

            // AÑADIDO: Creamos un header con Flexbox para el título y el botón
            const header = document.createElement('div');
            header.className = 'url-box-header flex justify-between items-start'; // ¡Clases añadidas!

            const title = document.createElement('h3');
            title.className = 'url-box-title';
            title.textContent = list.title;
            header.appendChild(title);

            // **AÑADIDO: Creamos y configuramos el botón de borrado**
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-list-btn pixel-button effect-3d text-xs';
            deleteBtn.textContent = 'X';
            deleteBtn.title = 'Borrar lista';
            deleteBtn.dataset.id = list.id; // ¡Muy importante! Asignamos el ID
            header.appendChild(deleteBtn);

            box.appendChild(header);

            // --- Resto de la función para el contenedor de URLs ---
            const urlsContainer = document.createElement('div');
            urlsContainer.className = 'urls-in-box';

            if (list.urls.length > 0) {
                list.urls.forEach(url => {
                    const urlP = document.createElement('p');
                    urlP.className = 'url-in-box-item';
                    urlP.textContent = url;
                    urlsContainer.appendChild(urlP);
                });
            } else {
                const noUrlsP = document.createElement('p');
                noUrlsP.className = 'url-in-box-item opacity-50';
                noUrlsP.textContent = 'Aún no hay enlaces...';
                urlsContainer.appendChild(noUrlsP);
            }

            box.appendChild(urlsContainer);
            listsContainer.appendChild(box);
        });
    }

    function renderModalUrls() {
        const list = lists.find(l => l.id === currentListId);
        if (!list) return;

        modalUrlsContainer.innerHTML = '';
        if (list.urls.length === 0) {
            modalUrlsContainer.innerHTML = '<p class="opacity-50">No hay enlaces todavía...</p>';
        } else {
            list.urls.forEach((url, index) => {
                const urlItem = document.createElement('div');
                urlItem.className = ' url-item flex items-center justify-between mb-2 p-2';
                urlItem.innerHTML = `
                            <a href="${url.startsWith('http') ? url : '//' + url}" target="_blank" rel="noopener noreferrer" class="truncate flex-grow mr-4 hover:underline">${url}</a>
                            <button class="delete-url-btn pixel-button effect-3d text-xs" data-index="${index}">X</button>
                        `;
                modalUrlsContainer.appendChild(urlItem);
            });
        }
    }


    // --- MANEJO DE LISTAS ---
    function addList() {
        const title = newListTitleInput.value.trim();
        if (title) {
            const newList = {
                id: Date.now().toString(),
                title: title,
                urls: []
            };
            lists.push(newList);
            newListTitleInput.value = '';
            newListTitleInput.focus()
            saveData();
            renderLists();
            openModal(newList.id);
        }
    }

    function updateListTitle(id, newTitle) {
        const list = lists.find(l => l.id === id);
        if (list && newTitle) {
            list.title = newTitle;
            saveData();
            renderLists();
        }
    }

    // --- MANEJO DEL MODAL ---
    function openModal(id) {
        currentListId = id;
        const list = lists.find(l => l.id === currentListId);
        if (list) {
            modalTitle.value = list.title;
            modalTitle.className = "modal-title"
            renderModalUrls();
            modal.classList.remove('hidden');
            newUrlInput.focus();
        }
    }

    function closeModal() {
        modal.classList.add('hidden');
        currentListId = null;
    }

    // --- MANEJO DE URLs ---
    function addUrl() {
        const url = newUrlInput.value.trim();
        if (url && currentListId) {
            const list = lists.find(l => l.id === currentListId);
            if (list) {
                list.urls.push(url);
                saveData();
                renderModalUrls();
                renderLists(); // Actualizar la vista principal
                newUrlInput.value = '';
            }
        }
    }

    function deleteUrl(index) {
        const list = lists.find(l => l.id === currentListId);
        if (list) {
            list.urls.splice(index, 1);
            saveData();
            renderModalUrls();
            renderLists(); // Actualizar la vista principal
        }
    }

    // Función para eliminar una lista completa
    function deleteList(id) {
        // Guardamos el ID de la lista a borrar para usarlo después
        confirmDeleteBtn.dataset.listId = id;
        confirmModal.classList.remove('hidden');
        modal.classList.add('hidden')
    }

    // --- EVENT LISTENERS ---
    addListBtn.addEventListener('click', addList);
    newListTitleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addList();
        }
    });

    listsContainer.addEventListener('click', (e) => {
        const box = e.target.closest('.url-box');
        if (box) {
            if (e.target.tagName === 'INPUT') return; // No abrir modal si estamos editando
            openModal(box.dataset.id);
        }
    });

    // Editar título de la lista
    listsContainer.addEventListener('dblclick', (e) => {
        const titleElement = e.target.closest('h3');
        if (titleElement) {
            const box = titleElement.closest('.url-box');
            const listId = box.dataset.id;
            const currentTitle = titleElement.textContent;

            const input = document.createElement('input');
            input.type = 'text';
            input.value = currentTitle;
            input.className = 'title-input';

            titleElement.replaceWith(input);
            input.focus();

            const saveTitle = () => {
                const newTitle = input.value.trim();
                updateListTitle(listId, newTitle);
                // renderLists() se encarga de volver a poner el h3
            };

            input.addEventListener('blur', saveTitle);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    input.blur();
                } else if (e.key === 'Escape') {
                    input.value = currentTitle; // Revertir
                    input.blur();
                }
            });
        }
    });

    listsContainer.addEventListener('click', (e) => {
        // Si el clic se hizo directamente en el botón de borrado,
        // gestionamos la acción y detenemos el evento.
        if (e.target.classList.contains('delete-list-btn')) {
            const id = e.target.dataset.id;
            deleteList(id); // Muestra el modal de confirmación
            return; // Detiene la ejecución para que el siguiente `if` no corra.
        }

        // Si el clic no fue en el botón de borrado,
        // verificamos si fue en alguna parte de una caja de URL.
        const clickedBox = e.target.closest('.url-box');

        // Si se encontró una caja de URL y el clic no fue en un input,
        // abrimos el modal de edición.
        if (clickedBox && e.target.tagName !== 'INPUT') {
            const listId = clickedBox.dataset.id;
            openModal(listId);
        }

        //modal.classList = "hidden";

    });


    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    modalCloseBtn.addEventListener('click', closeModal);

    modalTitle.addEventListener('change', () => {
        const newTitle = modalTitle.value.trim();
        updateListTitle(currentListId, newTitle);
    });

    addUrlBtn.addEventListener('click', addUrl);
    newUrlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addUrl();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });

    modalUrlsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-url-btn')) {
            const index = parseInt(e.target.dataset.index, 10);
            deleteUrl(index);
        }
    });

    // Manejar el clic en el botón de confirmación "Sí, borrar"
    confirmDeleteBtn.addEventListener('click', () => {
        const id = confirmDeleteBtn.dataset.listId;
        if (id) {
            lists = lists.filter(list => list.id !== id);
            saveData();
            renderLists();
        }
        confirmModal.classList.add('hidden');
    });

    // Manejar el clic en el botón de cancelación
    cancelDeleteBtn.addEventListener('click', () => {
        confirmModal.classList.add('hidden');
    });

    // Theme Switcher Logic
    themeButtons.forEach(button => {
        button.addEventListener('click', () => {
            document.body.classList.remove('theme-sepia', 'theme-gray');
            const theme = button.dataset.theme;
            if (theme !== 'default') {
                document.body.classList.add(theme);
                newListTitleInput.focus();
            }
            newListTitleInput.focus();
        });
    });

    // --- INICIALIZACIÓN ---
    loadData();
});