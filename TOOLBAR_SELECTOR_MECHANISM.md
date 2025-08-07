# Toolbar Selector Mechanism

This document explains how the toolbar selector mechanism works in the editor component.

## Overview

The toolbar selector mechanism ensures that the toolbar selectors (font, size, color, etc.) always reflect the actual state of the currently active editable element. When switching between editable elements, the mechanism handles three different scenarios:

## Scenarios

### 1. Empty Editable Elements
**Behavior**: Inherit and apply the previously selected options from the last editable element.

**Implementation**:
- When an empty editable element is clicked, the system checks if there's no saved state for this element
- If empty, it applies the `lastUsedFormatting` (formatting from the previous element)
- The inherited formatting is immediately applied to the empty element

### 2. Non-empty Editable Elements with Existing Formatting
**Behavior**: Toolbar selectors reflect the options that were previously selected for this specific editable.

**Implementation**:
- The system checks if the element has a saved state in `elementFormattingStates`
- If found, it restores the exact formatting and selector states for this element
- If no saved state but formatting is detected, it tries to detect the current formatting

### 3. Non-empty Editable Elements without Formatting
**Behavior**: Toolbar selectors reset to their default state.

**Implementation**:
- If the element has content but no formatting and no saved state, it resets to defaults
- Default values: header='p', font='verdana', size='3', lineHeight='1', alignment='left'

## Key Functions

### `restoreElementFormattingState(element)`
Main function that handles the logic for all three scenarios.

### `hasToolbarFormatting(element)`
Detects if an element has formatting applied via toolbar selectors by checking:
- Inline styles (fontFamily, fontSize, lineHeight, textAlign)
- Header elements (h1, h2, h3)
- Formatting spans

### `isElementEmpty(element)`
Checks if an element is empty by looking for:
- Placeholder elements
- Empty text content
- Content that matches the placeholder

### `detectCurrentFormatting(element)`
Attempts to detect the current formatting from an element's actual state when no saved state exists.

### `saveElementFormattingState()`
Saves the current formatting state for the active element and updates `lastUsedFormatting`.

## State Management

### `elementFormattingStates`
Map that stores formatting state for each editable element:
```javascript
Map<HTMLElement, {
  formatting: { bold, italic, underline, strikethrough },
  selectors: { header, font, size, lineHeight, alignment }
}>
```

### `lastUsedFormatting`
Stores the last used formatting for inheritance:
```javascript
{
  formatting: { bold, italic, underline, strikethrough },
  selectors: { header, font, size, lineHeight, alignment }
}
```

## Testing

You can test the mechanism using the browser console:

```javascript
// Test the toolbar selector mechanism
window.EditorAPI.testToolbarSelectorMechanism();

// Test individual selectors
window.EditorAPI.testSelectors();
```

## Usage Example

1. Click on an empty editable element
2. Apply some formatting (e.g., bold, change font size)
3. Click on another empty editable element
4. The new element should inherit the formatting from step 2
5. Click on a non-empty element with existing formatting
6. The toolbar should reflect the formatting of that specific element
7. Click on a non-empty element without formatting
8. The toolbar should reset to default values

## Debugging

The system includes extensive console logging to help debug issues:
- Logs when restoring formatting state
- Logs the decision made for each scenario
- Logs the current state of formatting and selectors
- Logs when formatting is applied or detected 