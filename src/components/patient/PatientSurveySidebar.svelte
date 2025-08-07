<script>
  import '../../styles/patient/PatientSurveySidebar.css';
  function conductSurvey() {
    // Провести опрос пациента с помощью встроенного помощника
  }
</script>

<div class="patient-survey-sidebar">
  <div class="sidebar-content">
    <p class="sidebar-text">
      Провести опрос пациента со встроенным помощником
    </p>
  </div>
  <button class="survey-button" on:click={conductSurvey}>
      Опросить пациента
    </button>
</div>

