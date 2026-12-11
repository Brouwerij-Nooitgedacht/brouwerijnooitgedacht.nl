<script>
  /**
   * Every batch we ever brewed, from the brewers' own sheet (src/data/brouwsels.json).
   * Sortable columns, a segmented filter, and recipe details where we have them.
   */
  let { brews = [] } = $props();

  const groups = [
    { id: 'alles', label: 'Alles' },
    { id: 'groot', label: 'Grote batches' },
    { id: 'proef', label: 'Proef en promo' },
    { id: 'vereniging', label: 'Vereniging' },
  ];

  const columns = [
    { key: 'sortnr', label: 'Nr', numeric: true },
    { key: 'naam', label: 'Bier' },
    { key: 'brouwdatum', label: 'Gebrouwen' },
    { key: 'brouwerij', label: 'Waar' },
    { key: 'liters', label: 'Liters', numeric: true },
  ];

  const capColours = {
    geel: '#fecf08',
    goud: '#c9a227',
    rood: '#b3262e',
    'bordeaux rood': '#6d1a2a',
    groen: '#2f7d3a',
    wit: '#ffffff',
    zilver: '#b8b8b8',
    koper: '#b87333',
    'licht blauw': '#8ec5e8',
  };

  const maanden = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  const fmtDate = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return d ? `${d} ${maanden[m - 1]} ${y}` : `${maanden[m - 1]} ${y}`;
  };

  const fmtLiters = (b) =>
    b.liters == null
      ? ''
      : `${b.schatting ? '± ' : ''}${Math.round(b.liters).toLocaleString('nl-NL')}`;

  const hasDetails = (b) =>
    Boolean(b.alcohol || b.ibu || b.ebc || b.mouten || b.hoppen || b.gist || b.kruiden || b.lang);

  let group = $state('alles');
  let sortKey = $state('sortnr');
  let sortDir = $state(1);
  let openId = $state(null);

  const rows = $derived.by(() => {
    const list = brews.filter((b) => group === 'alles' || b.groep === group);
    return [...list].sort((a, b) => {
      const x = a[sortKey];
      const y = b[sortKey];
      // empty values always sink to the bottom
      if (x == null || x === '') return 1;
      if (y == null || y === '') return -1;
      if (typeof x === 'number') return (x - y) * sortDir;
      return String(x).localeCompare(String(y), 'nl') * sortDir;
    });
  });

  function sortBy(key) {
    if (sortKey === key) sortDir = -sortDir;
    else {
      sortKey = key;
      sortDir = key === 'liters' ? -1 : 1;
    }
  }

  const ariaSort = (key) =>
    sortKey === key ? (sortDir === 1 ? 'ascending' : 'descending') : 'none';
</script>

<div class="brews">
  <div class="brews__filter" role="radiogroup" aria-label="Toon batches">
    {#each groups as g (g.id)}
      <label class:is-on={group === g.id}>
        <input type="radio" name="brew-group" value={g.id} bind:group={group} />
        {g.label}
      </label>
    {/each}
  </div>

  <div class="brews__scroll">
    <table>
      <caption class="sr-only">Alle brouwsels van Brouwerij Nooitgedacht. Klik op een kolomkop om te sorteren.</caption>
      <thead>
        <tr>
          {#each columns as col (col.key)}
            <th scope="col" aria-sort={ariaSort(col.key)} class:num={col.numeric}>
              <button type="button" onclick={() => sortBy(col.key)}>
                {col.label}
                <span class="arrow" class:on={sortKey === col.key} aria-hidden="true">
                  {sortKey === col.key && sortDir === -1 ? '↓' : '↑'}
                </span>
              </button>
            </th>
          {/each}
          <th scope="col">Soort</th>
          <th scope="col">Dop</th>
          <th scope="col"><span class="sr-only">Details</span></th>
        </tr>
      </thead>
      <tbody>
        {#each rows as b (b.id + b.naam)}
          <tr class:is-open={openId === b.id}>
            <td class="num nr">{b.nr}{b.sub}</td>
            <td class="naam">
              <strong>{b.naam}</strong>
              <span class="batch">{b.batch}</span>
            </td>
            <td class="date">{fmtDate(b.brouwdatum)}</td>
            <td>{b.brouwerij}</td>
            <td class="num">{fmtLiters(b)}</td>
            <td>{b.soort}</td>
            <td class="dop">
              {#if b.dop}
                <span
                  class="cap"
                  style={`--cap:${capColours[b.dop.toLowerCase()] ?? 'transparent'}`}
                  aria-hidden="true"
                ></span>
                {b.dop}
              {/if}
            </td>
            <td class="more">
              {#if hasDetails(b)}
                <button
                  type="button"
                  aria-expanded={openId === b.id}
                  aria-controls={`brew-${b.id}`}
                  onclick={() => (openId = openId === b.id ? null : b.id)}
                >
                  {openId === b.id ? 'Sluit' : 'Recept'}
                </button>
              {/if}
            </td>
          </tr>
          {#if hasDetails(b) && openId === b.id}
            <tr class="details" id={`brew-${b.id}`}>
              <td></td>
              <td colspan="7">
                {#if b.kort}<p class="details__kort">{b.kort}</p>{/if}
                {#if b.lang}<p>{b.lang}</p>{/if}
                <dl>
                  {#if b.alcohol}<div><dt>Alcohol</dt><dd>{b.alcohol}%</dd></div>{/if}
                  {#if b.ibu}<div><dt>Bitterheid</dt><dd>{b.ibu} IBU</dd></div>{/if}
                  {#if b.ebc}<div><dt>Kleur</dt><dd>{b.ebc} EBC</dd></div>{/if}
                  {#if b.mouten}<div><dt>Mouten</dt><dd>{b.mouten}</dd></div>{/if}
                  {#if b.suikers}<div><dt>Suikers</dt><dd>{b.suikers}</dd></div>{/if}
                  {#if b.hoppen}<div><dt>Hop</dt><dd>{b.hoppen}</dd></div>{/if}
                  {#if b.dryhoppen}<div><dt>Dryhop</dt><dd>{b.dryhoppen}</dd></div>{/if}
                  {#if b.gist}<div><dt>Gist</dt><dd>{b.gist}</dd></div>{/if}
                  {#if b.kruiden}<div><dt>Kruiden</dt><dd>{b.kruiden}</dd></div>{/if}
                </dl>
              </td>
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
  </div>
  <p class="brews__note">± is een schatting. Lege velden weten we (nog) niet.</p>
</div>

<style>
  .brews__filter {
    display: inline-flex;
    flex-wrap: wrap;
    padding: 4px;
    border: 1px solid var(--nd-line-strong);
    border-radius: var(--radius-pill);
    margin-bottom: var(--space-6);
  }

  .brews__filter label {
    position: relative;
    padding: 0.6rem 1.1rem;
    border-radius: var(--radius-pill);
    font-weight: 600;
    font-size: var(--text-s);
    color: var(--color-text-muted);
    cursor: pointer;
    transition:
      background-color var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out);
  }

  .brews__filter label:hover {
    color: var(--nd-ink);
  }

  .brews__filter label.is-on {
    background: var(--nd-ink);
    color: var(--nd-white);
  }

  .brews__filter input {
    position: absolute;
    opacity: 0;
    inset: 0;
    margin: 0;
    cursor: pointer;
  }

  .brews__filter label:has(input:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  .brews__scroll {
    overflow-x: auto;
  }

  table {
    width: 100%;
    min-width: 860px;
    border-collapse: collapse;
    font-size: var(--text-s);
    font-variant-numeric: tabular-nums;
  }

  th {
    text-align: left;
    font-weight: 700;
    padding: 0 var(--space-3) var(--space-3);
    border-bottom: var(--border-width) solid var(--nd-ink);
    white-space: nowrap;
  }

  th button {
    all: unset;
    cursor: pointer;
    display: inline-flex;
    gap: 0.35em;
    align-items: center;
  }

  th button:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 3px;
    border-radius: var(--radius-s);
  }

  .arrow {
    opacity: 0;
    transition: opacity var(--duration-fast) var(--ease-out);
  }

  th button:hover .arrow,
  .arrow.on {
    opacity: 1;
  }

  td {
    padding: var(--space-3);
    border-bottom: 1px solid var(--nd-line);
    vertical-align: top;
  }

  th:first-child,
  td:first-child {
    padding-left: 0;
  }

  .num {
    text-align: right;
  }

  th.num button {
    flex-direction: row-reverse;
  }

  .nr {
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .naam strong {
    display: block;
    font-weight: 700;
  }

  .batch {
    color: var(--color-text-muted);
  }

  .date {
    white-space: nowrap;
  }

  .dop {
    white-space: nowrap;
  }

  .cap {
    display: inline-block;
    width: 0.8em;
    height: 0.8em;
    margin-right: 0.35em;
    border-radius: 50%;
    background: var(--cap);
    border: 1px solid var(--nd-line-strong);
    vertical-align: -0.05em;
  }

  .more {
    text-align: right;
  }

  .more button {
    appearance: none;
    background: none;
    border: 0;
    padding: 0;
    font: inherit;
    font-weight: 700;
    color: var(--nd-ink);
    text-decoration: underline;
    text-decoration-color: var(--nd-yellow);
    text-decoration-thickness: 3px;
    text-underline-offset: 0.2em;
    cursor: pointer;
  }

  tr.is-open td {
    border-bottom-color: transparent;
  }

  .details td {
    padding-top: 0;
    padding-bottom: var(--space-5);
  }

  .details p {
    max-width: 65ch;
    margin-bottom: var(--space-3);
  }

  .details__kort {
    font-weight: 700;
  }

  .details dl {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
    gap: var(--space-3) var(--space-5);
    margin: var(--space-4) 0 0;
  }

  .details dt {
    font-weight: 700;
  }

  .details dd {
    margin: 0;
    color: var(--color-text-muted);
  }

  .brews__note {
    margin-top: var(--space-4);
    font-size: var(--text-s);
    color: var(--color-text-muted);
  }
</style>
