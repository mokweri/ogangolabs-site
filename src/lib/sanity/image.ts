import {
  createImageUrlBuilder,
  type SanityImageSource,
} from '@sanity/image-url';
import { sanityClient } from 'sanity:client';

const builder = createImageUrlBuilder(sanityClient);

/**
 * An image address at the given width, cropped as set in the Studio. With a
 * height too, it is cut to that shape around the point chosen in the Studio.
 */
export function imageUrl(
  image: SanityImageSource,
  width: number,
  height?: number,
) {
  const url = builder.image(image).width(width).auto('format');
  return height ? url.height(height).fit('crop').url() : url.fit('max').url();
}
