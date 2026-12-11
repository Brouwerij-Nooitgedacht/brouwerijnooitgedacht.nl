<script>
  let { label = 'Proost!', href = null } = $props();

  let count = $state(0);
  let bursts = $state([]);
  let nextId = 0;

  const COLORS = ['#fdcf32', '#ddaf4d', '#fff8e6', '#ffffff', '#b8862c'];

  function proost(event) {
    count += 1;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX || rect.left + rect.width / 2) - rect.left;
    const y = (event.clientY || rect.top + rect.height / 2) - rect.top;

    const particles = Array.from({ length: 16 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 34 + Math.random() * 90;
      return {
        tx: `${Math.cos(angle) * distance}px`,
        ty: `${Math.sin(angle) * distance - 18}px`,
        size: `${3 + Math.random() * 9}px`,
        delay: `${Math.random() * 90}ms`,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    });

    const burst = { id: nextId++, x, y, particles };
    bursts = [...bursts, burst];
    setTimeout(() => {
      bursts = bursts.filter((item) => item.id !== burst.id);
    }, 1300);
  }
</script>

{#if href}
  <a class="proost" {href} onclick={proost} aria-label={label}>
    <span class="proost__label">{label}</span>
    <span class="proost__dots" aria-hidden="true"></span>
    <span class="proost__count" aria-live="polite">
      {count > 0 ? `${count}× geproost` : 'Klik voor bubbels'}
    </span>
    {#each bursts as burst (burst.id)}
      <span class="burst" style={`left:${burst.x}px; top:${burst.y}px`} aria-hidden="true">
        {#each burst.particles as particle}
          <i
            style={`--tx:${particle.tx}; --ty:${particle.ty}; --size:${particle.size}; --delay:${particle.delay}; --color:${particle.color}`}
          ></i>
        {/each}
      </span>
    {/each}
  </a>
{:else}
  <button class="proost" type="button" onclick={proost} aria-label={label}>
    <span class="proost__label">{label}</span>
    <span class="proost__dots" aria-hidden="true"></span>
    <span class="proost__count" aria-live="polite">
      {count > 0 ? `${count}× geproost` : 'Klik voor bubbels'}
    </span>
    {#each bursts as burst (burst.id)}
      <span class="burst" style={`left:${burst.x}px; top:${burst.y}px`} aria-hidden="true">
        {#each burst.particles as particle}
          <i
            style={`--tx:${particle.tx}; --ty:${particle.ty}; --size:${particle.size}; --delay:${particle.delay}; --color:${particle.color}`}
          ></i>
        {/each}
      </span>
    {/each}
  </button>
{/if}

<style>
  .proost {
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.1rem;
    padding: 0.7rem 1.4rem 0.6rem;
    border-radius: var(--radius-pill);
    border: 2px solid var(--ink);
    background: var(--yellow);
    color: var(--ink);
    font-family: var(--font-sans);
    font-size: var(--step-0);
    font-weight: 800;
    line-height: 1.1;
    cursor: pointer;
    text-decoration: none;
    box-shadow: 0 7px 0 -1px rgba(27, 27, 27, 0.35);
    transition: transform 0.2s var(--ease-bounce), box-shadow 0.2s;
    overflow: visible;
    isolation: isolate;
  }

  .proost:hover {
    transform: translateY(-3px) rotate(-1.5deg);
    box-shadow: 0 10px 0 -1px rgba(27, 27, 27, 0.35);
    color: var(--ink);
  }

  .proost:active {
    transform: translateY(2px);
    box-shadow: 0 3px 0 -1px rgba(27, 27, 27, 0.35);
  }

  .proost__label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .proost__dots {
    position: absolute;
    right: 0.55rem;
    top: 0.5rem;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1.5px solid var(--ink);
    opacity: 0.55;
  }

  .proost__dots::before,
  .proost__dots::after {
    content: '';
    position: absolute;
    border-radius: 50%;
    border: 1.5px solid var(--ink);
  }

  .proost__dots::before {
    width: 7px;
    height: 7px;
    left: -5px;
    top: 4px;
  }

  .proost__dots::after {
    width: 4px;
    height: 4px;
    right: -3px;
    top: -3px;
  }

  .proost__count {
    font-size: 0.58rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.65;
  }

  .burst {
    position: absolute;
    width: 0;
    height: 0;
    pointer-events: none;
    z-index: 3;
  }

  .burst i {
    position: absolute;
    left: 0;
    top: 0;
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
    background: var(--color);
    box-shadow: inset -1px -1px 2px rgba(0, 0, 0, 0.18), inset 1px 1px 2px rgba(255, 255, 255, 0.7);
    animation: pop 1s var(--ease-out) forwards;
    animation-delay: var(--delay);
    opacity: 0;
  }

  @keyframes pop {
    0% {
      opacity: 1;
      transform: translate(0, 0) scale(0.4);
    }
    70% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(var(--tx), var(--ty)) scale(1.1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .burst {
      display: none;
    }
  }
</style>
