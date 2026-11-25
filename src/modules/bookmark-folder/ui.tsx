import { CommonModuleUI, CommonModuleUIProps } from '@/components/module-ui';
import { db } from '@/core/database';
import { useLiveQuery } from '@/utils/observable';

export function BookmarkFolderUI({ extension }: CommonModuleUIProps) {
  const { name } = extension;
  const datasetNames = useLiveQuery(() => db.extGetDatasetNames(name), [name], []);

  return (
    <>
      {datasetNames.map((datasetName) => (
        <CommonModuleUI key={datasetName} extension={extension} datasetName={datasetName} />
      ))}
    </>
  );
}
