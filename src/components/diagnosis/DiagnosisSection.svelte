<script>
  import { protocolData } from '../../stores/editorStore.js';
  import '../../styles/diagnosis/DiagnosisSection.css';
  
  let diagnosisInput = '';
  let showDropdown = false;
  
  // Массив предложений диагнозов (мок)
  const diagnosisSuggestions = [
    'Гастрит',
    'Язвенная болезнь желудка',
    'Гастроэзофагеальная рефлюксная болезнь',
    'Синдром раздраженного кишечника',
    'Хронический панкреатит',
    'Хронический холецистит',
    'Целиакия',
    'Болезнь Крона',
    'Язвенный колит'
  ];
  
  function handleDiagnosisInput(event) {
    diagnosisInput = event.target.value;
    showDropdown = true; // Всегда показывать выпадающий список при вводе
  }
  
  function selectDiagnosis(diagnosis) {
    diagnosisInput = diagnosis;
    $protocolData = { ...$protocolData, diagnosis: diagnosis };
    showDropdown = false;
  }
  
  function addToProtocol() {
    if (diagnosisInput.trim()) {
      // Добавить в массив диагнозов
      const newDiagnosis = {
        name: diagnosisInput,
        code: 'K29.7',
        type: 'main'
      };
      
      $protocolData = {
        ...$protocolData,
        diagnoses: [...($protocolData.diagnoses || []), newDiagnosis]
      };
      
      diagnosisInput = '';
      showDropdown = false;
    }
  }
  
  function handleKeydown(event) {
    if (event.key === 'Enter') {
      addToProtocol();
    }
  }

  // Показать выпадающий список при фокусе
  function handleFocus() {
    showDropdown = true;
  }

  // Скрыть выпадающий список с задержкой для возможности клика
  function handleBlur() {
    setTimeout(() => {
      showDropdown = false;
    }, 300); // Увеличенная задержка для возможности клика
  }
</script>

<div class="diagnosis-section">
  <h3 class="section-title">Постановка диагноза</h3>
  <p class="section-description">
    Выберите диагноз с помощью поиска или выберите из тех, что предлагает MedPlaner
  </p>
  
  <div class="diagnosis-input-container">
    <div class="input-wrapper">
      <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
      
      <input
        type="text"
        class="diagnosis-input"
        placeholder="Введите диагноз или выберите из списка"
        bind:value={diagnosisInput}
        on:input={handleDiagnosisInput}
        on:keydown={handleKeydown}
        on:focus={handleFocus}
        on:blur={handleBlur}
      />
      
      <svg class="dropdown-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 10l5 5 5-5z"/>
      </svg>
    </div>
    
    {#if showDropdown}
      <div class="diagnosis-dropdown">
        {#each diagnosisSuggestions.filter(d => 
          diagnosisInput.length === 0 || d.toLowerCase().includes(diagnosisInput.toLowerCase())
        ) as diagnosis}
          <div 
            class="dropdown-item"
            role="button"
            tabindex=0
            on:click={() => selectDiagnosis(diagnosis)}
            on:keydown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectDiagnosis(diagnosis);
              }
            }}
          >
            {diagnosis}
          </div>
        {/each}
      </div>
    {/if}
  </div>
  
  <button 
    class="add-button"
    on:click={addToProtocol}
    disabled={!diagnosisInput.trim()}
  >
    <svg class="plus-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
    </svg>
    Добавить в протокол
  </button>
</div>


  