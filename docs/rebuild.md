# Rebuild

This branch explores a port of Pitbook. It is not a rewrite of the Stage 1 book, and that application code stays in place until a port slice is chosen on its own.

1. **Stack.** Use Rust, Tauri, Bun, Vite, React, and Tailwind. That is the chosen stack for the port. This branch is for exploring it, not for replacing the Stage 1 book in place.

2. **Book logic.** Wrap the existing TypeScript core as a Rust library with a thin TypeScript binding. Do not rewrite that core. Keep the current test assertions as the check that the binding still matches the book.

3. **Emit pipeline.** Port the emit scripts to TypeScript running under Bun. Drop the Node-specific pieces. The page-facing script names stay the contract until the Tauri bundle replaces them.

4. **Fonts.** Ship Besley, Silkscreen, and Atkinson as local assets in the Tauri bundle. Load them with a CSS `@font-face` rule. Do not use a CDN.

5. **State management.** Use React context for shared shelf and home-banner state. Do not add a heavier store.

6. **Banner layout.** Move banner layout into component props. Keep the visual styling in CSS, driven by Tailwind.

7. **Distribution.** Use Tauri's built-in updater with one simple update channel so a new version can be pulled without a reinstall.

8. **Test harness.** Run the existing test harness under Bun so CI matches the runtime.

This note is enough to start the port. The stack, the seams, and the limits are named, so a first session can take one slice, such as the Tauri shell and the local fonts, without inventing a different stack. It is not a file-by-file build plan, and it does not authorize replacing the Stage 1 book until that slice is chosen.
