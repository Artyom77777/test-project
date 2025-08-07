<script>
  import { protocolData } from '../../stores/editorStore.js';
  import '../../styles/patient/PatientInfoSurvey.css';
  import { onMount } from 'svelte';
  import { hasRealContent } from '../editor/StateManager.svelte';

  // Внутреннее состояние для функциональности редактирования
  let currentTarget = null;
  let selectedDiagnosis = '';

  // Сделать элемент редактируемым
  function makeEditable(element) {
    if (!element) return;
    
    // Проверить, не является ли элемент защищенным шаблонным полем
    if (element.dataset.protected === 'true') {
      console.log('Attempted to edit protected template field');
      // Показать визуальную обратную связь для защищенных полей как у обычных редактируемых полей
      element.classList.add('editor-active');
      element.style.border = '1px solid #333333';
      element.style.padding = '0 12px';
      element.style.borderRadius = '4px';
      element.style.backgroundColor = 'white';
      element.style.cursor = 'text';
      element.style.display = 'block';
      element.style.width = '100%';
      element.style.minHeight = '20px';
      element.style.fontSize = '10pt';
      element.style.lineHeight = '1.4';
      return;
    }
    
    // Сделать редактируемым немедленно
    element.contentEditable = true;
    element.focus();
    currentTarget = element;
    
    // Добавить обработчики событий
    element.addEventListener('input', handleInput);
    element.addEventListener('keydown', handleKeydown);
    element.addEventListener('blur', handleBlur);
    
    // Очистить заполнитель, если он существует, но сохранить элемент в фокусе и готовым к редактированию
    if (element.innerHTML.includes('<span class="placeholder">')) {
      element.innerHTML = '';
    }
    
  }

  // Отключить редактор от элемента
  function detachEditor() {
    if (currentTarget) {
      // Удалить обработчики событий
      currentTarget.removeEventListener('input', handleInput);
      currentTarget.removeEventListener('keydown', handleKeydown);
      currentTarget.removeEventListener('blur', handleBlur);
      
      // Проверить, пустое ли содержимое и восстановить заполнитель
      const hasContent = hasRealContent(currentTarget);
      if (!hasContent) {
        const placeholder = currentTarget.dataset.placeholder || '';
        if (placeholder) {
          currentTarget.innerHTML = `<span class="placeholder">${placeholder}</span>`;
        }
      }
      
      // Убрать визуальную обратную связь для защищенных полей
      if (currentTarget.dataset.protected === 'true') {
        currentTarget.classList.remove('editor-active');
        currentTarget.style.border = '';
        currentTarget.style.padding = '';
        currentTarget.style.borderRadius = '';
        currentTarget.style.backgroundColor = '';
        currentTarget.style.cursor = '';
        currentTarget.style.display = '';
        currentTarget.style.width = '';
        currentTarget.style.minHeight = '';
        currentTarget.style.fontSize = '';
        currentTarget.style.lineHeight = '';
      } else {
        currentTarget.contentEditable = false;
      }
      
      currentTarget = null;
    }
  }

  // Обработчики событий
  function handleInput(event) {
    // Сохранить содержимое в хранилище при необходимости
  }

  function handleKeydown(event) {
    // Обработать Enter для нового абзаца, Shift+Enter для переноса строки
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      document.execCommand('insertParagraph', false, null);
    }
  }

  function handleBlur(event) {
    // Небольшая задержка для разрешения кликов по панели инструментов
    setTimeout(() => {
      if (!event.target.matches('.editable')) {
        detachEditor();
      }
    }, 100);
  }

  // Команды редактора
  function executeCommand(command, value = null) {
    const target = currentTarget;
    if (!target) {
      alert('Пожалуйста, выберите область для редактирования');
      return;
    }

    target.focus();
    return document.execCommand(command, false, value);
  }

  // Выбор диагноза
  function selectDiagnosis() {
    const diagnosis = prompt('Введите диагноз:', selectedDiagnosis);
    if (diagnosis !== null) {
      selectedDiagnosis = diagnosis;
      // Обновить поле диагноза
      const diagnosisField = document.querySelector('.diagnosis-field');
      if (diagnosisField) {
        diagnosisField.textContent = diagnosis;
      }
    }
  }

  // Удалить диагноз из массива
  function removeDiagnosis(index) {
    if ($protocolData.diagnoses) {
      $protocolData = {
        ...$protocolData,
        diagnoses: $protocolData.diagnoses.filter((_, i) => i !== index)
      };
    }
  }

  // Глобальный обработчик кликов для автоматического подключения
  function handleGlobalClick(event) {
    // Не вмешиваться, если EditorComponent обрабатывает этот элемент
    if (window.EditorAPI && window.EditorAPI.getCurrentEditable) {
      const editorCurrentEditable = window.EditorAPI.getCurrentEditable();
      if (editorCurrentEditable) {
        return; // Позволить EditorComponent обработать это
      }
    }
    
    let element = event.target;
    let foundTarget = false;
    
    while (element && element !== document.body) {
      if (element.matches && element.matches('.editable')) {
        // Переключаться только если это другой элемент
        if (currentTarget !== element) {
          detachEditor();
          makeEditable(element);
        }
        foundTarget = true;
        break;
      }
      element = element.parentNode;
    }
    
    // Отключаться только если мы не кликнули на редактируемый элемент
    if (!foundTarget && currentTarget) {
      detachEditor();
    }
  }

  onMount(() => {
    // Добавить глобальный обработчик кликов
    document.addEventListener('click', handleGlobalClick);
    
    // Предоставить API для интеграции с панелью инструментов
    window.PatientSurveyAPI = {
      executeCommand: (command, value) => {
        if (window.EditorAPI && window.EditorAPI.executeCommand) {
          return window.EditorAPI.executeCommand(command, value);
        }
        return false;
      },
      getCurrentTarget: () => currentTarget,
      makeEditable,
      detachEditor
    };
  });
</script>

<!-- Секция информации о пациенте -->
<div class="patient-info-survey">
  <div class="patient-info-container">
    <!-- Секция информации о пациенте -->
    <div class="section patient-info-section info">
      <h3 class="section-title">Информация о пациенте</h3>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">Пациент:</span>
          <span class="value editable" data-placeholder="" spellcheck="false" data-protected="true">{$protocolData.patient.name}</span>
        </div>
        <div class="info-item">
          <span class="label">Дата рождения:</span>
          <span class="value editable" data-placeholder="" spellcheck="false" data-protected="true">{$protocolData.patient.birthDate} ({$protocolData.patient.age})</span>
        </div>
        <div class="info-item">
          <span class="label">Пол:</span>
          <span class="value editable" data-placeholder="" spellcheck="false" data-protected="true">{$protocolData.patient.gender}</span>
        </div>
      </div>
    </div>

    <!-- Секция опроса пациента -->
    <div class="section">
      <h3 class="section-title">Опрос пациента</h3>
      
      <div class="field-group">
        <label class="field-label">Общее состояние:</label>
        <div class="text-area editable" data-placeholder="" spellcheck="false">
        </div>
      </div>

      <div class="field-group">
        <div class="examination-row">
          <label class="field-label">Осмотр:</label>
          <div class="examination-grid">
            <div class="exam-item">
              <span class="exam-label">Вес</span>
              <div class="exam-input-line editable" data-placeholder="" spellcheck="false"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">Рост</span>
              <div class="exam-input-line editable" data-placeholder="" spellcheck="false"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">ИМТ</span>
              <div class="exam-input-line editable" data-placeholder="" spellcheck="false"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">ЧСС</span>
              <div class="exam-input-line editable" data-placeholder="" spellcheck="false"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">АД</span>
              <div class="exam-input-line editable" data-placeholder="" spellcheck="false"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">Температура</span>
              <div class="exam-input-line editable" data-placeholder="" spellcheck="false"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Анамнез заболевания:</label>
        <div class="text-area editable" data-placeholder="" spellcheck="false">
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Жалобы:</label>
        <div class="text-area editable" data-placeholder="" spellcheck="false">
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Аллергии:</label>
        <div class="text-area editable" data-placeholder="" spellcheck="false">
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Лекарственная непереносимость:</label>
        <div class="text-area editable" data-placeholder="" spellcheck="false">
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Получаемое лечение:</label>
        <div class="text-area editable" data-placeholder="" spellcheck="false">
        </div>
      </div>
    </div>

    <!-- Секция предварительного заключения -->
    <div class="section">
      <h3 class="section-title">Предварительное заключение</h3>
      <div class="diagnosis-conclusion">
        {#if $protocolData.diagnoses && $protocolData.diagnoses.length > 0}
          <!-- Основные диагнозы -->
          <div class="diagnosis-category">
            <h4 class="category-title">Основные диагнозы:</h4>
            <div class="diagnosis-list">
              {#each $protocolData.diagnoses.filter(d => d.type === 'main' || !d.type) as diagnosis, index}
                <div class="diagnosis-entry">
                  <span class="diagnosis-code">{diagnosis.code || 'K29.7'}</span>
                  <span class="diagnosis-name">{diagnosis.name || diagnosis}</span>
                </div>
              {/each}
            </div>
          </div>

          <!-- Сопутствующие/хронические диагнозы -->
          <div class="diagnosis-category">
            <h4 class="category-title">Сопутствующие/хронические диагнозы:</h4>
            <div class="diagnosis-list">
              {#each $protocolData.diagnoses.filter(d => d.type === 'chronic') as diagnosis, index}
                <div class="diagnosis-entry">
                  <span class="diagnosis-code">{diagnosis.code || 'E10'}:</span>
                  <span class="diagnosis-name">{diagnosis.name || diagnosis}</span>
                </div>
              {/each}
            </div>
          </div>
        {:else}
          <span class="diagnosis-placeholder">Введите диагноз или выберите из списка предложенных</span>
        {/if}
      </div>
    </div>

    <!-- Секция рекомендаций -->
    <div class="section">
      <h3 class="section-title">Рекомендации</h3>
      <div class="text-area editable" data-placeholder="Введите рекомендации или выберите с помощью MedPlaner" spellcheck="false">
        <span class="placeholder">Введите рекомендации или выберите с помощью MedPlaner</span>
      </div>
    </div>

    <!-- Секция назначенного лечения -->
    <div class="section">
      <h3 class="section-title">Назначенное лечение</h3>
      <div class="text-area editable" data-placeholder="Назначьте лечение с помощью MedPlaner" spellcheck="false">
        <span class="placeholder">Назначьте лечение с помощью MedPlaner</span>
      </div>
    </div>
  </div>
</div> 