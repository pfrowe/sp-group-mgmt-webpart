import {
  Avatar, Button, createTableColumn, DataGrid, DataGridBody, DataGridCell, DataGridHeader, DataGridHeaderCell, DataGridRow,
  Input, InputOnChangeData, TableCellLayout, TableColumnDefinition,
  TableColumnSizingOptions
} from "@fluentui/react-components";
import { PersonAddRegular, SearchRegular } from "@fluentui/react-icons";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useDebounce } from "rooks";
import AddMemberForm from "./AddMemberForm";
import MemberInfo from "./MemberInfo";
import styles from "./MemberSection.module.scss";
import { AppContext, GroupFormContext } from "../../../contexts";
import {
  IGroupMember, IGroupMemberFlags, IHashmap, IPeoplePickerGroupOrPerson, ISiteGroupEditable
} from "../../../helpers/types";

interface IMemberSectionProps {
  onChange: (newValue: Partial<ISiteGroupEditable>) => void;
}

const MemberSection = ({ onChange }: IMemberSectionProps): React.ReactElement =>
{
  const { properties: { permissions } } = AppContext.useAppContext();
  const { group } = React.useContext(GroupFormContext);
  const [searchText, setSearchText] = React.useState("");
  const setSearchTextDebounced = useDebounce(setSearchText, 500);
  const refDataGrid = React.useRef(null);
  const [selected, setSelected] = React.useState<IGroupMember>(null);
  const { t } = useTranslation("members");
  const columns = React.useMemo(
    (): TableColumnDefinition<IGroupMember>[] => ([
      createTableColumn<IGroupMember>({
        columnId: "imageUrl",
        renderHeaderCell: () => (""),
        renderCell: (member) => (<Avatar image={{ src: member.imageUrl }} name={member.fullName} shape="circular" />)
      }),
      createTableColumn<IGroupMember>({
        columnId: "fullName",
        compare: (left, right) => (left.fullName.localeCompare(right.fullName)),
        renderHeaderCell: () => (t("columns.fullName")),
        renderCell: (member) => (<TableCellLayout>{member.fullName}</TableCellLayout>)
      })
    ]),
    [t]
  );
  const columnSizingOptions = React.useMemo(
    (): TableColumnSizingOptions => ({
      imageUrl: {
        defaultWidth: 32,
        idealWidth: 32,
        minWidth: 32
      }
    }),
    []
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
  const filterMember = React.useCallback(
    ({ email, fullName, id }: IGroupMember): boolean =>
    {
      const testId = (): boolean => (/^\d+$/.test(searchText) && (id === parseInt(searchText)));
      const testStringValue = (value: string): boolean =>
      {
        let result = false;
        if (regexFilter != null)
        {
          result = regexFilter.test(value);
        }
        else
        {
          result = !!~value.toLocaleLowerCase().indexOf(searchText.toLocaleLowerCase());
        }
        return result;
      };
      return testId() || Object.values({ fullName, email }).some(testStringValue);
    },
    [regexFilter, searchText]
  );
  const onChange_search = (_: React.ChangeEvent<HTMLInputElement>, data: InputOnChangeData): void =>
    (setSearchTextDebounced(data.value));
  const onClick_addMember = React.useCallback(
    () => (
      setSelected({ __flags: { create: true, delete: false }, description: "", fullName: "", id: 0, login: "" })
    ),
    [setSelected]
  );
  const setSelectedMemberFlags = React.useCallback(
    (flags: Partial<IGroupMemberFlags>) =>
    {
      const updateFlags = ({ __flags, login, ...member }: IGroupMember): IGroupMember => (
        (login === selected.login)
        ? { __flags: { ...__flags, ...flags }, login, ...member }
        : { __flags, login, ...member }
      );
      const membersUpdated = group.Members.map(updateFlags);
      onChange?.({ Members: membersUpdated });
      if (selected?.login)
      {
        setSelected(membersUpdated.filter(({ login }) => (login === selected.login)).shift());
      }
    },
    [group, onChange, selected]
  );
  const onClick_removeMember = React.useCallback(
    (): void => (setSelectedMemberFlags({ delete: true })),
    [setSelectedMemberFlags]
  );
  const onClick_restoreMember = React.useCallback(
    (): void => (setSelectedMemberFlags({ delete: false })),
    [setSelectedMemberFlags]
  );
  const onClick_row = React.useCallback(
    (member: IGroupMember) => (): void => (setSelected(member)),
    [setSelected]
  );
  const onSubmit_addMembers = React.useCallback(
    (newPeople: IPeoplePickerGroupOrPerson[]) =>
    {
      const mapPersonToNewMember = (person: IPeoplePickerGroupOrPerson): IGroupMember =>
        ({ ...person, __flags: { create: true, delete: false }});
      const reduceHash = (result: IHashmap<IGroupMember>, member: IGroupMember): IHashmap<IGroupMember> =>
        ({ ...result, [member.login]: member });
      const sortByName = ({ fullName: nameLeft }: IGroupMember, { fullName: nameRight }: IGroupMember): number =>
        (nameLeft.localeCompare(nameRight));
      const newMembers = newPeople.map(mapPersonToNewMember);
      const hashMembers = [...newMembers, ...group.Members].reduce(reduceHash, {});
      onChange?.({ Members: Object.values(hashMembers).sort(sortByName) });
      onClick_row(newMembers[0])();
    },
    [group.Members, onChange, onClick_row]
  );
  return (<section className={styles.container}>
    <section className={styles.memberList}>
      <section className={[styles.flexStatic, styles.search].join(" ")}>
        <Input
          appearance="underline"
          className={styles.fullWidth}
          contentBefore={<SearchRegular />}
          onChange={onChange_search}
          placeholder={t("labels.Search")}
        />
      </section>
      <section className={[styles.flexGrow, styles.overflowScroll].join(" ")}>
        <DataGrid
          className={styles.datagrid}
          columns={columns}
          columnSizingOptions={columnSizingOptions}
          getRowId={(member) => (member.login)}
          items={group.Members.filter(filterMember)}
          ref={refDataGrid}
          resizableColumns={true}
          selectedItems={[selected?.login]}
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
          <DataGridBody<IGroupMember> className={styles.datagridBody}>
            {({ item, rowId }): React.ReactElement =>
            {
              const classes: string[] = [];
              if (item.__flags.delete)
              {
                classes.push(styles.delete);
              }
              else if (item.__flags.create)
              {
                classes.push(styles.create);
              }
              return (<DataGridRow<IGroupMember> className={classes.join(" ")} key={rowId} onClick={onClick_row(item)}>
                {({ renderCell }) => (<DataGridCell>{renderCell(item)}</DataGridCell>)}
              </DataGridRow>);
            }}
          </DataGridBody>
        </DataGrid>
      </section>
      {(selected?.login !== "") && permissions.addMember
        ? (
          <section className={[styles.buttons, styles.flexStatic].join(" ")}>
            <Button onClick={onClick_addMember}>
              <PersonAddRegular className={styles.buttonIcon} />
              {t("buttons.add")}
            </Button>
          </section>
        ) : (<></>)
      }
    </section>
    {(selected?.login === "")
      ? (permissions.addMember ? (<AddMemberForm onAddMembers={onSubmit_addMembers} />) : (<></>))
      : (
        (selected?.login != null)
        ? <MemberInfo member={selected} onRemove={onClick_removeMember} onRestore={onClick_restoreMember} />
        : (<></>)
      )
    }
  </section>);
};
MemberSection.displayName = "MemberSection";

export default MemberSection;