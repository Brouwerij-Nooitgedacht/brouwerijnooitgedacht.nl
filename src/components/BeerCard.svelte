<script>
  let { beer } = $props();
  const smaak = $derived(beer.smaak ?? []);
</script>

<article class="beer-card card">
  <div class="beer-card__media">
    <span class="tag tag--gold beer-card__type">{beer.soort}</span>
    {#if beer.alcohol}
      <span class="beer-card__abv">
        <strong>{beer.alcohol}</strong>
        <span>alc.</span>
      </span>
    {/if}
    <img
      src={beer.foto}
      alt={`Flessen ${beer.naam} van Brouwerij Nooitgedacht`}
      width="800"
      height="800"
      loading="lazy"
    />
  </div>

  <div class="beer-card__body">
    <h3>{beer.naam}</h3>
    <p class="beer-card__sub">{beer.ondertitel}</p>
    <p class="beer-card__text">{beer.samenvatting}</p>

    {#if smaak.length}
      <ul class="beer-card__flavors" aria-label="Smaaktonen">
        {#each smaak as tone}
          <li>{tone}</li>
        {/each}
      </ul>
    {/if}

    {#if beer.eten}
      <p class="beer-card__food">
        <span>Past bij</span>
        {beer.eten}
      </p>
    {/if}

    {#if !beer.beschikbaar}
      <p class="beer-card__status">Beperkte oplage — vraag naar de volgende batch.</p>
    {/if}
  </div>
</article>

<style>
  .beer-card {
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
  }

  .beer-card__media {
    position: relative;
    background: var(--white);
    padding: 0;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-bottom: 1.5px solid var(--line);
  }

  .beer-card__media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: drop-shadow(0 20px 24px rgba(27, 27, 27, 0.22));
    transition: transform 0.5s var(--ease-bounce);
  }

  .beer-card:hover .beer-card__media img {
    transform: translateY(-6px) rotate(-1.5deg) scale(1.03);
  }

  .beer-card__type {
    position: absolute;
    top: 1rem;
    left: 1rem;
    z-index: 2;
  }

  .beer-card__abv {
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 2;
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--ink);
    color: var(--cream);
    transform: rotate(7deg);
    box-shadow: 0 8px 18px -10px rgba(0, 0, 0, 0.7);
  }

  .beer-card__abv strong {
    font-size: 0.95rem;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .beer-card__abv span {
    font-size: 0.6rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    opacity: 0.7;
  }

  .beer-card__body {
    padding: clamp(1.3rem, 2.5vw, 1.8rem);
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  .beer-card__body h3 {
    font-size: var(--step-2);
  }

  .beer-card__sub {
    font-family: var(--font-hand);
    font-size: 1.35rem;
    line-height: 1.2;
    color: var(--gold-deep);
    margin: 0.15rem 0 0.9rem;
  }

  .beer-card__text {
    font-size: 0.98rem;
    color: var(--ink-soft);
  }

  .beer-card__flavors {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    list-style: none;
    padding: 0;
    margin: 0 0 1rem;
  }

  .beer-card__flavors li {
    margin: 0;
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-pill);
    background: var(--cream);
    border: 1px solid var(--gold-light);
  }

  .beer-card__food {
    margin-top: auto;
    padding-top: 1rem;
    border-top: 1px dashed var(--line-strong);
    font-size: 0.9rem;
  }

  .beer-card__food span {
    display: block;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--gold-deep);
  }

  .beer-card__status {
    margin-top: 0.9rem;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--ink-soft);
    background: var(--cream);
    border-radius: var(--radius-s);
    padding: 0.5rem 0.7rem;
  }
</style>
