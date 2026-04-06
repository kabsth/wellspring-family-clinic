/* =============================================
   WellSpring Family Clinic — Main JavaScript
   ============================================= */

// ---- Navbar scroll effect ----
const navbar = document.querySelector('.navbar');
const backToTop = document.querySelector('.back-to-top');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar?.classList.add('scrolled');
    backToTop?.classList.add('show');
  } else {
    navbar?.classList.remove('scrolled');
    backToTop?.classList.remove('show');
  }
});

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---- Mobile hamburger ----
const hamburger = document.querySelector('.nav-hamburger');
const navLinks  = document.querySelector('.nav-links');

hamburger?.addEventListener('click', () => {
  navLinks?.classList.toggle('open');
  const spans = hamburger.querySelectorAll('span');
  spans[0].style.transform = navLinks?.classList.contains('open')
    ? 'rotate(45deg) translate(5px,5px)' : '';
  spans[1].style.opacity   = navLinks?.classList.contains('open') ? '0' : '1';
  spans[2].style.transform = navLinks?.classList.contains('open')
    ? 'rotate(-45deg) translate(5px,-5px)' : '';
});

// Close menu on link click
navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ---- Active nav link ----
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// ---- Scroll Reveal Animation ----
const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ---- Counter animation ----
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target) + (el.dataset.suffix || '');
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.dataset.animated) {
      entry.target.dataset.animated = 'true';
      const target = parseInt(entry.target.dataset.count);
      animateCounter(entry.target, target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

// ---- Toast Notification ----
function showToast(message, icon = '✅') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">${icon}</span> ${message}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ---- BMI Calculator ----
const bmiForm = document.getElementById('bmiForm');
if (bmiForm) {
  bmiForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const heightVal  = parseFloat(document.getElementById('height').value);
    const heightUnit = document.getElementById('heightUnit').value;
    const weightVal  = parseFloat(document.getElementById('weight').value);
    let errors = false;

    // Validate
    ['height','weight'].forEach(id => {
      const el  = document.getElementById(id);
      const err = document.getElementById(id + 'Error');
      if (!el.value || isNaN(parseFloat(el.value)) || parseFloat(el.value) <= 0) {
        err?.classList.add('show');
        errors = true;
      } else {
        err?.classList.remove('show');
      }
    });
    if (errors) return;

    // Convert height to metres
    let heightM = heightUnit === 'cm' ? heightVal / 100 : heightVal;

    // Calculate BMI
    const bmi = weightVal / (heightM * heightM);
    const bmiRounded = Math.round(bmi * 10) / 10;

    // Category
    let category, catClass, advice;
    if (bmi < 18.5) {
      category = 'Underweight'; catClass = 'cat-underweight';
      advice = 'Consider speaking with a doctor about healthy weight gain strategies.';
    } else if (bmi < 25) {
      category = 'Normal Weight'; catClass = 'cat-normal';
      advice = 'Great! Maintain your healthy weight through balanced diet and exercise.';
    } else if (bmi < 30) {
      category = 'Overweight'; catClass = 'cat-overweight';
      advice = 'Consider lifestyle changes. Consult our doctors for personalised advice.';
    } else {
      category = 'Obese'; catClass = 'cat-obese';
      advice = 'We recommend consulting with our medical team for a personalised health plan.';
    }

    // Display result
    document.getElementById('bmiNumber').textContent = bmiRounded;
    const catEl = document.getElementById('bmiCategory');
    catEl.textContent = category;
    catEl.className = 'bmi-category ' + catClass;
    document.getElementById('bmiAdvice').textContent = `Your BMI is ${bmiRounded} — ${category}. ${advice}`;

    // Gauge marker: BMI range roughly 10–40
    const pct = Math.min(Math.max((bmi - 10) / 30, 0), 1) * 100;
    document.getElementById('bmiMarker').style.left = pct + '%';

    const resultEl = document.getElementById('bmiResult');
    resultEl.classList.remove('show');
    void resultEl.offsetWidth; // reflow to restart animation
    resultEl.classList.add('show');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  document.getElementById('bmiReset')?.addEventListener('click', () => {
    bmiForm.reset();
    document.getElementById('bmiResult')?.classList.remove('show');
  });
}

// ---- Appointment Form ----
const appointmentForm = document.getElementById('appointmentForm');
if (appointmentForm) {
  appointmentForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let errors = false;

    ['apptName','apptEmail','apptPhone','apptDate'].forEach(id => {
      const el  = document.getElementById(id);
      const err = document.getElementById(id + 'Error');
      if (!el || !el.value.trim()) {
        err?.classList.add('show');
        errors = true;
      } else {
        err?.classList.remove('show');
      }
    });

    // Email validation
    const email = document.getElementById('apptEmail');
    const emailErr = document.getElementById('apptEmailError');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      emailErr?.classList.add('show');
      if (emailErr) emailErr.textContent = 'Please enter a valid email address.';
      errors = true;
    }

    if (!errors) {
      document.getElementById('appointmentFormInner')?.classList.add('hide-form');
      document.getElementById('formSuccess')?.classList.add('show');
      showToast('Appointment request submitted!');
    }
  });
}

// ---- Contact Form ----
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let errors = false;

    ['contactName','contactEmail','contactSubject','contactMessage'].forEach(id => {
      const el  = document.getElementById(id);
      const err = document.getElementById(id + 'Error');
      if (!el || !el.value.trim()) {
        err?.classList.add('show');
        errors = true;
      } else {
        err?.classList.remove('show');
      }
    });

    const email = document.getElementById('contactEmail');
    const emailErr = document.getElementById('contactEmailError');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      emailErr?.classList.add('show');
      if (emailErr) emailErr.textContent = 'Please enter a valid email.';
      errors = true;
    }

    if (!errors) {
      contactForm.style.display = 'none';
      document.getElementById('contactSuccess')?.classList.add('show');
      showToast('Message sent successfully!');
    }
  });
}

// ---- Particle effect on hero ----
(function createParticles() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 6 + 3;
    Object.assign(p.style, {
      position:  'absolute',
      width:     size + 'px',
      height:    size + 'px',
      background:'rgba(255,255,255,' + (Math.random() * 0.15 + 0.05) + ')',
      borderRadius: '50%',
      left:  Math.random() * 100 + '%',
      top:   Math.random() * 100 + '%',
      animation: `float ${Math.random() * 6 + 5}s ease-in-out ${Math.random() * 4}s infinite alternate`,
      pointerEvents: 'none',
      zIndex: '1',
    });
    hero.appendChild(p);
  }
})();
