# Contributing

Bug reports, fixes and documentation improvements are welcome. The template is meant to stay small, so please open an issue before building a new feature.

## Report a bug

[Open an issue](https://github.com/TeemuSo/saas-template-for-ai-lite/issues) with the steps to reproduce it, what you expected, what happened, and your Node.js version. Leave out keys and personal data.

If the bug could let someone bypass payment or read another user's data, please don't post the details publicly. Open an issue asking for a private contact instead.

## Make a change

1. Fork the repo and branch from `main`.
2. Follow [SETUP.md](./SETUP.md), and read [AGENTS.md](./AGENTS.md) for the project's structure and rules.
3. Run the checks. They need no accounts or keys:

   ```bash
   pnpm typecheck
   pnpm test
   pnpm build
   ```

4. Open a pull request that says what changed and why. Add screenshots for visual changes.

Changes to payments, sign-in or database rules need a test. New dependencies need a reason.
