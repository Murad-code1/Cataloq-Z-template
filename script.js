const grid = document.getElementById('galleryGrid');
const pagination = document.querySelector('.pagination');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const detailModalEl = document.getElementById('detailModal');
const detailModal = new bootstrap.Modal(detailModalEl);
const detailImage = document.getElementById('detailImage');
const detailTitle = document.getElementById('detailTitle');
const detailSubtitle = document.getElementById('detailSubtitle');
const detailDesc = document.getElementById('detailDesc');
const detailPrev = document.getElementById('detailPrev');
const detailNext = document.getElementById('detailNext');

let photos = [];
let filtered = [];
let perPage = 12;
let currentPage = 1;
let currentIndex = 0;

fetch('product.json').then(r => r.json()).then(data => {
    photos = data;
    filtered = photos.slice();
    render();
});

function render() {
    renderPage(currentPage);
    renderPagination();
    updatePrevNext();
}

function renderPage(page) {
    currentPage = Math.max(1, Math.min(page, Math.ceil(filtered.length / perPage)));
    grid.innerHTML = '';
    const start = (currentPage - 1) * perPage;
    const slice = filtered.slice(start, start + perPage);

    slice.forEach((p, i) => {
        const idx = start + i;
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <div class="card-figure">
                <img src="${p.image || ''}" alt="${escapeHtml(p.title)}" loading="lazy">
                <div class="overlay">
                    <div class="overlay-box">
                        <p>${p.title}</p>
                    </div>
                </div>
            </div>
            <div class="card-info">  
                <span class="date">${p.date || ''}</span>
                <span class="views">${p.views ? p.views : ''}</span>
            </div>
        `;
        grid.appendChild(div);
    });

    attachView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderPagination() {
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const numberDiv = pagination.querySelector('.number');
    numberDiv.innerHTML = '';

    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(pages, startPage + maxButtons - 1);

    if (endPage - startPage + 1 < maxButtons) {
        startPage = Math.max(1, endPage - maxButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        const button = document.createElement('button');
        button.className = `page${i === currentPage ? ' active' : ''}`;
        button.textContent = i;
        button.setAttribute('aria-label', `Page ${i}`);
        button.addEventListener('click', (e) => {
            e.preventDefault();
            renderPage(i);
            renderPagination();
            updatePrevNext();
        });
        numberDiv.appendChild(button);
    }

    updatePrevNext();
}

function updatePrevNext() {
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const prevBtn = pagination.querySelector('.prev');
    const nextBtn = pagination.querySelector('.next');
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= pages;
}

document.querySelector('.pagination .prev').addEventListener('click', () => {
    if (currentPage > 1) {
        renderPage(currentPage - 1);
        renderPagination();
        updatePrevNext();
    }
});

document.querySelector('.pagination .next').addEventListener('click', () => {
    const pages = Math.ceil(filtered.length / perPage);
    if (currentPage < pages) {
        renderPage(currentPage + 1);
        renderPagination();
        updatePrevNext();
    }
});

function attachView() {
    document.querySelectorAll('.btn-view').forEach(b => {
        b.removeEventListener('click', onView);
        b.addEventListener('click', onView);
    });
}

function onView(e) {
    const idx = Number(e.currentTarget.dataset.index);
    openDetail(idx);
}

function openDetail(idx) {
    currentIndex = idx;
    const p = filtered[idx];
    detailImage.src = p.image || '';
    detailTitle.textContent = p.title || '';
    detailSubtitle.textContent = p.subtitle || '';
    detailDesc.textContent = p.description || '';
    detailModal.show();
}

detailPrev.addEventListener('click', () => {
    if (!filtered.length) return;
    currentIndex = (currentIndex - 1 + filtered.length) % filtered.length;
    openDetail(currentIndex);
});

detailNext.addEventListener('click', () => {
    if (!filtered.length) return;
    currentIndex = (currentIndex + 1) % filtered.length;
    openDetail(currentIndex);
});

document.addEventListener('keydown', (e) => {
    if (!detailModalEl.classList.contains('show')) return;
    if (e.key === 'ArrowLeft') detailPrev.click();
    if (e.key === 'ArrowRight') detailNext.click();
    if (e.key === 'Escape') detailModal.hide();
});

searchBtn.addEventListener('click', doSearch);
searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') doSearch(); });

function doSearch() {
    const q = (searchInput.value || '').trim().toLowerCase();
    filtered = q ? photos.filter(p =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
    ) : photos.slice();
    renderPage(1);
    renderPagination();
    updatePrevNext();
}

function escapeHtml(s) {
    if (!s) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}