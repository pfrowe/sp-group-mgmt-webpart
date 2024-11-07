import { ArrowUndoRegular, DeleteRegular, PeopleTeamAddRegular, SaveRegular } from "@fluentui/react-icons";
import { Button, MessageBar, MessageBarGroup } from "@fluentui/react-components";
import { ISiteUserInfo } from "@pnp/sp/site-users/types";
import { useMachine } from "@xstate/react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { createMachine } from "xstate";
import FormTitle from "./FormTitle";
import FormFields from "./FormFields";
import defMachine from "./GroupForm.machine";
import styles from "./GroupForm.module.scss";
import MemberSection from "./MemberSection";
import { AppContext, GroupFormContext } from "../../contexts";
import { IGroupMember, IHashmap, ISiteGroupEditable, ISiteGroupWithUsers } from "../../helpers/types";
import ConfirmModal from "../ConfirmModal";
import GroupWriter, { IGroupWriterHandle } from "./GroupWriter";

interface IGroupFormProps {
  group?: ISiteGroupWithUsers;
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
  React.useEffect(() => (send({ type: "INIT_SP", sp }) && undefined), [send, sp]);
  const members = React.useMemo(
    () =>
    {
      const mapUserToMember = (user: ISiteUserInfo): IGroupMember =>
      {
        const getImageUrl = (email: string): string =>
        {
          const webUrl = contextWebpart.pageContext.web.absoluteUrl;
          return `${webUrl}/_layouts/15/userphoto.aspx?size=S&accountname=${encodeURIComponent(email)}`;    
        };
        return ({
          __flags: { create: false, delete: false },
          description: user.Title,
          email: user.Email,
          fullName: user.Title,
          id: user.Id,
          imageUrl: getImageUrl(user.Email),
          login: user.LoginName
        });
      };
      return (group?.Users ?? []).map(mapUserToMember);
    },
    [contextWebpart, group]
  );
  const mergeValues = (oldValue: ISiteGroupEditable, newValue: Partial<ISiteGroupEditable>|null): ISiteGroupEditable =>
    ((newValue != null) ? { ...oldValue, ...newValue } : { ...group, Members: members, Owner: null });
  const [editingValue, onChange] = React.useReducer(mergeValues, { ...group, Members: [], Owner: null });
  const [errors, setErrors] = React.useState< IHashmap<string> >({});
  const errorMessages = React.useMemo(
    () =>
    {
      const renderMessage = ([key, message]: string[]): React.ReactElement =>
        (<MessageBar intent="error" key={`message__${key}`}>{message}</MessageBar>);
      return (Object.keys(errors).length
        ? <MessageBarGroup>{Object.entries(errors).map(renderMessage)}</MessageBarGroup>
        : (<></>)
      );
    },
    [errors]
  );
  React.useEffect(
    (): void =>
    {
      if (group?.Id != null)
      {
        onChange({ ...group, Members: members });
        send({ type: "LOAD_GROUP" });
        setErrors({});
      }
    },
    [group, members, onChange, send, setErrors]
  );
  const [timestamp, resetTimestamp] = React.useReducer(() => (new Date().valueOf()), new Date().valueOf());
  const onClick_save = React.useCallback(
    () => (refWriter.current?.saveGroup?.()),
    [refWriter]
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
    (response: boolean) =>
    {
      if (response === true)
      {
        sp.web.siteGroups.removeById(group?.Id).then(refresh);
      }
    },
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
              <FormFields key={`formFields--${timestamp}`} />
              <MemberSection key={`memberSection--${timestamp}`} onChange={onChange} />
            </section>
            <div className={styles.buttons}>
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