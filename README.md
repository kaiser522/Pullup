# Pull-Up Driver Profile Website

A premium, mobile-first web application for creating Pull-Up driver profiles with a consistent design system and 4pt grid layout.

## 🎨 Design System

### Color Palette (Client Requirements - DO NOT CHANGE)

```css
:root {
  --background: #FAFAFA;      /* Light gray background */
  --foreground: #fff;         /* White */
  --text-primary: #000000;    /* Black text */
  --text-muted: #666666;      /* Medium gray for secondary text */
  --primary: #431b96;         /* Deep purple - main brand color */
  --primary-light: #7B3AED;   /* Lighter purple */
  --border: #F8FAFC;          /* Very light gray borders */
}
```

**⚠️ IMPORTANT**: These colors are provided by the client and must NOT be modified.

### Typography Scale

The design system uses a comprehensive typography scale with optimized line heights and letter spacing:

```css
/* Typography Classes */
.display     /* 48px, weight 800 - Large hero text */
.title       /* 30px, weight 700 - Main headings */
.title2      /* 24px, weight 700 - Section headings */
.title3      /* 20px, weight 600 - Subsection headings */
.subtitle    /* 18px, weight 600 - Emphasized text */
.paragraph   /* 16px, weight 400 - Body text */
.text-small  /* 14px, weight 400 - Small text */
.text-xs     /* 12px, weight 400 - Extra small text */
```

### 4pt Grid System

All spacing follows a 4-point grid system for perfect alignment:

```css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
```

### Spacing Utilities

```css
.space-section   /* 64px top/bottom - Between major sections */
.space-component /* 32px top/bottom - Between components */
.space-element   /* 16px top/bottom - Between form elements */
.space-tight     /* 8px top/bottom - Tight spacing */
```

### Border Radius System

```css
--radius-sm: 0.375rem;   /* 6px */
--radius-md: 0.5rem;     /* 8px */
--radius-lg: 0.75rem;    /* 12px */
--radius-xl: 1rem;       /* 16px */
--radius-2xl: 1.5rem;    /* 24px */
--radius-full: 9999px;   /* Fully rounded */
```

### Shadow System

```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
```

## 🏗️ Component System

### Cards

```css
.card-premium   /* Premium card with shadow-lg, radius-xl, padding 32px */
.card-section   /* Section card with shadow-md, radius-lg, padding 24px */
```

### Container System

```css
.container-premium  /* Max-width 1200px, responsive padding */
```

### Form Components

#### TextInput
- **Height**: 48px (12 units on 4pt grid)
- **Padding**: 12px horizontal, 12px vertical
- **Border**: 1px solid gray-200
- **Focus**: Primary color border with ring
- **Placeholder**: Automatic truncation for long text

#### Dropdown
- **Height**: 48px (consistent with TextInput)
- **Custom arrow**: SVG-based dropdown indicator
- **Focus**: Primary color border with ring

#### Button
- **Height**: 48px (consistent with form elements)
- **Padding**: 24px horizontal, 16px vertical
- **Border Radius**: Full rounded
- **Animations**: Subtle scale on hover/active
- **Variants**: Primary (black) and Secondary (white with border)

#### PhoneInput
- **Height**: 48px (consistent with other inputs)
- **Country Picker**: Fixed width with proper spacing
- **Input Padding**: 80px left to prevent text overlap

## 📱 Layout Structure

### Main Layout
```jsx
<Header />
<main className="flex-1 overflow-auto">
  <div className="container-premium">
    {/* Page content */}
  </div>
</main>
<Footer />
```

### Form Layout
- **Grid System**: 2-column grid for related fields (firstName/lastName, hourlyRate/dailyRate)
- **Gap**: 12px between grid items (3 units on 4pt grid)
- **Vertical Spacing**: 24px between form sections

## 🎯 Key Design Principles

1. **4pt Grid System**: All spacing must align to 4px increments
2. **Consistent Heights**: All form elements are 48px tall
3. **Premium Feel**: Subtle shadows, smooth transitions, proper spacing
4. **Mobile-First**: Responsive design starting from mobile
5. **Accessibility**: Proper focus states, color contrast, semantic HTML

## 🔧 Development Guidelines

### Adding New Components

1. **Follow the 4pt grid**: Use spacing variables from the design system
2. **Maintain consistency**: Use existing typography classes and component patterns
3. **Preserve colors**: Never modify the client-provided color palette
4. **Test responsiveness**: Ensure components work on mobile and desktop
5. **Add animations**: Use subtle transitions (200ms) for interactive elements

### File Structure

```
src/
├── app/
│   ├── globals.css          # Design system and global styles
│   ├── layout.tsx           # Root layout with header/footer
│   ├── page.tsx             # Landing page
│   └── signup/
│       └── page.tsx         # Signup form page
├── components/
│   ├── landing/             # Landing page components
│   └── ui/
│       ├── form/            # Form components (TextInput, Dropdown)
│       ├── global/          # Global components (Button, Header, Footer)
│       └── landing/         # Landing-specific UI components
```

### CSS Architecture

- **CSS Custom Properties**: All design tokens are defined in `:root`
- **Utility Classes**: Typography and spacing utilities in globals.css
- **Component Styles**: Component-specific styles with Tailwind classes
- **Responsive Design**: Mobile-first approach with breakpoint utilities

## 🚀 Getting Started

1. **Install dependencies**: `npm install`
2. **Run development server**: `npm run dev`
3. **Build for production**: `npm run build`

## 📋 Component Checklist

When creating new components, ensure:

- [ ] Uses 4pt grid spacing
- [ ] Follows typography hierarchy
- [ ] Maintains 48px height for form elements
- [ ] Includes proper focus states
- [ ] Has smooth transitions (200ms)
- [ ] Is responsive (mobile-first)
- [ ] Uses design system colors only
- [ ] Follows naming conventions

## 🎨 Design System Benefits

- **Consistency**: All components follow the same spacing and typography rules
- **Maintainability**: Centralized design tokens make updates easy
- **Scalability**: New components can be built using existing patterns
- **Performance**: Optimized CSS with minimal redundancy
- **Accessibility**: Built-in focus states and proper contrast ratios

---

**Note**: This design system was created to provide a premium feel while maintaining the client's exact color requirements. All spacing and typography decisions are based on modern design principles and the 4pt grid system for optimal visual harmony.