# StudyTask

A student task manager being developed for
5COSC026W Advanced Client-Side Development.

## Current status

Initial project setup only. The application currently displays the
generated Vite starter page.

Task management, authentication, routing and deployment are not
implemented yet.

## Technology

React, TypeScript, Vite and ESLint.

Testing uses Vitest, React Testing Library, jest-dom and jsdom.

## Install and run

```bash
npm install
npm run dev
```

Open the local address printed in the terminal.

On Windows PowerShell, use `npm.cmd` instead of `npm` if PowerShell
blocks the npm.ps1 launcher.

## Checks

```bash
npm test
npm run build
npm run lint
```

## Testing

Vitest is configured in `vite.config.ts` to use jsdom.

`src/test/setup.ts` enables DOM assertions and cleans up after tests.
`src/test/App.test.tsx` checks that the application renders content.

This is an initial smoke test. Feature-specific tests will be added
alongside the application features.

## Deployment

Not deployed yet.

## AI assistance and attribution

The initial application was generated using Vite's React TypeScript
template.

ChatGPT assisted with coursework planning, Windows npm troubleshooting,
testing configuration, the initial smoke test and this README.

At this stage, the custom testing setup and test are AI-assisted.
The application interface remains the generated Vite starter.
This declaration will be updated as development continues.