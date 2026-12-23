---
title: ng-blur
description: >
  Handler for blur event
---

### Description

The `ng-blur` directive allows you to specify custom behavior when an element
loses focus.

### Parameters

---

#### `ng-blur`

- **Type:** [Expression](../../../typedoc/types/Expression.html)
- **Description:** Expression to evaluate upon
  [blur](https://developer.mozilla.org/en-US/docs/Web/API/Element/blur_event)
  event.
  [FocusEvent](https://developer.mozilla.org/en-US/docs/Web/API/FocusEvent)
  object is available as `$event`.
- **Example:**

  ```html
  <div ng-blur="$ctrl.handleBlur($event)"></div>
  ```

---

#### Demo

[Source](/examples/ng-blur/ng-blur.html)

[Live demo](/examples/ng-blur/ng-blur.html)

---
