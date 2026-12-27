import { readFile } from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import contours from '../assets/art/contour-field.svg?raw';
import logo from '../assets/brand/ogango-labs-wordmark-reversed.svg?raw';

interface ShareImage {
  title: string;
  result?: { value: string; unit: string | null; caption: string };
  /** The SVG of a board drawing. */
  drawing?: string;
}

const width = 1200;
const height = 630;

// These images are plain pictures, so colour variables are replaced here with
// the Canopy colours from ogango.css and site.css.
const colours: Record<string, string> = {
  '--art-line': '#c5d3c9',
  '--art-line-small': '#c5d3c9',
  '--art-top': '#17493b',
  '--art-left': '#0c3026',
  '--art-right': '#0a2a21',
  '--art-pcb': '#124235',
  '--art-dark': '#08231b',
  '--art-trace': '#5e9a7f',
  '--art-accent': '#d35400',
  '--art-accent-line': '#93d3aa',
  '--laterite': '#d35400',
};
const withColours = (svg: string) =>
  svg.replace(
    /var\((--[\w-]+)[^)]*\)/g,
    (_, name: string) => colours[name] ?? '#c5d3c9',
  );

/** Places an SVG inside another at a given spot. */
const place = (svg: string, box: string, extra = '') =>
  withColours(svg)
    .replace(/^[\s\S]*?(?=<svg)/, '')
    .replace(/<svg([^>]*)>/, (_, attributes: string) => {
      const viewBox = attributes.match(/viewBox="[^"]*"/)?.[0] ?? '';
      const ratio = attributes.match(/preserveAspectRatio="[^"]*"/)?.[0] ?? '';
      return `<svg xmlns="http://www.w3.org/2000/svg" ${box} ${viewBox} ${ratio} ${extra}>`;
    });

const font = (name: string) =>
  readFile(`${process.cwd()}/src/assets/fonts/share/${name}.woff2`);
let fonts: Promise<Buffer[]> | undefined;

const text = (style: object, children: unknown) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

/** Draws the picture shown when a page is shared, as a 1200 by 630 PNG. */
export async function shareImage({ title, result, drawing }: ShareImage) {
  const [montserrat, geist, geistBold] = await (fonts ??= Promise.all(
    ['montserrat-700', 'geist-400', 'geist-600'].map(font),
  ));
  const size = title.length <= 45 ? 58 : title.length <= 80 ? 48 : 40;

  const words = await satori(
    text(
      {
        width,
        height,
        padding: '136px 64px 56px',
        boxSizing: 'border-box',
        flexDirection: 'column',
        justifyContent: 'space-between',
        color: '#f7f8f4',
      },
      [
        text(
          {
            maxWidth: drawing ? 700 : 1000,
            fontFamily: 'Montserrat',
            fontSize: size,
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
            textWrap: 'balance',
          },
          title,
        ),
        result &&
          text({ flexDirection: 'column', gap: 14, maxWidth: 560 }, [
            text(
              { alignItems: 'baseline', color: '#93d3aa', fontWeight: 600 },
              [
                text(
                  {
                    fontSize: result.value.length > 5 ? 84 : 118,
                    lineHeight: 1,
                    letterSpacing: '-0.05em',
                  },
                  result.value,
                ),
                result.unit &&
                  text({ marginLeft: 14, fontSize: 50 }, result.unit),
              ],
            ),
            text({ fontSize: 28, lineHeight: 1.3 }, result.caption),
          ]),
      ].filter(Boolean),
    ) as Parameters<typeof satori>[0],
    {
      width,
      height,
      fonts: [
        { name: 'Geist', data: geist, weight: 400 },
        { name: 'Geist', data: geistBold, weight: 600 },
        { name: 'Montserrat', data: montserrat, weight: 700 },
      ],
    },
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="${width}" height="${height}" fill="#0e3a2e"/>
    ${place(contours, `width="${width}" height="${height}"`, 'color="#2c5c4b" opacity="0.6"')}
    ${place(logo, 'x="64" y="50" width="336" height="56"')}
    ${drawing ? place(drawing, 'x="640" y="262" width="520" height="306"', 'stroke-linejoin="round"') : ''}
    ${words}
  </svg>`;
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}
