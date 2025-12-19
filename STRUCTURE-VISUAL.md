# Visual Project Structure

## Complete Directory Tree

```
etec_angular/
│
├── src/
│   ├── app/
│   │   ├── core/                           # 🔐 App-wide singletons
│   │   │   ├── api/
│   │   │   │   ├── services/               # HTTP services
│   │   │   │   └── models/                 # TypeScript interfaces
│   │   │   ├── guards/                     # ✅ Route guards
│   │   │   │   ├── auth.guard.ts
│   │   │   │   └── index.ts
│   │   │   ├── interceptors/               # HTTP interceptors
│   │   │   ├── resolvers/                  # Route resolvers
│   │   │   ├── utilities/                  # Helper functions
│   │   │   ├── constants/                  # App constants
│   │   │   ├── enums/                      # TypeScript enums
│   │   │   └── index.ts                    # Barrel export
│   │   │
│   │   ├── shared/                         # 🎨 Reusable UI & logic
│   │   │   ├── components/                 # ✅ Shared components
│   │   │   │   ├── donut-chart.component.ts
│   │   │   │   ├── map.component.ts
│   │   │   │   └── index.ts
│   │   │   ├── directives/                 # Custom directives
│   │   │   └── pipes/                      # Custom pipes
│   │   │
│   │   ├── layouts/                        # 📐 Page layouts
│   │   │   ├── main-layout/                # Main app layout
│   │   │   └── auth-layout/                # Auth pages layout
│   │   │
│   │   ├── pages/                          # 📄 Feature pages
│   │   │   ├── auth/
│   │   │   │   └── login/                  # ✅ Login page
│   │   │   │       ├── login.component.ts
│   │   │   │       ├── login.component.html
│   │   │   │       └── login.component.css
│   │   │   │
│   │   │   ├── evaluation-operations/      # ✅ Evaluation operations
│   │   │   ├── school-evaluations-results/ # ✅ School evaluations
│   │   │   ├── distributions/              # ✅ Distributions
│   │   │   ├── self-evaluating-process/    # ✅ Self evaluation
│   │   │   ├── external-evaluating-process/# ✅ External evaluation
│   │   │   ├── school-evaluation-results/  # ✅ School results
│   │   │   ├── domains-standards-indicators/# ✅ Domains & standards
│   │   │   ├── statistical-data/           # ✅ Statistical data
│   │   │   └── index.ts
│   │   │
│   │   ├── app.component.ts                # Root component
│   │   ├── app.component.html
│   │   ├── app.component.css
│   │   ├── app.config.ts                   # App configuration
│   │   └── app.routes.ts                   # ✅ Routing configuration
│   │
│   ├── assets/                             # 📦 Static assets
│   │   ├── images/                         # Image files
│   │   ├── icons/                          # Icon files
│   │   ├── i18n/                           # Translation files (JSON)
│   │   └── styles/                         # Global styles
│   │
│   ├── environments/                       # ⚙️ Environment configs
│   │   ├── environment.ts                  # ✅ Development
│   │   └── environment.prod.ts             # ✅ Production
│   │
│   ├── index.html                          # Main HTML file
│   ├── main.ts                             # Application entry point
│   └── styles.css                          # Global styles
│
├── angular.json                            # Angular CLI config
├── package.json                            # Dependencies
├── tsconfig.json                           # TypeScript config
├── README.md                               # Project README
├── STRUCTURE.md                            # ✅ Structure documentation
├── MIGRATION.md                            # ✅ Migration guide
└── QUICK-REFERENCE.md                      # ✅ Quick reference

Legend:
✅ = File/folder exists and is properly configured
🔐 = Core/singleton services
🎨 = Reusable components
📐 = Layout components
📄 = Feature pages
📦 = Static assets
⚙️ = Configuration
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Request                         │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      app.routes.ts                           │
│                    (Route Configuration)                     │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                     core/guards/                             │
│                   (AuthGuard, etc.)                          │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    layouts/                                  │
│              (main-layout, auth-layout)                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      pages/                                  │
│               (Feature Components)                           │
└─────────────────────────┬───────────────────────────────────┘
                          │
          ┌───────────────┴───────────────┐
          │                               │
          ▼                               ▼
┌──────────────────────┐        ┌──────────────────────┐
│  shared/components/  │        │  core/api/services/  │
│  (UI Components)     │        │  (HTTP Services)     │
└──────────────────────┘        └──────────────────────┘
          │                               │
          │                               ▼
          │                     ┌──────────────────────┐
          │                     │ core/interceptors/   │
          │                     │ (HTTP Interceptors)  │
          │                     └──────────────────────┘
          │                               │
          └───────────────┬───────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                       Backend API                            │
└─────────────────────────────────────────────────────────────┘
```

## Module Responsibilities

### 🔐 Core Module
- **Guards**: Protect routes (authentication, authorization)
- **Services**: HTTP calls, state management
- **Interceptors**: Transform HTTP requests/responses
- **Models**: TypeScript interfaces and DTOs
- **Utilities**: Pure helper functions
- **Constants**: App-wide constants
- **Enums**: Type-safe enumerations

### 🎨 Shared Module
- **Components**: Reusable UI elements (buttons, modals, charts)
- **Directives**: Custom DOM behaviors
- **Pipes**: Data transformation for templates

### 📐 Layouts Module
- **Layout Components**: Page structure wrappers
- **Navigation**: Headers, sidebars, footers
- **Different layouts for different sections**

### 📄 Pages Module
- **Feature Components**: Business logic and UI
- **Page-specific services**: Feature-specific logic
- **Routing**: Feature routing configuration

## Import Flow

```
┌─────────────┐
│   pages/    │ ─────imports─────┐
└─────────────┘                  │
                                 ▼
┌─────────────┐          ┌─────────────┐
│  layouts/   │ ────────▶│   shared/   │
└─────────────┘          └─────────────┘
       │                        │
       │                        │
       └────────imports──────┐  │
                             │  │
                             ▼  ▼
                      ┌─────────────┐
                      │    core/    │
                      └─────────────┘
                             │
                             │
                             ▼
                      ┌─────────────┐
                      │ environments│
                      └─────────────┘

Rule: Lower modules should NEVER import from higher modules
```

## File Organization Pattern

Each feature follows this pattern:

```
feature-name/
├── feature-name.component.ts       # Component logic
├── feature-name.component.html     # Template
├── feature-name.component.css      # Styles
├── feature-name.component.spec.ts  # Unit tests
├── feature-name.service.ts         # Feature service (if needed)
├── feature-name.model.ts           # Feature models (if needed)
└── index.ts                        # Barrel export
```

## Current vs New Structure

### ❌ Before (Flat Structure)
```
app/
├── login.component.ts
├── auth.guard.ts
├── donut-chart.component.ts
├── evaluation-operations.component.ts
└── ... (all files in one folder)
```

### ✅ After (Organized Structure)
```
app/
├── core/guards/auth.guard.ts
├── shared/components/donut-chart.component.ts
├── pages/auth/login/login.component.ts
├── pages/evaluation-operations/...
└── ... (organized by purpose)
```

## Benefits of New Structure

1. **Scalability**: Easy to add new features
2. **Maintainability**: Files organized by purpose
3. **Reusability**: Shared components easily accessible
4. **Team Collaboration**: Clear ownership boundaries
5. **Performance**: Enables lazy loading
6. **Testing**: Easier to test isolated modules
7. **Best Practices**: Follows Angular style guide
