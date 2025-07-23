<script>
  import { protocolStatus } from '../../stores/editorStore.js';
  import '../../styles/footer/FooterActions.css';
  function saveProtocol() {
    console.log('Сохранение протокола...');
    protocolStatus.set('saved');
  }
  function saveAsDraft() {
    console.log('Сохранение как черновик...');
    protocolStatus.set('draft');
  }
</script>
<div class="primary-actions">
  <button class="primary-button save-button" on:click={saveProtocol}>
    Сохранить протокол
  </button>
  <button class="primary-button draft-button" on:click={saveAsDraft}>
    Сохранить как черновик
  </button>
</div> 