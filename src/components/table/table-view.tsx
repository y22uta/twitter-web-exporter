import { ExportMediaModal } from '@/components/modals/export-media';
import { useCapturedRecords, useClearCaptures } from '@/core/database/hooks';
import { Extension, ExtensionType } from '@/core/extensions';
import { useTranslation } from '@/i18n';
import { Tweet, User } from '@/types';
import { useToggle } from '@/utils/common';
import { ColumnDef } from '@tanstack/table-core';

import { BaseTableView } from './base';
import { columns as columnsTweet } from './columns-tweet';
import { columns as columnsUser } from './columns-user';

type TableViewProps = {
  title: string;
  extension: Extension;
  datasetName?: string;
};

type InferDataType<T> = T extends ExtensionType.TWEET ? Tweet : User;

/**
 * Common table view.
 */
export function TableView({ title, extension, datasetName = extension.name }: TableViewProps) {
  const { t } = useTranslation();

  // Infer data type (Tweet or User) from extension type.
  type DataType = InferDataType<typeof extension.type>;

  // Query records from the database.
  const { type } = extension;
  const records = useCapturedRecords(datasetName, type);
  const clearCapturedData = useClearCaptures(datasetName);

  // Control modal visibility for exporting media.
  const [showExportMediaModal, toggleShowExportMediaModal] = useToggle();

  const columns = (
    type === ExtensionType.TWEET ? columnsTweet : columnsUser
  ) as ColumnDef<DataType>[];

  return (
    <BaseTableView
      title={title}
      isTweet={type === ExtensionType.TWEET}
      records={records ?? []}
      columns={columns}
      clear={clearCapturedData}
      renderActions={() => (
        <button class="btn btn-secondary" onClick={toggleShowExportMediaModal}>
          {t('Export Media')}
        </button>
      )}
      renderExtra={(table) => (
        <ExportMediaModal
          title={title}
          table={table}
          isTweet={type === ExtensionType.TWEET}
          show={showExportMediaModal}
          onClose={toggleShowExportMediaModal}
        />
      )}
    />
  );
}
