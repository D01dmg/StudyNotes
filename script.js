// ── Scroll progress bar ───────────────────────────────────────────────────────
const progress = document.getElementById('progress')
if (progress) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY
    const max = document.documentElement.scrollHeight - window.innerHeight
    progress.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + '%'
  }, { passive: true })
}

// ── Reveal on scroll ──────────────────────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible')
      revealObserver.unobserve(e.target)
    }
  })
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => revealObserver.observe(el))

// ── Typewriter ────────────────────────────────────────────────────────────────
function typewriter(el, text, speed = 38) {
  let i = 0
  el.textContent = ''
  const cursor = el.querySelector ? null : null

  function type() {
    if (i < text.length) {
      el.textContent = text.slice(0, ++i)
      setTimeout(type, speed + Math.random() * 20)
    } else {
      const span = document.createElement('span')
      span.className = 'cursor-inline'
      span.textContent = '_'
      el.appendChild(span)
    }
  }
  setTimeout(type, 600)
}

const typeTarget = document.getElementById('typewriter')
if (typeTarget) {
  typewriter(typeTarget, typeTarget.dataset.text)
}

// ── Accordions ────────────────────────────────────────────────────────────────
document.querySelectorAll('.accordion').forEach(acc => {
  const header = acc.querySelector('.accordion-header')
  if (!header) return
  header.addEventListener('click', () => {
    const isOpen = acc.classList.contains('open')
    // close all
    document.querySelectorAll('.accordion.open').forEach(a => a.classList.remove('open'))
    if (!isOpen) acc.classList.add('open')
  })
})

// ── Tabs ──────────────────────────────────────────────────────────────────────
document.querySelectorAll('.tabs').forEach(tabGroup => {
  const buttons = tabGroup.querySelectorAll('.tab-btn')
  const container = tabGroup.closest('.accordion-body') || tabGroup.parentElement
  const panes = container.querySelectorAll('.tab-pane')

  buttons.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'))
      panes.forEach(p => p.classList.remove('active'))
      btn.classList.add('active')
      if (panes[i]) panes[i].classList.add('active')
    })
  })
})

// ── Platform detector ─────────────────────────────────────────────────────────
const banner = document.getElementById('platform-banner')
if (banner) {
  const ua = navigator.userAgent.toLowerCase()
  const isMac     = ua.includes('mac')
  const isWindows = ua.includes('win')

  if (isMac) {
    banner.classList.add('show')
    banner.innerHTML = `
      <span class="dot"></span>
      Looks like you're on a Mac.
      <a onclick="scrollToCard('mac')">Jump to Mac downloads ↓</a>
    `
    document.querySelectorAll('[data-platform="mac"]').forEach(c => c.classList.add('highlighted'))
  } else if (isWindows) {
    banner.classList.add('show')
    banner.innerHTML = `
      <span class="dot"></span>
      Looks like you're on Windows.
      <a onclick="scrollToCard('win')">Jump to Windows download ↓</a>
    `
    document.querySelector('[data-platform="win"]')?.classList.add('highlighted')
  }
}

function scrollToCard(platform) {
  const card = document.querySelector(`[data-platform="${platform}"]`)
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

// ── Nav active state ──────────────────────────────────────────────────────────
const currentPage = window.location.pathname.split('/').pop() || 'index.html'
document.querySelectorAll('.nav-links a').forEach(a => {
  const href = a.getAttribute('href')
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    a.classList.add('active')
  }
})

// ── Story scroll ──────────────────────────────────────────────────────────────
const storySteps = document.querySelectorAll('.story-step')
const awContent  = document.getElementById('awContent')

if (storySteps.length && awContent) {
  function activateStep(step) {
    const view  = step.dataset.view  || 'main'
    const focus = step.dataset.focus || 'none'
    const zoom  = parseFloat(step.dataset.zoom) || 1
    const oxPct = parseFloat(step.dataset.ox || '50') / 100
    const oyPct = parseFloat(step.dataset.oy || '50') / 100

    // Switch active view
    document.querySelectorAll('.av').forEach(av => av.classList.remove('active'))
    const viewEl = document.getElementById('av-' + view)
    if (viewEl) viewEl.classList.add('active')

    // Pan so focal point lands at element centre, then scale
    // translate(cx - fx*zoom, cy - fy*zoom) scale(zoom) with origin 0 0
    // maps focal point (fx,fy) → (cx,cy) exactly
    const w  = awContent.offsetWidth
    const h  = awContent.offsetHeight
    const tx = w * 0.5 - oxPct * w * zoom
    const ty = h * 0.5 - oyPct * h * zoom
    awContent.style.transformOrigin = '0 0'
    awContent.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + zoom + ')'

    // Focus highlight
    document.querySelectorAll('[id^="hl-"]').forEach(el => el.classList.remove('hl-active'))
    if (focus !== 'none') {
      const focusEl = document.getElementById('hl-' + focus)
      if (focusEl) focusEl.classList.add('hl-active')
    }
  }

  // Initialise with first step immediately
  activateStep(storySteps[0])

  const storyObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) activateStep(e.target) })
  }, { rootMargin: '-35% 0px -35% 0px' })

  storySteps.forEach(step => storyObserver.observe(step))
}
