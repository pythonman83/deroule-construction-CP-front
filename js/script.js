/* ============================================================
      UTILS
      Cette section initialise certaines règles de base du script.
      La directive 'use strict' active le mode strict de JavaScript.
      Ce mode permet d'écrire un code plus sûr et plus fiable en :
      - empêchant l'utilisation de variables non déclarées,
      - signalant certaines erreurs silencieuses,
      - évitant des comportements ambigus du langage.
      C'est une bonne pratique moderne pour améliorer la qualité
      et la maintenabilité du code JavaScript.
    ============================================================ */
    'use strict';
    /* =============================================
       BURGER MENU MOBILE
    ============================================= */
    const btnBurger = document.getElementById('btn-burger');
    const menuMobile = document.getElementById('menu-mobile');

    btnBurger.addEventListener('click', () => {
      const ouvert = btnBurger.getAttribute('aria-expanded') === 'true';
      btnBurger.setAttribute('aria-expanded', !ouvert);
      menuMobile.hidden = ouvert;
      menuMobile.classList.toggle('ouvert', !ouvert);
      btnBurger.setAttribute('aria-label', ouvert ? 'Ouvrir le menu' : 'Fermer le menu');
    });

    // Fermer le menu au clic sur un lien
    menuMobile.querySelectorAll('a').forEach(lien => {
      lien.addEventListener('click', () => {
        btnBurger.setAttribute('aria-expanded', 'false');
        menuMobile.hidden = true;
        menuMobile.classList.remove('ouvert');
        btnBurger.setAttribute('aria-label', 'Ouvrir le menu de navigation');
      });
    });

    /* =============================================
       HEADER SCROLL
    ============================================= */
    const header = document.getElementById('header-principal');
    const observerHeader = new IntersectionObserver(
      ([entry]) => header.classList.toggle('defilé', !entry.isIntersecting),
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' }
    );
    observerHeader.observe(document.getElementById('hero-guide'));

    /* =============================================
       ANIMATIONS FADE-IN AU SCROLL
    ============================================= */
    const fadeEls = document.querySelectorAll('.fade-in');
    const observerFade = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observerFade.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    fadeEls.forEach(el => observerFade.observe(el));

    /* =============================================
       BOUTON RETOUR EN HAUT + SONS
    ============================================= */
    const btnHaut = document.getElementById('btn-haut');
    const cercleProg = document.getElementById('cercle-progression');
    const CIRC = 150.8; // 2 * π * 24

    // Afficher/masquer selon position
    const observerBtnHaut = new IntersectionObserver(
      ([entry]) => btnHaut.classList.toggle('visible', !entry.isIntersecting),
      { threshold: 0.5 }
    );
    observerBtnHaut.observe(document.querySelector('#hero-guide'));

    // Anneau de progression
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
      cercleProg.style.strokeDashoffset = CIRC * (1 - scrolled);
    }, { passive: true });

    /* --- Web Audio API : sons --- */
    let audioCtx = null;

    function getAudioCtx() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      return audioCtx;
    }

    /** Son 1 : Départ — swoosh ascendant très fort */
    function sonDepart() {
      try {
        const ctx = getAudioCtx();
        const now = ctx.currentTime;

        // Bruit de frottement (filtre bruit blanc)
        const bufSize = ctx.sampleRate * 0.4;
        const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1);

        const bruit = ctx.createBufferSource();
        bruit.buffer = buffer;

        const filtreB = ctx.createBiquadFilter();
        filtreB.type = 'bandpass';
        filtreB.frequency.setValueAtTime(200, now);
        filtreB.frequency.exponentialRampToValueAtTime(3000, now + 0.35);
        filtreB.Q.value = 1.5;

        const gainBruit = ctx.createGain();
        gainBruit.gain.setValueAtTime(1.0, now);
        gainBruit.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        bruit.connect(filtreB);
        filtreB.connect(gainBruit);
        gainBruit.connect(ctx.destination);
        bruit.start(now);
        bruit.stop(now + 0.4);

        // Oscillateur sifflement montant
        const osc = ctx.createOscillator();
        const gainOsc = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.3);
        gainOsc.gain.setValueAtTime(0.8, now);
        gainOsc.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gainOsc);
        gainOsc.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);

      } catch (e) { /* AudioContext non dispo */ }
    }

    /** Son 2 : Arrivée — fanfare de chimes très forte (uniquement en haut) */
    function sonArrivee() {
      try {
        const ctx = getAudioCtx();
        const now = ctx.currentTime;

        // Accord do majeur 7 ascendant : C5 E5 G5 B5 C6
        const notes = [523.25, 659.25, 783.99, 987.77, 1046.50];

        notes.forEach((freq, i) => {
          const t = now + i * 0.08;

          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          // Ajouter une harmonique pour un son de cloche riche
          const osc2 = ctx.createOscillator();
          const gain2 = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.value = freq;
          osc2.type = 'triangle';
          osc2.frequency.value = freq * 2.756; // harmonique de cloche

          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(0.85, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

          gain2.gain.setValueAtTime(0, t);
          gain2.gain.linearRampToValueAtTime(0.25, t + 0.01);
          gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

          osc.connect(gain); gain.connect(ctx.destination);
          osc2.connect(gain2); gain2.connect(ctx.destination);

          osc.start(t); osc.stop(t + 0.7);
          osc2.start(t); osc2.stop(t + 0.35);
        });

      } catch (e) { /* AudioContext non dispo */ }
    }

    /* --- Défilement rapide vers le haut --- */
    let enDéfilement = false;

    function defileVersHaut() {
      if (enDéfilement || window.scrollY === 0) return;

      enDéfilement = true;
      sonDepart(); // Son très fort au départ

      const depart = window.scrollY;
      const tDebut = performance.now();
      // Durée proportionnelle à la distance, max 900ms
      const duree = Math.max(280, Math.min(900, depart * 0.35));

      // Easing out-expo (très rapide au début, ralentit à l'approche du haut)
      function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      }

      let sonFinalJoué = false;

      function animate(now) {
        const elapsed = now - tDebut;
        const progress = Math.min(elapsed / duree, 1);
        const y = depart * (1 - easeOutExpo(progress));

        window.scrollTo(0, y);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          window.scrollTo(0, 0);
          enDéfilement = false;
          // Son d'arrivée — joué dès que l'animation est terminée
          if (!sonFinalJoué) {
            sonFinalJoué = true;
            // Réactiver l'AudioContext si suspendu entre le départ et l'arrivée
            const ctx = getAudioCtx();
            if (ctx.state === 'suspended') {
              ctx.resume().then(() => sonArrivee());
            } else {
              sonArrivee();
            }
          }
        }
      }

      requestAnimationFrame(animate);
    }

    btnHaut.addEventListener('click', defileVersHaut);

    // Keyboard : Entrée et Espace sur le bouton
    btnHaut.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        defileVersHaut();
      }
    });

    /* =============================================
       COPIER LE CODE
    ============================================= */
    function copierCode(btn) {
      const bloc = btn.closest('.bloc-code');
      const pre = bloc.querySelector('pre');
      const texte = pre.textContent;

      navigator.clipboard.writeText(texte).then(() => {
        const original = btn.textContent;
        btn.textContent = '✓ Copié !';
        btn.style.color = 'var(--emeraude-v)';
        btn.style.borderColor = 'var(--emeraude-v)';
        setTimeout(() => {
          btn.textContent = original;
          btn.style.color = '';
          btn.style.borderColor = '';
        }, 2000);
      }).catch(() => {
        btn.textContent = 'Erreur';
        setTimeout(() => { btn.textContent = 'Copier'; }, 2000);
      });
    }

    /* =============================================
       ACCESSIBLE : DETAILS/SUMMARY (Clavier)
    ============================================= */
    // Les <details> natifs sont déjà accessibles au clavier via Enter/Space
    // On ajoute juste un aria-expanded pour les lecteurs d'écran
    document.querySelectorAll('details').forEach(det => {
      const summary = det.querySelector('summary');
      det.addEventListener('toggle', () => {
        summary.setAttribute('aria-expanded', det.open);
      });
    });

  

  