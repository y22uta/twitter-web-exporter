import { db } from '@/core/database';
import { Interceptor } from '@/core/extensions';
import { TimelineInstructions, Tweet } from '@/types';
import { extractDataFromResponse, extractTimelineTweet } from '@/utils/api';
import logger from '@/utils/logger';

type FolderTimeline = {
  instructions?: TimelineInstructions;
  timeline?: { instructions?: TimelineInstructions };
};

interface BookmarkFolderResponse {
  data?: {
    bookmark_collection_timeline?: FolderTimeline;
    bookmark_folder_timeline?: FolderTimeline;
  };
}

function getFolderId(url: URL): string | undefined {
  try {
    const variables = url.searchParams.get('variables');
    const folderId = variables ? JSON.parse(variables)?.folder_id : undefined;
    if (typeof folderId === 'string' && folderId.trim()) {
      return folderId.trim();
    }
    if (Number.isSafeInteger(folderId)) {
      return String(folderId);
    }
  } catch {
    // Missing or invalid variables use the shared folder dataset.
  }
}

export const BookmarkFolderInterceptor: Interceptor = async (req, res, ext) => {
  if (!/\/graphql\/[^/?#]+\/BookmarkFolderTimeline(?:[?#]|$)/.test(req.url)) {
    return;
  }

  try {
    const url = new URL(req.url, location.origin);
    const folderId = getFolderId(url);
    const datasetName = folderId ? `${ext.name}-${folderId}` : ext.name;
    const tweets = extractDataFromResponse<BookmarkFolderResponse, Tweet>(
      res,
      ({ data }) => {
        const collection = data?.bookmark_collection_timeline;
        const folder = data?.bookmark_folder_timeline;
        const instructions = [
          collection?.timeline?.instructions,
          collection?.instructions,
          folder?.timeline?.instructions,
          folder?.instructions,
        ].find(Array.isArray);
        if (!instructions) {
          throw new Error('Missing bookmark folder timeline instructions');
        }
        return instructions;
      },
      ({ content }) =>
        content.itemContent?.tweet_results ? extractTimelineTweet(content.itemContent) : null,
    );

    if (tweets.length) {
      await db.extAddTweets(datasetName, tweets);
    }
    logger.info(`${datasetName}: ${tweets.length} items received`);
  } catch (err) {
    logger.debug(req.method, req.url, res.status, res.responseText);
    logger.errorWithBanner('BookmarkFolder: Failed to capture API response', err as Error);
  }
};
