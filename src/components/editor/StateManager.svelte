<svelte:options accessors={true} />

<script context="module">
  // Функции управления состоянием - ТОЧНО ТАКАЯ ЖЕ ЛОГИКА как в EditorComponent.svelte
  
  // Сохранить состояние форматирования для текущего элемента
  export function saveElementFormattingState(currentEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting) {
    if (!currentEditable) return;
    
    const state = {
      formatting: { ...activeFormatting },
      selectors: { ...activeSelectors }
    };
    
    elementFormattingStates.set(currentEditable, state);
    
    // Обновить последнее использованное форматирование для наследования
    lastUsedFormatting.formatting = { ...activeFormatting };
    lastUsedFormatting.selectors = { ...activeSelectors };
  }

  // Проверить, имеет ли элемент форматирование, примененное через селекторы панели инструментов
  export function hasToolbarFormatting(element) {
    if (!element) return false;
    
    // Проверить встроенные стили, которые были бы применены нашей панелью инструментов
    const hasFontFamily = element.style.fontFamily && element.style.fontFamily !== '';
    const hasFontSize = element.style.fontSize && element.style.fontSize !== '';
    const hasLineHeight = element.style.lineHeight && element.style.lineHeight !== '';
    const hasTextAlign = element.style.textAlign && element.style.textAlign !== '';
    
    // Проверить элементы заголовков (h1, h2, h3)
    const hasHeaderElements = element.querySelector('h1, h2, h3') !== null;
    
    // Проверить форматирующие span элементы
    const hasFormattingSpans = element.querySelector('span[style*="font-family"], span[style*="font-size"]') !== null;
    
    return hasFontFamily || hasFontSize || hasLineHeight || hasTextAlign || hasHeaderElements || hasFormattingSpans;
  }

  // Проверить, имеет ли элемент реальное содержимое (текст или HTML элементы)
  export function hasRealContent(element) {
    if (!element) return false;
    
    // Проверить заполнитель - если заполнитель существует, элемент пустой
    const hasPlaceholder = element.querySelector('.placeholder');
    if (hasPlaceholder) {
      return false;
    }
    
    // Проверить фактическое текстовое содержимое (исключая пробелы)
    const textContent = element.textContent.trim();
    if (textContent && textContent !== element.dataset.placeholder) {
      return true;
    }
    
    // Проверить HTML элементы, которые представляют содержимое
    const hasTables = element.querySelector('table') !== null;
    const hasImages = element.querySelector('img') !== null;
    const hasLists = element.querySelector('ol, ul') !== null;
    const hasHeaders = element.querySelector('h1, h2, h3, h4, h5, h6') !== null;
    const hasParagraphs = element.querySelector('p') !== null;
    const hasDivs = element.querySelector('div') !== null;
    const hasSpans = element.querySelector('span:not(.placeholder)') !== null;
    const hasHR = element.querySelector('hr') !== null;
    const hasBR = element.querySelector('br') !== null;
    
    // Проверить, является ли сам элемент элементом содержимого (не просто контейнером)
    const isContentElement = element.tagName && 
      ['TABLE', 'IMG', 'OL', 'UL', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'HR'].includes(element.tagName);
    
    return hasTables || hasImages || hasLists || hasHeaders || hasParagraphs || 
           hasDivs || hasSpans || hasHR || hasBR || isContentElement;
  }

  // Проверить, пуст ли элемент (нет пользовательского содержимого)
  export function isElementEmpty(element) {
    if (!element) return true;
    
    // Использовать новую функцию hasRealContent
    return !hasRealContent(element);
  }

  // Обновить наше отслеживание активного форматирования
  export function updateActiveFormatting(command, value, activeFormatting, activeSelectors, saveElementFormattingState) {
    switch (command) {
      case 'bold':
        const oldBold = activeFormatting.bold;
        activeFormatting.bold = !activeFormatting.bold;
        break;
      case 'italic':
        const oldItalic = activeFormatting.italic;
        activeFormatting.italic = !activeFormatting.italic;
        break;
      case 'underline':
        const oldUnderline = activeFormatting.underline;
        activeFormatting.underline = !activeFormatting.underline;
        break;
      case 'strikethrough':
        const oldStrikethrough = activeFormatting.strikethrough;
        activeFormatting.strikethrough = !activeFormatting.strikethrough;
        break;
      case 'insertUnorderedList':
        activeFormatting.bulletList = !activeFormatting.bulletList;
        // Если маркированный список активен, деактивировать нумерованный список
        if (activeFormatting.bulletList) {
          activeFormatting.orderedList = false;
        }
        break;
      case 'insertOrderedList':
        activeFormatting.orderedList = !activeFormatting.orderedList;
        // Если нумерованный список активен, деактивировать маркированный список
        if (activeFormatting.orderedList) {
          activeFormatting.bulletList = false;
        }
        break;
      case 'subscript':
        activeFormatting.subscript = !activeFormatting.subscript;
        // Если подстрочный индекс активен, деактивировать надстрочный индекс
        if (activeFormatting.subscript) {
          activeFormatting.superscript = false;
        }
        break;
      case 'superscript':
        activeFormatting.superscript = !activeFormatting.superscript;
        // Если надстрочный индекс активен, деактивировать подстрочный индекс
        if (activeFormatting.superscript) {
          activeFormatting.subscript = false;
        }
        break;
      case 'indent':
        // Движение вправо: увеличить уровень отступа и установить направление вправо
        activeFormatting.indentLevel++;
        activeFormatting.indentDirection = 'right';
        break;
      case 'outdent':
        // Движение влево: уменьшить уровень отступа
        activeFormatting.indentLevel--;
        
        // Если мы опускаемся ниже 0, мы теперь в отрицательной области (направление влево)
        if (activeFormatting.indentLevel < 0) {
          activeFormatting.indentDirection = 'left';
        } else if (activeFormatting.indentLevel === 0) {
          // Если мы вернулись к 0, нет направления
          activeFormatting.indentDirection = 'none';
        } else {
          // Если мы все еще положительные, мы все еще в направлении вправо
          activeFormatting.indentDirection = 'right';
        }
        break;
      case 'removeFormat':
        activeFormatting.bold = false;
        activeFormatting.italic = false;
        activeFormatting.underline = false;
        activeFormatting.strikethrough = false;
        activeFormatting.bulletList = false;
        activeFormatting.orderedList = false;
        activeFormatting.subscript = false;
        activeFormatting.superscript = false;
        activeFormatting.indentLevel = 0;
        activeFormatting.indentDirection = 'none';
        break;
      // Для селекторов нам нужно обновить состояние activeSelectors
      case 'fontName':
        activeSelectors.font = value;
        break;
      case 'fontSize':
        activeSelectors.size = value;
        break;
      case 'formatBlock':
        if (value && value.startsWith('h')) {
          activeSelectors.header = value.substring(1); // 'h1' -> '1'
        } else {
          activeSelectors.header = 'p';
        }
        break;
      case 'justifyLeft':
        activeSelectors.alignment = 'left';
        break;
      case 'justifyCenter':
        activeSelectors.alignment = 'center';
        break;
      case 'justifyRight':
        activeSelectors.alignment = 'right';
        break;
      case 'justifyFull':
        activeSelectors.alignment = 'justify';
        break;
      case 'insertHTML':
        // Для межстрочного интервала нам нужно извлечь значение из HTML
        if (value && value.includes('line-height:')) {
          const match = value.match(/line-height:\s*([^;]+)/);
          if (match) {
            activeSelectors.lineHeight = match[1];
          }
        }
        break;
    }
    
    // Сохранить обновленное состояние для текущего элемента
    saveElementFormattingState();
  }

  // Обновить состояния кнопок, чтобы отразить текущее форматирование
  export function updateButtonStates(toolbarContainer, activeFormatting, activeSelectors) {
    if (!toolbarContainer) return;
    
    // Обновить кнопку жирного шрифта
    const boldBtn = toolbarContainer.querySelector('.format-bold');
    if (boldBtn) {
      if (activeFormatting.bold) {
        boldBtn.classList.add('format-active');
      } else {
        boldBtn.classList.remove('format-active');
      }
    }
    
    // Обновить кнопку курсива
    const italicBtn = toolbarContainer.querySelector('.format-italic');
    if (italicBtn) {
      if (activeFormatting.italic) {
        italicBtn.classList.add('format-active');
      } else {
        italicBtn.classList.remove('format-active');
      }
    }
    
    // Обновить кнопку подчеркивания
    const underlineBtn = toolbarContainer.querySelector('.format-underline');
    if (underlineBtn) {
      if (activeFormatting.underline) {
        underlineBtn.classList.add('format-active');
      } else {
        underlineBtn.classList.remove('format-active');
      }
    }
    
    // Обновить кнопку зачеркивания
    const strikeBtn = toolbarContainer.querySelector('.format-strike');
    if (strikeBtn) {
      if (activeFormatting.strikethrough) {
        strikeBtn.classList.add('format-active');
      } else {
        strikeBtn.classList.remove('format-active');
      }
    }
    
    // Обновить кнопки списков
    const bulletListBtn = toolbarContainer.querySelector('.format-list[value="bullet"]');
    if (bulletListBtn) {
      if (activeFormatting.bulletList) {
        bulletListBtn.classList.add('format-active');
      } else {
        bulletListBtn.classList.remove('format-active');
      }
    }
    
    const orderedListBtn = toolbarContainer.querySelector('.format-list[value="ordered"]');
    if (orderedListBtn) {
      if (activeFormatting.orderedList) {
        orderedListBtn.classList.add('format-active');
      } else {
        orderedListBtn.classList.remove('format-active');
      }
    }

    // Обновить кнопки выравнивания
    const alignLeftBtn = toolbarContainer.querySelector('.format-align[value="left"]');
    if (alignLeftBtn) {
      if (activeSelectors.alignment === 'left') {
        alignLeftBtn.classList.add('format-active');
      } else {
        alignLeftBtn.classList.remove('format-active');
      }
    }

    const alignCenterBtn = toolbarContainer.querySelector('.format-align[value="center"]');
    if (alignCenterBtn) {
      if (activeSelectors.alignment === 'center') {
        alignCenterBtn.classList.add('format-active');
      } else {
        alignCenterBtn.classList.remove('format-active');
      }
    }

    const alignRightBtn = toolbarContainer.querySelector('.format-align[value="right"]');
    if (alignRightBtn) {
      if (activeSelectors.alignment === 'right') {
        alignRightBtn.classList.add('format-active');
      } else {
        alignRightBtn.classList.remove('format-active');
      }
    }
  }

  // Обновить значения селекторов, чтобы отразить текущее состояние
  export function updateSelectorValues(toolbarContainer, activeSelectors) {
    if (!toolbarContainer) return;
    
    // Обновить селектор заголовка
    const headerSelect = toolbarContainer.querySelector('.format-header');
    if (headerSelect && activeSelectors.header) {
      headerSelect.value = activeSelectors.header;
    }
    
    // Обновить селектор шрифта
    const fontSelect = toolbarContainer.querySelector('.format-font');
    if (fontSelect && activeSelectors.font) {
      fontSelect.value = activeSelectors.font;
    }
    
    // Обновить селектор размера
    const sizeSelect = toolbarContainer.querySelector('.format-size');
    if (sizeSelect && activeSelectors.size) {
      sizeSelect.value = activeSelectors.size;
    }
    
    // Обновить селектор межстрочного интервала
    const lineHeightSelect = toolbarContainer.querySelector('.format-lineheight');
    if (lineHeightSelect && activeSelectors.lineHeight) {
      lineHeightSelect.value = activeSelectors.lineHeight;
    }
    
    // Обновить кнопки выравнивания (заменяет старый селектор)
    const alignLeftBtn = toolbarContainer.querySelector('.format-align[value="left"]');
    const alignCenterBtn = toolbarContainer.querySelector('.format-align[value="center"]');
    const alignRightBtn = toolbarContainer.querySelector('.format-align[value="right"]');
    
    // Убрать активное состояние со всех кнопок выравнивания
    if (alignLeftBtn) alignLeftBtn.classList.remove('format-active');
    if (alignCenterBtn) alignCenterBtn.classList.remove('format-active');
    if (alignRightBtn) alignRightBtn.classList.remove('format-active');
    
    // Установить активное состояние для текущего выравнивания
    if (activeSelectors.alignment) {
      switch (activeSelectors.alignment) {
        case 'left':
          if (alignLeftBtn) alignLeftBtn.classList.add('format-active');
          break;
        case 'center':
          if (alignCenterBtn) alignCenterBtn.classList.add('format-active');
          break;
        case 'right':
          if (alignRightBtn) alignRightBtn.classList.add('format-active');
          break;
      }
    }
  }
</script>

<!-- Этот компонент ничего не отображает, он только для логики --> 