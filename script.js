/* script.js — comportamientos: menú, smooth scroll, modal, demo interactiva y validación de formulario */

/* util: select */
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

/* toggle menu (movil) */
const menuToggle = document.getElementById('menuToggle');
menuToggle && menuToggle.addEventListener('click', () => {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
});

/* smooth scroll for links */
$$('a.nav-link, a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({behavior:'smooth', block:'start'});
    // hide mobile nav
    const nav = document.querySelector('.nav');
    if (window.innerWidth < 900 && nav) nav.style.display = 'none';
  });
});

/* Modal logic */
const openModalButtons = $$('[data-modal]');
const modal = $('#modal-infografias');
const closeBtns = $$('[data-close], .modal-close');

openModalButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-modal');
    const m = document.getElementById(id);
    if (m) m.setAttribute('aria-hidden','false');
    buildDemoChart(); // generar demo al abrir
  });
});

closeBtns.forEach(b => b.addEventListener('click', () => {
  const m = b.closest('.modal');
  if (m) m.setAttribute('aria-hidden','true');
}));

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal[aria-hidden="false"]').forEach(m => m.setAttribute('aria-hidden','true'));
  }
});

/* Demo interactiva: mini gráfico con botones */
function buildDemoChart(){
  const container = document.getElementById('interactiveDemo');
  if (!container) return;
  container.innerHTML = ''; // limpiar

  // datos ejemplo
  const dataSets = {
    visitas: [30, 60, 45, 80, 55],
    conversion: [2, 4, 3, 5, 4],
  };
  const labels = ['Lun','Mar','Mié','Jue','Vie'];

  // controles
  const controls = document.createElement('div');
  controls.style.display='flex';
  controls.style.gap='8px';
  controls.style.marginBottom='8px';

  const btn1 = document.createElement('button');
  btn1.className='btn secondary';
  btn1.textContent='Visitas';
  const btn2 = document.createElement('button');
  btn2.className='btn secondary';
  btn2.textContent='Conversion';

  controls.appendChild(btn1);
  controls.appendChild(btn2);
  container.appendChild(controls);

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS,'svg');
  svg.setAttribute('viewBox','0 0 500 200');
  svg.setAttribute('width','100%');
  svg.setAttribute('height','180');
  svg.style.borderRadius='8px';
  svg.style.display='block';
  svg.style.background='linear-gradient(180deg, rgba(255,255,255,0.01), transparent)';
  container.appendChild(svg);

  function draw(values, color='#49a6ff') {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    // axes
    const max = Math.max(...values) * 1.2;
    values.forEach((v,i) => {
      const x = 40 + i * 80;
      const h = (v / max) * 120;
      const y = 160 - h;
      // barra
      const rect = document.createElementNS(svgNS,'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', 40);
      rect.setAttribute('height', h);
      rect.setAttribute('rx',6);
      rect.setAttribute('fill', color);
      rect.style.cursor = 'pointer';
      rect.addEventListener('mouseenter', () => {
        rect.setAttribute('opacity', '0.8');
        tip.textContent = `${labels[i]}: ${v}`;
      });
      rect.addEventListener('mouseleave', () => {
        rect.setAttribute('opacity', '1');
        tip.textContent = '';
      });
      svg.appendChild(rect);

      // label
      const text = document.createElementNS(svgNS,'text');
      text.setAttribute('x', x + 20);
      text.setAttribute('y', 180);
      text.setAttribute('text-anchor','middle');
      text.setAttribute('font-size','11');
      text.setAttribute('fill','#cbd5e1');
      text.textContent = labels[i];
      svg.appendChild(text);
    });

    // title
    const title = document.createElementNS(svgNS,'text');
    title.setAttribute('x', 20);
    title.setAttribute('y', 20);
    title.setAttribute('font-size', '13');
    title.setAttribute('fill', '#cbd5e1');
    title.textContent = 'Gráfico demo';
    svg.appendChild(title);
  }

  // tooltip area
  const tip = document.createElement('div');
  tip.style.minHeight='22px';
  tip.style.marginTop='8px';
  tip.style.color='var(--muted)';
  container.appendChild(tip);

  // inicial
  draw(dataSets.visitas);

  btn1.addEventListener('click', () => draw(dataSets.visitas, '#49a6ff'));
  btn2.addEventListener('click', () => draw(dataSets.conversion, '#7de3a6'));
}

/* Form: validación básica + apertura mailto */
const form = $('#contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();
    const feedback = $('#formFeedback');

    if (name.length < 2) { feedback.textContent = 'Ingresa un nombre válido.'; return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { feedback.textContent = 'Ingresa un correo válido.'; return; }
    if (message.length < 10) { feedback.textContent = 'Mensaje demasiado corto.'; return; }

    feedback.textContent = 'Preparando correo...';

    // Abrir cliente de correo con contenido (mailto). Nota: no envía sin cliente configurado.
    const subject = encodeURIComponent(`Contacto desde NODO - ${name}`);
    const body = encodeURIComponent(`Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`);
    window.location.href = `mailto:tuemail@ejemplo.com?subject=${subject}&body=${body}`;

    setTimeout(()=> feedback.textContent = 'Si tu cliente de correo no se abrió, copia y pega el mensaje y envíalo manualmente a tuemail@ejemplo.com', 1000);
  });
}

/* small accessibility tweak: focus trap for modal - simple */
document.addEventListener('focusin', (e) => {
  const open = document.querySelector('.modal[aria-hidden="false"]');
  if (!open) return;
  if (!open.contains(e.target)) {
    // push focus back to modal
    const close = open.querySelector('.modal-close, [data-close]');
    if (close) close.focus();
  }
});
