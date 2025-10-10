# Contributing to intelliSPEC

## Trunk-Based Development Policy

This project follows **Trunk-Based Development** practices to ensure rapid integration, continuous delivery, and high code quality.

### Core Principles

1. **Single Main Branch (Trunk)**
   - `main` is the single source of truth
   - All developers commit directly to `main` or use very short-lived feature branches
   - `main` branch is always in a deployable state

2. **Short-Lived Feature Branches**
   - Feature branches should live for **less than 2 days** (ideally hours)
   - Branch naming convention: `feature/short-description`
   - Example: `feature/add-inspection-form`, `fix/calculator-validation`

3. **Frequent Integration**
   - Commit and integrate changes to `main` at least once per day
   - Pull from `main` frequently to stay up-to-date
   - Small, incremental commits are preferred over large batch changes

4. **Commit Standards**
   - Write clear, descriptive commit messages
   - Use conventional commit format:
     - `feat: add new feature`
     - `fix: resolve bug`
     - `docs: update documentation`
     - `refactor: restructure code`
     - `test: add or update tests`
     - `chore: maintenance tasks`

5. **Feature Flags**
   - Use feature flags for incomplete features that take longer than a day
   - Never commit broken or incomplete code that affects existing functionality
   - Keep the trunk deployable at all times

6. **Code Review**
   - Quick peer reviews before merging (< 2 hours turnaround)
   - Focus on small, reviewable changes
   - Automated checks must pass before merge

7. **Continuous Integration**
   - All commits trigger automated builds and tests
   - Failed builds must be fixed immediately
   - Broken builds take highest priority

### Workflow

#### Direct Commit to Main (Preferred for Small Changes)
```bash
# Pull latest changes
git pull origin main

# Make your changes
# ...

# Stage and commit
git add .
git commit -m "feat: add inspection duration calculator"

# Push to main
git push origin main
```

#### Short-Lived Feature Branch (For Larger Changes)
```bash
# Create and checkout feature branch
git checkout -b feature/add-safety-dashboard

# Make your changes
# ...

# Commit frequently
git add .
git commit -m "feat: add safety dashboard layout"

# Pull latest main and rebase
git pull origin main --rebase

# Push feature branch
git push origin feature/add-safety-dashboard

# Create pull request (merge same day)
# After approval, merge to main
git checkout main
git merge feature/add-safety-dashboard
git push origin main

# Delete feature branch
git branch -d feature/add-safety-dashboard
git push origin --delete feature/add-safety-dashboard
```

### Branch Protection Rules

Configure the following on your Git hosting platform (GitHub/GitLab/Azure DevOps):

- **Require pull request reviews before merging** (optional, for compliance)
- **Require status checks to pass** (CI/CD must succeed)
- **Require branches to be up to date** (prevent stale merges)
- **Do not allow force pushes** to `main`
- **Do not allow deletions** of `main`

### Release Strategy

- Tag releases on `main` branch: `v1.0.0`, `v1.1.0`, etc.
- Use semantic versioning
- Automated deployment from `main` to environments
- Hotfixes go directly to `main` (after testing)

### Best Practices

✅ **DO:**
- Commit small, tested changes frequently
- Pull from `main` before starting work
- Fix broken builds immediately
- Use feature flags for work-in-progress
- Communicate with team about large changes
- Keep pull requests small and focused

❌ **DON'T:**
- Create long-lived feature branches (> 2 days)
- Commit broken code to `main`
- Leave pull requests open for days
- Merge without passing tests
- Force push to `main`
- Work in isolation for extended periods

### Questions or Issues?

If you have questions about the trunk-based development workflow, please reach out to the team lead or consult the [Trunk-Based Development website](https://trunkbaseddevelopment.com/).

