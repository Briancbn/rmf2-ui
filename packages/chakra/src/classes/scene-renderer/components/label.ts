import type { SceneLocation } from '../types';
import { cssSize, el, entry } from '../svg-helpers';
import { DEFAULTS } from './defaults';

/**
 * What a label says and how it looks. Every component can carry one of these
 * in its `label` field, which is how a mark is named: the text is drawn into
 * the mark's own group, at the point the mark reports as its own, so the two
 * move together, the text comes and goes with the mark, and a click on the
 * text picks the mark under it.
 *
 * The offset is in scene units rather than scene coordinates, so the text
 * keeps its distance from the mark as the camera zooms.
 */
export interface SceneLabelContent {
  text: string;
  /**
   * How far from the mark the text sits, in scene units, Y-up. Defaults to
   * {@link DEFAULTS.LABEL_OFFSET}, or to whatever the mark it hangs off
   * prefers: a marker holds its label clear of its body.
   */
  offset?: SceneLocation;
  /** Defaults to `currentColor`. */
  color?: string;
  /** Defaults to `middle`, which centres the text on the point. */
  textAnchor?: 'start' | 'middle' | 'end';
  bold?: boolean;
}

/**
 * Text standing on its own, with no mark under it: a title over an area, a
 * note beside a door. Text that names something is better carried by that
 * something, in its `label`.
 */
export interface SceneLabel extends SceneLabelContent {
  kind: 'label';
  id: string;
  position: SceneLocation;
}

export function draw(label: SceneLabel): SVGGElement {
  const group = entry('g', label.id, label.kind);
  group.append(drawAttached(label, label.position));
  return group;
}

/**
 * Draws the label a component carries, at `at`: the point that component's own
 * `draw` hangs text from — usually where it sits, but the midpoint of a line
 * for an edge. The text gets no pick id of its own: it belongs to the mark
 * whose group it is appended to.
 */
export function drawAttached(
  content: SceneLabelContent,
  at: SceneLocation,
): SVGTextElement {
  const text = el('text', {
    x: at.x,
    y: -at.y,
    'text-anchor': content.textAnchor ?? 'middle',
    fill: content.color ?? 'currentColor',
    'font-weight': content.bold ? 700 : undefined,
  });
  const offset = content.offset ?? DEFAULTS.LABEL_OFFSET;
  text.style.transform = `translate(${cssSize(offset.x)}, ${cssSize(-offset.y)})`;
  text.textContent = content.text;
  return text;
}
