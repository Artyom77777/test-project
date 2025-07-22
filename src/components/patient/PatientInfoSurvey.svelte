<script>
  import { protocolData } from '../../stores/editorStore.js';
  import '../../styles/patient/PatientInfoSurvey.css';
  import { onMount } from 'svelte';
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
          <span class="value">{$protocolData.patient.name}</span>
        </div>
        <div class="info-item">
          <span class="label">Дата рождения:</span>
          <span class="value">{$protocolData.patient.birthDate} ({$protocolData.patient.age})</span>
        </div>
        <div class="info-item">
          <span class="label">Пол:</span>
          <span class="value">{$protocolData.patient.gender}</span>
        </div>
      </div>
    </div>

    <!-- Секция опроса пациента -->
    <div class="section">
      <h3 class="section-title">Опрос пациента</h3>
      
      <div class="field-group">
        <label class="field-label">Общее состояние:</label>
      </div>

      <div class="field-group">
        <div class="examination-row">
          <label class="field-label">Осмотр:</label>
          <div class="examination-grid">
            <div class="exam-item">
              <span class="exam-label">Вес</span>
              <div class="exam-input-line"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">Рост</span>
              <div class="exam-input-line"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">ИМТ</span>
              <div class="exam-input-line"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">ЧСС</span>
              <div class="exam-input-line"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">АД</span>
              <div class="exam-input-line"></div>
            </div>
            <div class="exam-item">
              <span class="exam-label">Температура</span>
              <div class="exam-input-line"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Анамнез заболевания:</label>
      </div>

      <div class="field-group">
        <label class="field-label">Жалобы:</label>
      </div>

      <div class="field-group">
        <label class="field-label">Аллергии:</label>
      </div>

      <div class="field-group">
        <label class="field-label">Лекарственная непереносимость:</label>
      </div>

      <div class="field-group">
        <label class="field-label">Получаемое лечение:</label>
      </div>
    </div>

    <!-- Секция предварительного заключения -->
    <div class="section">
      <h3 class="section-title">Предварительное заключение</h3>
      <div class="text-area editable">
        <span class="placeholder">Введите диагноз или выберите из списка предложенных</span>
      </div>
    </div>

    <!-- Секция рекомендаций -->
    <div class="section">
      <h3 class="section-title">Рекомендации</h3>
      <div class="text-area editable">
        <span class="placeholder">Введите рекомендации или выберите с помощью MedPlaner</span>
      </div>
    </div>

    <!-- Секция назначенного лечения -->
    <div class="section">
      <h3 class="section-title">Назначенное лечение</h3>
      <div class="text-area editable">
        <span class="placeholder">Назначьте лечение с помощью MedPlaner</span>
      </div>
    </div>
  </div>
</div> 