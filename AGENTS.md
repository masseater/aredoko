# aredoko

Follow `mstyle`, a skill in [masseater/agent-plugins](github:masseater/agent-plugins) that says which skills to load in each situation. `vp install` puts the skills in `.agents/skills/`.

Each workspace has its own AGENTS.md describing it and the rules that apply only there. Read it before changing that workspace.

This repository holds aredoko, a search inside the Unity editor that finds assets by the words for how they look. It uses the shared parts of masseater's desktop apps from [masseater/ecosystems](github:masseater/ecosystems): `@r_masseater/masseater-utils` (including its `desktop-shell` entries) from npm, including the `desktop-shell` crate, which `src-tauri` reads through a path dependency into `node_modules`.

## Tech stack

The base stack is TypeScript 7, Effect, Tauri, Unity and Vite+.

## Commands

- `vp run verify` runs every check in this repository except the tests. The pre-push hook and the stop hook run it.
- `vp run ci` runs verify and every test. The `verify` workflow runs it on each push to main; tests do not run before a push.
- To run one test, run `vp test run <file>` in that package's directory.
- To release, bump the version by hand and dispatch `publish` on main with the app's directory.

## Rules

- Build every check of the repository into msch. Do not create checks anywhere else.
- Do not write the owner's email address in this repository.
- Every deviation from an upstream package is temporary. Put it only in the root `pnpm-workspace.yaml` (`overrides`, `patchedDependencies`, `packageExtensions`) or the root `Cargo.toml` (`[patch]`), and end its line with `# exit: <condition>` that msch-exits can check.
