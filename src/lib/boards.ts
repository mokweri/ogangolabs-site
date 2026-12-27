import jetson from '../assets/art/board-jetson.svg?raw';
import pico from '../assets/art/board-pico.svg?raw';
import pynq from '../assets/art/board-pynq.svg?raw';
import stm32 from '../assets/art/board-stm32.svg?raw';
import zcu104 from '../assets/art/board-zcu104.svg?raw';
import { fetchText } from './fetch-text';

/** The built-in drawings. The names match the choices in the Studio. */
const drawings = { jetson, pico, pynq, stm32, zcu104 };

export type BuiltIn = keyof typeof drawings;

/** The SVG for a board: a built-in drawing, an uploaded one, or nothing. */
export async function boardDrawing(
  drawing?: BuiltIn | null,
  custom?: string | null,
): Promise<string> {
  if (drawing) return drawings[drawing];
  return custom ? fetchText(custom) : '';
}
