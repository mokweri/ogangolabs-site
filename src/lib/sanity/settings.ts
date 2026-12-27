import { sanityClient } from 'sanity:client';
import { defaultLinks } from '../site';
import { siteSettingsQuery } from './queries';

async function load() {
  const settings = await sanityClient.fetch(siteSettingsQuery);
  return {
    announcement: settings?.announcement,
    portrait: settings?.portrait,
    story: settings?.story,
    contactEmail: settings?.contactEmail,
    newsletter: settings?.newsletter,
    github: settings?.github ?? defaultLinks.github,
    youtube: settings?.youtube ?? defaultLinks.youtube,
    linkedin: settings?.linkedin ?? defaultLinks.linkedin,
  };
}

let loaded: ReturnType<typeof load> | undefined;

/** Site settings from the Studio. Asked for once per build, as every page needs them. */
export const getSettings = () =>
  import.meta.env.PROD ? (loaded ??= load()) : load();
