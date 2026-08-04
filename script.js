(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slides = [...document.querySelectorAll('.slide')];
  const videos = [...document.querySelectorAll('.slide-video')];
  const currentNumber = document.getElementById('current-number');
  const railProgress = document.getElementById('rail-progress');
  const motionToggle = document.getElementById('motion-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const drawer = document.getElementById('project-drawer');
  const openProjects = document.getElementById('open-projects');
  const closeProjects = document.getElementById('close-projects');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  let motionPaused = false;

  addEventListener('load', () => setTimeout(() => document.getElementById('boot')?.classList.add('hide'), 480));

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    mobileMenu.classList.toggle('open', !open);
  });
  mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  const setDrawer = open => {
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);
    if (open) closeProjects?.focus(); else openProjects?.focus();
  };
  openProjects?.addEventListener('click', () => setDrawer(true));
  closeProjects?.addEventListener('click', () => setDrawer(false));
  drawerBackdrop?.addEventListener('click', () => setDrawer(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false);
    if (!drawer.classList.contains('open') && ['ArrowDown','PageDown'].includes(e.key)) {
      const current = slides.findIndex(s => s.classList.contains('active'));
      slides[Math.min(current + 1, slides.length - 1)]?.scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
    }
    if (!drawer.classList.contains('open') && ['ArrowUp','PageUp'].includes(e.key)) {
      const current = slides.findIndex(s => s.classList.contains('active'));
      slides[Math.max(current - 1, 0)]?.scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
    }
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const video = entry.target.querySelector('video');
      if (entry.isIntersecting && entry.intersectionRatio > .55) {
        slides.forEach(s => s.classList.remove('active'));
        entry.target.classList.add('active');
        const index = Number(entry.target.dataset.index);
        currentNumber.textContent = String(index).padStart(2, '0');
        railProgress.style.transform = `scaleY(${index})`;
        if (!reduced && !motionPaused) video?.play().catch(() => {});
      } else {
        video?.pause();
      }
    });
  }, { threshold: [0, .55, .9] });
  slides.forEach(slide => observer.observe(slide));

  motionToggle?.addEventListener('click', () => {
    motionPaused = !motionPaused;
    motionToggle.classList.toggle('paused', motionPaused);
    motionToggle.lastChild.textContent = motionPaused ? ' PLAY MOTION' : ' PAUSE MOTION';
    videos.forEach(v => motionPaused ? v.pause() : (v.closest('.slide')?.classList.contains('active') && v.play().catch(() => {})));
  });

  if (!reduced) {
    const canvas = document.getElementById('embers');
    const ctx = canvas.getContext('2d');
    let w, h, dpr, particles = [];
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.width = w+'px'; canvas.style.height = h+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      particles = Array.from({length: Math.min(90, Math.floor(w/16))}, () => ({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.3+.2,vx:Math.random()*.3+.04,vy:-(Math.random()*.22+.03),a:Math.random()*.45+.08}));
    };
    const draw = () => {
      ctx.clearRect(0,0,w,h);
      particles.forEach(p => {p.x+=p.vx;p.y+=p.vy;if(p.x>w+5)p.x=-5;if(p.y<-5)p.y=h+5;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(230,156,65,${p.a})`;ctx.fill()});
      requestAnimationFrame(draw);
    };
    resize(); addEventListener('resize', resize, {passive:true}); draw();
  }
})();
