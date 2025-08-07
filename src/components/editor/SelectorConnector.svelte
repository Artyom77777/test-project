<svelte:options accessors={true} />

<script context="module">
  // Импортировать функции для управления состоянием браузера
  import { setupBrowserFormattingForNewText, syncBrowserFormattingState } from './BrowserFormattingManager.svelte';
  
  // Подключить выпадающие селекторы к командам редактора
  export function connectDropdownSelectors(
    toolbarContainer, 
    saveElementFormattingState, 
    updateActiveFormatting, 
    updateButtonStates,
    applyHeaderFormatting,
    applyFontFormatting,
    applySizeFormatting,
    applyLineHeightFormatting,
    applyAlignmentFormatting
  ) {
    if (!toolbarContainer) {
      return;
    }

    // Селектор заголовка
    const headerSelect = toolbarContainer.querySelector('.format-header');
    if (headerSelect) {
      headerSelect.addEventListener('change', (e) => {
        const value = e.target.value;
        
        // Получить currentEditable из глобального EditorAPI
        const currentEditable = window.EditorAPI?.getCurrentEditable();
        if (!currentEditable) {
          alert('Пожалуйста, выберите область для редактирования');
          return;
        }
        
        // Проверить, содержит ли элемент только текст заполнителя
        const hasPlaceholder = currentEditable.querySelector('.placeholder');
        if (hasPlaceholder) {
          return; // Не применять к элементам с текстом заполнителя
        }
        
        // Получить activeSelectors из глобального EditorAPI
        const activeSelectors = window.EditorAPI?.getActiveSelectors();
        if (activeSelectors) {
          // Отслеживать активное состояние
          activeSelectors.header = value;
        }
        
        // Сохранить обновленное состояние для текущего элемента, используя переданную функцию
        saveElementFormattingState();
        
        if (value) {
          // Использовать document.execCommand для настройки состояния форматирования для будущего ввода
          if (value === 'p') {
            document.execCommand('formatBlock', false, 'p');
          } else {
            document.execCommand('formatBlock', false, `h${value}`);
          }
          
          // Применить форматирование немедленно к существующему содержимому, используя переданную функцию
          applyHeaderFormatting(currentEditable, value);
          
          // Обновить отслеживание состояния форматирования, используя переданную функцию
          updateActiveFormatting('formatBlock', value === 'p' ? 'p' : `h${value}`);
        }
        
        // Обновить состояния кнопок, чтобы отразить новое состояние форматирования, используя переданную функцию
        updateButtonStates();
      });
    }

    // Селектор шрифта
    const fontSelect = toolbarContainer.querySelector('.format-font');
    if (fontSelect) {
      fontSelect.addEventListener('change', (e) => {
        const value = e.target.value;
        
        // Получить currentEditable из глобального EditorAPI
        const currentEditable = window.EditorAPI?.getCurrentEditable();
        if (!currentEditable) {
          alert('Пожалуйста, выберите область для редактирования');
          return;
        }
        
        // Получить activeSelectors из глобального EditorAPI
        const activeSelectors = window.EditorAPI?.getActiveSelectors();
        if (activeSelectors) {
          // Отслеживать активное состояние
          activeSelectors.font = value;
        }
        
        // Сохранить обновленное состояние для текущего элемента, используя переданную функцию
        saveElementFormattingState();
        
        if (value && value !== 'default') {
          // Проверить, есть ли выделение текста
          const selection = window.getSelection();
          const hasSelection = selection.rangeCount > 0 && selection.toString().trim().length > 0;
          
          if (hasSelection) {
            // Применить только к выделенному тексту
            document.execCommand('fontName', false, value);
          } else {
            // Для будущего ввода: настроить внутреннее состояние браузера без влияния на существующий текст
            // Мы фокусируемся и помещаем курсор в конец, затем применяем команду форматирования
            currentEditable.focus();
            
            // Поместить курсор в конец содержимого
            const newRange = document.createRange();
            const newSelection = window.getSelection();
            newRange.selectNodeContents(currentEditable);
            newRange.collapse(false); // свернуть к концу
            newSelection.removeAllRanges();
            newSelection.addRange(newRange);
            
            // Применить форматирование шрифта для будущего ввода
            document.execCommand('fontName', false, value);
            
            // Очистить выделение, чтобы избежать визуального выделения
            newSelection.removeAllRanges();
            
          }
          
          // НЕ вызывать applyFontFormatting здесь - мы хотим его только для нового ввода
          // applyFontFormatting(currentEditable, value); // УДАЛЕНО
          
          // Обновить отслеживание состояния форматирования, используя переданную функцию
          updateActiveFormatting('fontName', value);
        }
        
        // Повторно синхронизировать состояние форматирования браузера с новыми значениями селекторов
        if (currentEditable) {
          if (activeSelectors) {
            // Использовать небольшую задержку, чтобы убедиться, что activeSelectors обновлены
            setTimeout(() => {
              setupBrowserFormattingForNewText(currentEditable, {bold: false, italic: false, underline: false, strikethrough: false}, activeSelectors);
              syncBrowserFormattingState(currentEditable, {bold: false, italic: false, underline: false, strikethrough: false}, activeSelectors);
            }, 10);
          }
        }
        
        // Обновить состояния кнопок, чтобы отразить новое состояние форматирования, используя переданную функцию
        updateButtonStates();
      });
    }

    // Селектор размера
    const sizeSelect = toolbarContainer.querySelector('.format-size');
    if (sizeSelect) {
      sizeSelect.addEventListener('change', (e) => {
        const value = e.target.value;
        
        // Получить currentEditable из глобального EditorAPI
        const currentEditable = window.EditorAPI?.getCurrentEditable();
        if (!currentEditable) {
          alert('Пожалуйста, выберите область для редактирования');
          return;
        }
        
        // Получить activeSelectors из глобального EditorAPI
        const activeSelectors = window.EditorAPI?.getActiveSelectors();
        if (activeSelectors) {
          // Отслеживать активное состояние
          activeSelectors.size = value;
        }
        
        // Сохранить обновленное состояние для текущего элемента, используя переданную функцию
        saveElementFormattingState();
        
        if (value && value !== 'default') {
          // Проверить, есть ли выделение текста
          const selection = window.getSelection();
          const hasSelection = selection.rangeCount > 0 && selection.toString().trim().length > 0;
          
          if (hasSelection) {
            // Применить только к выделенному тексту
            document.execCommand('fontSize', false, value);
          } else {
            // Для будущего ввода: настроить внутреннее состояние браузера без влияния на существующий текст
            currentEditable.focus();
            
            // Поместить курсор в конец содержимого
            const newRange = document.createRange();
            const newSelection = window.getSelection();
            newRange.selectNodeContents(currentEditable);
            newRange.collapse(false); // свернуть к концу
            newSelection.removeAllRanges();
            newSelection.addRange(newRange);
            
            // Применить форматирование размера для будущего ввода
            document.execCommand('fontSize', false, value);
            
            // Очистить выделение, чтобы избежать визуального выделения
            newSelection.removeAllRanges();
          }
          
          // Обновить отслеживание состояния форматирования, используя переданную функцию
          updateActiveFormatting('fontSize', value);
        }
        
        // Повторно синхронизировать состояние форматирования браузера с новыми значениями селекторов
        if (currentEditable) {
          if (activeSelectors) {
            // Использовать небольшую задержку, чтобы убедиться, что activeSelectors обновлены
            setTimeout(() => {
              setupBrowserFormattingForNewText(currentEditable, {bold: false, italic: false, underline: false, strikethrough: false}, activeSelectors);
              syncBrowserFormattingState(currentEditable, {bold: false, italic: false, strikethrough: false}, activeSelectors);
            }, 10);
          }
        }
        
        // Обновить состояния кнопок, чтобы отразить новое состояние форматирования, используя переданную функцию
        updateButtonStates();
      });
    }

    // Селектор межстрочного интервала
    const lineHeightSelect = toolbarContainer.querySelector('.format-lineheight');
    if (lineHeightSelect) {
      lineHeightSelect.addEventListener('change', (e) => {
        const value = e.target.value;
        
        // Получить currentEditable из глобального EditorAPI
        const currentEditable = window.EditorAPI?.getCurrentEditable();
        if (!currentEditable) {
          alert('Пожалуйста, выберите область для редактирования');
          return;
        }
        
        // Получить activeSelectors из глобального EditorAPI
        const activeSelectors = window.EditorAPI?.getActiveSelectors();
        if (activeSelectors) {
          // Отслеживать активное состояние
          activeSelectors.lineHeight = value;
        }
        
        // Сохранить обновленное состояние для текущего элемента, используя переданную функцию
        saveElementFormattingState();
        
        if (value && value !== 'default') {
          // Межстрочный интервал применяется по-другому - он влияет на весь элемент/абзац
          
          // НЕ вызывать applyLineHeightFormatting здесь - мы хотим его только для нового ввода
          // applyLineHeightFormatting(currentEditable, value); // УДАЛЕНО
          
          // Обновить отслеживание состояния форматирования, используя переданную функцию
          updateActiveFormatting('lineHeight', value);
        }
        
        // Обновить состояния кнопок, чтобы отразить новое состояние форматирования, используя переданную функцию
        updateButtonStates();
      });
    }

    // Селектор выравнивания
    const alignSelect = toolbarContainer.querySelector('.format-align');
    if (alignSelect) {
      alignSelect.addEventListener('change', (e) => {
        const value = e.target.value;
        
        // Получить currentEditable из глобального EditorAPI
        const currentEditable = window.EditorAPI?.getCurrentEditable();
        if (!currentEditable) {
          alert('Пожалуйста, выберите область для редактирования');
          return;
        }
        
        // Получить activeSelectors из глобального EditorAPI
        const activeSelectors = window.EditorAPI?.getActiveSelectors();
        if (activeSelectors) {
          // Отслеживать активное состояние
          activeSelectors.alignment = value;
        }
        
        // Сохранить обновленное состояние для текущего элемента, используя переданную функцию
        saveElementFormattingState();
        
        if (value && value !== 'default') {
          // Проверить, есть ли выделение текста
          const selection = window.getSelection();
          const hasSelection = selection.rangeCount > 0 && selection.toString().trim().length > 0;
          
          if (hasSelection) {
            // Применить к выделенному тексту
            switch (value) {
              case 'left':
                document.execCommand('justifyLeft', false, null);
                break;
              case 'center':
                document.execCommand('justifyCenter', false, null);
                break;
              case 'right':
                document.execCommand('justifyRight', false, null);
                break;
              case 'justify':
                document.execCommand('justifyFull', false, null);
                break;
              default:
                document.execCommand('justifyLeft', false, null);
            }
          } else {
            // Не применять к существующему тексту - просто настроить внутреннее состояние браузера для будущего ввода
            // Использовать document.execCommand для настройки состояния форматирования без влияния на существующий текст
            switch (value) {
              case 'left':
                document.execCommand('justifyLeft', false, null);
                break;
              case 'center':
                document.execCommand('justifyCenter', false, null);
                break;
              case 'right':
                document.execCommand('justifyRight', false, null);
                break;
              case 'justify':
                document.execCommand('justifyFull', false, null);
                break;
              default:
                document.execCommand('justifyLeft', false, null);
            }
          }
          
          // Применить форматирование немедленно к существующему содержимому, используя переданную функцию
          applyAlignmentFormatting(currentEditable, value);
          
          // Обновить отслеживание состояния форматирования, используя переданную функцию
          updateActiveFormatting(`justify${value.charAt(0).toUpperCase() + value.slice(1)}`, null);
        }
        
        // Обновить состояния кнопок, чтобы отразить новое состояние форматирования, используя переданную функцию
        updateButtonStates();
      });
    }
  }
</script>

<!-- Этот компонент ничего не отображает, он только для логики --> 