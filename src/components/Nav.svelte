<script>
  let { items = [], current = '/', cta = { label: 'Word lid', href: '/contact' } } = $props();

  let open = $state(false);

  const isActive = (href) =>
    href === '/' ? current === '/' : current.startsWith(href);

  const isChildActive = (item) =>
    item.children?.some((child) => isActive(child.href)) ?? false;

  $effect(() => {
    if (typeof document === 'undefined') return;

    document.body.classList.toggle('menu-open', open);

    const onKey = (event) => {
      if (event.key === 'Escape') open = false;
    };
    const onResize = () => {
      if (window.innerWidth > 960) open = false;
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  });
</script>

<nav class="nav" aria-label="Hoofdnavigatie">
  <ul class="nav__list">
    {#each items as item (item.href)}
      {@const active = isActive(item.href) || isChildActive(item)}
      <li class="nav__item" class:has-children={item.children?.length}>
        <a
          href={item.href}
          class="nav__link"
          class:is-active={active}
          aria-current={isActive(item.href) ? 'page' : undefined}
        >
          {item.label}
        </a>
        {#if item.children?.length}
          <ul class="nav__dropdown">
            {#each item.children as child (child.href)}
              <li>
                <a
                  href={child.href}
                  class:is-active={isActive(child.href)}
                  aria-current={isActive(child.href) ? 'page' : undefined}
                >
                  {child.label}
                </a>
              </li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>

  <a class="btn btn--gold btn--sm nav__cta" href={cta.href}>
    {cta.label}
    <span class="cta-bubbles" aria-hidden="true"><i></i><i></i><i></i></span>
  </a>

  <button
    class="burger"
    class:is-open={open}
    type="button"
    aria-expanded={open}
    aria-controls="mobile-menu"
    aria-label={open ? 'Menu sluiten' : 'Menu openen'}
    onclick={() => (open = !open)}
  >
    <span></span>
    <span></span>
    <span></span>
  </button>
</nav>

<div id="mobile-menu" class="mobile" class:is-open={open} inert={!open}>
  <div class="mobile__bubbles" aria-hidden="true">
    {#each Array(9) as _, i}
      <span style={`--i:${i}`}></span>
    {/each}
  </div>

  <ul class="mobile__list">
    {#each items as item, i (item.href)}
      <li style={`--i:${i}`}>
        <a
          href={item.href}
          class:is-active={isActive(item.href)}
          onclick={() => (open = false)}
        >
          {item.label}
        </a>
        {#if item.children?.length}
          <ul class="mobile__sub">
            {#each item.children as child (child.href)}
              <li>
                <a href={child.href} onclick={() => (open = false)}>{child.label}</a>
              </li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>

  <a class="btn btn--gold mobile__cta" href={cta.href} onclick={() => (open = false)}>
    {cta.label}
    <span class="cta-bubbles" aria-hidden="true"><i></i><i></i><i></i></span>
  </a>

  <p class="mobile__footer hand">Proost! — sinds 2017</p>
</div>

<style>
  .nav {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .nav__list {
    display: flex;
    align-items: center;
    gap: 0.1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .nav__item {
    position: relative;
    margin: 0;
  }

  .nav__link {
    position: relative;
    display: inline-flex;
    align-items: center;
    padding: 0.55rem 0.62rem;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    text-decoration: none;
    border-radius: var(--radius-pill);
    white-space: nowrap;
    transition: background 0.2s, color 0.2s;
  }

  .nav__link:hover {
    background: var(--cream);
    color: var(--ink);
  }

  .nav__link.is-active {
    background: transparent;
  }

  .nav__link.is-active::after {
    content: '';
    position: absolute;
    left: 0.65rem;
    right: 0.65rem;
    bottom: 0.12rem;
    height: 2px;
    border-radius: 2px;
    background: var(--gold-deep);
  }

  .has-children > .nav__link::before {
    content: '';
    order: 2;
    width: 0.34rem;
    height: 0.34rem;
    margin-left: 0.35rem;
    border-right: 1.6px solid currentColor;
    border-bottom: 1.6px solid currentColor;
    transform: rotate(45deg) translateY(-1px);
    opacity: 0.55;
  }

  .nav__dropdown {
    position: absolute;
    top: calc(100% + 0.4rem);
    left: 0;
    min-width: 200px;
    margin: 0;
    padding: 0.5rem;
    list-style: none;
    background: var(--white);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-m);
    box-shadow: var(--shadow-soft);
    opacity: 0;
    visibility: hidden;
    transform: translateY(-6px) rotate(-0.6deg);
    transition: opacity 0.18s, transform 0.18s, visibility 0.18s;
    z-index: 20;
  }

  .has-children:hover .nav__dropdown,
  .has-children:focus-within .nav__dropdown {
    opacity: 1;
    visibility: visible;
    transform: translateY(0) rotate(0);
  }

  .nav__dropdown li {
    margin: 0;
  }

  .nav__dropdown a {
    display: block;
    padding: 0.5rem 0.7rem;
    border-radius: var(--radius-s);
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0;
    text-transform: none;
    text-decoration: none;
  }

  .nav__dropdown a:hover,
  .nav__dropdown a.is-active {
    background: var(--cream);
    color: var(--ink);
  }

  .nav__cta {
    margin-left: 0.5rem;
  }

  .cta-bubbles {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  .cta-bubbles i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.65;
  }

  .cta-bubbles i:nth-child(2) {
    width: 8px;
    height: 8px;
    opacity: 0.9;
  }

  .burger {
    display: none;
    position: relative;
    width: 46px;
    height: 46px;
    padding: 0;
    border: 1.5px solid var(--line-strong);
    border-radius: 50%;
    background: var(--white);
    cursor: pointer;
    z-index: 60;
  }

  .burger span {
    position: absolute;
    left: 50%;
    width: 20px;
    height: 2px;
    background: var(--ink);
    border-radius: 2px;
    transform: translateX(-50%);
    transition: transform 0.3s var(--ease-out), opacity 0.2s, top 0.3s var(--ease-out);
  }

  .burger span:nth-child(1) {
    top: 16px;
  }
  .burger span:nth-child(2) {
    top: 22px;
  }
  .burger span:nth-child(3) {
    top: 28px;
  }

  .burger.is-open span:nth-child(1) {
    top: 22px;
    transform: translateX(-50%) rotate(45deg);
  }
  .burger.is-open span:nth-child(2) {
    opacity: 0;
  }
  .burger.is-open span:nth-child(3) {
    top: 22px;
    transform: translateX(-50%) rotate(-45deg);
  }

  .mobile {
    display: none;
  }

  @media (max-width: 960px) {
    .nav__list,
    .nav__cta {
      display: none;
    }

    .burger {
      display: block;
    }

    .mobile {
      position: fixed;
      inset: 0;
      padding: calc(var(--header-h) + 2rem) 1.6rem 2rem;
      background: var(--cream);
      z-index: 50;
      display: flex;
      flex-direction: column;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-10px);
      transition: opacity 0.3s var(--ease-out), transform 0.3s var(--ease-out), visibility 0.3s;
      overflow-y: auto;
    }

    .mobile.is-open {
      opacity: 1;
      visibility: visible;
      transform: none;
    }

    .mobile__list {
      position: relative;
      z-index: 2;
      margin: 0;
      padding: 0;
      list-style: none;
      max-width: 420px;
      width: 100%;
      margin-inline: auto;
    }

    .mobile__list > li {
      margin: 0;
      border-bottom: 1px solid var(--line);
      opacity: 1;
      transform: none;
    }

    @media (prefers-reduced-motion: no-preference) {
      .mobile__list > li {
        opacity: 0;
        transform: translateY(12px);
        transition:
          opacity 0.45s var(--ease-out),
          transform 0.45s var(--ease-out);
        transition-delay: calc(var(--i) * 55ms + 80ms);
      }

      .mobile.is-open .mobile__list > li {
        opacity: 1;
        transform: none;
      }
    }

    .mobile__list > li > a {
      display: block;
      padding: 0.65rem 0;
      font-family: var(--font-display);
      font-size: clamp(1.55rem, 6.5vw, 2.15rem);
      font-weight: 600;
      letter-spacing: -0.025em;
      text-decoration: none;
    }

    .mobile__list > li > a.is-active {
      color: var(--gold-deep);
    }

    .mobile__sub {
      margin: 0 0 0.6rem;
      padding: 0 0 0 1rem;
      list-style: none;
      border-left: 2px solid var(--gold);
    }

    .mobile__sub li {
      margin: 0;
    }

    .mobile__sub a {
      display: block;
      padding: 0.25rem 0;
      font-size: 1rem;
      font-weight: 600;
      text-decoration: none;
      color: var(--ink-soft);
    }

    .mobile__cta {
      position: relative;
      z-index: 2;
      margin: 1.6rem auto 0;
      width: 100%;
      max-width: 420px;
    }

    .mobile__footer {
      position: relative;
      z-index: 2;
      text-align: center;
      margin: 1.4rem auto 0;
      font-size: 1.35rem;
      color: var(--ink-soft);
    }

    .mobile__bubbles {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 1;
    }

    .mobile__bubbles span {
      position: absolute;
      bottom: -60px;
      left: calc(6% + var(--i) * 11%);
      width: calc(18px + var(--i) * 4px);
      height: calc(18px + var(--i) * 4px);
      border: 1.5px solid var(--gold);
      border-radius: 50%;
      background: rgba(221, 175, 77, 0.12);
      animation: rise calc(9s + var(--i) * 1.3s) linear infinite;
      animation-delay: calc(var(--i) * -1.4s);
    }

    .mobile__bubbles span:nth-child(3n) {
      background: rgba(253, 207, 50, 0.22);
    }

    @keyframes rise {
      0% {
        transform: translateY(0) translateX(0);
        opacity: 0;
      }
      10% {
        opacity: 0.8;
      }
      90% {
        opacity: 0.5;
      }
      100% {
        transform: translateY(-115vh) translateX(22px);
        opacity: 0;
      }
    }
  }
</style>
