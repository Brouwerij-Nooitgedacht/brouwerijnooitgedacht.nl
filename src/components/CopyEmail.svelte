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
    font: 700 var(--text-s) / 1 var(--font-body);
    padding: 0.65rem 1.1rem;
    border-radius: var(--radius-pill);
    border: var(--border-width) solid var(--nd-ink);
    background: transparent;
    color: var(--nd-ink);
    cursor: pointer;
    transition:
      background-color var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out);
  }

  .copy:hover {
    background: var(--nd-ink);
    color: var(--nd-white);
  }

  .copy__icon {
    display: flex;
    line-height: 1;
  }
</style>
