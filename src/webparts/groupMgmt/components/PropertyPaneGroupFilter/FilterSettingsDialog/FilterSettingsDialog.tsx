import {
  Button, createTableColumn, DataGrid, DataGridBody, DataGridCell, DataGridRow, Dialog, DialogActions, DialogBody,
  DialogContent, DialogSurface, DialogTitle, DialogTrigger, Dropdown, FluentProvider, Input, InputOnChangeData,
  makeStyles, Option, Radio, RadioGroup, RadioGroupOnChangeData, Switch, SwitchOnChangeData, TableCellLayout,
  TableColumnDefinition, TableRowData
} from "@fluentui/react-components";
import { ISiteGroupInfo } from "@pnp/sp/site-groups/types";
import { useMachine } from "@xstate/react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useToggle } from "rooks";
import machine from "./FilterSettingsDialog.machine";
import PeoplePicker from "../../PeoplePicker";
import { ITheme } from "../../ThemePicker/ThemePicker";
import { useAppContext } from "../../../contexts/AppContext";
import { IPeoplePickerGroupOrPerson, IPropertyPaneGroupFilterValue } from "../../../helpers/types";
import { useGroupFilter } from "../../../hooks";
import styles from "./FilterSettingsDialog.module.scss";

interface IFilterSettingsDialogProps {
  onChange?: (newValue: IPropertyPaneGroupFilterValue) => void;
  theme: ITheme;
  value: IPropertyPaneGroupFilterValue;
}

interface IFilteredGroup extends ISiteGroupInfo {
  details: Partial<Record<keyof ISiteGroupInfo, boolean> >;
  isPassing: boolean;
}

type RadioChangeEvent = React.FormEvent<HTMLDivElement>;
type TextChangeEvent = React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>;

const useStyles = makeStyles({
  dialog: {
    maxWidth: "75vw",
    width: "50vw"
  }
});

const FilterSettingsDialog = ({ onChange, theme, value }: IFilterSettingsDialogProps): JSX.Element =>
{
  const defaultEnabled = React.useMemo(
    () =>
    {
      const reduceEnabled = (
        result: Record<string, boolean>,
        [key, value]: [string, unknown]
      ): Record<string, boolean> =>
        ({ ...result, [key]: value != null });
      return Object.entries(value).reduce(reduceEnabled, {});
    },
    [value]
  );
  const [{ context }, send] = useMachine(machine);
  const { sp } = useAppContext();
  React.useEffect(() => (send({ type: "INIT", sp }) && undefined), [send, sp]);
  const stylesDialog = useStyles();
  const { t } = useTranslation("config");
  const columns = React.useMemo(
    (): TableColumnDefinition<ISiteGroupInfo>[] => ([
      createTableColumn<ISiteGroupInfo>({
        columnId: "Title",
        compare: (left, right) => (left.Title.localeCompare(right.Title)),
        renderHeaderCell: () => (t("groupForm:labels.Title")),
        renderCell: (group) => (<TableCellLayout title={group.Title}>{group.Title}</TableCellLayout>)
      })
    ]),
    [t]
  );
  const mergeUpdated = (
    oldValue: Record<string, boolean>,
    newValue: Record<string, boolean>
  ): Record<string, boolean> => ({ ...oldValue, ...newValue });
  const mergeValues = React.useCallback(
    (
      oldValue: IPropertyPaneGroupFilterValue,
      newValue: Partial<IPropertyPaneGroupFilterValue>
    ): IPropertyPaneGroupFilterValue =>
    ({ ...oldValue, ...newValue }),
    []
  );
  const [enabled, updateEnabled] = React.useReducer(mergeUpdated, defaultEnabled);
  const [values, updateValue] = React.useReducer(mergeValues, value);
  const editing = React.useMemo(
    () =>
    {
      const filterEnabled = ([key]: [string, unknown]): boolean => (enabled[key] === true);
      return Object.fromEntries(Object.entries(values).filter(filterEnabled));
    },
    [enabled, values]
  );
  const { getDetails, isPassing } = useGroupFilter(editing);
  const [filterOrHighlight, toggleFilterOrHighlight] = useToggle(false);
  const isEnabled = React.useCallback((nameField: string) => (enabled[nameField] ?? false), [enabled]);
  const itemsGroups = React.useMemo(
    () =>
    {
      const mapGroupFilter = (group: ISiteGroupInfo): IFilteredGroup =>
        ({ ...group, details: getDetails(group), isPassing: isPassing(group) });
      const itemsUnfiltered = context.data.groups.map(mapGroupFilter);
      return filterOrHighlight ? itemsUnfiltered : itemsUnfiltered.filter(({ isPassing }) => (isPassing));
    },
    [context.data.groups, filterOrHighlight, getDetails, isPassing]
  );
  const [selectedGroup, setSelectedGroup] = React.useState<IFilteredGroup>(null);
  const getFieldClassName = React.useCallback(
    (fieldName: keyof ISiteGroupInfo): string =>
    {
      const result = [styles.filterField];
      if (enabled[fieldName])
      {
        if (selectedGroup?.details?.[fieldName] === true)
        {
          result.push(styles.pass);
        }
        else if (selectedGroup?.details?.[fieldName] === false)
        {
          result.push(styles.fail);
        }
      }
      return result.join(" ");
    },
    [enabled, selectedGroup]
  );
  const mapGroupRow = React.useCallback(
    ({ item, rowId }: TableRowData<IFilteredGroup>) =>
    {
      const renderGridCell = ({ renderCell }: TableColumnDefinition<IFilteredGroup>): JSX.Element =>
      {
        const className = filterOrHighlight ? (item.isPassing ? "pass" : "fail") : "groupCell";
        return (
          <DataGridCell
            className={[styles.groupCell, styles[className]].join(" ")}
            onClick={() => (setSelectedGroup(item))}
          >
            {renderCell(item)}
          </DataGridCell>
        );
      };
      return (
        <DataGridRow<IFilteredGroup> key={rowId}>{renderGridCell}</DataGridRow>
      );
    },
    [filterOrHighlight]
  );
  const mapOwnerOption = React.useCallback(
    (value) => (<Option key={value} value={value}>{t(`filters.owner.${value}`)}</Option>),
    [t]
  );
  const onChange_enabled = React.useCallback(
    (nameField: string) => (_: React.ChangeEvent<HTMLInputElement>, data: SwitchOnChangeData) =>
      (updateEnabled({ [nameField]: data.checked })),
    [updateEnabled]
  );
  const onChange_enabledOwner = React.useCallback(
    (_: React.ChangeEvent<HTMLInputElement>, data: SwitchOnChangeData) =>
      (updateEnabled({ Owner: data.checked, OwnerTitle: data.checked })),
    [updateEnabled]
  );
  const onChange_filterHighlight = React.useCallback(() => (toggleFilterOrHighlight()), [toggleFilterOrHighlight]);
  const onChange_peoplePicker = React.useCallback(
    (nameField: keyof IPropertyPaneGroupFilterValue) => (data: IPeoplePickerGroupOrPerson[]) =>
      (updateValue({ [nameField]: data })),
    [updateValue]
  );
  const onChange_radio = React.useCallback(
    (nameField: keyof IPropertyPaneGroupFilterValue) => (_: RadioChangeEvent, data: RadioGroupOnChangeData) =>
      (updateValue({ [nameField]: data.value === "true" })),
    [updateValue]
  );
  const onChange_select = React.useCallback(
    (nameField: keyof IPropertyPaneGroupFilterValue) => (_: Event | React.SyntheticEvent, data: any) => // eslint-disable-line @typescript-eslint/no-explicit-any
      (updateValue({ [nameField]: data?.nextOption?.value })),
    [updateValue]
  );
  const onChange_text = React.useCallback(
    (nameField: keyof IPropertyPaneGroupFilterValue) => (_: TextChangeEvent, data: InputOnChangeData) =>
      (updateValue({ [nameField]: data.value })),
    [updateValue]
  );
  const saveChanges = (): void => (onChange?.(editing));
  return (<Dialog>
    <DialogTrigger disableButtonEnhancement>
      <Button>{t("filters.editFilters")}</Button>
    </DialogTrigger>
    <FluentProvider theme={theme}>
      <DialogSurface className={stylesDialog.dialog}>
        <DialogBody>
          <DialogTitle>{t("filters.editFilters")}</DialogTitle>
          <DialogContent>
            <div className={styles.flexHorizontal}>
              <section className={[styles.flexVertical, styles.groupListContainer].join(" ")}>
                <div>
                  <Switch
                    defaultChecked={filterOrHighlight}
                    label={t(`labels.filterOrHighlight.${filterOrHighlight.toString()}`)}
                    onChange={onChange_filterHighlight}
                  />
                </div>
                <DataGrid
                  className={styles.groupList}
                  columns={columns}
                  items={itemsGroups}
                >
                  <DataGridBody<IFilteredGroup> >{mapGroupRow}</DataGridBody>
                </DataGrid>
              </section>
              <section className={styles.filterForm}>
                <div className={getFieldClassName("Title")}>
                  <div>
                    <Switch
                      defaultChecked={defaultEnabled.Title}
                      label={t("groupForm:label.Title")}
                      onChange={onChange_enabled("Title")}
                    />
                  </div>
                  <div className={styles.fieldValue}>
                    <Input
                      defaultValue={value.Title}
                      disabled={!isEnabled("Title")}
                      onChange={onChange_text("Title")}
                    />
                  </div>
                </div>
                <div className={getFieldClassName("Description")}>
                  <div>
                    <Switch
                      defaultChecked={defaultEnabled.Description}
                      label={t("groupForm:label.Description")}
                      onChange={onChange_enabled("Description")}
                    />
                  </div>
                  <div className={styles.fieldValue}>
                    <Input
                      defaultValue={value.Description}
                      disabled={!isEnabled("Description")}
                      onChange={onChange_text("Description")}
                    />
                  </div>
                </div>
                <div className={getFieldClassName("OwnerTitle")}>
                  <div>
                    <Switch
                      defaultChecked={defaultEnabled.OwnerTitle}
                      label={t("groupForm:label.OwnerTitle")}
                      onChange={onChange_enabledOwner}
                    />
                  </div>
                  <div className={styles.fieldValue}>
                    <Dropdown
                      defaultSelectedOptions={[value.Owner]}
                      defaultValue={t(`filters.owner.${value.Owner}`)}
                      disabled={!isEnabled("OwnerTitle")}
                      onActiveOptionChange={onChange_select("Owner")}
                    >
                      {["current","currentAndGroups","specific"].map(mapOwnerOption)}
                    </Dropdown>
                  </div>
                  <div className={styles.fieldValue}>
                    <PeoplePicker
                      initialData={value.OwnerTitle}
                      disabled={!isEnabled("OwnerTitle") || (editing.Owner !== "specific")}
                      onChange={onChange_peoplePicker("OwnerTitle")}
                    />
                  </div>
                </div>
                <div className={getFieldClassName("OnlyAllowMembersViewMembership")}>
                  <div>
                    <Switch
                      defaultChecked={defaultEnabled.OnlyAllowMembersViewMembership}
                      label={t("groupForm:label.OnlyAllowMembersViewMembership")}
                      onChange={onChange_enabled("OnlyAllowMembersViewMembership")}
                    />
                  </div>
                  <div className={styles.fieldValue}>
                    <RadioGroup
                      defaultValue={value.OnlyAllowMembersViewMembership?.toString?.()}
                      layout="vertical"
                      name="OnlyAllowMembersViewMembership"
                      onChange={onChange_radio("OnlyAllowMembersViewMembership")}
                    >
                      <Radio label={t("groupForm:choicesViewMembership.false")} value="false" />
                      <Radio label={t("groupForm:choicesViewMembership.true")} value="true" />
                    </RadioGroup>
                  </div>
                </div>
                <div className={getFieldClassName("AllowMembersEditMembership")}>
                  <div>
                    <Switch
                      defaultChecked={defaultEnabled.AllowMembersEditMembership}
                      label={t("groupForm:label.AllowMembersEditMembership")}
                      onChange={onChange_enabled("AllowMembersEditMembership")}
                    />
                  </div>
                  <div className={styles.fieldValue}>
                    <RadioGroup
                      defaultValue={value.AllowMembersEditMembership?.toString?.()}
                      layout="vertical"
                      name="AllowMembersEditMembership"
                      onChange={onChange_radio("AllowMembersEditMembership")}
                    >
                      <Radio label={t("groupForm:choicesEditMembership.false")} value="false" />
                      <Radio label={t("groupForm:choicesEditMembership.true")} value="true" />
                    </RadioGroup>
                  </div>
                </div>
              </section>
            </div>
          </DialogContent>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary" onClick={saveChanges}>{t("filters.closeFilters")}</Button>
            </DialogTrigger>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </FluentProvider>
  </Dialog>);
};
FilterSettingsDialog.displayName = "FilterSettingsDialog";

export default FilterSettingsDialog;