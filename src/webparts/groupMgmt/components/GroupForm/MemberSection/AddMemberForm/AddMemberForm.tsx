import { Button, Field } from "@fluentui/react-components";
import { PersonAddRegular } from "@fluentui/react-icons";
import { PrincipalType } from "@pnp/sp";
import * as React from "react";
import { useTranslation } from "react-i18next";
import PeoplePicker from "../../../PeoplePicker";
import { IPeoplePickerGroupOrPerson } from "../../../../helpers/types";
import styles from "./AddMemberForm.module.scss";

interface IAddMemberFormProps {
  onAddMembers: (newMembers: IPeoplePickerGroupOrPerson[]) => void;
}

const AddMemberForm = ({ onAddMembers }: IAddMemberFormProps): React.ReactElement =>
{
  const { t } = useTranslation("members");
  const [newMembers, setNewMembers] = React.useState<IPeoplePickerGroupOrPerson[]>([]);
  const onChange_members = React.useCallback(
    (value: IPeoplePickerGroupOrPerson[]) => (setNewMembers(value)),
    [setNewMembers]
  );
  const onClick_submit = React.useCallback(
    () => (onAddMembers?.(newMembers)),
    [newMembers, onAddMembers]
  );
  return (<section className={styles.form}>
    <Field label={t("labels.New")}>
      <PeoplePicker
        allowDuplicate={false}
        multiSelect={true}
        onChange={onChange_members}
        principalType={[PrincipalType.SecurityGroup, PrincipalType.User]}
      />
    </Field>
    <div className={styles.buttons}>
      <Button onClick={onClick_submit}>
        <PersonAddRegular className={styles.buttonIcon} />
        {t("buttons.add")}
      </Button>
    </div>
  </section>);
};
AddMemberForm.displayName = "AddMemberForm";

export default AddMemberForm;