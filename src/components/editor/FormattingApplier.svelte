<svelte:options accessors={true} />

<script context="module">
  import { hasRealContent } from './StateManager.svelte';
  
  // Вспомогательные функции применения форматирования - ТОЧНО ТАКАЯ ЖЕ ЛОГИКА как в EditorComponent.svelte
  
  // Вспомогательные функции для применения форматирования селекторов
  export function applyHeaderFormatting(currentEditable, value) {
    if (!currentEditable) return;
    
    currentEditable.focus();
    
    // Проверить, содержит ли элемент только текст заполнителя
    const hasPlaceholder = currentEditable.querySelector('.placeholder');
    if (hasPlaceholder) {
      return; // Не применять к элементам с текстом заполнителя
    }
    
    // Применять только если есть фактическое пользовательское содержимое (не только заполнитель)
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к тексту заполнителя
    }
    
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (value === 'p') {
        const pElement = document.createElement('p');
        pElement.innerHTML = range.toString() || '&nbsp;';
        range.deleteContents();
        range.insertNode(pElement);
      } else {
        const headerElement = document.createElement(`h${value}`);
        headerElement.innerHTML = range.toString() || '&nbsp;';
        range.deleteContents();
        range.insertNode(headerElement);
      }
    } else {
      // Применить ко всему элементу только если у него есть пользовательское содержимое
      if (value === 'p') {
        const pElement = document.createElement('p');
        pElement.innerHTML = currentEditable.innerHTML || '&nbsp;';
        currentEditable.innerHTML = '';
        currentEditable.appendChild(pElement);
      } else {
        const headerElement = document.createElement(`h${value}`);
        headerElement.innerHTML = currentEditable.innerHTML || '&nbsp;';
        currentEditable.innerHTML = '';
        currentEditable.appendChild(headerElement);
      }
    }
  }

  export function applyFontFormatting(currentEditable, value) {
    if (!currentEditable) return;
    
    currentEditable.focus();
    
    // Проверить, содержит ли элемент только текст заполнителя
    const hasPlaceholder = currentEditable.querySelector('.placeholder');
    if (hasPlaceholder) {
      return; // Не применять к элементам с текстом заполнителя
    }
    
    // Применять только если есть фактическое пользовательское содержимое
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к тексту заполнителя
    }
    
    // Сопоставить общие семейства шрифтов с правильными CSS стеками шрифтов
    const fontMap = {
      'verdana': 'Verdana, sans-serif',
      'sans-serif': 'Arial, sans-serif',
      'serif': 'Times New Roman, serif',
      'monospace': 'Courier New, monospace'
    };
    const cssFont = fontMap[value] || value;
    
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && selection.toString()) {
      const range = selection.getRangeAt(0);
      const span = document.createElement('span');
      span.style.fontFamily = cssFont;
      span.innerHTML = range.toString();
      range.deleteContents();
      range.insertNode(span);
    } else {
      // Применить ко всему элементу только если у него есть пользовательское содержимое
      currentEditable.style.fontFamily = cssFont;
    }
  }

  export function applySizeFormatting(currentEditable, value) {
    if (!currentEditable) return;
    
    currentEditable.focus();
    
    // Проверить, содержит ли элемент только текст заполнителя
    const hasPlaceholder = currentEditable.querySelector('.placeholder');
    if (hasPlaceholder) {
      return; // Не применять к элементам с текстом заполнителя
    }
    
    // Применять только если есть фактическое пользовательское содержимое
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к тексту заполнителя
    }
    
    let fontSize = '14px'; // по умолчанию
    switch (value) {
      case 'small': fontSize = '12px'; break;
      case 'large': fontSize = '18px'; break;
      case 'huge': fontSize = '24px'; break;
      case '3': fontSize = '14px'; break; // Размер по умолчанию
      default: 
        if (!isNaN(value)) {
          fontSize = value + 'px';
        } else {
          fontSize = '14px';
        }
        break;
    }
    
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && selection.toString()) {
      const range = selection.getRangeAt(0);
      const span = document.createElement('span');
      span.style.fontSize = fontSize;
      span.innerHTML = range.toString();
      range.deleteContents();
      range.insertNode(span);
    } else {
      // Применить ко всему элементу только если у него есть пользовательское содержимое
      currentEditable.style.fontSize = fontSize;
    }
  }

  export function applyLineHeightFormatting(currentEditable, value) {
    if (!currentEditable) return;
    
    currentEditable.focus();
    
    // Проверить, содержит ли элемент только текст заполнителя
    const hasPlaceholder = currentEditable.querySelector('.placeholder');
    if (hasPlaceholder) {
      return; // Не применять к элементам с текстом заполнителя
    }
    
    // Применять только если есть фактическое пользовательское содержимое
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к тексту заполнителя
    }
    
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && selection.toString()) {
      const range = selection.getRangeAt(0);
      const div = document.createElement('div');
      div.style.lineHeight = value;
      div.innerHTML = range.toString();
      range.deleteContents();
      range.insertNode(div);
    } else {
      // Применить ко всему элементу только если у него есть пользовательское содержимое
      currentEditable.style.lineHeight = value;
    }
  }

  export function applyAlignmentFormatting(currentEditable, value) {
    if (!currentEditable) return;
    
    currentEditable.focus();
    
    // Проверить, содержит ли элемент только текст заполнителя
    const hasPlaceholder = currentEditable.querySelector('.placeholder');
    if (hasPlaceholder) {
      return; // Не применять к элементам с текстом заполнителя
    }
    
    // Применять только если есть фактическое пользовательское содержимое
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к тексту заполнителя
    }
    
    let textAlign = 'left';
    switch (value) {
      case 'center': textAlign = 'center'; break;
      case 'right': textAlign = 'right'; break;
      case 'justify': textAlign = 'justify'; break;
      default: textAlign = 'left';
    }
    
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && selection.toString()) {
      const range = selection.getRangeAt(0);
      const div = document.createElement('div');
      div.style.textAlign = textAlign;
      div.innerHTML = range.toString();
      range.deleteContents();
      range.insertNode(div);
    } else {
      // Применить ко всему элементу только если у него есть пользовательское содержимое
      currentEditable.style.textAlign = textAlign;
    }
  }
</script>

<!-- Этот компонент ничего не отображает, он только для логики --> 