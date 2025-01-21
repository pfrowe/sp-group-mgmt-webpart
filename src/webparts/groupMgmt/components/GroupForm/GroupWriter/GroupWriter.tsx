import {
  Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, DialogTrigger, MessageBar
} from "@fluentui/react-components";
import { SPHttpClient } from "@microsoft/sp-http-base";
import { ISiteGroup, ISiteGroupInfo } from "@pnp/sp/site-groups/types";
import { useMachine } from "@xstate/react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { createMachine } from "xstate";
import defMachine from "./GroupWriter.machine";
import styles from "./GroupWriter.module.scss";
import { IGroupMember, IGroupMemberFlags, ISiteGroupEditable } from "../../../helpers/types";
import { useAppContext } from "../../../contexts/AppContext";

export interface IGroupWriterHandle {
  saveGroup: () => Promise<ISiteGroupEditable>;
}

interface IGroupWriterProps {
  group: ISiteGroupEditable;
}

interface ISharePointErrorResponse {
  message: string;
}

const GroupWriter = React.forwardRef(
  ({ group }: IGroupWriterProps, ref: React.Ref<IGroupWriterHandle>): React.ReactElement =>
  {
    const { contextWebpart, sp } = useAppContext();
    const machine = React.useMemo(() => (createMachine(defMachine)), []);
    const [{ context }, send] = useMachine(machine);
    const { t } = useTranslation("writer");
    const onClick_dismiss = (): void => (send({ type: "IDLE" }) && undefined);
    const saveGroup = React.useCallback(
      async (): Promise<ISiteGroupEditable> =>
      {
        const forwardResult = (result: ISiteGroupEditable) => () => (result);
        const onUpdate_done = (): void => (send({ type: "SUCCEEDED" }) && undefined);
        const onUpdate_fail = ({ message }: Error): ISiteGroupEditable => (send({ type: "FAILED", message }) && undefined);
        const updateMembership = ({ Id, Members }: ISiteGroupEditable) => () =>
        {
          const filterByFlag = (flagName: keyof IGroupMemberFlags) => (member: IGroupMember): boolean =>
            (member.__flags[flagName]);
          const mapCreate = (spGroup: ISiteGroup) => ({ login }: IGroupMember) => (spGroup.users.add(login));
          const mapDelete = (spGroup: ISiteGroup) => ({ login }: IGroupMember) =>
            (spGroup.users.removeByLoginName(login));
          const reverseFilterByFlag = (flagName: keyof IGroupMemberFlags) => (member: IGroupMember): boolean =>
            (!member.__flags[flagName]);
          const spGroup = sp.web.siteGroups.getById(Id);
          const promisesCreate = Members.filter(filterByFlag("create")).filter(reverseFilterByFlag("delete"))
            .map(mapCreate(spGroup));
          const promisesDelete = Members.filter(filterByFlag("delete")).map(mapDelete(spGroup));
          return Promise.all([...promisesCreate, ...promisesDelete]);
        };
        const updateOwner = async ({ Id, Owner }: ISiteGroupEditable): Promise<ISiteGroupEditable|void> =>
        {
          const idOwnerParent = Owner.entityData.SPGroupID != null ? 10 : 11; // Refer to ObjectPaths/Property elements
          const xmlUpdate =
          `<Request xmlns="http://schemas.microsoft.com/sharepoint/clientquery/2009" SchemaVersion="15.0.0.0" LibraryVersion="16.0.0.0" ApplicationName="Javascript Library">
            <Actions>
              <ObjectPath Id="19" ObjectPathId="18" />
              <ObjectIdentityQuery Id="20" ObjectPathId="18" />
              <SetProperty Id="21" ObjectPathId="12" Name="Owner">
                <Parameter ObjectPathId="18" />
              </SetProperty>
              <Method Name="Update" Id="22" ObjectPathId="12" />
              <Query Id="23" ObjectPathId="12">
                <Query SelectAllProperties="true">
                  <Properties>
                    <Property Name="Id" ScalarProperty="true" />
                    <Property Name="IsHiddenInUI" ScalarProperty="true" />
                    <Property Name="LoginName" ScalarProperty="true" />
                    <Property Name="Title" ScalarProperty="true" />
                    <Property Name="PrincipalType" ScalarProperty="true" />
                    <Property Name="AllowMembersEditMembership" ScalarProperty="true" />
                    <Property Name="AllowRequestToJoinLeave" ScalarProperty="true" />
                    <Property Name="AutoAcceptRequestToJoinLeave" ScalarProperty="true" />
                    <Property Name="Description" ScalarProperty="true" />
                    <Property Name="OnlyAllowMembersViewMembership" ScalarProperty="true" />
                    <Property Name="OwnerTitle" ScalarProperty="true" />
                    <Property Name="RequestToJoinLeaveEmailSetting" ScalarProperty="true" />
                  </Properties>
                </Query>
              </Query>
            </Actions>
            <ObjectPaths>
              <Method Id="12" ParentId="10" Name="GetById">
                <Parameters>
                  <Parameter Type="Number">${Id}</Parameter>
                </Parameters>
              </Method>
              <Method Id="18" ParentId="${idOwnerParent}" Name="GetById">
                <Parameters>
                  <Parameter Type="Number">${Owner.entityData.SPGroupID ?? Owner.entityData.SPUserID}</Parameter>
                </Parameters>
              </Method>
              <Property Id="10" ParentId="2" Name="SiteGroups" />
              <Property Id="11" ParentId="2" Name="SiteUsers" />
              <Property Id="2" ParentId="0" Name="Web" />
              <StaticProperty Id="0" TypeId="{3747adcd-a3c3-41b9-bfab-4a64dd2f1e0a}" Name="Current" />
            </ObjectPaths>
          </Request>`.replace(/\n/g, "").replace(/\s+/g, " ");
          return (await contextWebpart.spHttpClient.post(
            `${contextWebpart.pageContext.web.absoluteUrl}/_vti_bin/client.svc/ProcessQuery`,
            SPHttpClient.configurations.v1,
            {
              body: xmlUpdate,
              headers: { Accept: "application/json" }
            }
          )).json();
        };
        const writeGroup = async (): Promise<ISiteGroupEditable> =>
        {
          const forwardRequest = (data: ISiteGroupInfo): ISiteGroupEditable =>
            ({ ...group, ...data, OwnerTitle: group.OwnerTitle });
          const writeGroup_fail = (response: ISharePointErrorResponse): ISiteGroupEditable =>
          {
            const error = JSON.parse(response.message.substr(response.message.indexOf("{")))?.["odata.error"] || {};
            throw new Error(error.message.value);
          };
          const {
            AllowMembersEditMembership, AllowRequestToJoinLeave, AutoAcceptRequestToJoinLeave, Description, Id,
            OnlyAllowMembersViewMembership, RequestToJoinLeaveEmailSetting, Title
          } = group;
          const groupToWrite = {
            AllowMembersEditMembership,
            AllowRequestToJoinLeave,
            AutoAcceptRequestToJoinLeave,
            Description,
            Id,
            OnlyAllowMembersViewMembership,
            RequestToJoinLeaveEmailSetting,
            Title
          };
          return (groupToWrite.Id > 0)
            ? sp.web.siteGroups.getById(group.Id).update(groupToWrite).then(forwardRequest).catch(writeGroup_fail)
            : sp.web.siteGroups.add(groupToWrite).then(forwardRequest).catch(writeGroup_fail);
        };
        send({ type: "WRITE" });
        let result = await writeGroup().catch(onUpdate_fail);
        if (result !== undefined)
        {
          const groupUpdated = result as ISiteGroupEditable;
          result = await updateOwner(groupUpdated)
            .then(updateMembership(groupUpdated))
            .then(onUpdate_done)
            .then(forwardResult(groupUpdated))
            .catch(onUpdate_fail);
        }
        return result;
      },
      [contextWebpart.pageContext.web.absoluteUrl, contextWebpart.spHttpClient, group, send, sp.web.siteGroups]
    );
    React.useImperativeHandle(ref, () => ({ saveGroup }));
    return (<Dialog open={context.showDialog}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogContent className={styles.stack}>
            <div>
              <span className={styles.icon}>{context.icon}</span>
              <span>{t(context.status)}</span>
            </div>
            {((context.message ?? "") !== "")
              ? (<MessageBar intent="error">{context.message}</MessageBar>)
              : (<></>)
            }
          </DialogContent>
          {context.showButton
            ? (
              <DialogActions>
                <DialogTrigger>
                  <Button appearance="primary" onClick={onClick_dismiss}>{t("dismiss")}</Button>
                </DialogTrigger>
              </DialogActions>
            ) : (<></>)
          }
        </DialogBody>
      </DialogSurface>
    </Dialog>);
  }
);
GroupWriter.displayName = "GroupWriter";

export default GroupWriter;