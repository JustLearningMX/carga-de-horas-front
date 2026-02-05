You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## Feature Architecture

### core resources (src/app/core/)
All core resources are located in the `src/app/core/` directory.
```
core/
   ├── api/           # General API services
   ├── auth/          #  Authentication services
   ├── guards/        #  Auth guard services
   ├── interceptors/  # Interceptor services
   ├── models/        # Models
   ├── types/         # Types and interfaces
   ├── services/      # 3rd party services
   └── etc...         # Other resources
```

### feature resources (src/app/features/)
All feature resources are located in the `src/app/features/` directory.
```
employees/
      ├── layout/          # Feature-specific layout with MUI Grid
      ├── pages/           # Individual pages for the feature
      ├── components/      # Feature components (use Compound Components pattern)
      ├── utils/           # Utility functions specific to this feature
      ├── services/        # API services specific to this feature
      ├── types/           # TypeScript types specific to this feature
      ├── classes/         # Classes specific to this feature
      └── etc...
```

### shared resources (src/app/shared/)
All shared resources are located in the `src/shared/` directory.
```
shared/                  # Shared resources folder
    ├── components/      # Reusable components across features
    ├── utils/           # Utility functions shared across features
    ├── services/        # API services and external integrations
    ├── error/           # Global error handling and boundaries
    ├── schemas/         # Yup validation schemas for forms
    └── etc...           # Other shared resources
```

## Critical Requirements

### 1. Styling Guidelines
- **NO** Bootstrap, Tailwind, or similar CSS frameworks
- **USE ONLY** PrimeNg v21, PrimeFlex, PrimeIcons
- **USE** primeng classes for custom styles
- Follow primeng Design principles
- Ensure responsive design using prime flex

### 2. Component Patterns
- **MANDATORY**: Implement **Compound Components pattern** for complex components
- Separate components logically for maximum reusability
- Use descriptive naming: PascalCase for components, camelCase for files/folders
- Keep components small and focused (Single Responsibility Principle)

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- - **ALWAYS** define proper types/interfaces for props, state, and API responses
- Use `interface` for object shapes, `type` for unions/intersections/aliases
- **AVOID** `any` - use `unknown` when type is truly unknown, then narrow it
- Define return types for functions explicitly
- Use generics for reusable components/hooks
- Leverage TypeScript's utility types (`Partial`, `Pick`, `Omit`, etc.)
- Enable strict mode in `tsconfig.json`

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.
- For

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorator
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.
- Do not write arrow functions in templates (they are not supported).

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection

---

## Notes

- This guideline is a living document and should be updated as the project evolves
- When in doubt, prioritize code readability and maintainability over cleverness
- Always consider the user experience first
- Performance optimization should be based on measurements, not assumptions
- Write code that your future self (and teammates) will thank you for
