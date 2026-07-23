# shortcuts-uidev

A reference collection of keyboard shortcuts for UI development, plus a small React command palette component that demos them.

## What's here

- **`ShortcutPalette.jsx`** — a command palette (press `/` or `⌘K` to open, arrow keys to navigate, Enter to select — selecting also copies the key combo to your clipboard). Built with React and Tailwind utility classes.
- **`shortcuts.json`** — the shortcut data behind the component, organized by category, so it can be reused elsewhere.

## Using the component

```jsx
import ShortcutPalette from "./ShortcutPalette";

export default function App() {
  return <ShortcutPalette />;
}
```

Needs Tailwind CSS configured in your project. If you don't have it set up yet:

```bash
npm install -D tailwindcss
npx tailwindcss init
```

## Categories covered

Editor · DevTools · Design tools · Browser · Terminal · macOS system · Accessibility

## License

MIT — see [LICENSE](./LICENSE).

## Contributing

Know a shortcut worth adding, or a category that's missing? PRs welcome.
