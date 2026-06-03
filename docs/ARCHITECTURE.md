# CivicAI Professional Architecture

## 🏗️ Project Structure

```
civicai/
│
├── frontend/                           # React Vite Application
│   ├── src/
│   │   ├── App.tsx                     # Main app component
│   │   ├── main.tsx                    # Entry point
│   │   │
│   │   ├── components/                 # Reusable UI components
│   │   │   ├── Navbar.tsx
│   │   │   ├── ComplaintCard.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   └── skeletons/              # Skeleton loaders
│   │   │
│   │   ├── pages/                      # Route pages (one per route)
│   │   │   ├── Home.tsx
│   │   │   ├── Feed.tsx
│   │   │   ├── Report.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Signup.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── ComplaintDetails.tsx
│   │   │   ├── MapPage.tsx
│   │   │   └── Leaderboard.tsx
│   │   │
│   │   ├── layouts/                    # Layout wrappers
│   │   │   └── Layout.tsx
│   │   │
│   │   ├── hooks/                      # Custom React hooks
│   │   │   ├── useGeolocation.ts       # (new) Location hook
│   │   │   ├── useModal.ts             # (new) Modal management
│   │   │   └── useDebounce.ts          # (new) Debounce utility
│   │   │
│   │   ├── context/                    # Zustand stores (state)
│   │   │   ├── useAuthStore.ts
│   │   │   └── useComplaintStore.ts
│   │   │
│   │   ├── services/                   # API & backend integrations
│   │   │   ├── firebase.ts             # Firebase initialization
│   │   │   ├── user.ts                 # User profile helpers
│   │   │   ├── gemini.ts               # AI summarization
│   │   │   └── api.ts                  # (new) API client
│   │   │
│   │   ├── utils/                      # Utility functions
│   │   │   ├── cn.ts                   # Classname merger
│   │   │   ├── helpers.ts              # General helpers
│   │   │   └── constants.ts            # Local constants
│   │   │
│   │   ├── types/                      # TypeScript types
│   │   │   └── index.ts
│   │   │
│   │   ├── assets/                     # Images, fonts, etc.
│   │   │
│   │   ├── styles/                     # Global CSS
│   │   │   ├── App.css
│   │   │   └── index.css
│   │   │
│   │   └── index.css
│   │
│   ├── public/                         # Static assets
│   │
│   ├── package.json                    # Frontend dependencies
│   ├── tsconfig.json                   # TypeScript config with path aliases
│   ├── vite.config.ts                  # Vite configuration
│   ├── eslint.config.js                # ESLint rules
│   └── index.html
│
├── shared/                              # Shared across all packages
│   ├── types/
│   │   └── index.ts                    # Centralized type definitions
│   │
│   ├── constants/
│   │   └── index.ts                    # Constants (points, routes, etc.)
│   │
│   └── utils/
│       └── validators.ts               # (future) Shared validation
│
├── config/                              # Configuration files
│   └── .env.example                    # Environment template
│
├── docs/                                # Documentation
│   ├── ARCHITECTURE.md                 # This file
│   ├── SETUP.md                        # Setup instructions
│   ├── API.md                          # API documentation
│   └── CONTRIBUTING.md                 # Contribution guidelines
│
├── .env                                 # Environment variables (not in git)
├── .gitignore
└── README.md                            # Project overview
```

## 🎯 Design Decisions

### Directory Organization
- **Feature-based**: Pages organized by route, not function type
- **Services layer**: API/database operations separated from components
- **Shared utilities**: Reusable functions in `utils/`, not scattered in components
- **Path aliases**: Import from `@services`, `@components`, etc. instead of relative paths

### Naming Conventions
- **Components**: PascalCase, filename matches component name (e.g., `ComplaintCard.tsx`)
- **Hooks**: camelCase, prefixed with `use` (e.g., `useGeolocation.ts`)
- **Services**: lowercase, descriptive name (e.g., `firebase.ts`, `user.ts`)
- **Utils**: lowercase (e.g., `helpers.ts`, `validators.ts`)
- **Types**: exported interfaces/types, PascalCase (e.g., `User`, `Complaint`)

### State Management
- **Zustand stores**: Single store per domain (`useAuthStore`, `useComplaintStore`)
- **No Redux**: Too heavy for this use case
- **Store colocation**: Keep store near its consumers

## 📦 Frontend Dependencies
- **React 19**: UI framework
- **Vite**: Fast build tool
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first styling
- **Zustand**: Lightweight state management
- **Firebase**: Backend as a Service
- **React Router**: Client-side routing
- **Lucide React**: Icons
- **Framer Motion**: Animations
- **React Leaflet**: Maps
- **Date-fns**: Date utilities

## 🔄 Data Flow

### User Reporting Flow
```
Report.tsx (page) 
  → useAuthStore (get user) 
  → services/user.ts (increment points) 
  → services/firebase.ts (save complaint) 
  → useComplaintStore (update state) 
  → Feed.tsx (display)
```

### Authentication Flow
```
Login.tsx (page)
  → services/user.ts (create/get profile)
  → useAuthStore (update user state)
  → Navbar (display user info)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup

```bash
# Install dependencies
cd frontend
npm install

# Create .env file
cp ../../config/.env.example ../../.env

# Add your Firebase credentials to .env

# Start development server
npm run dev

# Build for production
npm run build
```

## 📝 Migration Status

### Completed ✅
- Created professional folder structure
- Set up path aliases in tsconfig.json and vite.config.ts
- Created shared types and constants
- Configured environment template

### In Progress 🔄
- Moving files from `src/` to `frontend/src/`
- Updating all import paths
- Testing routes and authentication

### Next Steps
- Complete file migration
- Extract custom hooks from pages
- Create API service layer
- Add backend structure (when ready)
- Write comprehensive docs

## 💡 Best Practices

### Imports
```typescript
// ✅ DO use path aliases
import { useAuthStore } from '@context/useAuthStore'
import { Button } from '@components/Button'
import { cn } from '@utils/cn'

// ❌ DON'T use relative paths
import { useAuthStore } from '../../../context/useAuthStore'
import { Button } from '../../../components/Button'
```

### Component Organization
```typescript
// ✅ Good structure
export default function MyComponent() {
  const [state, setState] = useState()
  const data = useMyData()
  const { handler } = useMyLogic()
  
  return <div>{/* JSX */}</div>
}

// ❌ Avoid logic outside component
// ❌ Avoid deeply nested components
```

### State Management
```typescript
// ✅ Use store actions
const { user, logout } = useAuthStore()

// ❌ Don't mutate state directly
// ❌ Don't create store per component
```

## 🔐 Security Notes
- Never commit `.env` with real credentials
- Firebase rules must be configured in Firebase Console
- Validate all user input on the backend
- Use HTTPS in production
- Implement rate limiting on sensitive endpoints

## 📚 Additional Resources
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
