# Migration Guide: Old Structure → Professional Architecture

## Overview
This guide explains how to migrate the project from a single monorepo structure to a professional full-stack architecture. The migration is **non-breaking** and can be done incrementally.

## Current State
- **Location**: All source code in `/src`
- **Structure**: Flat or lightly organized
- **Imports**: Using relative paths (`../../lib/`, `../store/`)

## Target State
- **Frontend**: `/frontend/src` with organized subdirectories
- **Shared**: `/shared` for types and constants
- **Config**: `/config` for environment templates
- **Docs**: `/docs` for documentation

## Migration Steps

### Phase 1: Set Up New Structure (✅ DONE)
- ✅ Create all new directories
- ✅ Create frontend config files (package.json, tsconfig.json, vite.config.ts)
- ✅ Create shared types and constants
- ✅ Create documentation
- ✅ Create path aliases for easy imports

### Phase 2: Move Files (🔄 NEXT)
All files need to be copied to their new locations:

#### Step 1: Copy Configuration Files
```
src/types/index.ts → frontend/src/types/index.ts (already shared)
```

#### Step 2: Move Core Application Files
```
src/App.tsx → frontend/src/App.tsx
src/main.tsx → frontend/src/main.tsx
src/App.css → frontend/src/styles/App.css
src/index.css → frontend/src/styles/index.css
```

#### Step 3: Move Components
```
src/components/* → frontend/src/components/
```

#### Step 4: Move Pages
```
src/pages/* → frontend/src/pages/
```

#### Step 5: Move State Management (store)
```
src/store/* → frontend/src/context/
```

#### Step 6: Move Services (lib)
```
src/lib/firebase.ts → frontend/src/services/firebase.ts
src/lib/gemini.ts → frontend/src/services/gemini.ts
src/lib/user.ts → frontend/src/services/user.ts
src/lib/utils.ts → frontend/src/utils/cn.ts
```

#### Step 7: Move Assets
```
src/assets/* → frontend/src/assets/
```

### Phase 3: Update Imports (🔄 NEXT)

#### Before (Old Paths):
```typescript
import { useAuthStore } from '../store/useAuthStore'
import { generateIssueSummary } from '../lib/gemini'
import type { User } from '../types'
import { cn } from '../lib/utils'
import Layout from '../components/Layout'
```

#### After (New Path Aliases):
```typescript
import { useAuthStore } from '@context/useAuthStore'
import { generateIssueSummary } from '@services/gemini'
import type { User } from '@types'
import { cn } from '@utils/cn'
import Layout from '@components/Layout'
```

#### Systematic Update (Optional - Use Global Find & Replace):
1. `../lib/` → `@services/`
2. `../store/` → `@context/`
3. `../types` → `@types`
4. `../lib/utils` → `@utils/cn`
5. `./components/Layout` → Place Layout in `layouts/` folder
6. `../components/` → `@components/`

### Phase 4: Update Root Config

Update `/package.json` scripts (if not already done):
```json
{
  "scripts": {
    "dev": "cd frontend && npm run dev",
    "build": "cd frontend && npm run build",
    "lint": "cd frontend && npm run lint",
    "preview": "cd frontend && npm run preview"
  }
}
```

### Phase 5: Test Everything

```bash
# Navigate to frontend
cd frontend

# Install dependencies (if not done)
npm install

# Test development server
npm run dev

# Check build succeeds
npm run build

# Check lint passes
npm run lint
```

### Phase 6: Clean Up (Verify First!)
Only after confirming everything works:
```bash
# Remove old src directory
rm -r src

# Remove old config files from root (if duplicate)
rm tsconfig.app.json
rm tsconfig.node.json
rm eslint.config.js
```

## Import Path Aliases Explained

Path aliases are configured in:
- `frontend/tsconfig.json` (for TypeScript)
- `frontend/vite.config.ts` (for Vite)

### Available Aliases
```
@/*             → src/
@components/*   → src/components/
@pages/*        → src/pages/
@layouts/*      → src/layouts/
@hooks/*        → src/hooks/
@context/*      → src/context/
@services/*     → src/services/
@utils/*        → src/utils/
@types/*        → src/types/
@assets/*       → src/assets/
```

### Example Imports
```typescript
// From anywhere in the app
import { Button } from '@components/Button'
import { useAuthStore } from '@context/useAuthStore'
import { db } from '@services/firebase'
import type { User } from '@types'
import { cn } from '@utils/cn'
```

## Troubleshooting

### Issue: "Cannot find module" errors
**Solution**: Check path aliases in both `tsconfig.json` and `vite.config.ts` are identical

### Issue: TypeScript not recognizing path aliases
**Solution**: Restart your IDE's TypeScript server (Cmd+Shift+P → "TypeScript: Restart TS Server" in VS Code)

### Issue: Vite not recognizing changes
**Solution**: Clear Vite cache and restart:
```bash
rm -rf node_modules/.vite
npm run dev
```

### Issue: Old imports still working (mixed old/new)
**Solution**: This is OK during migration, but complete the update for consistency

## Automated Migration Script (Optional)

Create a script to auto-update imports:

```bash
#!/bin/bash
# update-imports.sh

# Navigate to frontend/src
cd frontend/src

# Replace import patterns
find . -type f -name "*.tsx" -o -name "*.ts" | while read file; do
  sed -i "s|from '[./]*\.\./lib/|from '@services/|g" "$file"
  sed -i "s|from '[./]*\.\./store/|from '@context/|g" "$file"
  sed -i "s|from '[./]*\.\./types|from '@types|g" "$file"
  sed -i "s|from '[./]*\.\./components/|from '@components/|g" "$file"
done

echo "Imports updated!"
```

## Checklist

- [ ] All new directories created
- [ ] Configuration files in `frontend/` folder
- [ ] Shared types in `/shared/types/index.ts`
- [ ] Constants in `/shared/constants/index.ts`
- [ ] All source files copied to `frontend/src/`
- [ ] All imports updated to use `@` aliases
- [ ] `npm run dev` works in `frontend/`
- [ ] `npm run build` succeeds
- [ ] Routes work correctly
- [ ] Authentication still works
- [ ] Database queries still work
- [ ] Old `src/` directory deleted
- [ ] Commit changes with message: "refactor: migrate to professional architecture"

## Next Steps After Migration

1. **Extract Custom Hooks**: Move logic from pages into `hooks/`
2. **Create API Service**: Centralize all API calls
3. **Add Error Boundaries**: Wrap pages with error handling
4. **Write Tests**: Add unit tests for services and utilities
5. **Add Backend**: Create `backend/` folder for Node.js API
6. **GitHub Actions**: Set up CI/CD for automatic testing and deployment

## Support

If you encounter issues:
1. Check the architecture documentation in `/docs/ARCHITECTURE.md`
2. Review the path aliases in config files
3. Ensure all imports use the new `@` syntax
4. Check that `frontend/` is your working directory for npm commands
