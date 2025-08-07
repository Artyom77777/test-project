<script>
  import { onMount, onDestroy } from 'svelte';
  import '../../styles/editor/EditorComponent.css';
  import { detectCurrentFormatting } from './FormattingDetector.svelte';
  import { connectToolbarButtons } from './ToolbarConnector.svelte';
  import { connectDropdownSelectors } from './SelectorConnector.svelte';
  import { 
    saveElementFormattingState, 
    hasToolbarFormatting, 
    isElementEmpty, 
    hasRealContent,
    updateActiveFormatting, 
    updateSelectorValues, 
    updateButtonStates 
  } from './StateManager.svelte';
  import { 
    setupBrowserFormattingForNewText, 
    syncBrowserFormattingState, 
    applyFormattingToElement, 
    applyActiveFormatting 
  } from './BrowserFormattingManager.svelte';
  import { 
    applyHeaderFormatting, 
    applyFontFormatting, 
    applySizeFormatting, 
    applyLineHeightFormatting, 
    applyAlignmentFormatting 
  } from './FormattingApplier.svelte';
  import { handleTextInput } from './TextInputHandler.svelte';
  import ImageHandler from './ImageHandler.svelte';

  // Параметры для настройки
  export let targetSelector = '.editable'; // CSS селектор для целевых элементов
  export let autoAttach = true; // Автоматическое подключение к элементам

  let toolbarContainer;
  let editorReady = false;
  let currentEditable = null;
  let openMenu = null;
  let imageHandler;
  let imageTargetEditable = null; // Переменная для хранения целевого элемента для вставки изображения
  
  // Обработка вставки изображения
  function handleImageInsertion(event) {
    console.log('handleImageInsertion called with event:', event.detail);
    const { html } = event.detail;
    
    // Использовать сохраненный целевой элемент для вставки изображения
    const targetEditable = imageTargetEditable || window.EditorAPI?.getCurrentEditable();
    console.log('Using targetEditable for image insertion:', targetEditable);
    
    // Убедиться, что у нас есть активный редактируемый элемент
    if (!targetEditable) {
      console.error('No targetEditable element found for image insertion');
      alert('Пожалуйста, сначала кликните на область для редактирования');
      return;
    }
    
    console.log('Target editable element found:', targetEditable);
    
    // Убедиться, что элемент редактируемый
    if (targetEditable.contentEditable !== 'true') {
      targetEditable.contentEditable = true;
      targetEditable.focus();
    }
    
    // Вставить HTML изображения в текущую позицию курсора или в конец
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      
      // Проверить, что выделение находится внутри targetEditable
      if (targetEditable.contains(range.commonAncestorContainer)) {
        console.log('Inserting at cursor position');
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        
        // Проверить, что у нас есть элемент для вставки
        const elementToInsert = tempDiv.firstElementChild;
        if (!elementToInsert) {
          console.error('No element to insert, inserting at end instead');
          targetEditable.insertAdjacentHTML('beforeend', html);
          return;
        }
        
        // Вставить содержимое
        range.deleteContents();
        range.insertNode(elementToInsert);
        
        // Переместить курсор после изображения
        try {
          range.setStartAfter(elementToInsert);
          range.setEndAfter(elementToInsert);
          selection.removeAllRanges();
          selection.addRange(range);
        } catch (error) {
          console.error('Error setting cursor position after image:', error);
          // Просто вставить в конец если не удалось установить позицию курсора
          targetEditable.insertAdjacentHTML('beforeend', html);
        }
      } else {
        // Выделение не в targetEditable, вставить в конец
        console.log('Selection not in targetEditable, inserting at end');
        targetEditable.insertAdjacentHTML('beforeend', html);
      }
    } else {
      // Нет выделения, вставить в конец
      console.log('No selection, inserting at end');
      targetEditable.insertAdjacentHTML('beforeend', html);
    }
    
    // Вернуть фокус к редактируемому элементу
    targetEditable.focus();
    console.log('Image insertion completed');
    
    // Очистить сохраненный целевой элемент
    imageTargetEditable = null;
  }

  // Функция для открытия диалога изображения (будет вызвана из ToolbarConnector)
  function openImageDialog() {
    console.log('openImageDialog called, currentEditable:', currentEditable);
    
    // Сохранить целевой элемент для вставки изображения
    imageTargetEditable = getCurrentEditable();
    console.log('Stored imageTargetEditable:', imageTargetEditable);
    
    if (imageHandler) {
      imageHandler.showImageDialog();
    }
  }

  // Функция для принудительной активации редактируемого элемента
  function forceActivateEditable() {
    const editableElements = document.querySelectorAll('.editable');
    if (editableElements.length > 0) {
      const firstEditable = editableElements[0];
      console.log('Force activating first editable element:', firstEditable);
      makeEditable(firstEditable);
      return firstEditable;
    }
    return null;
  }

  // Экспортировать функцию для использования в ToolbarConnector
  export { openImageDialog };
  
  // Отслеживание активного состояния форматирования
  let activeFormatting = {
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    bulletList: false,
    orderedList: false,
    subscript: false,
    superscript: false,
    indentLevel: 0,
    indentDirection: 'none'
  };

  // Отслеживание активных состояний селекторов
  let activeSelectors = {
    header: null, // 'p', '1', '2', '3'
    font: null,   // семейство шрифтов
    size: null,   // размер шрифта
    lineHeight: null, // межстрочный интервал
    alignment: null   // 'left', 'center', 'right', 'justify'
  };

  // Отслеживание состояния форматирования для каждого редактируемого элемента
  let elementFormattingStates = new Map(); // Map<HTMLElement, {formatting, selectors}>

  // Отслеживание последнего использованного форматирования для наследования
  let lastUsedFormatting = {
    formatting: {
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      bulletList: false,
      orderedList: false,
      subscript: false,
      superscript: false,
      indentLevel: 0,
      indentDirection: 'none'
    },
    selectors: {
      header: 'p',
      font: 'verdana',
      size: '3',
      lineHeight: '1',
      alignment: 'left'
    }
  };

  // Отслеживание последнего валидного выделения для восстановления
  let lastValidSelection = null;

  // Восстановление состояния форматирования для элемента
  function restoreElementFormattingState(element) {
    if (!element) return;
    
    const state = elementFormattingStates.get(element);
    const isEmpty = isElementEmpty(element);
    const hasFormatting = hasToolbarFormatting(element);
    
    if (state) {
      // Элемент редактировался ранее - восстановить его конкретное состояние
      activeFormatting = { ...state.formatting };
      activeSelectors = { ...state.selectors };
      
      // Но также проверить, отличается ли фактический стиль элемента от сохраненного состояния
      // и обновить состояние в соответствии с текущим стилем элемента
      if (hasFormatting) {
        detectCurrentFormatting(element, activeFormatting, activeSelectors, currentEditable);
      }
      
    } else if (isEmpty) {
      // Элемент пустой - НЕ наследовать от последнего использованного форматирования, сбросить к значениям по умолчанию
      // Это предотвращает показ активных кнопок при переключении на пустые поля
      activeFormatting = {
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        bulletList: false,
        orderedList: false,
        subscript: false,
        superscript: false,
        indentLevel: 0,
        indentDirection: 'none'
      };
      activeSelectors = {
        header: 'p',
        font: 'verdana',
        size: '3',
        lineHeight: '1',
        alignment: 'left'
      };
      
    } else if (hasFormatting) {
      // Элемент имеет форматирование, но нет сохраненного состояния - попытаться определить текущее форматирование
      detectCurrentFormatting(element, activeFormatting, activeSelectors, currentEditable);
    } else {
      // Элемент имеет содержимое, но нет форматирования - сбросить к значениям по умолчанию
      activeFormatting = {
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        bulletList: false,
        orderedList: false,
        subscript: false,
        superscript: false,
        indentLevel: 0,
        indentDirection: 'none'
      };
      activeSelectors = {
        header: 'p',
        font: 'verdana',
        size: '3',
        lineHeight: '1',
        alignment: 'left'
      };
    }
      
      // Обновить только значения селекторов (не обновлять состояния кнопок при переключении элементов)
      if (toolbarContainer) {
        updateSelectorValues(toolbarContainer, activeSelectors);
        updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
      } else {
        // Если панель инструментов недоступна, запланировать обновления на потом
        setTimeout(() => {
          if (toolbarContainer) {
            updateSelectorValues(toolbarContainer, activeSelectors);
            updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
          }
        }, 50);
      }
      
      // Синхронизировать внутреннее состояние форматирования браузера для будущего ввода
      setTimeout(() => {
        syncBrowserFormattingState(currentEditable, activeFormatting, activeSelectors);
        // Также настроить состояние форматирования для нового текста
        setupBrowserFormattingForNewText(currentEditable, activeFormatting, activeSelectors);
      }, 10);
  }

  // Получить текущий редактируемый элемент
  function getCurrentEditable() {
    console.log('getCurrentEditable called, currentEditable:', currentEditable);
    
    // Если currentEditable установлен, вернуть его
    if (currentEditable) {
      return currentEditable;
    }
    
    // Если currentEditable не установлен, попытаться найти активный элемент
    const activeElement = document.activeElement;
    if (activeElement && activeElement.matches && activeElement.matches('.editable')) {
      console.log('Found active element as currentEditable:', activeElement);
      return activeElement;
    }
    
    // Если нет активного элемента, найти элемент с contenteditable="true"
    const editableElements = document.querySelectorAll('.editable[contenteditable="true"]');
    if (editableElements.length > 0) {
      console.log('Found editable element with contenteditable="true":', editableElements[0]);
      return editableElements[0];
    }
    
    // Если ничего не найдено, найти первый редактируемый элемент как последний вариант
    const allEditableElements = document.querySelectorAll('.editable');
    if (allEditableElements.length > 0) {
      console.log('Using first editable element as fallback:', allEditableElements[0]);
      return allEditableElements[0];
    }
    
    return null;
  }

  // Сделать элемент редактируемым
  function makeEditable(element) {
    if (!element) return;
    
    // Проверить, не является ли элемент защищенным шаблонным полем
    if (element.dataset.protected === 'true') {
      console.log('Attempted to edit protected template field');
      // Показать визуальную обратную связь для защищенных полей как у обычных редактируемых полей
      element.classList.add('editor-active');
      element.style.border = '1px solid #333333';
      element.style.padding = '0 12px';
      element.style.borderRadius = '4px';
      element.style.backgroundColor = 'white';
      element.style.cursor = 'text';
      element.style.display = 'block';
      element.style.width = '100%';
      element.style.minHeight = '20px';
      element.style.fontSize = '10pt';
      element.style.lineHeight = '1.4';
      return;
    }
    
    console.log('makeEditable called for element:', element);
    
    // Обработать ранее активный элемент
    if (currentEditable && currentEditable !== element) {
      console.log('Switching from previous editable:', currentEditable, 'to new:', element);
      saveElementFormattingState(currentEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting);
      
      // Проверить, есть ли содержимое в предыдущем элементе перед сохранением визуально активного состояния
      const hasContent = hasRealContent(currentEditable);
      
      if (!hasContent) {
        // Предыдущий элемент пустой - полностью убрать активное состояние (вернуться к стилю заполнителя)
        currentEditable.classList.remove('editor-active');
      } else {
        // Предыдущий элемент имеет содержимое - сохранить визуально активным, но не contenteditable
        currentEditable.classList.add('editor-active');
      }
      
      currentEditable.contentEditable = false;
    }
    
    // Очистить заполнитель только если он существует И элемент действительно пустой
    if (element.innerHTML.includes('<span class="placeholder">')) {
      element.innerHTML = '';
    }
    
    // Сделать новый элемент редактируемым - ВСЕГДА показывать активную границу сразу при клике
    element.contentEditable = true;
    element.focus();
    
    // Установить currentEditable ПЕРЕД восстановлением состояния форматирования
    currentEditable = element;
    console.log('currentEditable set to:', currentEditable);
    
    // Добавить слушатель события input для поддержания форматирования
    element.addEventListener('input', (event) => handleTextInput(event, currentEditable, activeSelectors));
    element.addEventListener('keydown', handleKeydown);
    element.addEventListener('focus', handleFocus);
    
    // Добавить поддержку тройного клика для выделения всей строки
    element.addEventListener('mousedown', handleTripleClick);
    
    // Добавить отслеживание выделения
    element.addEventListener('mouseup', handleSelectionChange);
    element.addEventListener('keyup', handleSelectionChange);
    
    // Восстановить состояние форматирования для этого элемента (теперь currentEditable установлен)
    restoreElementFormattingState(element);
  }

  // Обработка фокуса для обеспечения применения форматирования
  function handleFocus(event) {
    if (!currentEditable) return;
    
    // Не применять форматирование при получении фокуса - только отслеживать состояние
  }

  // Обработка событий нажатия клавиш
  function handleKeydown(event) {
    if (!currentEditable) return;
    
    // Обработка Enter для нового абзаца, Shift+Enter для переноса строки
    if (event.key === 'Enter') {
      event.preventDefault();
      
      const selection = window.getSelection();
      if (!selection.rangeCount) return;
      
      const range = selection.getRangeAt(0);
      const isShiftPressed = event.shiftKey;
      
      if (selection.rangeCount > 0) {
        
        // Проверить, есть ли активное выравнивание
        const hasAlignment = activeSelectors.alignment && activeSelectors.alignment !== 'left';
        
        // Проверить, находимся ли мы внутри списка
        let isInsideList = false;
        let listItem = null;
        let currentNode = range.startContainer;
        
        // Если мы в текстовом узле, получить его родителя
        if (currentNode.nodeType === Node.TEXT_NODE) {
          currentNode = currentNode.parentNode;
        }
        
        // Проверить, находимся ли мы внутри элемента списка
        while (currentNode && currentNode !== currentEditable) {
          if (currentNode.tagName === 'LI') {
            listItem = currentNode;
            isInsideList = true;
            break;
          }
          currentNode = currentNode.parentNode;
        }
        
        // Также проверить, содержит ли текущий редактируемый элемент списки
        if (!isInsideList) {
          const lists = currentEditable.querySelectorAll('ol, ul');
          isInsideList = lists.length > 0;
        }
        
        if (isShiftPressed) {
          // Shift+Enter: Всегда вставлять перенос строки, но сохранить выравнивание
          document.execCommand('insertLineBreak', false, null);
          
          // Применить текущее выравнивание к новой строке, если у нас есть выравнивание
          if (hasAlignment) {
            setTimeout(() => {
              // Найти вновь созданную строку и применить выравнивание
              const newRange = window.getSelection().getRangeAt(0);
              const newElement = newRange.startContainer.nodeType === Node.TEXT_NODE 
                ? newRange.startContainer.parentNode 
                : newRange.startContainer;
              
              if (newElement && newElement !== currentEditable) {
                newElement.style.textAlign = activeSelectors.alignment;
              }
            }, 10);
          }
          
        } else {
          // Enter (без shift): Обработать продолжение списка или новый абзац
          
          if (isInsideList && listItem) {
            // Внутри элемента списка: продолжить список
            
            // Проверить, пуст ли текущий элемент списка
            const listItemText = listItem.textContent.trim();
            // Проверить, действительно ли он пустой (не только пробелы или только число)
            const isEmptyListItem = !listItemText || 
                                   listItemText === '' || 
                                   listItemText === '<br>' ||
                                   listItem.innerHTML === '<br>';
            
            if (isEmptyListItem) {
              // Пустой элемент списка: выйти из списка
              
              // Удалить пустой элемент списка
              const list = listItem.parentNode;
              list.removeChild(listItem);
              
              // Если список теперь пустой, удалить список полностью
              if (list.children.length === 0) {
                list.parentNode.removeChild(list);
              }
              
              // Создать новый абзац с текущим выравниванием
      document.execCommand('insertParagraph', false, null);
              
              // Применить выравнивание к новому абзацу
              if (hasAlignment) {
                setTimeout(() => {
                  const newRange = window.getSelection().getRangeAt(0);
                  const newElement = newRange.startContainer.nodeType === Node.TEXT_NODE 
                    ? newRange.startContainer.parentNode 
                    : newRange.startContainer;
                  
                  if (newElement && newElement !== currentEditable) {
                    newElement.style.textAlign = activeSelectors.alignment;
                  }
                }, 10);
              }
              
              // Обновить состояние, чтобы отразить удаление списка
              activeFormatting.bulletList = false;
              activeFormatting.orderedList = false;
              updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
              
            } else {
              // Непустой элемент списка: продолжить список, создав новый элемент списка
              
              // Создать новый элемент списка, вставив перенос строки, а затем преобразовав в список
              document.execCommand('insertLineBreak', false, null);
              
              // Браузер должен автоматически создать новый элемент списка
              // Применить выравнивание к новому элементу списка, если нужно
              if (hasAlignment) {
                setTimeout(() => {
                  const newRange = window.getSelection().getRangeAt(0);
                  const newElement = newRange.startContainer.nodeType === Node.TEXT_NODE 
                    ? newRange.startContainer.parentNode 
                    : newRange.startContainer;
                  
                  if (newElement && newElement !== currentEditable) {
                    newElement.style.textAlign = activeSelectors.alignment;
                  }
                }, 10);
              }
            }
            
          } else {
            // Вне списка: создать новый абзац
            document.execCommand('insertParagraph', false, null);
            
            // Применить выравнивание к новому абзацу, если у нас есть выравнивание
            if (hasAlignment) {
              setTimeout(() => {
                const newRange = window.getSelection().getRangeAt(0);
                const newElement = newRange.startContainer.nodeType === Node.TEXT_NODE 
                  ? newRange.startContainer.parentNode 
                  : newRange.startContainer;
                
                if (newElement && newElement !== currentEditable) {
                  newElement.style.textAlign = activeSelectors.alignment;
                }
              }, 10);
            }
          }
          
          // Проверить, вышли ли мы из списка, и обновить состояние соответственно
          setTimeout(() => {
            const currentHTML = currentEditable.innerHTML;
            const hasLists = currentHTML.includes('<ol>') || currentHTML.includes('<ul>');
            
            if (!hasLists && (activeFormatting.bulletList || activeFormatting.orderedList)) {
              activeFormatting.bulletList = false;
              activeFormatting.orderedList = false;
              updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
            }
          }, 20);
        }
        
      }
    }
  }

  // Отключить редактор
  function detachEditor() {
    
    if (currentEditable) {
      // Удалить слушатели событий
      currentEditable.removeEventListener('input', (event) => handleTextInput(event, currentEditable, activeSelectors));
      currentEditable.removeEventListener('keydown', handleKeydown);
      currentEditable.removeEventListener('focus', handleFocus);
      currentEditable.removeEventListener('mousedown', handleTripleClick);
      currentEditable.removeEventListener('mouseup', handleSelectionChange);
      currentEditable.removeEventListener('keyup', handleSelectionChange);
      
      // Сохранить состояние форматирования перед отключением
      saveElementFormattingState(currentEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting);
      
      // Проверить, пусто ли содержимое, и восстановить заполнитель
      const hasContent = hasRealContent(currentEditable);
      
      if (!hasContent) {
        const placeholder = currentEditable.dataset.placeholder || '';
        if (placeholder) {
          currentEditable.innerHTML = `<span class="placeholder">${placeholder}</span>`;
        }
        // Убрать визуальное активное состояние для пустых полей
        currentEditable.classList.remove('editor-active');
      } else {
        // Сохранить визуальное активное состояние для полей с содержимым
        currentEditable.classList.add('editor-active');
      }
      
      // Убрать визуальную обратную связь для защищенных полей
      if (currentEditable.dataset.protected === 'true') {
        currentEditable.classList.remove('editor-active');
        currentEditable.style.border = '';
        currentEditable.style.padding = '';
        currentEditable.style.borderRadius = '';
        currentEditable.style.backgroundColor = '';
        currentEditable.style.cursor = '';
        currentEditable.style.display = '';
        currentEditable.style.width = '';
        currentEditable.style.minHeight = '';
        currentEditable.style.fontSize = '';
        currentEditable.style.lineHeight = '';
      } else {
        // Сделать поле нередактируемым, но сохранить видимость содержимого
        currentEditable.contentEditable = false;
      }
      
      currentEditable.blur();
      currentEditable = null;
      
      // Сбросить состояние панели инструментов к значениям по умолчанию, когда нет активного редактируемого элемента
      activeFormatting = {
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false
      };
      activeSelectors = {
        header: 'p',
        font: 'verdana',
        size: '3',
        lineHeight: '1',
        alignment: 'left'
      };
      
      // Обновить состояния кнопок, чтобы отразить сброшенное состояние
      updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
      updateSelectorValues(toolbarContainer, activeSelectors);
      
    }
  }

  // Выполнить команду
  function executeCommand(command, value = null) {
    
    // Проверить, есть ли валидное выделение сначала
    const selection = window.getSelection();
    const hasSelection = selection.rangeCount > 0 && selection.toString().trim().length > 0;
    
    // Если у нас есть выделение, но нет currentEditable, попытаться найти редактируемый элемент
    let targetEditable = currentEditable;
    if (!targetEditable && hasSelection) {
      // Найти редактируемый элемент, который содержит выделение
      const range = selection.getRangeAt(0);
      let node = range.commonAncestorContainer;
      
      // Пройти вверх по дереву DOM, чтобы найти редактируемый элемент
      while (node && node !== document.body) {
        if (node.matches && node.matches(targetSelector)) {
          targetEditable = node;
          break;
        }
        node = node.parentNode;
      }
    }
    
    if (!targetEditable) {
      alert('Пожалуйста, выберите область для редактирования');
      return false;
    }

    // Сфокусировать целевой редактируемый элемент
    targetEditable.focus();
    
    // ВАЖНО: Проверить, свернуто ли выделение или невалидно после фокусировки
    // Если выделение свернуто (только курсор, текст не выделен), попытаться восстановить его
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const isCollapsed = range.collapsed;
      const selectedText = selection.toString().trim();
      
      // Если выделение свернуто, но у нас есть последнее валидное выделение, попытаться восстановить его
      if (isCollapsed && selectedText.length === 0 && lastValidSelection) {
        try {
          selection.removeAllRanges();
          const newRange = document.createRange();
          newRange.setStart(lastValidSelection.startNode, lastValidSelection.startOffset);
          newRange.setEnd(lastValidSelection.endNode, lastValidSelection.endOffset);
          selection.addRange(newRange);
          
          // Проверить, было ли восстановление успешным
          const restoredText = selection.toString().trim();
        } catch (error) {
          // Если восстановление не удалось, попытаться выделить все содержимое как запасной вариант
          const textContent = targetEditable.textContent.trim();
          if (textContent.length > 0) {
            const fallbackRange = document.createRange();
            fallbackRange.selectNodeContents(targetEditable);
            selection.removeAllRanges();
            selection.addRange(fallbackRange);
          }
        }
      }
    }
    
    // Для команд форматирования нам нужно ВСЕГДА вызывать document.execCommand
    // чтобы настроить внутреннее состояние форматирования браузера для будущего ввода
    const hasContent = hasRealContent(targetEditable);
    const isEmpty = !hasContent;
    
    // Всегда выполнять команду, чтобы настроить состояние форматирования для будущего ввода
    const result = document.execCommand(command, false, value);
    
    // Обновить наше отслеживание активного форматирования
    updateActiveFormatting(command, value, activeFormatting, activeSelectors, () => saveElementFormattingState(targetEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting));
    
    // Обновить состояния кнопок после выполнения команды
    updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
    
    return result;
  }

  function toggleMenu(menu) {
    openMenu = openMenu === menu ? null : menu;
  }

  // Функции меню "Таблица"
  function insertTable() {
    // Найти текущий активный редактируемый элемент или текущий сфокусированный
    let targetElement = currentEditable;
    
    // Если currentEditable не установлен или не правильно сфокусирован, попытаться найти текущий сфокусированный элемент
    if (!targetElement || targetElement.contentEditable !== 'true') {
      // Проверить, есть ли текущий сфокусированный элемент, который соответствует нашему селектору
      const focusedElement = document.activeElement;
      
      if (focusedElement && focusedElement.matches && focusedElement.matches(targetSelector)) {
        targetElement = focusedElement;
        // Сделать его текущим редактируемым и правильно настроить
        makeEditable(targetElement);
      } else {
        // Если currentEditable существует, но не contentEditable='true', попытаться сделать его редактируемым
        if (currentEditable && currentEditable.matches && currentEditable.matches(targetSelector)) {
          targetElement = currentEditable;
          makeEditable(targetElement);
        } else {
          // Если ни один сфокусированный элемент не соответствует, попытаться найти любой редактируемый элемент
          const editableElements = document.querySelectorAll(targetSelector);
          if (editableElements.length > 0) {
            targetElement = editableElements[0];
            
            // Сделать его текущим редактируемым и правильно настроить
            makeEditable(targetElement);
          } else {
            alert('Нет доступных областей для редактирования. Сначала кликните на область для редактирования.');
            openMenu = null;
            return;
          }
        }
      }
    }

    const rows = prompt('Введите количество строк:', '3');
    const cols = prompt('Введите количество столбцов:', '3');
    if (rows && cols) {
      let tableHTML = '<table style="border-collapse: collapse; width: 100%; margin: 10px 0; border: 1px solid #ccc;">';
      for (let i = 0; i < parseInt(rows); i++) {
        tableHTML += '<tr>';
        for (let j = 0; j < parseInt(cols); j++) {
          tableHTML += '<td class="editable" style="border: 1px solid #ccc; padding: 8px; min-width: 50px; vertical-align: top;">&nbsp;</td>';
        }
        tableHTML += '</tr>';
      }
      tableHTML += '</table>';
      
      // Убедиться, что целевой элемент сфокусирован и редактируем
      if (targetElement.contentEditable !== 'true') {
        targetElement.contentEditable = true;
      }
      targetElement.focus();
      
      // Вставить таблицу
      document.execCommand('insertHTML', false, tableHTML);
    }
    openMenu = null;
  }

  function deleteTable() {
    // Найти текущий активный редактируемый элемент или текущий сфокусированный
    let targetElement = currentEditable;
    
    // Если currentEditable не установлен или не правильно сфокусирован, попытаться найти текущий сфокусированный элемент
    if (!targetElement || targetElement.contentEditable !== 'true') {
      // Проверить, есть ли текущий сфокусированный элемент, который соответствует нашему селектору
      const focusedElement = document.activeElement;
      if (focusedElement && focusedElement.matches && focusedElement.matches(targetSelector)) {
        targetElement = focusedElement;
        // Сделать его текущим редактируемым и правильно настроить
        makeEditable(targetElement);
      } else {
        // Если ни один сфокусированный элемент не соответствует, попытаться найти любой редактируемый элемент
        const editableElements = document.querySelectorAll(targetSelector);
        if (editableElements.length > 0) {
          targetElement = editableElements[0];
          
          // Сделать его текущим редактируемым и правильно настроить
          makeEditable(targetElement);
        } else {
          alert('Нет доступных областей для редактирования.');
          openMenu = null;
          return;
        }
      }
    }

    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const table = range.commonAncestorContainer.closest ? 
        range.commonAncestorContainer.closest('table') : 
        range.commonAncestorContainer.parentElement?.closest('table');
      
      if (table) {
        table.remove();
      } else {
        alert('Таблица не найдена. Поместите курсор в таблицу.');
      }
    } else {
      alert('Поместите курсор в таблицу для удаления.');
    }
    openMenu = null;
  }

  // Функции меню "Изменить"
  function undo() {
    // Найти текущий активный редактируемый элемент или текущий сфокусированный
    let targetElement = currentEditable;
    
    // Если currentEditable не установлен или не правильно сфокусирован, попытаться найти текущий сфокусированный элемент
    if (!targetElement || targetElement.contentEditable !== 'true') {
      // Проверить, есть ли текущий сфокусированный элемент, который соответствует нашему селектору
      const focusedElement = document.activeElement;
      if (focusedElement && focusedElement.matches && focusedElement.matches(targetSelector)) {
        targetElement = focusedElement;
        // Сделать его текущим редактируемым и правильно настроить
        makeEditable(targetElement);
      } else {
        // Если ни один сфокусированный элемент не соответствует, попытаться найти любой редактируемый элемент
        const editableElements = document.querySelectorAll(targetSelector);
        if (editableElements.length > 0) {
          targetElement = editableElements[0];
          
          // Сделать его текущим редактируемым и правильно настроить
          makeEditable(targetElement);
        } else {
          alert('Нет доступных областей для редактирования.');
          openMenu = null;
          return;
        }
      }
    }
    
      targetElement.focus();
      document.execCommand('undo', false, null);
    openMenu = null;
  }

  function redo() {
    // Найти текущий активный редактируемый элемент или текущий сфокусированный
    let targetElement = currentEditable;
    
    // Если currentEditable не установлен или не правильно сфокусирован, попытаться найти текущий сфокусированный элемент
    if (!targetElement || targetElement.contentEditable !== 'true') {
      // Проверить, есть ли текущий сфокусированный элемент, который соответствует нашему селектору
      const focusedElement = document.activeElement;
      if (focusedElement && focusedElement.matches && focusedElement.matches(targetSelector)) {
        targetElement = focusedElement;
        // Сделать его текущим редактируемым и правильно настроить
        makeEditable(targetElement);
      } else {
        // Если ни один сфокусированный элемент не соответствует, попытаться найти любой редактируемый элемент
        const editableElements = document.querySelectorAll(targetSelector);
        if (editableElements.length > 0) {
          targetElement = editableElements[0];
          
          // Сделать его текущим редактируемым и правильно настроить
          makeEditable(targetElement);
        } else {
          alert('Нет доступных областей для редактирования.');
          openMenu = null;
          return;
        }
      }
    }
    
      targetElement.focus();
      document.execCommand('redo', false, null);
    openMenu = null;
  }

  function selectAll() {
    // Найти текущий активный редактируемый элемент или текущий сфокусированный
    let targetElement = currentEditable;
    
    // Если currentEditable не установлен или не правильно сфокусирован, попытаться найти текущий сфокусированный элемент
    if (!targetElement || targetElement.contentEditable !== 'true') {
      // Проверить, есть ли текущий сфокусированный элемент, который соответствует нашему селектору
      const focusedElement = document.activeElement;
      if (focusedElement && focusedElement.matches && focusedElement.matches(targetSelector)) {
        targetElement = focusedElement;
        // Сделать его текущим редактируемым и правильно настроить
        makeEditable(targetElement);
      } else {
        // Если ни один сфокусированный элемент не соответствует, попытаться найти любой редактируемый элемент
        const editableElements = document.querySelectorAll(targetSelector);
        if (editableElements.length > 0) {
          targetElement = editableElements[0];
          
          // Сделать его текущим редактируемым и правильно настроить
          makeEditable(targetElement);
        } else {
          alert('Нет доступных областей для редактирования.');
          openMenu = null;
          return;
        }
      }
    }
    
      targetElement.focus();
      document.execCommand('selectAll', false, null);
    openMenu = null;
  }

  // Функции меню "Инструменты"
  function findAndReplace() {
    // Найти текущий активный редактируемый элемент или текущий сфокусированный
    let targetElement = currentEditable;
    
    // Если currentEditable не установлен или не правильно сфокусирован, попытаться найти текущий сфокусированный элемент
    if (!targetElement || targetElement.contentEditable !== 'true') {
      // Проверить, есть ли текущий сфокусированный элемент, который соответствует нашему селектору
      const focusedElement = document.activeElement;
      if (focusedElement && focusedElement.matches && focusedElement.matches(targetSelector)) {
        targetElement = focusedElement;
        // Сделать его текущим редактируемым и правильно настроить
        makeEditable(targetElement);
      } else {
        // Если ни один сфокусированный элемент не соответствует, попытаться найти любой редактируемый элемент
        const editableElements = document.querySelectorAll(targetSelector);
        if (editableElements.length > 0) {
          targetElement = editableElements[0];
          
          // Сделать его текущим редактируемым и правильно настроить
          makeEditable(targetElement);
        } else {
          alert('Нет доступных областей для редактирования.');
          openMenu = null;
          return;
        }
      }
    }
    
      const searchText = prompt('Найти:', '');
      if (searchText) {
        const replaceText = prompt('Заменить на:', '');
        if (replaceText !== null) {
        const content = targetElement.innerHTML;
          const newContent = content.replace(new RegExp(searchText, 'g'), replaceText);
        targetElement.innerHTML = newContent;
      }
    }
    openMenu = null;
  }

  function spellCheck() {
    // Найти текущий активный редактируемый элемент или текущий сфокусированный
    let targetElement = currentEditable;
    
    // Если currentEditable не установлен или не правильно сфокусирован, попытаться найти текущий сфокусированный элемент
    if (!targetElement || targetElement.contentEditable !== 'true') {
      // Проверить, есть ли текущий сфокусированный элемент, который соответствует нашему селектору
      const focusedElement = document.activeElement;
      if (focusedElement && focusedElement.matches && focusedElement.matches(targetSelector)) {
        targetElement = focusedElement;
        // Сделать его текущим редактируемым и правильно настроить
        makeEditable(targetElement);
      } else {
        // Если ни один сфокусированный элемент не соответствует, попытаться найти любой редактируемый элемент
        const editableElements = document.querySelectorAll(targetSelector);
        if (editableElements.length > 0) {
          targetElement = editableElements[0];
          
          // Сделать его текущим редактируемым и правильно настроить
          makeEditable(targetElement);
        } else {
          alert('Нет доступных областей для редактирования.');
          openMenu = null;
          return;
        }
      }
    }
    
    const textContent = targetElement.textContent;
      const commonErrors = {
        'привет': 'привет',
        'как дела': 'как дела',
      };
      
      let hasErrors = false;
      Object.keys(commonErrors).forEach(error => {
        if (textContent.toLowerCase().includes(error)) {
          hasErrors = true;
        }
      });
      
      if (hasErrors) {
        alert('Найдены возможные ошибки в тексте. Проверьте правописание.');
      } else {
        alert('Ошибок не найдено.');
    }
    openMenu = null;
  }

  // Функции пользовательских кнопок панели инструментов
  function insertHorizontalRule() {
    const targetElement = getCurrentEditable();
    if (targetElement) {
      targetElement.focus();
      document.execCommand('insertHTML', false, '<hr style="border: none; border-top: 1px solid #ccc; margin: 1em 0;">');
    }
  }

  function clearFormatting() {
    const targetElement = getCurrentEditable();
    if (targetElement) {
      targetElement.focus();
      document.execCommand('removeFormat', false, null);
    }
  }

  function resizeTableColumn() {
    const targetElement = getCurrentEditable();
    if (targetElement) {
      targetElement.focus();
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const tableCell = range.commonAncestorContainer.closest ? 
          range.commonAncestorContainer.closest('td, th') : 
          range.commonAncestorContainer.parentElement?.closest('td, th');
        
        if (tableCell) {
          const newWidth = prompt('Введите новую ширину столбца (например: 200px):', '200px');
          if (newWidth) {
            const table = tableCell.closest('table');
            const cellIndex = Array.from(tableCell.parentElement.children).indexOf(tableCell);
            const rows = table.querySelectorAll('tr');
            rows.forEach(row => {
              const cells = row.querySelectorAll('td, th');
              if (cells[cellIndex]) {
                cells[cellIndex].style.width = newWidth;
              }
            });
          }
        } else {
          alert('Ячейка таблицы не найдена. Поместите курсор в ячейку таблицы.');
        }
      }
    }
  }

  // Закрыть меню при клике вне его
  function handleClickOutside(event) {
    if (openMenu && !event.target.closest('.menu-item')) {
      openMenu = null;
    }
  }

  // Обработчик тройного клика для выделения всей строки
  function handleTripleClick(event) {
    if (event.detail === 3) { // Проверить, является ли это тройным кликом
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        selection.removeAllRanges();
      }
      const range = document.createRange();
      range.selectNodeContents(currentEditable);
      selection.addRange(range);
      event.preventDefault(); // Предотвратить стандартное поведение тройного клика (например, выделение слова)
    }
  }

  // Функция для обработки изменений выделения
  function handleSelectionChange(event) {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const startNode = range.startContainer;
      const endNode = range.endContainer;
      const startOffset = range.startOffset;
      const endOffset = range.endOffset;

      // Определить, свернуто ли выделение (только курсор) или нет
      const isCollapsed = range.collapsed;

      // Если выделение не свернуто, обновить последнее валидное выделение
      if (!isCollapsed) {
        lastValidSelection = {
          startNode: startNode,
          startOffset: startOffset,
          endNode: endNode,
          endOffset: endOffset
        };
      } else {
        // Если выделение свернуто, попытаться восстановить последнее валидное выделение
        if (lastValidSelection) {
          selection.removeAllRanges();
          const newRange = document.createRange();
          newRange.setStart(lastValidSelection.startNode, lastValidSelection.startOffset);
          newRange.setEnd(lastValidSelection.endNode, lastValidSelection.endOffset);
          selection.addRange(newRange);
        }
      }
    }
  }

  onMount(() => {
    editorReady = true;

    // Предоставить публичный API
    window.EditorAPI = {
      getCurrentEditable: getCurrentEditable,
      getActiveSelectors: () => activeSelectors,
      makeEditable: makeEditable,
      detachEditor: detachEditor,
      executeCommand: executeCommand,
      openImageDialog: openImageDialog,
      updateButtonStates: () => updateButtonStates(toolbarContainer, activeFormatting, activeSelectors),
      saveElementFormattingState: () => saveElementFormattingState(currentEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting),
      applyAlignmentFormatting: applyAlignmentFormatting,
      updateActiveFormatting: (command, value) => updateActiveFormatting(command, value, activeFormatting, activeSelectors, () => saveElementFormattingState(currentEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting)),
      testImageInsertion: () => {
        if (currentEditable) {
          const testImageHtml = `
            <div class="image-container" style="position: relative; display: inline-block; margin: 10px 0;">
              <button class="image-delete-btn" onclick="this.parentElement.remove()" style="
                position: absolute; 
                top: -8px; 
                right: -8px; 
                width: 20px; 
                height: 20px; 
                background: #ff4444; 
                color: white; 
                border: none; 
                border-radius: 50%; 
                cursor: pointer; 
                font-size: 12px; 
                font-weight: bold;
                z-index: 1000;
                display: flex;
                align-items: center;
                justify-content: center;
              ">×</button>
              <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2RkZCIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5UZXN0IEltYWdlPC90ZXh0Pgo8L3N2Zz4K" style="
                width: 200px; 
                height: 100px; 
                max-width: 100%; 
                display: block;
              " alt="Test Image">
            </div>
          `;
          currentEditable.insertAdjacentHTML('beforeend', testImageHtml);
          console.log('Test image inserted successfully');
        } else {
          console.error('No currentEditable for test image insertion');
        }
      },
      testSelectors: () => {
        const headerSelect = toolbarContainer?.querySelector('.format-header');
        const fontSelect = toolbarContainer?.querySelector('.format-font');
        const sizeSelect = toolbarContainer?.querySelector('.format-size');
        const lineHeightSelect = toolbarContainer?.querySelector('.format-lineheight');
        const alignSelect = toolbarContainer?.querySelector('.format-align');
        
      },
      testToolbarSelectorMechanism: () => {
        const editableElements = document.querySelectorAll('.editable');
        
        if (editableElements.length > 0) {
          const testElement = editableElements[0];
        }
      },
      forceActivateEditable: forceActivateEditable
    };
    
    // Добавить обработчик клика вне меню
    document.addEventListener('click', handleClickOutside);
    
    // Подключить кнопки панели инструментов с механизмом повторных попыток
    const connectToolbar = () => {
      if (toolbarContainer) {
        connectToolbarButtons()(toolbarContainer, executeCommand, resizeTableColumn);
        
        // КРИТИЧНО: Убедиться, что кнопки начинают в неактивном состоянии
        updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
        
        // Добавить небольшую задержку перед подключением селекторов, чтобы убедиться, что DOM готов
        setTimeout(() => {
          connectDropdownSelectors(
            toolbarContainer, 
            () => saveElementFormattingState(currentEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting),
            (command, value) => updateActiveFormatting(command, value, activeFormatting, activeSelectors, () => saveElementFormattingState(currentEditable, activeFormatting, activeSelectors, elementFormattingStates, lastUsedFormatting)),
            () => updateButtonStates(toolbarContainer, activeFormatting, activeSelectors),
            applyHeaderFormatting,
            applyFontFormatting,
            applySizeFormatting,
            applyLineHeightFormatting,
            applyAlignmentFormatting
          );
        }, 100);
        
        return true;
      } else {
        return false;
      }
    };

    // Попытаться подключить сразу
    if (!connectToolbar()) {
      // Если не найдено, повторить после короткой задержки
      setTimeout(() => {
        if (!connectToolbar()) {
          // Если все еще не найдено, повторить еще раз
          setTimeout(connectToolbar, 200);
        }
      }, 50);
    }
    
    // Функциональность автоматического подключения
    if (autoAttach) {
      document.addEventListener('click', (e) => {
        let el = e.target;
        let foundEditable = false;
        
        // Не отключать, если кликаем на элементы панели инструментов или меню
        if (el.closest && (el.closest('#custom-toolbar') || el.closest('.menu-bar') || el.closest('.dropdown'))) {
          
          // КРИТИЧНО: Сбросить состояния кнопок при клике на панель инструментов (но не на кнопки)
          // Это обеспечивает показ правильного состояния кнопок даже при клике на div панели инструментов
          if (currentEditable && toolbarContainer) {
            updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
          }
          
          return;
        }
        
        while (el && el !== document.body) {
          if (el.matches && el.matches(targetSelector)) {
            // Проверить, не является ли элемент защищенным шаблонным полем
            if (el.dataset.protected === 'true') {
              console.log('Clicked on protected template field');
              return;
            }
            
            // Переключаться только если это другой элемент
            if (currentEditable !== el) {
              makeEditable(el);
            }
            foundEditable = true;
            break;
          }
          el = el.parentNode;
        }
        
        // Отключать только если мы не кликнули ни на один редактируемый элемент
        if (!foundEditable && currentEditable) {
          detachEditor();
        }
      });
    }
  });

  onDestroy(() => {
    // Очистка
    detachEditor();
    document.removeEventListener('click', handleClickOutside);
    window.EditorAPI = undefined;
  });
</script>

<div class="editor-component">
  <div class="menu-bar">
    <button type="button" class="menu-item" on:click={() => toggleMenu('edit')} on:keydown={(e) => e.key === 'Enter' && toggleMenu('edit')} aria-haspopup="true" aria-expanded={openMenu === 'edit'}>Изменить
      {#if openMenu === 'edit'}
        <div class="dropdown" role="menu">
          <button type="button" class="dropdown-item" on:click={undo} on:keydown={(e) => e.key === 'Enter' && undo()} role="menuitem">Отменить</button>
          <button type="button" class="dropdown-item" on:click={redo} on:keydown={(e) => e.key === 'Enter' && redo()} role="menuitem">Вернуть</button>
          <button type="button" class="dropdown-item" on:click={selectAll} on:keydown={(e) => e.key === 'Enter' && selectAll()} role="menuitem">Выделить всё</button>
        </div>
      {/if}
    </button>

    <button type="button" class="menu-item" on:click={() => toggleMenu('table')} on:keydown={(e) => e.key === 'Enter' && toggleMenu('table')} aria-haspopup="true" aria-expanded={openMenu === 'table'}>Таблица
      {#if openMenu === 'table'}
        <div class="dropdown" role="menu">
          <button type="button" class="dropdown-item" on:click={insertTable} on:keydown={(e) => e.key === 'Enter' && insertTable()} role="menuitem">Вставить таблицу</button>
          <button type="button" class="dropdown-item" on:click={deleteTable} on:keydown={(e) => e.key === 'Enter' && deleteTable()} role="menuitem">Удалить таблицу</button>
        </div>
      {/if}
    </button>

    <button type="button" class="menu-item" on:click={() => toggleMenu('tools')} on:keydown={(e) => e.key === 'Enter' && toggleMenu('tools')} aria-haspopup="true" aria-expanded={openMenu === 'tools'}>Инструменты
      {#if openMenu === 'tools'}
        <div class="dropdown" role="menu">
          <button type="button" class="dropdown-item" on:click={findAndReplace} on:keydown={(e) => e.key === 'Enter' && findAndReplace()} role="menuitem">Найти и заменить</button>
          <button type="button" class="dropdown-item" on:click={spellCheck} on:keydown={(e) => e.key === 'Enter' && spellCheck()} role="menuitem">Проверка орфографии</button>
        </div>
      {/if}
    </button>
  </div>

  <div id="custom-toolbar" bind:this={toolbarContainer}>
    <!-- Первая строка: 4 основных выпадающих списка -->
    <div class="toolbar-row">
      <select class="format-header">
        <option value="p" selected>Параграф</option>
        <option value="3">Заголовок 3</option>
        <option value="2">Заголовок 2</option>
        <option value="1">Заголовок 1</option>
      </select>
      <select class="format-font">
        <option value="verdana" selected>Вердана</option>
        <option value="sans-serif">Без засечек</option>
        <option value="serif">С засечками</option>
        <option value="monospace">Моноширинный</option>
      </select>
      <select class="format-size">
        <option value="3" selected>10пт</option>
        <option value="small">Маленький</option>
        <option value="large">Большой</option>
        <option value="huge">Огромный</option>
      </select>
      <select class="format-lineheight">
          <option value="1" selected data-value="Межстроч.">Межстроч.</option>
          <option value="1" data-value="Одинарный">Одинарный</option>
          <option value="1.5" data-value="1.5">1.5</option>
          <option value="2" data-value="Двойной">Двойной</option>
      </select>
    </div>

    <!-- Вторая строка: все остальные кнопки форматирования -->
    <div class="toolbar-row">
      <button class="format-align" value="left" title="По левому краю">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#212121">
          <path d="M3 3h18v2H3V3zm0 4h14v2H3V7zm-2 4h18v2H3v-2zm2 4h14v2H3v-2zm-2 4h18v2H3v-2z"/>
        </svg>
      </button>
      <button class="format-align" value="center" title="По центру">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#212121">
          <path d="M3 3h18v2H3V3zm2 4h14v2H5V7zm-2 4h18v2H3v-2zm2 4h14v2H5v-2zm-2 4h18v2H3v-2z"/>
        </svg>
      </button>
      <button class="format-align" value="right" title="По правому краю">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#212121">
          <path d="M3 3h18v2H3V3zm4 4h14v2H7V7zm-4 4h18v2H3v-2zm4 4h14v2H7v-2zm-4 4h18v2H3v-2z"/>
        </svg>
      </button>

      <button class="format-list" value="bullet" title="Маркированный список"></button>
      <button class="format-list" value="ordered" title="Нумерованный список"></button>

      <button class="format-indent" value="-1" title="Уменьшить отступ"></button>
      <button class="format-indent" value="+1" title="Увеличить отступ"></button>

      <button class="format-script" value="sub" title="Подстрочный"></button>
      <button class="format-script" value="super" title="Надстрочный"></button>

      <button class="format-bold" title="Жирный"></button>
      <button class="format-italic" title="Курсив"></button>
      <button class="format-underline" title="Подчеркнутый"></button>
      <button class="format-strike" title="Зачеркнутый"></button>

      <button class="format-hr" title="Вставить разделитель">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#212121">
          <path d="M7 3v5h2V5h6v3h2V3H7zm0 13v5h10v-5h-2v3H9v-3H7zm-4-5v2h18v-2H3z"/>
        </svg>
      </button>

      <button class="format-image" title="Вставить изображение"></button>

      <button class="format-delete-row" title="Очистить форматирование">
        <svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 0 24 24" fill="#B0B0B0">
          <path d="M3 6h18v2H3V6zm3 3h12l-1 12H7L6 9zm5-5h2v2h-2V4z"/>
        </svg>
      </button>

      <button class="format-resize-col" title="Изменить ширину столбца">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
          <path fill="#212121" d="M4 12l4-4v3h9v2H8v3l-4-4zm16 0l-4 4v-3H7v-2h9V8l4 4z"/>
        </svg>
      </button>

      <button class="format-clean" title="Очистить форматирование"></button>
    </div>

    <div class="editor-info">
      <div class="editor-svg">
        <svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 0 24 24" fill="white">
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
        </svg>
      </div>

      <div class="editor-info-text">
        <span class="info-icon">ℹ️</span>
        Для создания абзацев используйте Enter. Для переноса строк - Shift + Enter
      </div>
    </div>
  </div>
</div>

<!-- Компонент для обработки изображений -->
<ImageHandler 
  bind:this={imageHandler}
  on:insertImage={handleImageInsertion}
/>