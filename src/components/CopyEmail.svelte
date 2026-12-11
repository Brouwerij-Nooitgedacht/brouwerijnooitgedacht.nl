<script>
  let { email } = $props();
  let copied = $state(false);
  let failed = $state(false);

  async function copy() {
    failed = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
      setTimeout(() => (copied = false), 2200);
    } catch {
      failed = true;
    }
  }
</script>

<button class="copy" type="button" onclick={copy} aria-live="polite">
  <span class="copy__icon" aria-hidden="true">
    {#if copied}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 12l5 5 9-10"></path>
      </svg>
    {:else}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="9" y="9" width="11" height="11" rx="2"></rect>
        <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"></path>
      </svg>
    {/if}
  </span>
  <span>{copied ? 'Gekopieerd!' : failed ? 'Kopieer mislukt' : 'Kopieer adres'}</span>
</button>

<style>
  .copy {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-family: var(--font-sans);
    font-size: 0.76rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 0.5rem 0.95rem;
    border-radius: var(--radius-pill);
    border: 1.5px solid var(--line-strong);
    background: var(--white);
    color: var(--ink);
    cursor: pointer;
    transition: background 0.2s, transform 0.2s var(--ease-bounce), border-color 0.2s;
  }

  .copy:hover {
    background: var(--cream);
    border-color: var(--gold-deep);
    transform: translateY(-2px);
  }

  .copy__icon {
    display: flex;
    line-height: 1;
  }
</style>
