import { Field, Input, InputOnChangeData, Radio, RadioGroup, RadioGroupOnChangeData, Textarea } from "@fluentui/react-components";
import * as React from "react";
import { useTranslation } from "react-i18next";
import styles from "./FormFields.module.scss";
import PeoplePicker from "../../PeoplePicker";
import { GroupFormContext } from "../../../contexts";
import { IPeoplePickerGroupOrPerson, ISiteGroupEditable } from "../../../helpers/types";

type RadioChangeEvent = React.FormEvent<HTMLDivElement>;
type TextChangeEvent = React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>;

const FormFields = (): React.ReactElement =>
{
  const { errors, group, onChange } = React.useContext(GroupFormContext);
  const { t } = useTranslation("groupForm");
  const onChange_peoplePickerSingle = React.useCallback(
    (fieldName: keyof ISiteGroupEditable) => (newValue: IPeoplePickerGroupOrPerson[]) =>
      (onChange?.({ [fieldName]: newValue[0] })),
    [onChange]
  );
  const onChange_radio = React.useCallback(
    (fieldName: keyof ISiteGroupEditable) => (_: RadioChangeEvent, data: RadioGroupOnChangeData) =>
      (onChange?.({ [fieldName]: data.value === "true" })),
    [onChange]
  );
  const onChange_text = React.useCallback(
    (fieldName: keyof ISiteGroupEditable) => (_: TextChangeEvent, data: InputOnChangeData) =>
      (onChange?.({ [fieldName]: data.value })),
    [onChange]
  );
  return (<div className={styles.formFields}>
    <Field
      label={t("label.Title")}
      required={true}
      validationMessage={errors?.Title}
      validationState={errors?.Title ? "error" : "none"}
    ><Input defaultValue={group.Title} onChange={onChange_text("Title")} /></Field>
    <Field
      label={t("label.Description")}
      required={false}
      validationMessage={errors?.Description}
      validationState={errors?.Description ? "error" : "none"}
    ><Textarea defaultValue={group.Description} onChange={onChange_text("Description")} resize="vertical" /></Field>
    <Field
      label={t("label.OwnerTitle")}
      required={true}
      validationMessage={errors?.OwnerTitle}
      validationState={errors?.OwnerTitle ? "error" : "none"}
    >
      <PeoplePicker initialData={[group.Owner]} multiSelect={false} onChange={onChange_peoplePickerSingle("Owner")} />
    </Field>
    <Field
      label={t("label.OnlyAllowMembersViewMembership")}
      required={true}
      validationMessage={errors?.OnlyAllowMembersViewMembership}
      validationState={errors?.OnlyAllowMembersViewMembership ? "error" : "none"}
    >
      <RadioGroup
        defaultValue={group.OnlyAllowMembersViewMembership?.toString?.()}
        layout="vertical"
        name="OnlyAllowMembersViewMembership"
        onChange={onChange_radio("OnlyAllowMembersViewMembership")}
      >
        <Radio label={t("choicesViewMembership.false")} value="false" />
        <Radio label={t("choicesViewMembership.true")} value="true" />
      </RadioGroup>
    </Field>
    <Field
      label={t("label.AllowMembersEditMembership")}
      required={true}
      validationMessage={errors?.AllowMembersEditMembership}
      validationState={errors?.AllowMembersEditMembership ? "error" : "none"}
    >
      <RadioGroup
        defaultValue={group.AllowMembersEditMembership?.toString?.()}
        layout="vertical"
        name="AllowMembersEditMembership"
        onChange={onChange_radio("AllowMembersEditMembership")}
      >
        <Radio label={t("choicesEditMembership.false")} value="false" />
        <Radio label={t("choicesEditMembership.true")} value="true" />
      </RadioGroup>
    </Field>
    <Field
      label={t("label.AllowRequestToJoinLeave")}
      required={true}
      validationMessage={errors?.AllowRequestToJoinLeave}
      validationState={errors?.AllowRequestToJoinLeave ? "error" : "none"}
    >
      <RadioGroup
        defaultValue={group.AllowRequestToJoinLeave?.toString?.()}
        layout="vertical"
        name="AllowRequestToJoinLeave"
        onChange={onChange_radio("AllowRequestToJoinLeave")}
      >
        <Radio label={t("choicesYesNo.false")} value="false" />
        <Radio label={t("choicesYesNo.true")} value="true" />
      </RadioGroup>
    </Field>
    <Field
      label={t("label.AllowRequestToJoinLeave")}
      required={true}
      validationMessage={errors?.AllowRequestToJoinLeave}
      validationState={errors?.AllowRequestToJoinLeave ? "error" : "none"}
      >
      <RadioGroup
        defaultValue={group.AutoAcceptRequestToJoinLeave?.toString?.()}
        disabled={group.AllowRequestToJoinLeave === false}
        layout="vertical"
        name="AutoAcceptRequestToJoinLeave"
        onChange={onChange_radio("AutoAcceptRequestToJoinLeave")}
        >
        <Radio label={t("choicesYesNo.false")} value="false" />
        <Radio label={t("choicesYesNo.true")} value="true" />
      </RadioGroup>
    </Field>
    <Field
      label={t("label.RequestToJoinLeaveEmailSetting")}
      required={false}
      validationMessage={errors?.RequestToJoinLeaveEmailSetting}
      validationState={errors?.RequestToJoinLeaveEmailSetting ? "error" : "none"}
      >
      <Input
        defaultValue={group.RequestToJoinLeaveEmailSetting}
        disabled={group.AllowRequestToJoinLeave === false}
        onChange={onChange_text("RequestToJoinLeaveEmailSetting")}
        type="email"
      />
    </Field>
  </div>);
};
FormFields.displayName = "FormFields";

export default FormFields;