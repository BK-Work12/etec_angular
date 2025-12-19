# Migration Guide - Angular Project Restructuring

## What Changed?

Your Angular project has been restructured to follow best practices and industry standards.

## File Movements

### Guards
- `auth.guard.ts` → `core/guards/auth.guard.ts`

### Pages (Feature Components)
All page components moved to `pages/` directory:
- `login/*` → `pages/auth/login/`
- `evaluation-operations/*` → `pages/evaluation-operations/`
- `school-evaluations-results/*` → `pages/school-evaluations-results/`
- `distributions/*` → `pages/distributions/`
- `self-evaluating-process.component.*` → `pages/self-evaluating-process/`
- `external-evaluating-process.component.*` → `pages/external-evaluating-process/`
- `school-evaluation-results.component.*` → `pages/school-evaluation-results/`
- `domains-standards-indicators.component.*` → `pages/domains-standards-indicators/`
- `statistical-data.component.*` → `pages/statistical-data/`

### Shared Components
Reusable components moved to `shared/components/`:
- `donut-chart.component.ts` → `shared/components/donut-chart.component.ts`
- `map.component.ts` → `shared/components/map.component.ts`

## Import Updates

All imports in `app.routes.ts` have been updated:

### Before:
```typescript
import { AuthGuard } from './auth.guard';
import { LoginComponent } from './login/login.component';
import { EvaluationOperationsComponent } from './evaluation-operations/evaluation-operations.component';
```

### After:
```typescript
import { AuthGuard } from './core/guards';
import { LoginComponent } from './pages/auth/login/login.component';
import { EvaluationOperationsComponent } from './pages/evaluation-operations/evaluation-operations.component';
```

## New Additions

### Environment Files
Created standard Angular environment configuration:
- `src/environments/environment.ts` - Development configuration
- `src/environments/environment.prod.ts` - Production configuration

### Barrel Exports (Index Files)
Added `index.ts` files for cleaner imports:
- `core/guards/index.ts`
- `core/index.ts`
- `shared/components/index.ts`
- `pages/index.ts`

### Assets Structure
Organized assets folder:
- `assets/images/` - Image files
- `assets/icons/` - Icon files  
- `assets/i18n/` - Translation files
- `assets/styles/` - Global styles

## Recommended Next Steps

1. **Create API Services**
   - Add HTTP services to `core/api/services/`
   - Create interfaces/DTOs in `core/api/models/`

2. **Add HTTP Interceptors**
   - Create auth interceptor in `core/interceptors/`
   - Create error handling interceptor

3. **Extract Shared Components**
   - Identify reusable UI elements
   - Move them to `shared/components/`
   - Create proper component APIs with @Input/@Output

4. **Create Layouts**
   - Create main layout component in `layouts/main-layout/`
   - Create auth layout in `layouts/auth-layout/`
   - Implement layout routing

5. **Add Utilities**
   - Create helper functions in `core/utilities/`
   - Add constants in `core/constants/`
   - Create enums in `core/enums/`

6. **Implement Lazy Loading**
   - Convert page modules to lazy-loaded routes
   - Improve initial load performance

7. **Type Safety**
   - Create TypeScript interfaces for all data models
   - Use strict type checking

8. **Testing**
   - Update test file paths
   - Ensure all tests still pass

## Verification

Run these commands to verify everything works:

```bash
# Install dependencies (if needed)
npm install

# Build the project
npm run build

# Run the development server
npm start

# Run tests
npm test
```

## Rolling Back

If you need to revert changes, your original structure is preserved in:
- `src_backup_20250705140434/`

## Getting Help

Refer to:
- [STRUCTURE.md](./STRUCTURE.md) - Detailed structure documentation
- [Angular Style Guide](https://angular.io/guide/styleguide)
- [Angular Architecture Best Practices](https://angular.io/guide/architecture)
