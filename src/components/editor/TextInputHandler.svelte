<svelte:options accessors={true} />

<script context="module">
  import { hasRealContent } from './StateManager.svelte';
  
  // Обработать ввод текста для поддержания форматирования
  export function handleTextInput(event, currentEditable, activeSelectors) {
    if (!currentEditable) return;
    
    const hasContent = hasRealContent(currentEditable);
    
    // Проверить, как выглядит вновь введенный текст
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      
      // Проверить, находится ли курсор внутри span или другого элемента
      if (range.startContainer.parentElement) {
        const parentEl = range.startContainer.parentElement;
        
        // Вспомогательная функция для получения выбранных значений форматирования
        function getSelectedFormattingValues() {
          const fontMap = {
            'verdana': 'Verdana, sans-serif',
            'sans-serif': 'Arial, sans-serif',
            'serif': 'Times New Roman, serif',
            'monospace': 'Courier New, monospace'
          };
          
          let selectedFont = fontMap[activeSelectors.font] || activeSelectors.font;
          
          let selectedSize = '14px'; // по умолчанию
          if (activeSelectors.size) {
            switch (activeSelectors.size) {
              case 'small': selectedSize = '12px'; break;
              case 'large': selectedSize = '18px'; break;
              case 'huge': selectedSize = '24px'; break;
              case '3': selectedSize = '14px'; break;
              default: 
                if (!isNaN(activeSelectors.size)) {
                  selectedSize = activeSelectors.size + 'px';
                }
                break;
            }
          }
          
          let selectedLineHeight = activeSelectors.lineHeight || '1';
          
          return { selectedFont, selectedSize, selectedLineHeight };
        }
        
        // Вспомогательная функция для проверки различий в форматировании
        function checkFormattingDifferences(parentEl, selectedValues) {
          const parentFont = parentEl.style.fontFamily || '';
          const parentSize = parentEl.style.fontSize || '';
          const parentLineHeight = parentEl.style.lineHeight || '';
          
          const fontDifferent = selectedValues.selectedFont && !parentFont.includes(selectedValues.selectedFont.split(',')[0]);
          const sizeDifferent = selectedValues.selectedSize && parentSize !== selectedValues.selectedSize;
          const lineHeightDifferent = selectedValues.selectedLineHeight && selectedValues.selectedLineHeight !== '1' && parentLineHeight !== selectedValues.selectedLineHeight;
          
          return { fontDifferent, sizeDifferent, lineHeightDifferent };
        }
        
        // Вспомогательная функция для применения всего форматирования к span
        function applyAllFormattingToSpan(span, selectedValues) {
          if (selectedValues.selectedFont) {
            span.style.fontFamily = selectedValues.selectedFont;
          }
          if (selectedValues.selectedSize && selectedValues.selectedSize !== '14px') {
            span.style.fontSize = selectedValues.selectedSize;
          }
          if (selectedValues.selectedLineHeight && selectedValues.selectedLineHeight !== '1') {
            span.style.lineHeight = selectedValues.selectedLineHeight;
          }
        }
        
        // Если у нас есть новый символ и любые изменения селекторов
        if (event.data && range.startContainer.nodeType === Node.TEXT_NODE) {
          const selectedValues = getSelectedFormattingValues();
          
          // Случай 1: Мы печатаем внутри SPAN с другим форматированием
          if (parentEl.tagName === 'SPAN') {
            const differences = checkFormattingDifferences(parentEl, selectedValues);
            
            // Если любое форматирование отличается, выйти и создать новый span
            if (differences.fontDifferent || differences.sizeDifferent || differences.lineHeightDifferent) {
              
              // Найти вновь введенный символ и переместить его за пределы span
              const textNode = range.startContainer;
              const text = textNode.textContent;
              const cursorPos = range.startOffset;
              
              if (cursorPos > 0 && text[cursorPos - 1] === event.data) {
                // Разделить текстовый узел и переместить новый символ за пределы
                const beforeText = text.substring(0, cursorPos - 1);
                const newChar = event.data;
                const afterText = text.substring(cursorPos);
                
                // Обновить существующий span с текстом перед новым символом
                if (beforeText) {
                  textNode.textContent = beforeText;
                } else {
                  // Если span становится пустым, удалить его
                  parentEl.remove();
                }
                
                // Создать новый span для нового символа с выбранным форматированием
                const newSpan = document.createElement('span');
                applyAllFormattingToSpan(newSpan, selectedValues);
                newSpan.textContent = newChar;
                
                // Вставить новый span после существующего span (или где он был)
                if (beforeText) {
                  parentEl.parentNode.insertBefore(newSpan, parentEl.nextSibling);
                } else {
                  // Если мы удалили старый span, вставить в той же позиции
                  const insertPosition = parentEl.parentNode || currentEditable;
                  insertPosition.appendChild(newSpan);
                }
                
                // Добавить любой оставшийся текст как текстовый узел после нового span
                if (afterText) {
                  const afterNode = document.createTextNode(afterText);
                  newSpan.parentNode.insertBefore(afterNode, newSpan.nextSibling);
                }
                
                // Переместить курсор после нового span
                const newRange = document.createRange();
                newRange.setStartAfter(newSpan);
                newRange.setEndAfter(newSpan);
                selection.removeAllRanges();
                selection.addRange(newRange);
                
                return; // Выйти рано, мы обработали изменение форматирования
              }
            }
          }
          
          // Случай 2: Мы печатаем напрямую в основном редактируемом DIV с существующим текстом
          else if (parentEl === currentEditable) {
            const elementFont = currentEditable.style.fontFamily || '';
            const elementSize = currentEditable.style.fontSize || '';
            const elementLineHeight = currentEditable.style.lineHeight || '';
            
            // Проверить, отличается ли любое форматирование элемента от выбранного форматирования
            const fontDifferent = selectedValues.selectedFont && !elementFont.includes(selectedValues.selectedFont.split(',')[0]);
            const sizeDifferent = selectedValues.selectedSize && selectedValues.selectedSize !== '14px' && elementSize !== selectedValues.selectedSize;
            const lineHeightDifferent = selectedValues.selectedLineHeight && selectedValues.selectedLineHeight !== '1' && elementLineHeight !== selectedValues.selectedLineHeight;
            
            if (fontDifferent || sizeDifferent || lineHeightDifferent) {
              
              // Найти вновь введенный символ и обернуть его в span
              const textNode = range.startContainer;
              const text = textNode.textContent;
              const cursorPos = range.startOffset;
              
              if (cursorPos > 0 && text[cursorPos - 1] === event.data) {
                // Разделить текстовый узел и обернуть новый символ
                const beforeText = text.substring(0, cursorPos - 1);
                const newChar = event.data;
                const afterText = text.substring(cursorPos);
                
                // Создать span для нового символа
                const span = document.createElement('span');
                applyAllFormattingToSpan(span, selectedValues);
                span.textContent = newChar;
                
                // Заменить текстовый узел
                const beforeNode = document.createTextNode(beforeText);
                const afterNode = document.createTextNode(afterText);
                
                const parent = textNode.parentNode;
                parent.insertBefore(beforeNode, textNode);
                parent.insertBefore(span, textNode);
                parent.insertBefore(afterNode, textNode);
                parent.removeChild(textNode);
                
                // Переместить курсор после span
                const newRange = document.createRange();
                newRange.setStartAfter(span);
                newRange.setEndAfter(span);
                selection.removeAllRanges();
                selection.addRange(newRange);
                
              }
            }
          }
        }
      }
    }
    
    // Применять форматирование только к новому вводимому тексту, а не к существующему тексту
    // Состояние форматирования отслеживается и будет автоматически применяться к новому тексту
    // через механизм document.execCommand при вводе
  }
</script>

<!-- Этот компонент ничего не отображает, он только для логики --> 