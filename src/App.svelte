<script>
  import StatusBadge from './components/editor/StatusBadge.svelte';
  import EditorComponent from './components/editor/EditorComponent.svelte';
  import PatientInfoSurvey from './components/patient/PatientInfoSurvey.svelte';
  import DiagnosisSection from './components/diagnosis/DiagnosisSection.svelte';
  import FooterActions from './components/footer/FooterActions.svelte';
  import PatientSurveySidebar from './components/patient/PatientSurveySidebar.svelte';
  import "./styles/App.css"
</script>

<main class="app">
  <div class="content-container">
    <div class="main-content">
      <StatusBadge />
      <div class="main-content-wrapper">
        <div class="content-section">
          <EditorComponent />
          <PatientInfoSurvey />
        </div>
        <div class="diagnosis-section-div">
          <DiagnosisSection />
        </div>
        <div class="footer-section">
          <FooterActions />
        </div>
      </div>
      
    </div>
    <aside class="sidebar">
      <PatientSurveySidebar />
    </aside>
  </div>
</main>

<style>
  
</style>
