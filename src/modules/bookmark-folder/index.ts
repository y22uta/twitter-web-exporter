import { Extension, ExtensionType } from '@/core/extensions';
import { BookmarkFolderInterceptor } from './api';
import { BookmarkFolderUI } from './ui';

export default class BookmarkFolderModule extends Extension {
  name = 'BookmarkFolder';

  type = ExtensionType.TWEET;

  intercept() {
    return BookmarkFolderInterceptor;
  }

  render() {
    return BookmarkFolderUI;
  }
}
