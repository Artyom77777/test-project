<svelte:options accessors={true} />

<script context="module">
  // Экспортировать функцию detectCurrentFormatting с точно такой же логикой
  export function detectCurrentFormatting(element, activeFormatting, activeSelectors, currentEditable) {
    // Сначала сбросить к значениям по умолчанию
    activeFormatting.bold = false;
    activeFormatting.italic = false;
    activeFormatting.underline = false;
    activeFormatting.strikethrough = false;
    
    activeSelectors.header = 'p';
    activeSelectors.font = 'verdana';
    activeSelectors.size = '3';
    activeSelectors.lineHeight = '1';
    activeSelectors.alignment = 'left';

    // Определить форматирование заголовка
    const headerElement = element.querySelector('h1, h2, h3');
    if (headerElement) {
      const tagName = headerElement.tagName.toLowerCase();
      activeSelectors.header = tagName.substring(1); // 'h1' -> '1'
    }

    // Извлечь семейство шрифтов
    if (element.style.fontFamily) {
      const fontFamily = element.style.fontFamily.toLowerCase();
      // Сопоставить конкретные шрифты обратно с общими значениями
      if (fontFamily.includes('verdana')) activeSelectors.font = 'verdana';
      else if (fontFamily.includes('arial') || fontFamily.includes('sans-serif')) activeSelectors.font = 'sans-serif';
      else if (fontFamily.includes('times') || fontFamily.includes('serif')) activeSelectors.font = 'serif';
      else if (fontFamily.includes('courier') || fontFamily.includes('monospace')) activeSelectors.font = 'monospace';
      else activeSelectors.font = 'verdana'; // по умолчанию
    } else {
      // Проверить вычисленный стиль
      const computedStyle = window.getComputedStyle(element);
      const fontFamily = computedStyle.fontFamily.toLowerCase();
      if (fontFamily.includes('verdana')) activeSelectors.font = 'verdana';
      else if (fontFamily.includes('arial') || fontFamily.includes('sans-serif')) activeSelectors.font = 'sans-serif';
      else if (fontFamily.includes('times') || fontFamily.includes('serif')) activeSelectors.font = 'serif';
      else if (fontFamily.includes('courier') || fontFamily.includes('monospace')) activeSelectors.font = 'monospace';
      else activeSelectors.font = 'verdana'; // по умолчанию
    }

    // Определить размер шрифта
    const sizeSpan = element.querySelector('span[style*="font-size"]');
    if (sizeSpan) {
      const fontSize = sizeSpan.style.fontSize;
      if (fontSize === '12px') activeSelectors.size = 'small';
      else if (fontSize === '18px') activeSelectors.size = 'large';
      else if (fontSize === '24px') activeSelectors.size = 'huge';
      else activeSelectors.size = '3';
    } else if (element.style.fontSize) {
      const fontSize = element.style.fontSize;
      if (fontSize === '12px') activeSelectors.size = 'small';
      else if (fontSize === '18px') activeSelectors.size = 'large';
      else if (fontSize === '24px') activeSelectors.size = 'huge';
      else activeSelectors.size = '3';
    }

    // Определить межстрочный интервал
    if (element.style.lineHeight) {
      const lineHeight = element.style.lineHeight;
      if (lineHeight === '1.5') activeSelectors.lineHeight = '1.5';
      else if (lineHeight === '2') activeSelectors.lineHeight = '2';
      else activeSelectors.lineHeight = '1';
    }

    // Определить выравнивание
    if (element.style.textAlign) {
      activeSelectors.alignment = element.style.textAlign;
    }

    // Улучшенное определение жирного шрифта
    const boldElements = element.querySelectorAll('b, strong');
    if (boldElements.length > 0) {
      activeFormatting.bold = true;
    } else {
      // Проверить встроенный стиль font-weight: bold
      const elementsWithBold = element.querySelectorAll('[style*="font-weight: bold"], [style*="font-weight:bold"], [style*="font-weight: 700"]');
      if (elementsWithBold.length > 0) {
        activeFormatting.bold = true;
      } else if (element.style.fontWeight && (element.style.fontWeight === 'bold' || element.style.fontWeight === '700')) {
        activeFormatting.bold = true;
      } else {
        // Проверить вычисленные стили как запасной вариант
        const computedStyle = window.getComputedStyle(element);
        if (computedStyle.fontWeight === 'bold' || computedStyle.fontWeight === '700') {
          activeFormatting.bold = true;
        } else {
          // Проверить, является ли этот элемент текущим редактируемым, и попытаться использовать queryCommandState
          if (element === currentEditable && document.queryCommandState) {
            try {
              // Сначала сфокусировать элемент, чтобы убедиться, что queryCommandState работает
              element.focus();
              const isBold = document.queryCommandState('bold');
              if (isBold) {
                activeFormatting.bold = true;
              }
            } catch (e) {
              // queryCommandState может не поддерживаться во всех браузерах
            }
          }
        }
      }
    }

    const italicElements = element.querySelectorAll('i, em');
    if (italicElements.length > 0) activeFormatting.italic = true;

    // Улучшенное определение подчеркивания
    const underlineElements = element.querySelectorAll('u');
    if (underlineElements.length > 0) {
      activeFormatting.underline = true;
    } else {
      // Проверить встроенный стиль text-decoration: underline
      const elementsWithUnderline = element.querySelectorAll('[style*="text-decoration: underline"], [style*="text-decoration:underline"]');
      if (elementsWithUnderline.length > 0) {
        activeFormatting.underline = true;
      } else if (element.style.textDecoration && element.style.textDecoration.includes('underline')) {
        activeFormatting.underline = true;
      } else {
        // Проверить вычисленные стили как запасной вариант
        const computedStyle = window.getComputedStyle(element);
        if (computedStyle.textDecoration.includes('underline')) {
          activeFormatting.underline = true;
        } else {
          // Финальный запасной вариант: проверить, сфокусирован ли элемент в данный момент и имеет ли состояние команды подчеркивания
          if (element === currentEditable && document.queryCommandState) {
            try {
              activeFormatting.underline = document.queryCommandState('underline');
            } catch (e) {
              // queryCommandState может не поддерживаться во всех браузерах
            }
          }
        }
      }
    }

    // Улучшенное определение зачеркивания
    const strikeElements = element.querySelectorAll('s, strike, del');
    if (strikeElements.length > 0) {
      activeFormatting.strikethrough = true;
    } else {
      // Проверить встроенный стиль text-decoration: line-through
      const elementsWithStrike = element.querySelectorAll('[style*="text-decoration: line-through"], [style*="text-decoration:line-through"]');
      if (elementsWithStrike.length > 0) {
        activeFormatting.strikethrough = true;
      } else if (element.style.textDecoration && element.style.textDecoration.includes('line-through')) {
        activeFormatting.strikethrough = true;
      } else {
        // Проверить вычисленные стили как запасной вариант
        const computedStyle = window.getComputedStyle(element);
        if (computedStyle.textDecoration.includes('line-through')) {
          activeFormatting.strikethrough = true;
        } else {
          // Финальный запасной вариант: проверить, сфокусирован ли элемент в данный момент и имеет ли состояние команды зачеркивания
          if (element === currentEditable && document.queryCommandState) {
            try {
              activeFormatting.strikethrough = document.queryCommandState('strikethrough');
            } catch (e) {
              // queryCommandState может не поддерживаться во всех браузерах
            }
          }
        }
      }
    }
  }
</script>

<!-- Этот компонент ничего не отображает, он только для логики --> 