# Angular Project Structure

This project follows Angular best practices with a clear separation of concerns.

## Directory Structure

```
src/
├── app/
│   ├── core/                        # App-wide singleton services and logic
│   │   ├── api/
│   │   │   ├── services/            # HTTP services for API calls
│   │   │   └── models/              # TypeScript interfaces & DTOs
│   │   ├── interceptors/            # HTTP interceptors (auth, error handling)
│   │   ├── guards/                  # Route guards (AuthGuard, etc.)
│   │   ├── resolvers/               # Route data resolvers
│   │   ├── utilities/               # Helper functions and utilities
│   │   ├── constants/               # Application constants
│   │   └── enums/                   # TypeScript enums
│   │
│   ├── shared/                      # Reusable UI components and logic
│   │   ├── components/              # Shared components (buttons, modals, charts)
│   │   ├── directives/              # Custom directives
│   │   └── pipes/                   # Custom pipes
│   │
│   ├── layouts/                     # Page layout components
│   │   ├── main-layout/             # Main application layout
│   │   └── auth-layout/             # Authentication pages layout
│   │
│   ├── pages/                       # Feature modules and page components
│   │   ├── auth/
│   │   │   └── login/               # Login page
│   │   ├── evaluation-operations/   # Evaluation operations page
│   │   ├── school-evaluations-results/  # School evaluations results
│   │   ├── distributions/           # Distributions page
│   │   ├── self-evaluating-process/ # Self evaluation process
│   │   ├── external-evaluating-process/  # External evaluation process
│   │   ├── school-evaluation-results/    # School evaluation results
│   │   ├── domains-standards-indicators/ # Domains standards indicators
│   │   └── statistical-data/        # Statistical data page
│   │
│   ├── app.routes.ts                # Centralized routing configuration
│   ├── app.config.ts                # Application configuration
│   └── app.component.*              # Root component
│
├── assets/                          # Static assets
│   ├── images/                      # Image files
│   ├── icons/                       # Icon files
│   ├── i18n/                        # Internationalization JSON files
│   └── styles/                      # Global styles (SCSS/CSS)
│
└── environments/                    # Environment-specific configurations
    ├── environment.ts               # Development environment
    └── environment.prod.ts          # Production environment
```

## Module Organization

### Core Module
- **Purpose**: Contains singleton services, guards, interceptors, and app-wide utilities
- **Import**: Should only be imported once in the root component
- **Contents**: Services that should have a single instance throughout the app

### Shared Module
- **Purpose**: Contains reusable components, directives, and pipes
- **Import**: Can be imported by any feature module
- **Contents**: UI components used across multiple features

### Pages/Features
- **Purpose**: Contains feature-specific components and logic
- **Organization**: Each page has its own folder with all related files
- **Routing**: Configured in `app.routes.ts`

### Layouts
- **Purpose**: Contains layout wrapper components
- **Usage**: Different layouts for authenticated and non-authenticated pages

## Best Practices

1. **Barrel Exports**: Use `index.ts` files for cleaner imports
2. **Standalone Components**: All components use standalone: true
3. **Lazy Loading**: Consider lazy loading for large feature modules
4. **Type Safety**: Use TypeScript interfaces in `core/api/models/`
5. **Environment Variables**: Use environment files for configuration
6. **Naming Conventions**: Follow Angular style guide naming conventions

## File Naming Conventions

- Components: `*.component.ts`
- Services: `*.service.ts`
- Guards: `*.guard.ts`
- Interceptors: `*.interceptor.ts`
- Pipes: `*.pipe.ts`
- Directives: `*.directive.ts`
- Models/Interfaces: `*.model.ts` or `*.interface.ts`

## Import Examples

```typescript
// Import from core
import { AuthGuard } from './core/guards/auth.guard';

// Import from shared
import { DonutChartComponent } from './shared/components/donut-chart.component';

// Import from pages
import { LoginComponent } from './pages/auth/login/login.component';

// Import environment
import { environment } from '../environments/environment';
```

## Next Steps

1. Move API services to `core/api/services/`
2. Create TypeScript interfaces in `core/api/models/`
3. Add HTTP interceptors in `core/interceptors/`
4. Create layout components in `layouts/`
5. Add shared UI components to `shared/components/`
6. Implement lazy loading for feature modules
7. Add i18n translation files to `assets/i18n/`
