# CI/CD Pipeline Demonstration

This document demonstrates the CI/CD pipeline in action for this project.

## Workflow Reference

The GitHub Actions workflow is defined in:

- `.github/workflows/ci-cd.yml`

It has three jobs:

1. **Lint and Test** (`quality`)
2. **Build** (`build`)
3. **Deploy** (`deploy`)

## Trigger Conditions

- **Pull Request to any branch**: runs `quality` and `build`
- **Push to main**: runs `quality`, `build`, and `deploy`

## Demonstration Steps

### 1. Demonstrate CI on Pull Request

1. Create a feature branch.
2. Make a small change (for example, update a UI label).
3. Push branch and open a PR to `main`.
4. Open GitHub Actions run for `CI-CD`.
5. Verify:
   - `Lint and Test` passes
   - `Build` passes
   - Coverage artifact `coverage-reports` is uploaded

### 2. Demonstrate Quality Gate (Fail then Pass)

1. Introduce a temporary failing test.
2. Push to the PR branch.
3. Verify `Lint and Test` fails and pipeline is blocked.
4. Fix the failing test.
5. Push again.
6. Verify pipeline turns green.

### 3. Demonstrate CD on Merge to Main

1. Merge the PR to `main`.
2. Confirm new `push` workflow run starts automatically.
3. Verify `Deploy` job runs.
4. In deploy logs, confirm one of:
   - `Triggering Vercel deployment` (if `VERCEL_DEPLOY_HOOK_URL` secret exists)
   - `Skipping Vercel deployment` (if secret is not configured)
5. Confirm one of:
   - `Triggering Render deployment` (if `RENDER_DEPLOY_HOOK_URL` secret exists)
   - `Skipping Render deployment` (if secret is not configured)

## Evidence Checklist

Attach the following in your submission:

- Screenshot of PR checks with passing jobs
- Screenshot of workflow graph showing job order (`quality` -> `build` -> `deploy`)
- Screenshot of `coverage-reports` artifact in workflow run
- Screenshot of deploy logs (triggered or skipped)
- Optional: deployed app URL after successful deploy

## Notes

- `deploy` runs only on **push to main**.
- Deploy hooks are optional and controlled by repository secrets:
  - `VERCEL_DEPLOY_HOOK_URL`
  - `RENDER_DEPLOY_HOOK_URL`
- If secrets are missing, deploy step still succeeds with explicit skip logs.
