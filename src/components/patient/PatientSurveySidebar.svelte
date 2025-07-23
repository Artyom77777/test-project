<script>
  import '../../styles/patient/PatientSurveySidebar.css';
  function conductPatientSurvey() {
    // TODO: Реализовать опрос пациента с помощью встроенного помощника
    console.log('Проведение опроса пациента с помощью встроенного помощника...');
  }
</script>

<div class="patient-survey-sidebar">
  <div class="sidebar-content">
    <p class="sidebar-text">
      Провести опрос пациента со встроенным помощником
    </p>
  </div>
  <button class="survey-button" on:click={conductPatientSurvey}>
      Опросить пациента
    </button>
</div>

