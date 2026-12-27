/**
 * Fills the 'development' dataset with sample content: npm run seed
 * Running it again resets the samples. It never touches real content.
 */
import type { IdentifiedSanityDocumentStub } from '@sanity/client';
import { getCliClient } from 'sanity/cli';

const client = getCliClient({ apiVersion: '2025-02-19' });
if (client.config().dataset !== 'development')
  throw new Error('Sample content may only go into the development dataset.');

const slug = (current: string) => ({ _type: 'slug', current });
const ref = (_ref: string) => ({ _type: 'reference', _ref });
const refs = (prefix: string, ids: string[]) =>
  ids.map((id) => ({ ...ref(`${prefix}-${id}`), _key: id }));

let keys = 0;
const key = () => `sample${++keys}`;

const block = (text: string, style = 'normal') => ({
  _type: 'block',
  _key: key(),
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: key(), text, marks: [] }],
});
const section = (title: string, text: string) => [
  block(title, 'h2'),
  block(text),
];

const boards = [
  [
    'zcu104',
    'ZCU104',
    'It pairs Arm processors with a large FPGA on one chip.',
    'zcu104',
  ],
  [
    'stm32f746g-discovery',
    'STM32F746G Discovery',
    'A microcontroller board with a touchscreen.',
    'stm32',
  ],
  [
    'jetson-orin-nano',
    'Jetson Orin Nano',
    'A small computer with a built-in graphics processor.',
    'jetson',
  ],
  [
    'pynq-z2',
    'PYNQ-Z2',
    'An entry-level FPGA board that can be programmed from Python.',
    'pynq',
  ],
].map(([id, name, description, drawing]) => ({
  _id: `hardware-${id}`,
  _type: 'hardware',
  name,
  slug: slug(id),
  description,
  drawing,
}));

const tags = [
  [
    'fpga',
    'FPGA',
    'Custom hardware, from a first logic block to a full accelerator.',
  ],
  ['hls', 'HLS'],
  ['cnn-accelerators', 'CNN accelerators'],
  ['embedded-edge', 'Embedded/edge'],
  ['rtos', 'RTOS'],
  ['edge-ai', 'Edge AI'],
  ['rtl', 'RTL'],
  ['embedded-linux', 'Embedded Linux'],
].map(([id, name, description]) => ({
  _id: `tag-${id}`,
  _type: 'tag',
  name,
  slug: slug(id),
  ...(description && { description }),
}));

const series = {
  _id: 'series-tilecnn',
  _type: 'series',
  title: 'TileCNN',
  slug: slug('tilecnn'),
  description:
    'Building an accelerator that runs image-recognition networks on a mid-size FPGA board, from the first measurements to a complete working system.',
  status: 'ongoing',
  plannedParts: 4,
};

interface Sample {
  id: string;
  title: string;
  date: string;
  summary: string;
  result: [value: string, unit: string | undefined, caption: string];
  boards: string[];
  tags: string[];
  part?: number;
  body?: object[];
}

/** Uses every kind of body block once, for building the article page. */
const fullBody = [
  ...section(
    'The problem',
    'Sample text. The board has plenty of arithmetic to spare, but nowhere near enough fast memory to hold a whole layer at once. So the arithmetic waits.',
  ),
  ...section(
    'The constraints',
    'These are the fixed limits of the chip. Every decision later in the article comes back to one of these rows.',
  ),
  {
    _type: 'specTable',
    _key: key(),
    columns: ['Resource on the ZCU104', 'Available', 'What it holds here'],
    rows: [
      ['DSP blocks', '1,728', 'The multiply-add array'],
      ['UltraRAM', '96 blocks', 'Input tiles, kept for reuse'],
      ['Block RAM', '312 blocks', 'Weights and output tiles'],
    ].map((cells) => ({ _type: 'row', _key: key(), cells })),
  },
  ...section(
    'The build',
    'The outer loops walk the layer tile by tile. Everything inside them works only on data that is already on the chip.',
  ),
  {
    _type: 'code',
    _key: key(),
    language: 'cpp',
    filename: 'tile_loop.cpp',
    code: `// One tile at a time: load it, compute on it, store it
tile_row: for (int r = 0; r < ROWS; r += TR) {
  tile_col: for (int c = 0; c < COLS; c += TC) {
    #pragma HLS LOOP_FLATTEN off
    load_tile(ddr_in, ifm, r, c);
    conv_tile(ifm, weights, ofm);
    store_tile(ofm, ddr_out, r, c);
  }
}`,
  },
  ...section('The results', 'Sample text and sample numbers.'),
  {
    _type: 'resultChart',
    _key: key(),
    title: 'Throughput, relative to the baseline',
    unit: '×',
    better: 'higher',
    bars: [
      { label: 'Baseline', value: 1, highlight: false },
      { label: 'Tiled', value: 3.2, highlight: true },
    ].map((bar) => ({ _type: 'bar', _key: key(), ...bar })),
    caption: 'Sample numbers. Nothing here was measured.',
  },
  ...section('The lessons', 'Sample text.'),
];

const samples: Sample[] = [
  {
    id: 'a-tiling-strategy-for-the-accelerator',
    title: 'A tiling strategy for the accelerator',
    date: '2027-02-14',
    summary:
      'Runs an image-recognition network on a small FPGA board by cutting each picture into tiles that fit on the chip.',
    result: ['3.2×', undefined, 'throughput vs baseline'],
    boards: ['zcu104'],
    tags: ['fpga', 'hls', 'cnn-accelerators'],
    part: 2,
    body: fullBody,
  },
  {
    id: 'one-zephyr-workspace-two-very-different-boards',
    title: 'One Zephyr workspace, two very different boards',
    date: '2027-01-30',
    summary:
      'Sets up a single project that builds the same firmware for a large touchscreen board and a tiny wireless one.',
    result: ['2', 'boards', 'built from one workspace'],
    boards: ['stm32f746g-discovery'],
    tags: ['embedded-edge', 'rtos'],
  },
  {
    id: 'a-quantized-model-on-the-jetson-orin-nano',
    title: 'A quantized model on the Jetson Orin Nano',
    date: '2027-01-16',
    summary:
      'Shrinks a vision model until it runs live on a computer the size of a paperback.',
    result: ['00', 'ms', 'per frame, measured on the board'],
    boards: ['jetson-orin-nano'],
    tags: ['embedded-edge', 'edge-ai'],
  },
  {
    id: 'a-first-axi-lite-peripheral',
    title: 'A first AXI-Lite peripheral, checked before it touched the board',
    date: '2026-12-20',
    summary:
      'Builds a small hardware block a processor can talk to, and tests it in simulation first.',
    result: ['000', undefined, 'checks passing in Verilator'],
    boards: ['pynq-z2'],
    tags: ['fpga', 'rtl'],
  },
  {
    id: 'why-the-layers-disagree',
    title: 'Why the layers disagree',
    date: '2026-12-06',
    summary:
      'Finds which parts of an image-recognition network leave the hardware waiting.',
    result: ['00', '%', 'of cycles in pointwise layers'],
    boards: ['zcu104'],
    tags: ['fpga', 'hls', 'cnn-accelerators'],
    part: 1,
  },
  {
    id: 'recovering-a-failing-petalinux-sd-card',
    title: 'Recovering a failing PetaLinux SD card',
    date: '2026-11-22',
    summary:
      'Brings a board back to life after its memory card starts losing files.',
    result: ['00', 'min', 'from corrupt card to booting board'],
    boards: ['zcu104'],
    tags: ['embedded-edge', 'embedded-linux'],
  },
];

const articles = samples.map(
  ({ id, title, date, summary, result, part, body, ...rest }) => ({
    _id: `article-${id}`,
    _type: 'article',
    title,
    slug: slug(id),
    publishedAt: `${date}T09:00:00.000Z`,
    summary,
    keyResult: {
      _type: 'keyResult',
      value: result[0],
      ...(result[1] && { unit: result[1] }),
      caption: result[2],
    },
    hardware: refs('hardware', rest.boards),
    tags: refs('tag', rest.tags),
    body: body ?? section('The problem', 'Sample text.'),
    ...(part && { series: ref(series._id), partNumber: part }),
  }),
);

const settings = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  announcement: {
    label: 'New video',
    text: '[VIDEO TITLE]',
    linkText: 'Watch on YouTube',
    url: 'https://www.youtube.com/@EmbedSystems',
  },
  github: 'https://github.com/mokweri',
  youtube: 'https://www.youtube.com/@EmbedSystems',
  linkedin: 'https://www.linkedin.com/in/obed-mogaka-23477a6a/',
};

const documents: IdentifiedSanityDocumentStub[] = [
  ...boards,
  ...tags,
  series,
  ...articles,
  settings,
];
const transaction = client.transaction();
for (const document of documents) transaction.createOrReplace(document);
await transaction.commit();
console.log(`Wrote ${documents.length} sample documents.`);
