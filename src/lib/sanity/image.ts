import {
  createImageUrlBuilder,
  type SanityImageSource,
} from '@sanity/image-url';
import { sanityClient } from 'sanity:client';

const builder = createImageUrlBuilder(sanityClient);

/** An image address at the given width, cropped as set in the Studio. */
export const imageUrl = (image: SanityImageSource, width: number) =>
  builder.image(image).width(width).fit('max').auto('format').url();
