// Premium interactions and animations
document.addEventListener('DOMContentLoaded', function() {
  // Navbar scroll effect
  const navbar = document.querySelector('.navbar');
  let lastScrollY = window.scrollY;
  
  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    if (currentScrollY > 100) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    lastScrollY = currentScrollY;
  });

  // Mobile menu toggle
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      mobileToggle.classList.toggle('active');
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Intersection Observer for scroll animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
      }
    });
  }, observerOptions);

  // Observe elements for scroll animations
  document.querySelectorAll('.feature-card, .community-card, .section-title').forEach(el => {
    el.style.animationPlayState = 'paused';
    observer.observe(el);
  });

  // Add loading states for images
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('load', function() {
      this.style.opacity = '1';
      this.style.transform = 'scale(1)';
    });
    
    img.addEventListener('error', function() {
      this.style.opacity = '0.5';
    });
  });

  // Enhanced button interactions
  document.querySelectorAll('.cta-button, .learn-more-btn, .search-button').forEach(button => {
    button.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-2px) scale(1.02)';
    });
    
    button.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0) scale(1)';
    });
  });

  // Search input enhancements
  const searchInputs = document.querySelectorAll('.search-input');
  searchInputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.parentElement.style.transform = 'scale(1.02)';
      this.parentElement.style.boxShadow = '0 20px 60px rgba(45, 134, 89, 0.2)';
    });
    
    input.addEventListener('blur', function() {
      this.parentElement.style.transform = 'scale(1)';
      this.parentElement.style.boxShadow = '0 12px 28px rgba(45, 134, 89, 0.1)';
    });
  });

  // Parallax effect for hero section (disabled to prevent overlay issues with subsequent sections)
  // const hero = document.querySelector('.hero');
  // if (hero) {
  //   window.addEventListener('scroll', () => {
  //     const scrolled = window.pageYOffset;
  //     const parallax = scrolled * 0.5;
  //     hero.style.transform = `translateY(${parallax}px)`;
  //   });
  // }

  // Add ripple effect to buttons
  document.querySelectorAll('button, .cta-button, .learn-more-btn').forEach(button => {
    button.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      ripple.classList.add('ripple');
      
      this.appendChild(ripple);
      
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // Add typing animation to hero title
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    const text = heroTitle.textContent;
    heroTitle.textContent = '';
    heroTitle.style.opacity = '1';
    
    let i = 0;
    const typeWriter = () => {
      if (i < text.length) {
        heroTitle.textContent += text.charAt(i);
        i++;
        setTimeout(typeWriter, 100);
      }
    };
    
    setTimeout(typeWriter, 1000);
  }

  // Create Community modal logic lives on park pages; noop on others

  // Enhanced card hover effects
  document.querySelectorAll('.result-card, .feature-card, .community-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.style.zIndex = '10';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.zIndex = '1';
    });
  });

  // Add floating animation to logo
  const logo = document.querySelector('.logo-icon');
  if (logo) {
    setInterval(() => {
      logo.style.transform = `translateY(${Math.sin(Date.now() / 1000) * 3}px)`;
    }, 16);
  }
});

// Add ripple effect CSS
const rippleCSS = `
  .ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    transform: scale(0);
    animation: ripple-animation 0.6s linear;
    pointer-events: none;
  }
  
  @keyframes ripple-animation {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
`;

// Inject ripple CSS
const style = document.createElement('style');
style.textContent = rippleCSS;
document.head.appendChild(style);

// Global Communities UI: nav item + modal renderer
(() => {
  const key = 'greenspace_communities';

  function getCommunities(){
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  }
  function setCommunities(items){ localStorage.setItem(key, JSON.stringify(items)); }

  function ensureNavEntry(){
    const nav = document.querySelector('.nav-menu');
    if (!nav || nav.querySelector('a[data-open-communities]')) return;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#';
    a.textContent = 'Community';
    a.setAttribute('data-open-communities', 'true');
    a.addEventListener('click', (e)=>{ e.preventDefault(); openModal(); });
    li.appendChild(a);
    nav.appendChild(li);
  }

  let modal;
  function ensureModal(){
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'communities-modal';
    modal.setAttribute('aria-hidden','true');
    modal.innerHTML = `
      <div class="modal-backdrop" data-close="true"></div>
      <div class="modal-dialog" role="document">
        <button class="modal-close" aria-label="Close">✕</button>
        <h3 class="modal-title">Your Communities</h3>
        <div id="communities-list" class="communities-list"></div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', (e)=>{ if (e.target.getAttribute?.('data-close')==='true') closeModal(); });
    document.addEventListener('keydown', (e)=>{ if (e.key==='Escape' && modal.classList.contains('show')) closeModal(); });
    return modal;
  }

  function openModal(){ ensureModal(); renderList(); modal.classList.add('show'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
  function closeModal(){ if (!modal) return; modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }

  function renderList(){
    const list = modal.querySelector('#communities-list');
    const items = getCommunities().slice().reverse();
    if (!items.length){
      list.innerHTML = '<div class="empty-state">No communities yet. Create one from a park page.</div>';
      return;
    }
    list.innerHTML = items.map((c, idx)=>{
      const i = items.length - 1 - idx; // map back to original index in storage
      return `
        <div class="community-row">
          <div class="community-info">
            <div class="community-title">${c.parkName ? c.parkName + ' — ' : ''}${(c.purpose||'').slice(0,80)}</div>
            <div class="community-meta">Members: ${c.members} · ${c.contribution || ''}</div>
            <div class="community-meta">Starts: ${c.startDateTime ? new Date(c.startDateTime).toLocaleString() : 'Not set'} · Created: ${new Date(c.createdAt||Date.now()).toLocaleString()}</div>
          </div>
          <div class="community-actions">
            <button class="btn-primary" data-join="${i}">Join</button>
            <button class="btn-secondary" data-edit="${i}">Update</button>
          </div>
        </div>`;
    }).join('');

    list.querySelectorAll('[data-edit]').forEach(btn=>{
      btn.addEventListener('click', ()=> openEditor(Number(btn.getAttribute('data-edit'))));
    });
    list.querySelectorAll('[data-join]').forEach(btn=>{
      btn.addEventListener('click', ()=> openJoinForm(Number(btn.getAttribute('data-join'))));
    });
  }

  function openEditor(index){
    const items = getCommunities();
    const item = items[index];
    if (!item) return;
    // Build a simple inline editor UI
    const editor = document.createElement('div');
    editor.className = 'modal';
    editor.innerHTML = `
      <div class="modal-backdrop" data-close="true"></div>
      <div class="modal-dialog" role="document">
        <button class="modal-close" aria-label="Close">✕</button>
        <h3 class="modal-title">Update Community</h3>
        <form class="modal-form">
          <div class="form-group">
            <label>Purpose</label>
            <textarea rows="4" id="u-purpose">${item.purpose||''}</textarea>
          </div>
          <div class="form-group">
            <label>Members</label>
            <input type="number" id="u-members" value="${item.members||1}" min="1" />
          </div>
          <div class="form-group">
            <label>Contribution</label>
            <input type="text" id="u-contrib" value="${item.contribution||''}" />
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label>Start Date</label>
              <input type="date" id="u-date" value="${item.startDateTime ? new Date(item.startDateTime).toISOString().split('T')[0] : ''}" />
            </div>
            <div class="form-group">
              <label>Start Time</label>
              <input type="time" id="u-time" value="${item.startDateTime ? new Date(item.startDateTime).toTimeString().slice(0,5) : ''}" />
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-primary">Save</button>
            <button type="button" class="btn-secondary" data-cancel>Cancel</button>
            <button type="button" class="btn-danger" data-delete>Delete</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(editor);
    const close = ()=>{ editor.remove(); };
    editor.querySelector('.modal-close').addEventListener('click', close);
    editor.addEventListener('click', (e)=>{ if (e.target.getAttribute?.('data-close')==='true') close(); });
    editor.classList.add('show');

    editor.querySelector('[data-cancel]').addEventListener('click', close);
    editor.querySelector('[data-delete]').addEventListener('click', ()=>{
      const confirmDelete = confirm('Delete this community? This cannot be undone.');
      if (!confirmDelete) return;
      const itemsNow = getCommunities();
      if (index >= 0 && index < itemsNow.length){
        itemsNow.splice(index, 1);
        setCommunities(itemsNow);
        window.dispatchEvent(new CustomEvent('communities:changed'));
      }
      close();
      renderList();
    });
    editor.querySelector('form').addEventListener('submit', (e)=>{
      e.preventDefault();
      const date = editor.querySelector('#u-date').value;
      const time = editor.querySelector('#u-time').value;
      const startDateTime = (date && time) ? new Date(`${date}T${time}`).toISOString() : null;
      
      const updated = {
        ...item,
        purpose: editor.querySelector('#u-purpose').value.trim(),
        members: Math.max(1, Math.floor(Number(editor.querySelector('#u-members').value)||1)),
        contribution: editor.querySelector('#u-contrib').value.trim(),
        startDateTime: startDateTime,
        updatedAt: new Date().toISOString()
      };
      items[index] = updated;
      setCommunities(items);
      window.dispatchEvent(new CustomEvent('communities:changed'));
      close();
      renderList();
    });
  }

  function openJoinForm(index){
    const items = getCommunities();
    const item = items[index];
    if (!item) return;
    const join = document.createElement('div');
    join.className = 'modal';
    const title = item.parkName ? `${item.parkName} — Join Community` : 'Join Community';
    join.innerHTML = `
      <div class="modal-backdrop" data-close="true"></div>
      <div class="modal-dialog" role="document">
        <button class="modal-close" aria-label="Close">✕</button>
        <h3 class="modal-title">${title}</h3>
        <form class="modal-form" id="join-form">
          <div class="form-grid">
            <div class="form-group">
              <label for="j-name">Full name</label>
              <input type="text" id="j-name" placeholder="Your name" autocomplete="name" />
            </div>
            <div class="form-group">
              <label for="j-email">Email</label>
              <input type="text" id="j-email" placeholder="you@example.com" autocomplete="email" />
            </div>
            <div class="form-group">
              <label for="j-age">Age</label>
              <div class="number-stepper">
                <button type="button" class="stepper-btn" data-dec>-</button>
                <input type="number" id="j-age" value="18" min="13" max="120" />
                <button type="button" class="stepper-btn" data-inc>+</button>
              </div>
            </div>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label for="j-gender">Gender</label>
              <select id="j-gender" class="select-field">
                <option value="">Select</option>
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
                <option>Prefer not to say</option>
              </select>
            </div>
            <div class="form-group">
              <label for="j-location">Location you are coming from</label>
              <input type="text" id="j-location" placeholder="e.g., Indiranagar, Bengaluru" />
            </div>
          </div>
          <div class="form-group">
            <label for="j-contrib">What can you contribute?</label>
            <textarea rows="4" id="j-contrib" placeholder="Share how you'd like to help the community"></textarea>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-primary">Submit</button>
            <button type="button" class="btn-secondary" data-cancel>Cancel</button>
          </div>
          <div class="form-error" id="j-error" aria-live="polite" style="display:none;"></div>
        </form>
      </div>`;
    document.body.appendChild(join);
    const close = ()=>{ join.remove(); };
    join.querySelector('.modal-close').addEventListener('click', close);
    join.addEventListener('click', (e)=>{ if (e.target.getAttribute?.('data-close')==='true') close(); });
    join.classList.add('show');

    const form = join.querySelector('#join-form');
    const ageInput = form.querySelector('#j-age');
    form.querySelector('[data-dec]').addEventListener('click', ()=>{
      ageInput.value = Math.max(13, Math.min(120, (parseInt(ageInput.value||'18',10)-1)));
    });
    form.querySelector('[data-inc]').addEventListener('click', ()=>{
      ageInput.value = Math.max(13, Math.min(120, (parseInt(ageInput.value||'18',10)+1)));
    });
    form.querySelector('[data-cancel]').addEventListener('click', close);

    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = form.querySelector('#j-name').value.trim();
      const email = form.querySelector('#j-email').value.trim();
      const age = Math.max(13, Math.min(120, Math.floor(Number(form.querySelector('#j-age').value)||18)));
      const gender = form.querySelector('#j-gender').value.trim();
      const loc = form.querySelector('#j-location').value.trim();
      const contrib = form.querySelector('#j-contrib').value.trim();
      const err = form.querySelector('#j-error');
      if (name.length < 2){ err.textContent = 'Please enter your full name.'; err.style.display='block'; return; }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk){ err.textContent = 'Please enter a valid email.'; err.style.display='block'; return; }
      if (!gender){ err.textContent = 'Please select a gender option.'; err.style.display='block'; return; }
      if (!loc){ err.textContent = 'Please provide your location.'; err.style.display='block'; return; }
      if (contrib.length < 10){ err.textContent = 'Tell us a bit more about your contribution (min 10 chars).'; err.style.display='block'; return; }
      err.style.display='none';

      const membership = { name, email, age, gender, location: loc, contribution: contrib, joinedAt: new Date().toISOString() };
      const memberships = Array.isArray(item.memberships) ? item.memberships : [];
      const already = memberships.some(m => (m.email||'').toLowerCase() === email.toLowerCase());
      if (already){ err.textContent = 'This email has already joined this community.'; err.style.display='block'; return; }
      memberships.push(membership);
      const updated = {
        ...item,
        memberships,
        members: Math.max(1, Number(item.members||0)) + 1,
        updatedAt: new Date().toISOString()
      };
      items[index] = updated;
      setCommunities(items);
      window.dispatchEvent(new CustomEvent('communities:changed'));

      // success state
      form.innerHTML = `
        <div class="success-wrap">
          <div class="success-check">✓</div>
          <h4 style="margin-top:8px;">You're in!</h4>
          <p style="color:var(--text-light);">Thanks for joining. We'll keep you posted on activities.</p>
          <div class="form-actions" style="justify-content:center; margin-top:16px;">
            <button type="button" class="btn-primary" id="close-success">Close</button>
          </div>
        </div>`;
      form.querySelector('#close-success').addEventListener('click', ()=>{ close(); renderList(); });
    });
  }

  // Listen to global changes and open requests
  window.addEventListener('communities:changed', ()=>{ if (modal && modal.classList.contains('show')) renderList(); });
  window.addEventListener('communities:open', openModal);

  // Initialize
  ensureNavEntry();
})();