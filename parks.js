import { BENGALURU_PARKS } from './parks-data.js';

const form = document.getElementById('parks-search');
const input = document.getElementById('parks-q');
const list = document.getElementById('parks-list');

function stripDiacritics(text){
  try {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
  } catch { return text; }
}

function normalize(t){ return stripDiacritics((t||'').toLowerCase().trim()); }

function scorePark(p, s){
  const name = normalize(p.name);
  const location = normalize(p.location || '');
  const famous = normalize(p.famousFor || '');
  const comm = normalize(p.communities || '');
  const chall = normalize(p.challenges || '');

  if (!s) return 0;

  let score = 0;
  if (name === s) score += 100;
  if (name.startsWith(s)) score += 50;
  if (name.includes(s)) score += 25;
  if (location.includes(s)) score += 15;
  if (famous.includes(s)) score += 10;
  if (comm.includes(s)) score += 6;
  if (chall.includes(s)) score += 4;
  return score;
}

function filter(items, q){
  const s = normalize(q);
  if (!s) return items.slice();
  const withScores = items.map(p => ({ p, score: scorePark(p, s) }))
    .filter(x => x.score > 0)
    .sort((a,b) => b.score - a.score || a.p.name.localeCompare(b.p.name));
  return withScores.map(x => x.p);
}

function render(items){
  if (!items.length){
    list.innerHTML = '<div class="empty-state" style="animation: fadeInUp 0.6s ease-out;">No parks found 🌱</div>';
    return;
  }
  const placeholder = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop';
  
  // Add loading state
  list.innerHTML = '<div class="loading-cards" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 28px;">' +
    Array.from({length: 6}, () => 
      '<div class="result-card loading" style="height: 300px; background: var(--light-gray); border-radius: 20px;"></div>'
    ).join('') + '</div>';
  
  // Animate in the real cards after a short delay
  setTimeout(() => {
    list.innerHTML = items.map((p, index) => `
      <a class="result-card" href="park.html?id=${encodeURIComponent(p.id)}" style="animation-delay: ${index * 0.1}s;">
        <img class="result-image" loading="lazy" src="${p.image || placeholder}" onerror="this.src='${placeholder}'" alt="${p.name}" />
        <div class="result-body">
          <div class="result-meta"><span class="pill">${(p.location || 'Bengaluru, India').split(',')[0]}</span></div>
          <h3 class="result-title">${p.name}</h3>
          <p class="result-location">${p.location || 'Bengaluru, India'}</p>
          <p class="result-desc">${p.description || p.famousFor || ''}</p>
        </div>
      </a>
    `).join('');
    
    // Add intersection observer for scroll animations
    const cards = list.querySelectorAll('.result-card');
    cards.forEach((card, index) => {
      card.style.animationDelay = `${index * 0.1}s`;
    });
  }, 300);
}

function onSearch(e){ if(e) e.preventDefault(); render(filter(BENGALURU_PARKS, input.value)); }

form.addEventListener('submit', onSearch);
input.addEventListener('input', onSearch);

render(BENGALURU_PARKS);


