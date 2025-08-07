<script>
  import { createEventDispatcher } from 'svelte';
  import { onMount } from 'svelte';
  
  const dispatch = createEventDispatcher();
  
  let fileInput;
  let imageDialog;
  let selectedFile = null;
  let imageWidth = 300;
  let imageHeight = 200;
  let maintainAspectRatio = true;
  let originalAspectRatio = 1;
  
  onMount(() => {
    if (imageDialog) {
      imageDialog.style.display = 'none';
    }
  });
  
  // Открыть диалог выбора изображения
  function openImageDialog() {
    if (imageDialog) {
      imageDialog.style.display = 'flex';
    }
  }
  
  // Закрыть диалог
  function closeImageDialog() {
    console.log('closeImageDialog called');
    if (imageDialog) {
      console.log('Hiding imageDialog');
      imageDialog.style.display = 'none';
    } else {
      console.log('imageDialog is null');
    }
    // Сбросить состояние
    selectedFile = null;
    imageWidth = 300;
    imageHeight = 200;
    maintainAspectRatio = true;
    originalAspectRatio = 1;
    
    // Сбросить file input чтобы можно было выбрать тот же файл снова
    if (fileInput) {
      fileInput.value = '';
    }
    console.log('Dialog state reset completed');
  }
  
  // Обработка выбора файла
  function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      selectedFile = file;
      
      // Создать предварительный просмотр и получить размеры
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          originalAspectRatio = img.width / img.height;
          imageWidth = img.width;
          imageHeight = img.height;
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }
  
  // Обработка изменения ширины с сохранением пропорций
  function handleWidthChange(event) {
    const newWidth = parseInt(event.target.value) || 1;
    imageWidth = newWidth;
    
    // Обновить высоту только если включено сохранение пропорций
    if (maintainAspectRatio && originalAspectRatio > 0) {
      imageHeight = Math.round(newWidth / originalAspectRatio);
    }
  }
  
  // Обработка изменения высоты с сохранением пропорций
  function handleHeightChange(event) {
    const newHeight = parseInt(event.target.value) || 1;
    imageHeight = newHeight;
    
    // Обновить ширину только если включено сохранение пропорций
    if (maintainAspectRatio && originalAspectRatio > 0) {
      imageWidth = Math.round(newHeight * originalAspectRatio);
    }
  }
  
  // Вставить изображение
  function insertImage() {
    if (selectedFile) {
      console.log('Inserting image:', selectedFile.name, 'Size:', imageWidth, 'x', imageHeight);
      
      const reader = new FileReader();
      reader.onload = function(e) {
        const imageData = e.target.result;
        console.log('Image data loaded, length:', imageData.length);
        
        const imageHtml = `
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
            <img src="${imageData}" style="
              width: ${imageWidth}px; 
              height: ${imageHeight}px; 
              max-width: 100%; 
              display: block;
            " alt="Вставленное изображение" onload="console.log('Image loaded successfully')" onerror="console.error('Image failed to load')">
          </div>
        `;
        
        console.log('Dispatching insertImage event with HTML length:', imageHtml.length);
        dispatch('insertImage', { html: imageHtml });
        
        // Закрыть диалог немедленно после отправки события
        console.log('Closing dialog after image insertion');
        closeImageDialog();
      };
      
      reader.onerror = function(error) {
        console.error('Error reading file:', error);
        alert('Ошибка при чтении файла изображения');
      };
      
      reader.readAsDataURL(selectedFile);
    } else {
      console.error('No file selected');
      alert('Файл не выбран');
    }
  }
  
  // Экспортировать функцию для внешнего вызова
  export function showImageDialog() {
    openImageDialog();
  }
</script>

<!-- Скрытый input для выбора файла -->
<input 
  bind:this={fileInput}
  type="file" 
  accept="image/*" 
  style="display: none;"
  on:change={handleFileSelect}
/>

<!-- Диалог вставки изображения -->
<div 
  bind:this={imageDialog}
  class="image-dialog"
  style="
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
  "
>
  <div class="image-dialog-content" style="
    background: white;
    padding: 24px;
    border-radius: 8px;
    min-width: 400px;
    max-width: 600px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  ">
    <h3 style="margin: 0 0 20px 0; color: #333;">Вставить изображение</h3>
    
    <!-- Выбор файла -->
    <div style="margin-bottom: 20px;">
      <button 
        type="button"
        on:click={() => fileInput.click()}
        style="
          padding: 10px 20px;
          background: #1976d2;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        "
      >
        Выбрать изображение
      </button>
      {#if selectedFile}
        <span style="margin-left: 10px; color: #666;">{selectedFile.name}</span>
      {/if}
    </div>
    
    {#if selectedFile}
      <!-- Предварительный просмотр -->
      <div style="margin-bottom: 20px; text-align: center;">
        <img 
          src={URL.createObjectURL(selectedFile)} 
          style="max-width: 200px; max-height: 150px; border: 1px solid #ddd;"
          alt="Предварительный просмотр"
        />
      </div>
      
      <!-- Настройки размера -->
      <div style="margin-bottom: 20px;">
        <h4 style="margin: 0 0 10px 0; color: #333;">Размер изображения</h4>
        
        <label style="display: flex; align-items: center; margin-bottom: 10px;">
          <input 
            type="checkbox" 
            bind:checked={maintainAspectRatio}
            style="margin-right: 8px;"
          />
          Сохранить пропорции
        </label>
        
        <div style="display: flex; gap: 15px; align-items: center;">
          <div>
            <label style="display: block; margin-bottom: 5px; color: #666; font-size: 12px;">
              Ширина (px)
            </label>
            <input 
              type="number" 
              value={imageWidth}
              on:input={handleWidthChange}
              min="1"
              style="
                width: 80px;
                padding: 5px;
                border: 1px solid #ddd;
                border-radius: 4px;
              "
            />
          </div>
          
          <div>
            <label style="display: block; margin-bottom: 5px; color: #666; font-size: 12px;">
              Высота (px)
            </label>
            <input 
              type="number" 
              value={imageHeight}
              on:input={handleHeightChange}
              min="1"
              style="
                width: 80px;
                padding: 5px;
                border: 1px solid #ddd;
                border-radius: 4px;
              "
            />
          </div>
        </div>
      </div>
    {/if}
    
    <!-- Кнопки действий -->
    <div style="display: flex; gap: 10px; justify-content: flex-end;">
      <button 
        type="button"
        on:click={closeImageDialog}
        style="
          padding: 8px 16px;
          background: #f5f5f5;
          color: #333;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
        "
      >
        Отмена
      </button>
      
      {#if selectedFile}
        <button 
          type="button"
          on:click={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Insert button clicked');
            insertImage();
          }}
          style="
            padding: 8px 16px;
            background: #1976d2;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
          "
        >
          Вставить
        </button>
      {/if}
    </div>
  </div>
</div>

<style>
  .image-dialog {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  
  .image-dialog-content input[type="number"]:focus {
    outline: none;
    border-color: #1976d2;
  }
  
  .image-dialog-content button:hover {
    opacity: 0.9;
  }
</style> 