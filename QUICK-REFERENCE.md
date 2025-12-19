# Quick Reference Guide

## Project Structure Overview

```
src/
├── app/
│   ├── core/          → Singletons (guards, services, interceptors)
│   ├── shared/        → Reusable UI (components, pipes, directives)
│   ├── layouts/       → Layout wrappers
│   ├── pages/         → Feature pages
│   └── app.routes.ts  → Main routing
│
├── assets/            → Static files
├── environments/      → Environment configs
```

## Quick Commands

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Generate new component in pages
ng generate component pages/new-feature

# Generate new service in core
ng generate service core/api/services/my-service

# Generate new guard in core
ng generate guard core/guards/my-guard
```

## Common Import Patterns

```typescript
// Guards
import { AuthGuard } from '@app/core/guards';

// Shared components
import { DonutChartComponent } from '@app/shared/components';

// Pages
import { LoginComponent } from '@app/pages/auth/login/login.component';

// Environment
import { environment } from '@environments/environment';
```

## Adding Path Aliases (Optional)

Update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@app/*": ["src/app/*"],
      "@core/*": ["src/app/core/*"],
      "@shared/*": ["src/app/shared/*"],
      "@pages/*": ["src/app/pages/*"],
      "@layouts/*": ["src/app/layouts/*"],
      "@environments/*": ["src/environments/*"],
      "@assets/*": ["src/assets/*"]
    }
  }
}
```

## Where to Put New Files?

| File Type | Location | Example |
|-----------|----------|---------|
| Route Guard | `core/guards/` | `admin.guard.ts` |
| HTTP Service | `core/api/services/` | `user.service.ts` |
| Data Model | `core/api/models/` | `user.model.ts` |
| HTTP Interceptor | `core/interceptors/` | `auth.interceptor.ts` |
| Helper Function | `core/utilities/` | `date-utils.ts` |
| Constants | `core/constants/` | `api-endpoints.ts` |
| Enum | `core/enums/` | `user-role.enum.ts` |
| Reusable Component | `shared/components/` | `button.component.ts` |
| Custom Directive | `shared/directives/` | `highlight.directive.ts` |
| Custom Pipe | `shared/pipes/` | `phone.pipe.ts` |
| Feature Page | `pages/{feature}/` | `pages/dashboard/` |
| Layout | `layouts/{name}/` | `layouts/admin-layout/` |

## Folder Naming Convention

- Use **kebab-case** for folder names: `user-management`
- Use **kebab-case** for file names: `user-profile.component.ts`
- Keep feature folders self-contained

## Component Structure Example

```
pages/user-profile/
├── user-profile.component.ts       # Component logic
├── user-profile.component.html     # Template
├── user-profile.component.css      # Styles
├── user-profile.component.spec.ts  # Tests
└── index.ts                        # Barrel export (optional)
```

## Lazy Loading Example

```typescript
// app.routes.ts
export const routes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => 
      import('./pages/dashboard/dashboard.component')
        .then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  }
];
```

## Best Practices Checklist

- ✅ Use standalone components
- ✅ Keep components small and focused
- ✅ Use TypeScript interfaces for data models
- ✅ Implement lazy loading for large features
- ✅ Use barrel exports (index.ts) for cleaner imports
- ✅ Follow Angular naming conventions
- ✅ Write unit tests for all components
- ✅ Use environment variables for configuration
- ✅ Implement proper error handling
- ✅ Use RxJS operators efficiently

## Useful Resources

- [Angular Style Guide](https://angular.io/guide/styleguide)
- [Angular Architecture](https://angular.io/guide/architecture)
- [RxJS Documentation](https://rxjs.dev/)
