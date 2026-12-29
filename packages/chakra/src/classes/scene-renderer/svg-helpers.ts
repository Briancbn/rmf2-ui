import type { SceneSize } from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** The scene unit, as a length. */
const UNIT_VAR = 'var(--scene-unit)';

/** Builds an SVG element, skipping attributes that were not given. */
export function el<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number | undefined>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined) node.setAttribute(key, `${value}`);
  }
  return node;
}

/**
 * Builds an element a pick can name. `kind` is a plain string so that these
 * helpers stay under the components rather than beside them: every caller
 * passes its own `component.kind`, which is where the kinds are declared.
 */
export function entry<K extends keyof SVGElementTagNameMap>(
  name: K,
  id: string,
  kind: string,
  attrs: Record<string, string | number | undefined> = {},
): SVGElementTagNameMap[K] {
  return el(name, { ...attrs, 'data-entry-id': id, 'data-entry-kind': kind });
}

/**
 * Names an element a pick can report, for a mark that needs no group of its
 * own. Worth the second way of doing it: every zoom recomputes the style of
 * the whole scene, and that cost goes with the number of elements in it, so a
 * group wrapping a single shape is one a big map pays for on every frame.
 */
export function tagEntry<T extends SVGElement>(
  node: T,
  id: string,
  kind: string,
): T {
  node.setAttribute('data-entry-id', id);
  node.setAttribute('data-entry-kind', kind);
  return node;
}

/** Builds the SVG the scene is drawn into. */
export function createSceneSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.display = 'block';
  svg.style.position = 'relative';
  svg.style.touchAction = 'none';
  // Labels are sized in scene units, and so is any text spacing inherited from
  // the page: a theme's `letter-spacing: -0.5px` would be half a metre of
  // tracking here, which piles the glyphs on top of each other.
  svg.style.letterSpacing = 'normal';
  svg.style.wordSpacing = 'normal';
  return svg;
}

/**
 * Writes a size as so many scene units, as a CSS length by default.
 *
 * ```
 * cssSize(1.5)                    // calc(1.5 * var(--scene-unit))
 * cssSize(1)                      // var(--scene-unit)
 * cssSize(2, -0.5)                // calc(-1 * var(--scene-unit))
 * cssSize(0)                      // 0
 * cssSize(1.5, 1, 'number')       // calc(1.5 * var(--scene-unit) / 1px)
 * ```
 *
 * Pass `'number'` for `scale()` and the like, which take a number and reject a
 * length — and reject it silently, dropping the whole declaration and any
 * other function in it, so the mark is left unscaled rather than unstyled.
 */
export function cssSize(
  size: SceneSize,
  factor = 1,
  as: 'length' | 'number' = 'length',
): string {
  const times = size * factor;
  if (times === 0) return '0';
  // Dividing by 1px cancels the unit out and leaves the bare number, which
  // keeps both forms on the one custom property.
  const perPx = as === 'number' ? ' / 1px' : '';
  if (times === 1 && perPx === '') return UNIT_VAR;
  return `calc(${times} * ${UNIT_VAR}${perPx})`;
}
