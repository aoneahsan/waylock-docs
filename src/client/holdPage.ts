/**
 * Puts everything on the page except one layer out of reach while that layer covers it: no focus, no press, not read out.
 * What was already out of reach stays so. Returns how to give the page back.
 *
 * @param layer - the panel or menu that stays in use
 * @param spare - selector of what must stay pressable beside it, such as the shade that closes a menu
 */
export function holdPage(layer: Element, spare?: string): () => void {
  const held: HTMLElement[] = [];
  for (let node: Element = layer; node.parentElement && node !== document.body; node = node.parentElement) {
    for (const other of node.parentElement.children) {
      if (other === node || !(other instanceof HTMLElement) || other.inert || (spare && other.matches(spare))) continue;
      other.inert = true;
      held.push(other);
    }
  }
  return () => held.splice(0).forEach(other => { other.inert = false; });
}
