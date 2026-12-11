<script>
  import BeerCard from './BeerCard.svelte';

  let { items = [] } = $props();

  let active = $state('Alles');
  let query = $state('');

  const soorten = $derived(['Alles', ...new Set(items.map((item) => item.soort))]);

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSoort = active === 'Alles' || item.soort === active;
      if (!matchesSoort) return false;
      if (!q) return true;
      return [item.naam, item.ondertitel, item.samenvatting, item.soort, ...(item.smaak ?? [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  });

  function reset() {
    active = 'Alles';
    query = '';
  }
</script>

<div class="explorer">
  <div class="explorer__toolbar">
    <div class="explorer__filters" role="group" aria-label="Filter op biersoort">
      {#each soorten as soort}
        <button
          type="button"
          class="chip"
          class:is-active={active === soort}
          aria-pressed={active === soort}
          onclick={() => (active = soort)}
        >
          {soort}
        </button>
      {/each}
    </div>

    <div class="explorer__search">
      <label class="sr-only" for="bier-zoek">Zoek in onze bieren</label>
      <input
        id="bier-zoek"
        type="search"
        placeholder="Zoek op naam of smaak…"
        bind:value={query}
        autocomplete="off"
      />
      <span class="explorer__search-icon" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <circle cx="11" cy="11" r="7"></circle>
          <path d="M20 20l-3.6-3.6"></path>
        </svg>
      </span>
    </div>
  </div>

  <p class="explorer__count" aria-live="polite">
    {filtered.length}
    {filtered.length === 1 ? 'bier' : 'bieren'} gevonden
  </p>

  {#if filtered.length}
    <div class="explorer__grid">
      {#each filtered as beer (beer.naam)}
        <BeerCard {beer} />
      {/each}
    </div>
  {:else}
    <div class="explorer__empty">
      <p class="hand">Proost, maar die hebben we niet…</p>
      <button class="btn btn--gold btn--sm" type="button" onclick={reset}>Toon alles</button>
    </div>
  {/if}
</div>

<style>
  .explorer__toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.4rem;
  }

  .explorer__filters {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .chip {
    font-family: var(--font-sans);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 0.5rem 1rem;
    border-radius: var(--radius-pill);
    border: 1.5px solid var(--line-strong);
    background: var(--white);
    color: var(--ink);
    cursor: pointer;
    transition: transform 0.2s var(--ease-bounce), background 0.2s, border-color 0.2s;
  }

  .chip:hover {
    transform: translateY(-2px) rotate(-1deg);
    border-color: var(--gold);
  }

  .chip.is-active {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--cream);
  }

  .explorer__search {
    position: relative;
    flex: 0 0 280px;
    max-width: 100%;
  }

  .explorer__search input {
    font-family: var(--font-sans);
    font-size: 0.9rem;
    padding: 0.62rem 2.6rem 0.62rem 1rem;
    width: 100%;
    border: 1.5px solid var(--line-strong);
    border-radius: var(--radius-pill);
    background: var(--white);
    color: var(--ink);
  }

  .explorer__search input:focus {
    border-color: var(--gold-deep);
    outline: 3px solid rgba(221, 175, 77, 0.35);
    outline-offset: 1px;
  }

  .explorer__search-icon {
    position: absolute;
    right: 0.9rem;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    display: flex;
    color: var(--ink-soft);
  }

  .explorer__count {
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-soft);
    margin: 0 0 1.6rem;
  }

  .explorer__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.6rem;
  }

  .explorer__empty {
    text-align: center;
    padding: 4rem 1rem;
    border: 2px dashed var(--line-strong);
    border-radius: var(--radius-l);
    background: var(--cream);
  }

  .explorer__empty p {
    font-size: 1.8rem;
    margin-bottom: 1rem;
  }

  @media (max-width: 980px) {
    .explorer__grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .explorer__grid {
      grid-template-columns: 1fr;
    }

    .explorer__search {
      flex: 1 1 100%;
    }
  }
</style>
