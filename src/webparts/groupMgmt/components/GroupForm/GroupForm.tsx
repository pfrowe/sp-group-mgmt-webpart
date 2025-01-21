import { ArrowUndoRegular, DeleteRegular, PeopleTeamAddRegular, SaveRegular } from "@fluentui/react-icons";
import { Button, MessageBar, MessageBarGroup } from "@fluentui/react-components";
import { ISiteGroupInfo } from "@pnp/sp/site-groups";
import { useMachine } from "@xstate/react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { createMachine } from "xstate";
import FormTitle from "./FormTitle";
import FormFields from "./FormFields";
import defMachine from "./GroupForm.machine";
import GroupWriter, { IGroupWriterHandle } from "./GroupWriter";
import MemberSection from "./MemberSection";
// import PermissionsExplorer from "./PermissionsExplorer";
import ConfirmModal from "../ConfirmModal";
import { AppContext, GroupFormContext } from "../../contexts";
import { ISiteGroupEditable } from "../../helpers/types";

import styles from "./GroupForm.module.scss";

interface IGroupFormProps {
  group?: ISiteGroupInfo;
  onCreate?: () => void;
  refresh?: () => void;
}

const GroupForm = ({ group, onCreate, refresh }: IGroupFormProps): React.ReactElement =>
{
  const { contextWebpart, properties: { permissions }, sp } = AppContext.useAppContext();
  const machine = React.useMemo(() => (createMachine(defMachine)), []);
  const [{ context }, send] = useMachine(machine);
  const refWriter = React.useRef<IGroupWriterHandle>(null);
  const { t } = useTranslation("groupForm");
  React.useEffect(
    () => (send({ type: "INIT_SP", context: contextWebpart, sp }) && undefined),
    [contextWebpart, send, sp]
  );
  const mergeValues =
    (oldValue: ISiteGroupEditable, newValue: Partial<ISiteGroupEditable>|null): ISiteGroupEditable => (
      (newValue != null)
        ? { ...oldValue, ...newValue }
        : { ...context.group.Info, Members: context.group.Members, Owner: context.group.Owner }
    );
  const [editingValue, onChange] = React.useReducer(mergeValues, { ...group, Members: [], Owner: null });
  const [errors, setErrors] = React.useState< Record<string, string> >({});
  const [timestamp, resetTimestamp] = React.useReducer(() => (new Date().valueOf()), new Date().valueOf());
  const errorMessages = React.useMemo(
    () =>
    {
      const renderMessage = ([key, message]: string[]): React.ReactElement =>
        (<MessageBar intent="error" key={`message__${key}`}>{message}</MessageBar>);
      return (Object.keys(errors).length
        ? (
          <section className={styles.flexStatic}>
            <MessageBarGroup>{Object.entries(errors).map(renderMessage)}</MessageBarGroup>
          </section>
        ) : (<></>)
      );
    },
    [errors]
  );
  React.useEffect(
    (): void =>
    {
      if (group?.Id != null)
      {
        resetTimestamp();
        send({ type: "LOAD_GROUP", group });
        setErrors({});
      }
    },
    [group, send, setErrors]
  );
  const handleLoadedEvent = React.useCallback(
    () =>
    {
      const onLoaded = (event: Event): void =>
      {
        const { Info, Members, Owner } = (event as CustomEvent).detail.group;
        onChange({ ...Info, Members, Owner });
      };
      window.document.addEventListener("groupForm.loaded", onLoaded);
      return (() => (window.document.removeEventListener("groupForm.loaded", onLoaded)));
    },
    [onChange]
  );
  React.useEffect(handleLoadedEvent, [handleLoadedEvent]);
  const onClick_save = React.useCallback(
    async () =>
    {
      const refreshGroup = (groupUpdated: ISiteGroupEditable): void =>
        (send({ type: "LOAD_GROUP", group: groupUpdated }) && undefined);
      const groupUpdated = await refWriter.current?.saveGroup?.();
      if (groupUpdated)
      {
        refreshGroup(groupUpdated);
        resetTimestamp();
      }
    },
    [refWriter, resetTimestamp, send]
  );
  const onClick_undo = React.useCallback(
    () =>
    {
      onChange(null);
      resetTimestamp();
    },
    [onChange, resetTimestamp]
  );
  const onClose_deleteModal = React.useCallback(
    (response: boolean) => ((response === true) && sp.web.siteGroups.removeById(group?.Id).then(refresh)),
    [group, refresh, sp]
  );
  return (
    <section className={styles.container}>
      { permissions.createGroup
        ? (
          <div className={styles.buttons}>
            <Button className={styles.create} onClick={onCreate}>
              <PeopleTeamAddRegular className={styles.buttonIcon} />
              {t("buttons.create")}
            </Button>
          </div>
        ) : (<></>)
      }
      { context.show.placeholder
        ? (<section className={[styles.container, styles.placeholder].join(" ")}>
          <div className={styles.alignCenter}>{t("placeholder")}</div>
        </section>)
        : (<section className={[styles.container, styles.form].join(" ")}>
          <GroupFormContext.Provider value={{ group: editingValue, onChange }}>
            <FormTitle group={group} />
            {errorMessages}
            <section className={styles.stack}>
              <section className={styles.flexStatic}><FormFields key={`formFields--${timestamp}`} /></section>
              { context.show.members
                ? (<MemberSection key={`memberSection--${timestamp}`} onChange={onChange} />)
                : (<MessageBar intent="error">{t("error.cannotViewMembership")}</MessageBar>)
              }
              
            </section>
            <div className={[styles.buttons, styles.flexStatic].join(" ")}>
              {/* <PermissionsExplorer /> */}
              { permissions.deleteGroup
                ? (
                  <ConfirmModal
                    labels={{ Cancel: t("confirm.delete.cancel"), OK: t("confirm.delete.confirm") }}
                    onClose={onClose_deleteModal}
                    title={t("buttons.delete")}
                    trigger={
                      <Button className={styles.delete}>
                        <DeleteRegular className={styles.buttonIcon} />
                        {t("buttons.delete")}
                      </Button>
                    }
                  >
                    {t("confirm.delete.prompt", { name: group?.Title })}
                  </ConfirmModal>
                ) : (<></>)
              }
              { permissions.updateGroup
                ? (<>
                  <Button onClick={onClick_undo}>
                    <ArrowUndoRegular className={styles.buttonIcon} />
                    {t("buttons.cancel")}
                  </Button>
                  <Button appearance="primary" onClick={onClick_save}>
                    <SaveRegular className={styles.buttonIcon} />
                    {t("buttons.save")}
                  </Button>
                </>)
                : (<></>)
              }
            </div>
            <GroupWriter group={editingValue} ref={refWriter} />
          </GroupFormContext.Provider>
        </section>)
      }
    </section>
  );
};
GroupForm.displayName = "GroupForm";

export default GroupForm;