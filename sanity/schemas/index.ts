import { article } from './documents/article';
import { hardware } from './documents/hardware';
import { series } from './documents/series';
import { siteSettings } from './documents/siteSettings';
import { tag } from './documents/tag';
import { body } from './objects/body';
import { download } from './objects/download';
import { diagram, figure } from './objects/figures';
import { keyResult } from './objects/keyResult';
import { resultChart } from './objects/resultChart';
import { specTable } from './objects/specTable';
import { videoEmbed, youtubeUrl } from './objects/video';
import { ipCore, resource } from './reserved';

export const reservedTypes = [resource.name, ipCore.name];

export const schemaTypes = [
  article,
  series,
  tag,
  hardware,
  siteSettings,
  body,
  download,
  diagram,
  figure,
  keyResult,
  resultChart,
  specTable,
  videoEmbed,
  youtubeUrl,
  resource,
  ipCore,
];
