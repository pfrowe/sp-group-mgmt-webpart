import { ISiteGroupInfo } from "@pnp/sp/site-groups/types";
import { ISiteUserInfo } from "@pnp/sp/site-users/types";
import { IPeoplePickerGroupOrPersonWithEntityData } from "../components/GroupForm/PeoplePicker";

export interface IHashmap<T> { [key: string]: T }

export interface IGroupMemberFlags {
  create: boolean;
  delete: boolean;
}

export interface IGroupMember extends IPeoplePickerGroupOrPersonWithEntityData {
  __flags: IGroupMemberFlags;
}

export interface ISiteGroupWithUsers extends ISiteGroupInfo {
  Users: ISiteUserInfo[];
}

export interface ISiteGroupEditable extends ISiteGroupInfo {
  Members: IGroupMember[];
  Owner: IPeoplePickerGroupOrPersonWithEntityData;
}