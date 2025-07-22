<script>
  import { onMount, onDestroy } from 'svelte';
  import Quill from 'quill';
  import 'quill/dist/quill.snow.css';
  import '../../styles/editor/EditorComponent.css';

  let toolbarContainer;
  let quill;
  let quillContainer;
  let quillReady = false;
  let currentEditable = null;
  let openMenu = null;

  function toggleMenu(menu) {
    openMenu = openMenu === menu ? null : menu;
  }

  // Функции меню "Изменить"
  function undo() {
    if (quill) {
      quill.history.undo();
    }
    openMenu = null;
  }

  function redo() {
    if (quill) {
      quill.history.redo();
    }
    openMenu = null;
  }

  function selectAll() {
    if (quill) {
      quill.setSelection(0, quill.getLength());
    }
    openMenu = null;
  }

  // Функции меню "Таблица"
  function insertTable() {
    if (quill) {
      const rows = prompt('Введите количество строк:', '3');
      const cols = prompt('Введите количество столбцов:', '3');
      if (rows && cols) {
        // Создать таблицу с помощью дельта-формата Quill
        const range = quill.getSelection();
        const insertIndex = range ? range.index : quill.getLength() - 1;
        
        // Вставить новую строку
        quill.insertText(insertIndex, '\n', 'user');
        
        // Создать HTML таблицы
        let tableHTML = '<table style="border-collapse: collapse; width: 100%; margin: 10px 0; border: 1px solid #ccc;">';
        for (let i = 0; i < parseInt(rows); i++) {
          tableHTML += '<tr>';
          for (let j = 0; j < parseInt(cols); j++) {
            tableHTML += '<td style="border: 1px solid #ccc; padding: 8px; min-width: 50px; vertical-align: top;">&nbsp;</td>';
          }
          tableHTML += '</tr>';
        }
        tableHTML += '</table>';
        
        // Вставить таблицу через dangerouslyPasteHTML
        quill.clipboard.dangerouslyPasteHTML(insertIndex + 1, tableHTML, 'user');
        
        // Вставить еще одну новую строку после таблицы
        quill.insertText(insertIndex + 2, '\n', 'user');
        
        // Установить курсор после таблицы
        quill.setSelection(insertIndex + 3, 0, 'user');
        
        console.log('Table inserted at index:', insertIndex); // Отладочный лог
      }
    }
    openMenu = null;
  }

  function deleteTable() {
    if (quill) {
      const range = quill.getSelection();
      if (range) {
        // Найти и удалить таблицу по позиции курсора
        const [leaf] = quill.getLeaf(range.index);
        let domNode = leaf.domNode;
        
        // Обработка разных типов leaf-узлов
        if (leaf.domNode && typeof leaf.domNode.closest === 'function') {
          domNode = leaf.domNode;
        } else if (leaf.domNode && leaf.domNode.nodeType) {
          domNode = leaf.domNode;
        } else {
          domNode = leaf.domNode || leaf;
        }
        
        const table = domNode.closest ? domNode.closest('table') : null;
        if (table) {
          table.remove();
        } else {
          alert('Таблица не найдена. Поместите курсор в таблицу.');
        }
      }
    }
    openMenu = null;
  }

  // Функции меню "Инструменты"
  function findAndReplace() {
    if (quill) {
      const searchText = prompt('Найти:', '');
      if (searchText) {
        const replaceText = prompt('Заменить на:', '');
        if (replaceText !== null) {
          const text = quill.getText();
          const newText = text.replace(new RegExp(searchText, 'g'), replaceText);
          quill.setText(newText);
        }
      }
    }
    openMenu = null;
  }

  function spellCheck() {
    if (quill) {
      // Примитивная проверка орфографии — выделение частых ошибок
      const text = quill.getText();
      const commonErrors = {
        'привет': 'привет',
        'как дела': 'как дела',
        // Добавьте больше частых ошибок по необходимости
      };
      
      let hasErrors = false;
      Object.keys(commonErrors).forEach(error => {
        if (text.toLowerCase().includes(error)) {
          hasErrors = true;
        }
      });
      
      if (hasErrors) {
        alert('Найдены возможные ошибки в тексте. Проверьте правописание.');
      } else {
        alert('Ошибок не найдено.');
      }
    }
    openMenu = null;
  }

  // Функции пользовательских кнопок тулбара
  function insertHorizontalRule() {
    if (quill) {
      const range = quill.getSelection();
      if (range) {
        // Вставить горизонтальную линию
        quill.insertEmbed(range.index, 'hr', true, 'user');
        quill.setSelection(range.index + 1, 0);
      }
    }
  }

  function deleteTableRow() {
    console.log('Clear formatting button clicked!'); // Отладочный лог
    if (quill) {
      const range = quill.getSelection();
      if (range) {
        // Очистить форматирование выделенного текста
        quill.removeFormat(range.index, range.length, 'user');
        console.log('Formatting cleared successfully!'); // Отладочный лог
      } else {
        // Если нет выделения, очистить форматирование всего документа
        quill.removeFormat(0, quill.getLength(), 'user');
        console.log('All formatting cleared!'); // Отладочный лог
      }
    }
  }

  function resizeTableColumn() {
    if (quill) {
      const range = quill.getSelection();
      if (range) {
        // Получить DOM-узел по текущей позиции
        const [leaf] = quill.getLeaf(range.index);
        let domNode = leaf.domNode;
        
        // Обработка разных типов leaf-узлов
        if (leaf.domNode && typeof leaf.domNode.closest === 'function') {
          domNode = leaf.domNode;
        } else if (leaf.domNode && leaf.domNode.nodeType) {
          domNode = leaf.domNode;
        } else {
          // Попробовать получить DOM-узел из leaf
          domNode = leaf.domNode || leaf;
        }
        
        const tableCell = domNode.closest ? domNode.closest('td, th') : null;
        if (tableCell) {
          const newWidth = prompt('Введите новую ширину столбца (например: 200px):', '200px');
          if (newWidth) {
            // Найти все ячейки в том же столбце и изменить их ширину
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

  function attachQuillToElement(element) {
    if (!quillReady) return;
    if (!element) return;
    
    // Сохранить предыдущий контент и отсоединить от предыдущего элемента
    if (currentEditable && quill) {
      currentEditable.innerHTML = quill.root.innerHTML;
      // Удалить обработчики событий с предыдущего элемента
      quill.off('text-change');
      quill.off('selection-change');
    }
    
    // Очистить целевой элемент и переместить корень Quill
    element.innerHTML = '';
    element.appendChild(quill.root);
    
    // Установить плейсхолдер для этого элемента
    const placeholder = element.dataset.placeholder || '';
    quill.root.setAttribute('data-placeholder', placeholder);
    
    // Добавить обработчик text-change для восстановления плейсхолдера
    quill.on('text-change', () => {
      // Проверить, пустое ли содержимое (только <p><br></p> или подобное)
      const content = quill.getText().trim();
      if (content === '') {
        // Убедиться, что плейсхолдер виден при пустом содержимом
        quill.root.classList.add('ql-blank');
      } else {
        quill.root.classList.remove('ql-blank');
      }
    });
    
    // Использовать setTimeout, чтобы убедиться, что DOM обновлен перед фокусировкой
    setTimeout(() => {
      if (quill && quill.root && quill.root.parentNode === element) {
        quill.focus({ preventScroll: true });
      }
    }, 0);
    
    currentEditable = element;
  }

  function detachQuill() {
    if (currentEditable && quill) {
      // Сохранить содержимое
      currentEditable.innerHTML = quill.root.innerHTML;
      
      // Проверить, пустое ли содержимое, и восстановить плейсхолдер
      const content = quill.getText().trim();
      if (content === '') {
        // Добавить span с плейсхолдером, если содержимое пустое
        const placeholder = currentEditable.dataset.placeholder || '';
        if (placeholder) {
          currentEditable.innerHTML = `<span class="placeholder">${placeholder}</span>`;
        }
      }
      
      // Удалить обработчики событий
      quill.off('text-change');
      quill.off('selection-change');
      
      // Переместить Quill обратно в скрытый контейнер
      quillContainer.appendChild(quill.root);
      currentEditable = null;
    }
  }

const Parchment = Quill.import('parchment');

const LineHeightStyle = new Parchment.Attributor.Style('lineheight', 'line-height', {
  scope: Parchment.Scope.BLOCK,
  whitelist: ['1', '1.5', '2']
});

Quill.register(LineHeightStyle, true);

const Font = Quill.import('formats/font');
Font.whitelist = ['sans-serif', 'serif', 'monospace', 'verdana'];
Quill.register(Font, true);

// Создать пользовательскую горизонтальную линию
const BlockEmbed = Quill.import('blots/block/embed');
class HorizontalRule extends BlockEmbed {
  static create() {
    const node = super.create();
    node.innerHTML = '<hr style="border: none; border-top: 1px solid #ccc; margin: 1em 0;">';
    return node;
  }
}
HorizontalRule.blotName = 'hr';
HorizontalRule.tagName = 'div';
Quill.register(HorizontalRule);


onMount(() => {
  // Создать скрытый контейнер для Quill
  quillContainer = document.createElement('div');
  document.body.appendChild(quillContainer);
  quill = new Quill(quillContainer, {
    theme: 'snow',
    modules: { 
      toolbar: toolbarContainer,
      history: {
        delay: 2000,
        maxStack: 500,
        userOnly: true
      }
    },
    placeholder: ''
  });
  quillReady = true;
  quillContainer.style.display = 'none';

  // Добавить обработчик события для выбора межстрочного интервала
  setTimeout(() => {
    const lineHeightSelect = toolbarContainer.querySelector('.ql-lineheight');
    if (lineHeightSelect) {
      lineHeightSelect.addEventListener('change', (e) => {
        const value = e.target.value;
        if (quill) {
          const range = quill.getSelection();
          if (range) {
            if (value) {
              quill.format('lineheight', value);
            } else {
              quill.format('lineheight', false);
            }
          }
        }
      });
    }
  }, 100);

  window.attachQuillToElement = attachQuillToElement;
  
  // Добавить обработчик клика вне меню
  document.addEventListener('click', handleClickOutside);
  
  // Добавить обработчики событий для пользовательских кнопок тулбара
  setTimeout(() => {
    // Кнопка горизонтальной линии
    const hrBtn = toolbarContainer.querySelector('.ql-hr');
    if (hrBtn) {
      hrBtn.addEventListener('click', insertHorizontalRule);
    }

    // Кнопка удаления строки
    const deleteRowBtn = toolbarContainer.querySelector('.ql-delete-row');
    if (deleteRowBtn) {
      deleteRowBtn.addEventListener('click', deleteTableRow);
    }

    // Кнопка изменения ширины столбца
    const resizeColBtn = toolbarContainer.querySelector('.ql-resize-col');
    if (resizeColBtn) {
      resizeColBtn.addEventListener('click', resizeTableColumn);
    }
  }, 100);
  
  document.addEventListener('click', (e) => {
    let el = e.target;
    let foundEditable = false;
    
    while (el && el !== document.body) {
      if (el.classList && el.classList.contains('editable')) {
        attachQuillToElement(el);
        foundEditable = true;
        break;
      }
      el = el.parentNode;
    }
    
    // Если мы не кликнули по редактируемому элементу, отсоединить Quill
    if (!foundEditable && currentEditable) {
      detachQuill();
    }
  });
});

onDestroy(() => {
  window.attachQuillToElement = undefined;
  document.removeEventListener('click', handleClickOutside);
  if (quill && quill.root && quill.root.parentNode) {
    quill.root.parentNode.removeChild(quill.root);
  }
});


</script>

<div class="editor-component">
  <div class="menu-bar">
    <div class="menu-item" on:click={() => toggleMenu('edit')}>Изменить
      {#if openMenu === 'edit'}
        <div class="dropdown">
          <div on:click={undo}>Отменить</div>
          <div on:click={redo}>Вернуть</div>
          <div on:click={selectAll}>Выделить всё</div>
        </div>
      {/if}
    </div>

    <div class="menu-item" on:click={() => toggleMenu('table')}>Таблица
      {#if openMenu === 'table'}
        <div class="dropdown">
          <div on:click={insertTable}>Вставить таблицу</div>
          <div on:click={deleteTable}>Удалить таблицу</div>
        </div>
      {/if}
    </div>

    <div class="menu-item" on:click={() => toggleMenu('tools')}>Инструменты
      {#if openMenu === 'tools'}
        <div class="dropdown">
          <div on:click={findAndReplace}>Найти и заменить</div>
          <div on:click={spellCheck}>Проверка орфографии</div>
        </div>
      {/if}
    </div>
  </div>

  <div id="custom-toolbar" bind:this={toolbarContainer}>
    <!-- Первая строка: 4 основных выпадающих списка -->
    <div class="toolbar-row">
      <select class="ql-header">
        <option value="" selected>Параграф</option>
        <option value="3">Заголовок 3</option>
        <option value="2">Заголовок 2</option>
        <option value="1">Заголовок 1</option>
      </select>
      <select class="ql-font">
        <option value="verdana" selected>Вердана</option>
        <option value="sans-serif">Без засечек</option>
        <option value="serif">С засечками</option>
        <option value="monospace">Моноширинный</option>
      </select>
      <select class="ql-size">
        <option value="" selected>10пт</option>
        <option value="small">Маленький</option>
        <option value="large">Большой</option>
        <option value="huge">Огромный</option>
      </select>
      <select class="ql-lineheight">
          <option value="" selected data-value="Межстроч.">Межстроч.</option>
          <option value="1" data-value="Одинарный">Одинарный</option>
          <option value="1.5" data-value="1.5">1.5</option>
          <option value="2" data-value="Двойной">Двойной</option>
      </select>
    </div>

    <!-- Вторая строка: все остальные кнопки форматирования -->
    <div class="toolbar-row">
      <select class="ql-align">
        <option selected></option>
        <option value="center"></option>
        <option value="right"></option>
        <option value="justify"></option>
      </select>

      <button class="ql-list" value="bullet"></button>
      <button class="ql-list" value="ordered"></button>

      <button class="ql-indent" value="-1"></button>
      <button class="ql-indent" value="+1"></button>

      <button class="ql-script" value="sub"></button>
      <button class="ql-script" value="super"></button>

      <button class="ql-bold"></button>
      <button class="ql-italic"></button>
      <button class="ql-underline"></button>
      <button class="ql-strike"></button>

      <button class="ql-hr" title="Вставить разделитель">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#212121">
          <path d="M7 3v5h2V5h6v3h2V3H7zm0 13v5h10v-5h-2v3H9v-3H7zm-4-5v2h18v-2H3z"/>
        </svg>
      </button>

      <button class="ql-image"></button>

      <button class="ql-delete-row" title="Очистить форматирование">
        <svg xmlns="http://www.w3.org/2000/svg" height="24" width="24" viewBox="0 0 24 24" fill="#B0B0B0">
          <path d="M3 6h18v2H3V6zm3 3h12l-1 12H7L6 9zm5-5h2v2h-2V4z"/>
        </svg>
      </button>

      <button class="ql-resize-col" title="Изменить ширину столбца">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
          <path fill="#212121" d="M4 12l4-4v3h9v2H8v3l-4-4zm16 0l-4 4v-3H7v-2h9V8l4 4z"/>
        </svg>
      </button>

      <button class="ql-clean"></button>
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





