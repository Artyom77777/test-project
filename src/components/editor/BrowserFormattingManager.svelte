<svelte:options accessors={true} />

<script context="module">
  import { hasRealContent } from './StateManager.svelte';
  // Функции управления состоянием форматирования браузера - ТОЧНО ТАКАЯ ЖЕ ЛОГИКА как в EditorComponent.svelte
  
  // Сопоставить общие семейства шрифтов с конкретными названиями шрифтов, которые понимает execCommand
  function mapFontForExecCommand(fontFamily) {
    const fontMap = {
      'verdana': 'Verdana',
      'sans-serif': 'Arial',
      'serif': 'Times New Roman', 
      'monospace': 'Courier New'
    };
    return fontMap[fontFamily] || fontFamily;
  }

  // Принудительная настройка состояния форматирования браузера для нового ввода
  export function setupBrowserFormattingForNewText(currentEditable, activeFormatting, activeSelectors) {
    if (!currentEditable) return;
    
    // Сфокусировать элемент
    currentEditable.focus();
    
    // Создать временное выделение для настройки состояния браузера
    const selection = window.getSelection();
    const range = document.createRange();
    
    // Установить диапазон в конец содержимого
    range.selectNodeContents(currentEditable);
    range.collapse(false); // свернуть к концу
    
    selection.removeAllRanges();
    selection.addRange(range);
    
    // Теперь применить команды форматирования для настройки состояния браузера
    if (activeFormatting.bold) {
      try {
        document.execCommand('bold', false, null);
      } catch (e) {
        // Не удалось применить жирное форматирование
      }
    }
    
    if (activeFormatting.italic) {
      try {
        document.execCommand('italic', false, null);
      } catch (e) {
        // Не удалось применить курсивное форматирование
      }
    }
    
    if (activeFormatting.underline) {
      try {
        document.execCommand('underline', false, null);
      } catch (e) {
        // Не удалось применить подчеркнутое форматирование
      }
    }
    
    if (activeFormatting.strikethrough) {
      try {
        document.execCommand('strikethrough', false, null);
      } catch (e) {
        // Не удалось применить зачеркнутое форматирование
      }
    }
    
    // Применить форматирование селекторов к состоянию браузера для нового ввода
    if (activeSelectors && activeSelectors.font) {
      try {
        const mappedFont = mapFontForExecCommand(activeSelectors.font);
        const result = document.execCommand('fontName', false, mappedFont);
        
        // ЗАПАСНОЙ ВАРИАНТ: Если execCommand не удался, напрямую установить стиль шрифта элемента
        if (!result) {
          // Применять шрифт к элементу только если он полностью пустой (нет существующего текста)
          const hasContent = hasRealContent(currentEditable);
          const isEmpty = !hasContent;
          
          if (isEmpty) {
            // Очистить любые существующие font-family, чтобы избежать конфликтов
            currentEditable.style.removeProperty('font-family');
            
            // Установить семейство шрифтов, используя только CSS для пустых элементов
            const cssFont = activeSelectors.font === 'verdana' ? 'Verdana, sans-serif' : 
                           activeSelectors.font === 'monospace' ? 'Courier New, monospace' :
                           activeSelectors.font === 'serif' ? 'Times New Roman, serif' :
                           activeSelectors.font === 'sans-serif' ? 'Arial, sans-serif' :
                           activeSelectors.font;
            
            currentEditable.style.fontFamily = cssFont;
          }
          
          // Попробовать execCommand еще раз с правильно сфокусированным элементом
          setTimeout(() => {
            currentEditable.focus();
            document.execCommand('fontName', false, mappedFont);
          }, 10);
        }
        
      } catch (e) {
        // Не удалось применить форматирование шрифта
      }
    }
    
    if (activeSelectors && activeSelectors.size && activeSelectors.size !== '3') {
      try {
        document.execCommand('fontSize', false, activeSelectors.size);
      } catch (e) {
        // Не удалось применить форматирование размера
      }
    }
    
    // Очистить выделение
    selection.removeAllRanges();
  }

  // Синхронизировать внутреннее состояние форматирования браузера
  export function syncBrowserFormattingState(currentEditable, activeFormatting, activeSelectors) {
    if (!currentEditable) return;
    
    // Применять только к элементам, которые имеют реальное содержимое
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к пустым элементам
    }
    
    // Убедиться, что элемент сфокусирован
    currentEditable.focus();
    
    // Небольшая задержка, чтобы убедиться, что фокус установлен
    setTimeout(() => {
      // Настроить внутреннее состояние браузера для будущего ввода
      if (activeFormatting.bold) {
        try {
          document.execCommand('bold', false, null);
        } catch (e) {
          // Не удалось установить состояние жирного шрифта браузера
        }
      }
      if (activeFormatting.italic) {
        try {
          document.execCommand('italic', false, null);
        } catch (e) {
          // Не удалось установить состояние курсива браузера
        }
      }
      if (activeFormatting.underline) {
        try {
          document.execCommand('underline', false, null);
        } catch (e) {
          // Не удалось установить состояние подчеркивания браузера
        }
      }
      if (activeFormatting.strikethrough) {
        try {
          document.execCommand('strikethrough', false, null);
        } catch (e) {
          // Не удалось установить состояние зачеркивания браузера
        }
      }
      
      // Настроить состояние форматирования селекторов для будущего ввода
      if (activeSelectors && activeSelectors.font) {
        try {
          const mappedFont = mapFontForExecCommand(activeSelectors.font);
          document.execCommand('fontName', false, mappedFont);
        } catch (e) {
          // Не удалось установить состояние шрифта браузера
        }
      }
      
      if (activeSelectors && activeSelectors.size && activeSelectors.size !== '3') {
        try {
          document.execCommand('fontSize', false, activeSelectors.size);
        } catch (e) {
          // Не удалось установить состояние размера браузера
        }
      }
      
    }, 5);
  }

  // Применить форматирование ко всему элементу (для наследования)
  export function applyFormattingToElement(currentEditable, activeFormatting, activeSelectors) {
    if (!currentEditable) return;
    
    // Применять только к элементам, которые имеют реальное содержимое
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к пустым элементам
    }
    
    // Проверить, содержит ли элемент только текст заполнителя
    const hasPlaceholder = currentEditable.querySelector('.placeholder');
    if (hasPlaceholder) {
      return; // Не применять к элементам с текстом заполнителя
    }
    
    const content = currentEditable.textContent.trim();
    const isEmpty = !content || content === currentEditable.dataset.placeholder;
    
    // Применять форматирование только если элемент полностью пустой (для наследования)
    if (isEmpty) {
      // Применять форматирование кнопок ко всему элементу только если он пустой
      if (activeFormatting.bold) {
        currentEditable.style.fontWeight = 'bold';
      }
      if (activeFormatting.italic) {
        currentEditable.style.fontStyle = 'italic';
      }
      
      // Обработать текстовое оформление (подчеркивание и зачеркивание могут сосуществовать)
      let textDecoration = '';
      if (activeFormatting.underline) {
        textDecoration += 'underline ';
      }
      if (activeFormatting.strikethrough) {
        textDecoration += 'line-through ';
      }
      if (textDecoration) {
        currentEditable.style.textDecoration = textDecoration.trim();
      }
      
      // Применять форматирование селекторов ко всему элементу только если он пустой
      if (activeSelectors.font) {
        // Сопоставить общие семейства шрифтов с правильными CSS стеками шрифтов
        const fontMap = {
          'verdana': 'Verdana, sans-serif',
          'sans-serif': 'Arial, sans-serif',
          'serif': 'Times New Roman, serif',
          'monospace': 'Courier New, monospace'
        };
        const cssFont = fontMap[activeSelectors.font] || activeSelectors.font;
        currentEditable.style.fontFamily = cssFont;
      }
      
      if (activeSelectors.size && activeSelectors.size !== '3') {
        let fontSize = '14px'; // по умолчанию
        switch (activeSelectors.size) {
          case 'small': fontSize = '12px'; break;
          case 'large': fontSize = '18px'; break;
          case 'huge': fontSize = '24px'; break;
          case '3': fontSize = '14px'; break; // Размер по умолчанию
          default: 
            if (!isNaN(activeSelectors.size)) {
              fontSize = activeSelectors.size + 'px';
            } else {
              fontSize = '14px';
            }
            break;
        }
        currentEditable.style.fontSize = fontSize;
      }
      
      if (activeSelectors.lineHeight && activeSelectors.lineHeight !== '1') {
        currentEditable.style.lineHeight = activeSelectors.lineHeight;
      }
      
      if (activeSelectors.alignment && activeSelectors.alignment !== 'left') {
        let textAlign = 'left';
        switch (activeSelectors.alignment) {
          case 'center': textAlign = 'center'; break;
          case 'right': textAlign = 'right'; break;
          case 'justify': textAlign = 'justify'; break;
          default: textAlign = 'left';
        }
        currentEditable.style.textAlign = textAlign;
      }
      
      // Если элемент имеет содержимое и мы применяем унаследованное форматирование,
      // возможно, нам нужно обернуть содержимое в соответствующие элементы
      if (!isEmpty && content) {
        // Для форматирования заголовков обернуть содержимое в соответствующий элемент заголовка
        if (activeSelectors.header && activeSelectors.header !== 'p') {
          const headerElement = document.createElement(`h${activeSelectors.header}`);
          headerElement.innerHTML = currentEditable.innerHTML;
          currentEditable.innerHTML = '';
          currentEditable.appendChild(headerElement);
        }
      }
      
    }
  }

  // Применить активное форматирование к текущему элементу
  export function applyActiveFormatting(currentEditable, activeFormatting, activeSelectors) {
    if (!currentEditable) return;
    
    // Применять только к элементам, которые имеют реальное содержимое
    const hasContent = hasRealContent(currentEditable);
    if (!hasContent) {
      return; // Не применять к пустым элементам
    }
    
    currentEditable.focus();
    
    // Проверить, содержит ли элемент только текст заполнителя
    const hasPlaceholder = currentEditable.querySelector('.placeholder');
    if (hasPlaceholder) {
      return; // Не применять к элементам с текстом заполнителя
    }
    
    // Применять только если есть фактическое пользовательское содержимое или если элемент пустой (для наследования)
    const content = currentEditable.textContent.trim();
    const isEmpty = !content || content === currentEditable.dataset.placeholder;
    
    // Применить форматирование кнопок
    if (activeFormatting.bold) {
      document.execCommand('bold', false, null);
    }
    if (activeFormatting.italic) {
      document.execCommand('italic', false, null);
    }
    if (activeFormatting.underline) {
      document.execCommand('underline', false, null);
    }
    if (activeFormatting.strikethrough) {
      document.execCommand('strikethrough', false, null);
    }

    // Применить форматирование селекторов
    if (activeSelectors.header) {
      // applyHeaderFormatting(activeSelectors.header); // Эта функция не определена в этом файле
    }
    if (activeSelectors.font) {
      // applyFontFormatting(activeSelectors.font); // Эта функция не определена в этом файле
    }
    if (activeSelectors.size) {
      // applySizeFormatting(activeSelectors.size); // Эта функция не определена в этом файле
    }
    if (activeSelectors.lineHeight) {
      // applyLineHeightFormatting(activeSelectors.lineHeight); // Эта функция не определена в этом файле
    }
    if (activeSelectors.alignment) {
      // applyAlignmentFormatting(activeSelectors.alignment); // Эта функция не определена в этом файле
    }
  }
</script>

<!-- Этот компонент ничего не отображает, он только для логики --> 