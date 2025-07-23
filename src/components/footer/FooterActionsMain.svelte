<script>
  import { protocolStatus } from '../../stores/editorStore.js';
  import '../../styles/footer/FooterActions.css';
  function назначитьРекомендации() {
    console.log('Назначить рекомендации...');
  }
  function назначитьЛечение() {
    console.log('Назначить лечение...');
  }
  function выписатьБольничныйЛист() {
    console.log('Выписать больничный лист...');
  }
</script>
<div class="action-links">
  <button class="action-link" on:click={назначитьРекомендации}>
    <svg class="action-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
    </svg>
    Назначить рекомендации
  </button>
  <button class="action-link" on:click={назначитьЛечение}>
    <svg class="action-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
    </svg>
    Назначить лечение
  </button>
  <button class="action-link" on:click={выписатьБольничныйЛист}>
    <svg class="action-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
    </svg>
    Выписать больничный лист
  </button>
</div> 