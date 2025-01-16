import {
  createTableColumn, DataGrid, DataGridBody, DataGridCell, DataGridHeader, DataGridHeaderCell, DataGridRow, Input,
  InputOnChangeData, TableCellLayout, TableColumnDefinition, TableColumnSizingOptions
} from "@fluentui/react-components";
import { SearchRegular } from "@fluentui/react-icons";
import { ISiteGroupInfo } from "@pnp/sp/site-groups";
import { ISiteUserInfo } from "@pnp/sp/site-users";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useDebounce } from "rooks";
import { useBoundingRect } from "../../hooks";

import styles from "./GroupList.module.scss";

interface ISiteUserInfoWithGroups extends ISiteUserInfo {
  Groups?: ISiteGroupInfo[];
}

interface IGroupListProps {
  groups: ISiteGroupInfo[];
  groupSelected?: ISiteGroupInfo;
  onSelectGroup?: (item: ISiteGroupInfo, index?: number, ev?: React.FocusEvent<HTMLElement>) => void;
  users: ISiteUserInfoWithGroups[];
}

const GroupList = ({ groups, groupSelected, onSelectGroup, users }: IGroupListProps): React.ReactElement =>
{
  const [searchText, setSearchText] = React.useState("");
  const setSearchTextDebounced = useDebounce(setSearchText, 500);
  const refDataGrid = React.useRef(null);
  const { top: topDataGrid, width: widthDataGrid } = useBoundingRect(refDataGrid.current);
  const { t } = useTranslation("groupList");
  const nodeParent = React.useMemo(
    () =>
    {
      let nodeResult = refDataGrid.current?.parentNode as HTMLElement;
      while ((nodeResult != null) && (nodeResult.style.height === ""))
      {
        nodeResult = nodeResult.parentElement;
      }
      return nodeResult;
    },
    [refDataGrid.current?.parentNode] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const { bottom: bottomParent } = useBoundingRect(nodeParent);
  React.useEffect(
    () =>
    {
      if (refDataGrid.current != null)
      {
        refDataGrid.current.style.maxHeight = `${bottomParent - topDataGrid}px`;
      }
    },
    [bottomParent, refDataGrid, topDataGrid]
  );
  const columns = React.useMemo(
    (): TableColumnDefinition<ISiteGroupInfo>[] => ([
      createTableColumn<ISiteGroupInfo>({
        columnId: "Id",
        compare: (left, right) => (left.Id - right.Id),
        renderHeaderCell: () => (t("columns.Id")),
        renderCell: (group) => (<TableCellLayout>{group.Id.toString()}</TableCellLayout>)
      }),
      createTableColumn<ISiteGroupInfo>({
        columnId: "Title",
        compare: (left, right) => (left.Title.localeCompare(right.Title)),
        renderHeaderCell: () => (t("columns.Title")),
        renderCell: (group) => (<TableCellLayout title={group.Title}>{group.Title}</TableCellLayout>)
      })
    ]),
    [t]
  );
  const columnSizingOptions = React.useMemo(
    (): TableColumnSizingOptions => ({
      Id: {
        defaultWidth: 48,
        minWidth: 32
      },
      Title: {
        defaultWidth: widthDataGrid - 48,
        minWidth: widthDataGrid - 64
      }
    }),
    [widthDataGrid]
  );
  const regexFilter = React.useMemo(
    (): RegExp|null =>
    {
      let result = null;
      try
      {
        result = new RegExp(searchText, "i"); // eslint-disable-line @rushstack/security/no-unsafe-regexp
      }
      catch
      { /* The user didn't give us a regular expression, so we'll just do a plain text search. */ }
      return result;
    },
    [searchText]
  );
  const groupsFiltered = React.useMemo(
    () =>
    {
      const filterText = (text: string): boolean =>(
        (regexFilter != null)
          ? regexFilter.test(text)
          : !!~text.toLocaleLowerCase().indexOf(searchText.toLocaleLowerCase())
      );
      const filterByIdTitle = ({ Id, Title }: ISiteGroupInfo): boolean =>
        ((/^\d+$/.test(searchText)) ? (Id === parseInt(searchText)) : filterText(Title));
      const filterByUsers = ({ Id }: ISiteGroupInfo): boolean =>
      {
        const filterByGroup = ({ Groups }: ISiteUserInfoWithGroups): boolean =>
        {
          const mapId = ({ Id }: ISiteGroupInfo): number => (Id);
          return !!~Groups.map(mapId).indexOf(Id);
        };
        const filterByUser = ({ Email, LoginName, Title }: ISiteUserInfo): boolean =>
          ([Email, LoginName, Title].some(filterText));
        return users.filter(filterByUser).some(filterByGroup);
      };
      let result = groups.filter(filterByIdTitle);
      if (result.length === 0)
      {
        result = groups.filter(filterByUsers);
      }
      return result;
    },
    [groups, regexFilter, searchText, users]
  );
  const onChange_search = (_: React.ChangeEvent<HTMLInputElement>, data: InputOnChangeData): void =>
    (setSearchTextDebounced(data.value));
  const onClick_row = React.useCallback(
    (group: ISiteGroupInfo) => () => (onSelectGroup?.(group)),
    [onSelectGroup]
  );
  return (<section className={styles.container}>
    <section className={styles.search}>
      <Input
        appearance="underline"
        className={styles.fullWidth}
        contentBefore={<SearchRegular />}
        onChange={onChange_search}
        placeholder={t("placeholder.search")}
      />
    </section>
    <section>
      <DataGrid
        className={styles.datagrid}
        columns={columns}
        columnSizingOptions={columnSizingOptions}
        getRowId={(group) => (group.Id)}
        items={groupsFiltered}
        ref={refDataGrid}
        resizableColumns={true}
        selectedItems={[groupSelected?.Id]}
        selectionMode="single"
        subtleSelection={true}
      >
        <DataGridHeader>
          <DataGridRow>
            {({ renderHeaderCell }) => (
              <DataGridHeaderCell className={styles.datagridHeader}>{renderHeaderCell()}</DataGridHeaderCell>
            )}
          </DataGridRow>
        </DataGridHeader>
        <DataGridBody<ISiteGroupInfo> className={styles.datagridBody}>
          {({ item, rowId }) => (
            <DataGridRow<ISiteGroupInfo> key={rowId} onClick={onClick_row(item)}>{
              ({ renderCell }) => (<DataGridCell>{renderCell(item)}</DataGridCell>)
            }</DataGridRow>
          )}
        </DataGridBody>
      </DataGrid>
    </section>
  </section>);
};
GroupList.displayName = "GroupList";

export default GroupList;