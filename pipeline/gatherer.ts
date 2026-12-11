import type { Business } from "./types";

/**
 * Ensures each prospect has the assets the builder needs. The prospector already
 * pulls photos/hours from Places in the same call, so this only normalises. No
 * placeholder images from other sites: a demo with no photos simply has none
 * (an outside image host would get every visitor's IP address).
 */
export function gather(business: Business): Business {
  return { ...business, photos: business.photos.filter(Boolean) };
}
