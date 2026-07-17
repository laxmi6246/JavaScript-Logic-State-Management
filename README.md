# ZenTask | Premium Interactive To-Do List Application

ZenTask is a professional-grade, modern, and accessible client-side task management application built using pure **HTML5, CSS3, and Vanilla JavaScript (ES6+)**. The project is designed with a premium glassmorphic visual language, offering real-time stats, flexible sorting and filtering, keyword-based search highlighting, full keyboard navigation, and toast notifications.

It utilizes `window.localStorage` to persist all states (tasks, active theme preference, filters, and sort options) across page refreshes and browser sessions.

---

## 🌟 Key Features

### 1. Complete CRUD Functionality
- **Create**: Add tasks rapidly via form or keyboard `Enter`. Features validation for empty tasks, whitespace trimming, and duplicate prevention with helpful errors.
- **Read**: Dynamic rendering with checkbox completion, status badges, dates, and interactive controls.
- **Update**: Click edit to replace content inline. Supports saving via check button or `Ctrl+Enter` and cancelling via cancel button or `Escape`.
- **Delete**: Individual task removal protected by a custom, interactive HTML5 `<dialog>` confirmation modal.

### 2. Live Interactive Dashboard & Statistics
- Interactive dashboard tracking **Total Tasks**, **Pending Tasks**, and **Completed Tasks**.
- Stat items act as **Quick-Filters**: clicking them or navigating to them via keyboard (`tabindex="0"`) and pressing `Enter`/`Space` shifts the active filter automatically (All, Active, or Completed tasks).
- Dynamic computation of the **Completion Percentage** with a custom CSS-animated gradient progress bar.

### 3. Real-Time Search with Highlighting
- Instant filtering of tasks as you type.
- Matches are case-insensitive and highlighted dynamically inside the task titles.
- Showcases custom illustrations and custom empty-state messaging when no matches are found.

### 4. Advanced Filters & Sorting
- **Filters**: Tab controls for *All*, *Active*, and *Completed* views.
- **Sorting Options**: Sort results on the fly with options like *Newest First*, *Oldest First*, *Alphabetical (A-Z)*, *Alphabetical (Z-A)*, *Completed First*, and *Pending First*.

### 5. Custom Modals & Toasts
- Custom-made confirmation dialog modal built with native accessible HTML5 `<dialog>`.
- Interactive CSS-animated Slide-In Toast alerts for all lifecycle states (Add, Edit, Delete, Toggle Checkbox, Clear Completed, Theme Swapped).

### 6. Full Keyboard Accessibility & Shortcuts
- Focusable components with tailored high-contrast rings.
- **`Enter`**: Add task (when focused on input).
- **`ArrowUp` / `ArrowDown`**: Navigate through task cards in the list.
- **`Delete`**: Triggers delete confirmation modal for the highlighted/selected task.
- **`Escape`**: Cancels active editing session.
- **`Ctrl + Enter`**: Saves edited task title.
- **`Space` on task card**: Toggles completed status of the highlighted task.
- **`Enter` / `Space` on Stat cards**: Activates corresponding task filters.

### 7. Persistent Light & Dark Theme Toggle
- HSL custom color properties dynamically change colors with transitions.
- Stores selection in `localStorage` and falls back automatically to the browser's/OS prefers-color-scheme.

---

## 📂 Folder Structure

```text
JavaScript Logic & State Management/ (Project Root)
├── index.html          # Semantic page structure & accessible dialogs
├── style.css           # Glassmorphism design system & animation keyframes
├── script.js           # Pure JavaScript state, render, & keyboard controls
├── README.md           # Documentation (this file)
│
├── assets/             # Vector icons and project assets
│   ├── icons/
│   └── images/
│
└── screenshots/        # Visual recordings and preview captures of the app
```

---

## 🛠️ Technology Stack

- **Markup**: Semantic HTML5 (main, section, header, footer, dialog, kbd, label)
- **Styling**: Vanilla CSS3 (Custom properties/variables, Flexbox, Grid, keyframes, backdrop-filter)
- **Programming**: Vanilla JS (ES6+, Local Storage API, Event Delegation, DOM fragment batching, RegExp highlighting)
- **Resources**: Outfit Google Font, Font Awesome v6 icons

---

## 🚀 Installation & Usage

1. **Clone or Download** the folder to your local machine.
2. Locate the folder in your file system.
3. Open `index.html` directly in any modern web browser.
4. For the best development experience and full local storage functionality on all browsers, host locally using an HTTP server:
   ```bash
   # Using Node (npx)
   npx http-server ./

   # Using Python
   python -m http-server 8000
   ```
5. Navigate to the address provided (usually `http://localhost:8080` or `http://localhost:8000`).

---

## 🎨 Visual Design Choices

- **Glassmorphism**: Translucent card backdrops (`backdrop-filter: blur()`) with highly subtle inner borders (`rgba(255,255,255,0.08)`) create depth on top of a dynamic HSL gradient background.
- **Vibrant Gradients**: Custom linear gradients mapping purple-indigo to pink add energy to logo badges, action buttons, progress indicators, and empty state illustrations.
- **Micro-Animations**: Hover animations on theme togglers, checkbox ticks, action icons, and stat cards make the application feel tactile and responsive.
- **Typography**: The Google Font **Outfit** provides clean readability and elegant letter weights suitable for professional interfaces.

---

## 🔮 Future Improvements

1. **Categorization / Tags**: Group tasks by categories (Work, Personal, Urgent) with distinct HSL badge colors.
2. **Due Dates & Reminders**: Add date pickers with calendar sync and alert notices when due dates are close.
3. **Subtasks**: Nested checklists inside task cards to break down complex projects.
4. **Drag & Drop**: Implement HTML5 Drag and Drop API for custom ordering.

---

## 📄 License

This project is licensed under the MIT License.
