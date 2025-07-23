# MedPlaner - Medical Protocol Management System

A modern web application for managing patient protocols and medical records, built with Svelte and featuring a fully customized rich text editor.

## Features

- **StatusBadge** (🟨 Yellow): Protocol status indicator with clock icon
- **EditorComponent** (🟩 Green): Fully customized rich text editor with toolbar matching Figma design
- **PatientInfoSurvey** (🟩 Green): Patient information and comprehensive survey fields
- **DiagnosisSection** (🟪 Purple): Diagnosis selection with search and dropdown functionality
- **FooterActions** (🟧 Pink): Action buttons for saving and managing protocols
- **PatientSurveySidebar** (🟦 Blue): Side panel for patient survey assistant

## Project Structure

```
src/
├── components/
│   ├── StatusBadge.svelte
│   ├── EditorComponent.svelte
│   ├── PatientInfoSurvey.svelte
│   ├── DiagnosisSection.svelte
│   ├── FooterActions.svelte
│   └── PatientSurveySidebar.svelte
├── stores/
│   └── editorStore.js
├── App.svelte
└── main.js
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

## Build for Production

```bash
npm run build
```

## Key Features

### Rich Text Editor
- Fully customized toolbar matching Figma design
- Custom dropdown labels in Russian
- Proper font family, size, and line height controls
- Text formatting, alignment, and list tools

### State Management
- Svelte stores for shared data between components
- Real-time updates across all form fields
- Protocol status management

### Responsive Design
- Mobile-friendly layout
- Adaptive sidebar positioning
- Clean, modern UI with proper spacing

### Interactive Elements
- Diagnosis search with autocomplete
- Form validation and error handling
- Button states and hover effects

## Technologies Used

- **Svelte 4**: Modern reactive framework
- **Vite**: Fast build tool and dev server
- **Quill.js**: Rich text editor with custom toolbar
- **CSS Grid/Flexbox**: Modern layout techniques

## Component Breakdown

### StatusBadge
Displays protocol status with dynamic text and clock icon.

### EditorComponent
Rich text editor with fully customized toolbar including:
- Edit, Table, Tools dropdowns
- Paragraph, Font, Size, Line Height controls
- Text formatting and alignment tools
- Insert elements (links, images, tables)

### PatientInfoSurvey
Comprehensive patient data collection:
- Patient information display
- Examination fields (weight, height, BMI, etc.)
- Medical history and complaints
- Allergies and current treatment

### DiagnosisSection
Diagnosis management with:
- Search functionality
- Dropdown suggestions
- Add to protocol button

### FooterActions
Action buttons for:
- Assigning recommendations
- Prescribing treatment
- Issuing sick leave
- Saving protocol/draft

### PatientSurveySidebar
Fixed sidebar with patient survey assistant integration.

## Customization

The application is designed to be easily customizable:
- Colors and styling can be modified in component CSS
- Store structure can be extended for additional data
- Editor toolbar can be further customized
- New components can be added following the existing pattern

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+ 

<script>
  import { onMount } from 'svelte';
  import Quill from 'quill';
  import 'quill/dist/quill.snow.css';

  let editorContainer;
  let quill;
  let openMenu = null;

  function toggleMenu(menu) {
    openMenu = openMenu === menu ? null : menu;
  }

  onMount(() => {
    const toolbarOptions = [
      [{ 'header': [false, 1, 2, 3] }],
      [{ 'font': [] }],
      [{ 'size': [] }],
      [{ 'lineheight': [] }],
      [{ 'align': [] }],
      [{ 'list': 'bullet' }, { 'list': 'ordered' }],
      [{ 'indent': '-1' }, { 'indent': '+1' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      ['bold', 'italic', 'underline', 'strike'],
      ['image'],
      ['trash'],
      ['undo', 'redo'],
      ['clean']
    ];

    quill = new Quill(editorContainer, {
      theme: 'snow',
      modules: {
        toolbar: toolbarOptions
      },
      placeholder: 'Для создания абзацев используйте Enter. Для переноса строк - Shift + Enter'
    });
  });
</script>

<div class="editor-component">
  <div class="menu-bar">
    <div class="menu-item" on:click={() => toggleMenu('edit')}>Изменить
      {#if openMenu === 'edit'}
        <div class="dropdown">
          <div>Отменить</div>
          <div>Вернуть</div>
          <div>Выделить всё</div>
        </div>
      {/if}
    </div>

    <div class="menu-item" on:click={() => toggleMenu('table')}>Таблица
      {#if openMenu === 'table'}
        <div class="dropdown">
          <div>Вставить таблицу</div>
          <div>Удалить таблицу</div>
        </div>
      {/if}
    </div>

    <div class="menu-item" on:click={() => toggleMenu('tools')}>Инструменты
      {#if openMenu === 'tools'}
        <div class="dropdown">
          <div>Найти и заменить</div>
          <div>Проверка орфографии</div>
        </div>
      {/if}
    </div>
  </div>

  <div class="editor-container" bind:this={editorContainer}></div>
</div>

<style>
  .editor-component {
    margin-bottom: 30px;
    width: 790px;
    height: 166px;
    margin-bottom: 100px
  }

  .menu-bar {
    display: flex;
    background: #f8f9fa;
    border-bottom: 1px solid #e9ecef;
    padding: 6px 12px;
    font-family: Verdana, sans-serif;
    font-size: 10pt;
  }

  .menu-item {
    position: relative;
    margin-right: 16px;
    cursor: pointer;
    color: #212121;
  }

  .dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    background: white;
    border: 1px solid #ccc;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.15);
    z-index: 10;
  }

  .dropdown div {
    padding: 5px 10px;
    cursor: pointer;
  }

  .dropdown div:hover {
    background: #f0f0f0;
  }

  .editor-container {
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    background: white;
    max-height: 20px;
  }

  :global(.ql-toolbar) {
    background: #f8f9fa !important;
    border-bottom: 1px solid #e9ecef !important;
    border-radius: 0 !important;
    padding: 8px !important;
  }

  :global(.ql-container) {
    border: none !important;
    border-radius: 0 0 4px 4px !important;
    min-height: 200px;
  }

  :global(.ql-editor) {
    padding: 16px !important;
    font-family: 'Verdana', sans-serif !important;
    font-size: 10pt !important;
     max-height: 20px
  }

  :global(.ql-toolbar button),
  :global(.ql-toolbar .ql-picker) {
    margin: 0 2px !important;
    padding: 4px 6px !important;
  }

  :global(.ql-toolbar .ql-picker) {
    margin: 0 4px !important;
  }
</style>