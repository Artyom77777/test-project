<script>
  import { protocolStatus } from '../../stores/editorStore.js';
  import '../../styles/editor/StatusBadge.css';

  // Определить текст статуса на основе состояния протокола
  $: statusText = $protocolStatus === 'pending' ? 'Протокол ожидается' : 
                  $protocolStatus === 'draft' ? 'Черновик' : 'Сохранен';
</script>

<div class="status-badge">
  <h6 class="protocol-title">Протокол</h6>
  <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" width="20" fill="#f5a623">
  <path d="M0 0h24v24H0z" fill="none"/>
  <path d="M12 4a8 8 0 100 16 8 8 0 000-16zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm-.5-10h1v5l4.28 2.54-.77 1.28L11.5 13V8z"/>
</svg>
  <div class="badge">
    <span>{statusText}</span>
  </div>
</div>

