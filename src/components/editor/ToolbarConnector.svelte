<svelte:options accessors={true} />

<script context="module">
  // Экспортировать функции подключения панели инструментов с точно такой же логикой
  export function connectToolbarButtons() {
    // Эти функции должны обращаться к toolbarContainer, executeCommand, resizeTableColumn из области видимости компонента
    // Нам нужно передать их как параметры или обращаться к ним по-другому
    return function(toolbarContainer, executeCommand, resizeTableColumn) {
      if (!toolbarContainer) {
        return;
      }

      // Сначала удалить существующие слушатели событий, чтобы предотвратить дублирование
      const buttons = toolbarContainer.querySelectorAll('button');
      console.log('Found buttons before cloning:', buttons.length);
      buttons.forEach((btn, index) => {
        console.log(`Button ${index}:`, btn.className, btn.value, btn.innerHTML.substring(0, 50));
        btn.replaceWith(btn.cloneNode(true));
      });

      // КРИТИЧНО: Добавить небольшую задержку, чтобы убедиться, что DOM обновлен после клонирования
      setTimeout(() => {
        console.log('After cloning, checking for alignment buttons...');
        const allButtons = toolbarContainer.querySelectorAll('button');
        console.log('Total buttons after cloning:', allButtons.length);
        allButtons.forEach((btn, index) => {
          if (btn.classList.contains('format-align')) {
            console.log(`Alignment button ${index}:`, btn.value, btn.innerHTML.substring(0, 50));
          }
        });
        // Кнопка жирного шрифта
        const boldBtn = toolbarContainer.querySelector('.format-bold');
        if (boldBtn) {
          boldBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('bold');
          });
        }

        // Кнопка курсива
        const italicBtn = toolbarContainer.querySelector('.format-italic');
        if (italicBtn) {
          italicBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('italic');
          });
        }

        // Кнопка подчеркивания
        const underlineBtn = toolbarContainer.querySelector('.format-underline');
        if (underlineBtn) {
          underlineBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('underline');
          });
        }

        // Кнопка зачеркивания
        const strikeBtn = toolbarContainer.querySelector('.format-strike');
        if (strikeBtn) {
          strikeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('strikethrough');
          });
        }

        // Кнопки списков
        const bulletListBtn = toolbarContainer.querySelector('.format-list[value="bullet"]');
        if (bulletListBtn) {
          bulletListBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Получить текущее выделение перед применением форматирования списка
            const selection = window.getSelection();
            let originalRange = null;
            
            if (selection.rangeCount > 0) {
              // Сохранить текущую позицию курсора
              originalRange = selection.getRangeAt(0).cloneRange();
            }
            
            const result = executeCommand('insertUnorderedList');
            
            // Восстановить позицию курсора после форматирования списка
            if (originalRange) {
              selection.removeAllRanges();
              selection.addRange(originalRange);
            }
          });
        }

        const orderedListBtn = toolbarContainer.querySelector('.format-list[value="ordered"]');
        if (orderedListBtn) {
          orderedListBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Получить текущее выделение перед применением форматирования списка
            const selection = window.getSelection();
            let originalRange = null;
            
            if (selection.rangeCount > 0) {
              // Сохранить текущую позицию курсора
              originalRange = selection.getRangeAt(0).cloneRange();
            }
            
            const result = executeCommand('insertOrderedList');
            
            // Восстановить позицию курсора после форматирования списка
            if (originalRange) {
              selection.removeAllRanges();
              selection.addRange(originalRange);
            }
          });
        }

        // Кнопки отступа
        const indentBtn = toolbarContainer.querySelector('.format-indent[value="+1"]');
        if (indentBtn) {
          indentBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('indent');
          });
        }

        const outdentBtn = toolbarContainer.querySelector('.format-indent[value="-1"]');
        if (outdentBtn) {
          outdentBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('outdent');
          });
        }

        // Кнопки индексов
        const subscriptBtn = toolbarContainer.querySelector('.format-script[value="sub"]');
        if (subscriptBtn) {
          subscriptBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('subscript');
          });
        }

        const superscriptBtn = toolbarContainer.querySelector('.format-script[value="super"]');
        if (superscriptBtn) {
          superscriptBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('superscript');
          });
        }

        // Кнопка изображения
        const imageBtn = toolbarContainer.querySelector('.format-image');
        if (imageBtn) {
          imageBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Проверить, есть ли активный редактируемый элемент
            let currentEditable = window.EditorAPI?.getCurrentEditable();
            if (!currentEditable) {
              console.log('No currentEditable found, trying to force activate one');
              // Попытаться автоматически активировать первый доступный редактируемый элемент
              currentEditable = window.EditorAPI?.forceActivateEditable();
              if (!currentEditable) {
                alert('Пожалуйста, сначала кликните на область для редактирования');
                return;
              }
            }
            
            console.log('Image button clicked, currentEditable:', currentEditable);
            
            // Убедиться, что элемент действительно активен
            if (currentEditable && currentEditable.contentEditable !== 'true') {
              console.log('Making element editable before image insertion');
              window.EditorAPI?.makeEditable(currentEditable);
            }
            
            // Открыть диалог выбора изображения
            if (window.EditorAPI && window.EditorAPI.openImageDialog) {
              window.EditorAPI.openImageDialog();
            }
          });
        }

        // Кнопка очистки
        const cleanBtn = toolbarContainer.querySelector('.format-clean');
        if (cleanBtn) {
          cleanBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('removeFormat');
          });
        }

        // Кнопка выделения
        const highlightBtn = toolbarContainer.querySelector('.format-highlight');
        if (highlightBtn) {
          highlightBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('backColor', '#ffff00');
          });
        }

        // Кнопка горизонтальной линии
        const hrBtn = toolbarContainer.querySelector('.format-hr');
        if (hrBtn) {
          hrBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const result = executeCommand('insertHTML', '<hr style="border: none; border-top: 1px solid #ccc; margin: 1em 0;">');
          });
        }

        // Кнопка удаления строки
        const deleteRowBtn = toolbarContainer.querySelector('.format-delete-row');
        if (deleteRowBtn) {
          deleteRowBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Получить текущий редактируемый элемент и очистить его содержимое
            const currentEditable = window.EditorAPI?.getCurrentEditable();
            if (currentEditable) {
              // Очистить все содержимое
              currentEditable.innerHTML = '';
              
              // Сбросить все состояния форматирования
              const activeFormatting = {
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
              
              const activeSelectors = {
                header: 'p',
                font: 'verdana',
                size: '3',
                lineHeight: '1',
                alignment: 'left'
              };
              
              // Обновить состояния панели инструментов
              updateButtonStates(toolbarContainer, activeFormatting, activeSelectors);
              updateSelectorValues(toolbarContainer, activeSelectors);
              
              // Вернуть фокус к редактируемому элементу
              currentEditable.focus();
            }
          });
        }

        // Кнопка изменения размера столбца
        const resizeColBtn = toolbarContainer.querySelector('.format-resize-col');
        if (resizeColBtn) {
          resizeColBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            resizeTableColumn();
          });
        }

        // Кнопки выравнивания
        const alignLeftBtn = toolbarContainer.querySelector('.format-align[value="left"]');
        console.log('Found alignLeftBtn:', alignLeftBtn);
        if (alignLeftBtn) {
          alignLeftBtn.addEventListener('click', (e) => {
            console.log('Align left button clicked!');
            e.preventDefault();
            e.stopPropagation();
            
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
              activeSelectors.alignment = 'left';
            }
            
            // Сохранить обновленное состояние для текущего элемента
            if (window.EditorAPI?.saveElementFormattingState) {
              window.EditorAPI.saveElementFormattingState();
            }
            
            // Применить выравнивание
            const result = executeCommand('justifyLeft');
            
            // Применить форматирование немедленно к существующему содержимому
            if (window.EditorAPI?.applyAlignmentFormatting) {
              window.EditorAPI.applyAlignmentFormatting(currentEditable, 'left');
            }
            
            // Обновить отслеживание состояния форматирования
            if (window.EditorAPI?.updateActiveFormatting) {
              window.EditorAPI.updateActiveFormatting('justifyLeft', null);
            }
            
            // Обновить состояния кнопок
            if (window.EditorAPI?.updateButtonStates) {
              window.EditorAPI.updateButtonStates();
            }
          });
        }

        const alignCenterBtn = toolbarContainer.querySelector('.format-align[value="center"]');
        console.log('Found alignCenterBtn:', alignCenterBtn);
        if (alignCenterBtn) {
          alignCenterBtn.addEventListener('click', (e) => {
            console.log('Align center button clicked!');
            e.preventDefault();
            e.stopPropagation();
            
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
              activeSelectors.alignment = 'center';
            }
            
            // Сохранить обновленное состояние для текущего элемента
            if (window.EditorAPI?.saveElementFormattingState) {
              window.EditorAPI.saveElementFormattingState();
            }
            
            // Применить выравнивание
            const result = executeCommand('justifyCenter');
            
            // Применить форматирование немедленно к существующему содержимому
            if (window.EditorAPI?.applyAlignmentFormatting) {
              window.EditorAPI.applyAlignmentFormatting(currentEditable, 'center');
            }
            
            // Обновить отслеживание состояния форматирования
            if (window.EditorAPI?.updateActiveFormatting) {
              window.EditorAPI.updateActiveFormatting('justifyCenter', null);
            }
            
            // Обновить состояния кнопок
            if (window.EditorAPI?.updateButtonStates) {
              window.EditorAPI.updateButtonStates();
            }
          });
        }

        const alignRightBtn = toolbarContainer.querySelector('.format-align[value="right"]');
        console.log('Found alignRightBtn:', alignRightBtn);
        if (alignRightBtn) {
          alignRightBtn.addEventListener('click', (e) => {
            console.log('Align right button clicked!');
            e.preventDefault();
            e.stopPropagation();
            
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
              activeSelectors.alignment = 'right';
            }
            
            // Сохранить обновленное состояние для текущего элемента
            if (window.EditorAPI?.saveElementFormattingState) {
              window.EditorAPI.saveElementFormattingState();
            }
            
            // Применить выравнивание
            const result = executeCommand('justifyRight');
            
            // Применить форматирование немедленно к существующему содержимому
            if (window.EditorAPI?.applyAlignmentFormatting) {
              window.EditorAPI.applyAlignmentFormatting(currentEditable, 'right');
            }
            
            // Обновить отслеживание состояния форматирования
            if (window.EditorAPI?.updateActiveFormatting) {
              window.EditorAPI.updateActiveFormatting('justifyRight', null);
            }
            
            // Обновить состояния кнопок
            if (window.EditorAPI?.updateButtonStates) {
              window.EditorAPI.updateButtonStates();
            }
          });
        }
      }, 10); // Добавить небольшую задержку, чтобы убедиться, что DOM обновлен
    };
  }
</script>

<!-- Этот компонент ничего не отображает, он только для логики --> 