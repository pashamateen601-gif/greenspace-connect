import { PARKS } from './parks-data.js';

function qs(id) { return document.getElementById(id); }

const params = new URLSearchParams(window.location.search);
const id = params.get('id');

function renderNotFound() {
  const card = qs('park-card');
  card.innerHTML = `
    <div class="empty-state">
      Park not found.
      <div style="margin-top:12px"><a class="back-link" href="search.html">back</a></div>
    </div>
  `;
}

function renderPark(park) {
  // Add loading animation
  const parkCard = document.getElementById('park-card');
  parkCard.style.opacity = '0';
  parkCard.style.transform = 'translateY(30px)';
  
  qs('park-name').textContent = park.name;
  qs('park-location').textContent = park.location;
  qs('park-description').textContent = park.description;
  
  const placeholder = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop';
  const img = qs('park-image');
  img.loading = 'lazy';
  img.src = park.image || placeholder;
  img.alt = `${park.name} image`;
  img.onerror = () => { img.src = placeholder; };

  // Wire Google Maps button
  const mapsBtn = document.getElementById('open-maps');
  if (mapsBtn) {
    if (park.mapsUrl) {
      mapsBtn.href = park.mapsUrl;
    } else {
      mapsBtn.style.display = 'none';
    }
  }
  
  // Animate in the park card
  setTimeout(() => {
    parkCard.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
    parkCard.style.opacity = '1';
    parkCard.style.transform = 'translateY(0)';
  }, 100);
}

const park = PARKS.find(p => p.id === id);
if (park) {
  renderPark(park);
} else {
  renderNotFound();
}

// Render related parks flashcards (exclude current)
const relatedEl = document.getElementById('related');
if (relatedEl) {
  const related = PARKS.filter(p => p.id !== id).slice(0, 4);
  const ph = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop';
  
  // Add loading state for related parks
  relatedEl.innerHTML = '<div class="loading-cards" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 28px;">' +
    Array.from({length: 4}, () => 
      '<div class="result-card loading" style="height: 280px; background: var(--light-gray); border-radius: 20px;"></div>'
    ).join('') + '</div>';
  
  // Animate in the related parks after delay
  setTimeout(() => {
    relatedEl.innerHTML = related.map((p, index) => `
      <a class="result-card" href="park.html?id=${encodeURIComponent(p.id)}" style="animation-delay: ${index * 0.15}s;">
        <img class="result-image" loading="lazy" src="${p.image || ph}" onerror="this.src='${ph}'" alt="${p.name}" />
        <div class="result-body">
          <div class="result-meta"><span class="pill">${(p.location || '').split(',')[0]}</span></div>
          <h3 class="result-title">${p.name}</h3>
          <p class="result-location">${p.location}</p>
          <p class="result-desc">${p.description}</p>
        </div>
      </a>
    `).join('');
  }, 800);
}

// Create Community modal logic (scoped to park page)
(function(){
  const openBtn = document.getElementById('open-create-community');
  const modal = document.getElementById('create-community-modal');
  const closeBtn = document.getElementById('close-create-community');
  const cancelBtn = document.getElementById('cancel-create-community');
  const form = document.getElementById('create-community-form');
  const membersInput = document.getElementById('community-members');
  const incBtn = document.getElementById('members-increase');
  const decBtn = document.getElementById('members-decrease');

  if (!openBtn || !modal) return;

  const openModal = () => {
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const firstField = document.getElementById('community-purpose');
    if (firstField) firstField.focus();
  };
  const closeModal = () => {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openBtn.addEventListener('click', openModal);
  // Fancy hover spotlight for premium button
  openBtn.addEventListener('mousemove', (e) => {
    const r = openBtn.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    openBtn.style.setProperty('--x', x + 'px');
    openBtn.style.setProperty('--y', y + 'px');
  });
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    const target = e.target;
    if (target && target.getAttribute && target.getAttribute('data-close') === 'true') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('show')) closeModal();
  });

  const clampMembers = (val) => {
    const min = 1;
    return Math.max(min, Math.floor(Number(val) || min));
  };

  if (incBtn && membersInput) incBtn.addEventListener('click', () => { membersInput.value = clampMembers(Number(membersInput.value) + 1); });
  if (decBtn && membersInput) decBtn.addEventListener('click', () => { membersInput.value = clampMembers(Number(membersInput.value) - 1); });
  if (membersInput) membersInput.addEventListener('input', () => { membersInput.value = clampMembers(membersInput.value); });

  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const purpose = document.getElementById('community-purpose')?.value?.trim();
    const members = clampMembers(document.getElementById('community-members')?.value);
    const contribution = document.getElementById('community-contribution')?.value?.trim();
    const date = document.getElementById('community-date')?.value;
    const time = document.getElementById('community-time')?.value;

    // Validate date and time
    if (!date || !time) {
      alert('Please select both date and time for the community start.');
      return;
    }

    // Create a combined datetime string
    const startDateTime = new Date(`${date}T${time}`).toISOString();

    const payload = { parkId: id, parkName: park?.name, purpose, members, contribution, startDateTime, createdAt: new Date().toISOString() };

    try {
      const key = 'greenspace_communities';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.push(payload);
      localStorage.setItem(key, JSON.stringify(existing));
    } catch (err) { console.error('Failed to persist to localStorage', err); }

    console.log('Community created for park:', payload);

    // Notify global listener so the nav Community section updates in real-time
    window.dispatchEvent(new CustomEvent('communities:changed'));

    const submitBtn = form.querySelector('.btn-primary');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saved!';
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
        form.reset();
        if (membersInput) membersInput.value = 10;
        // Reset date and time fields
        const dateInput = document.getElementById('community-date');
        const timeInput = document.getElementById('community-time');
        if (dateInput) dateInput.value = '';
        if (timeInput) timeInput.value = '';
        closeModal();
      }, 700);
    } else {
      form.reset();
      if (membersInput) membersInput.value = 10;
      // Reset date and time fields
      const dateInput = document.getElementById('community-date');
      const timeInput = document.getElementById('community-time');
      if (dateInput) dateInput.value = '';
      if (timeInput) timeInput.value = '';
      closeModal();
    }
  });
})();


