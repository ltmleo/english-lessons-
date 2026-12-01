type Child = Node | string | false | null | undefined;
type Attrs = Record<string, string | boolean | ((e: Event) => void) | undefined>;

/** Minimal hyperscript: builds DOM nodes; strings become text nodes, so user input is never parsed as HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (typeof v === 'function') node.addEventListener(k.replace(/^on/, ''), v);
    else if (v === true) node.setAttribute(k, '');
    else if (k === 'class') node.className = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) if (c) node.append(c);
  return node;
}

export function paragraphs(text: string): HTMLElement[] {
  return text.split(/\n{2,}/).map((p) => el('p', {}, p));
}

/** Briefly swaps a button's label to confirm an action. */
export function flash(button: HTMLButtonElement, label: string): void {
  const original = button.textContent;
  button.textContent = label;
  setTimeout(() => (button.textContent = original), 1800);
}
