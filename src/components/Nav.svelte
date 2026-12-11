<script>
  let { items = [], current = '/', cta = { label: 'Word lid', href: '/contact' } } = $props();

  let open = $state(false);

  const isActive = (href) => (href === '/' ? current === '/' : current.startsWith(href));

  $effect(() => {
    if (typeof document === 'undefined') return;

    document.body.classList.toggle('menu-open', open);

    const onKey = (event) => {
      if (event.key === 'Escape') open = false;
    };
    const onResize = () => {
      if (window.innerWidth > 860) open = false;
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
  <ul class="nav__list" role="list">
    {#each items as item (item.href)}
      <li>
        <a
          href={item.href}
          class="nav__link"
          class:is-active={isActive(item.href)}
          aria-current={isActive(item.href) ? 'page' : undefined}
        >
          {item.label}
        </a>
      </li>
    {/each}
  </ul>

  <a class="btn btn--primary btn--sm nav__cta" href={cta.href}>{cta.label}</a>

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
  </button>
</nav>

<div id="mobile-menu" class="mobile" class:is-open={open} inert={!open}>
  <ul class="mobile__list" role="list">
    {#each items as item (item.href)}
      <li>
        <a
          href={item.href}
          class:is-active={isActive(item.href)}
          aria-current={isActive(item.href) ? 'page' : undefined}
          onclick={() => (open = false)}
        >
          {item.label}
        </a>
      </li>
    {/each}
  </ul>

  <a class="btn btn--primary mobile__cta" href={cta.href} onclick={() => (open = false)}>
    {cta.label}
  </a>
</div>

<style>
  .nav {
    display: flex;
    align-items: center;
    gap: var(--space-5);
  }

  .nav__list {
    display: flex;
    align-items: center;
    gap: var(--space-6);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .nav__list li {
    margin: 0;
  }

  /* Plain text links; a yellow underline slides in on hover and stays on the current page */
  .nav__link {
    position: relative;
    display: inline-block;
    padding-block: var(--space-2);
    font-size: var(--text-m);
    font-weight: 600;
    color: var(--on-ink);
    text-decoration: none;
  }

  .nav__link::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    border-radius: 2px;
    background: var(--nd-yellow);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform var(--duration-base) var(--ease-out);
  }

  .nav__link:hover::after,
  .nav__link.is-active::after {
    transform: scaleX(1);
  }

  .nav__link:hover {
    color: var(--on-ink);
  }

  .burger {
    display: none;
    position: relative;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    z-index: 60;
  }

  .burger span {
    position: absolute;
    left: 10px;
    width: 24px;
    height: 2px;
    background: var(--on-ink);
    border-radius: 2px;
    transition: transform var(--duration-base) var(--ease-out), top var(--duration-base) var(--ease-out);
  }

  .burger span:nth-child(1) {
    top: 17px;
  }
  .burger span:nth-child(2) {
    top: 25px;
  }

  .burger.is-open span:nth-child(1) {
    top: 21px;
    transform: rotate(45deg);
  }
  .burger.is-open span:nth-child(2) {
    top: 21px;
    transform: rotate(-45deg);
  }

  .mobile {
    display: none;
  }

  @media (max-width: 860px) {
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
      padding: calc(var(--header-h) + var(--space-6)) var(--space-5) var(--space-6);
      background: var(--nd-ink);
      color: var(--on-ink);
      z-index: 50;
      display: flex;
      flex-direction: column;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      transition: opacity var(--duration-base) var(--ease-out), visibility var(--duration-base);
      overflow-y: auto;
    }

    .mobile.is-open {
      opacity: 1;
      visibility: visible;
    }

    .mobile__list {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .mobile__list li {
      margin: 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    }

    .mobile__list a {
      display: block;
      padding: var(--space-4) 0;
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      font-weight: var(--weight-bold);
      text-transform: uppercase;
      text-decoration: none;
    }

    .mobile__list a.is-active {
      color: var(--nd-yellow);
    }

    .mobile__cta {
      margin-top: var(--space-6);
      align-self: flex-start;
    }
  }
</style>
