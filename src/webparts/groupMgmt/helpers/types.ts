import { BaseComponentContext } from "@microsoft/sp-component-base";
import { SPHttpClient } from "@microsoft/sp-http";
import { ISiteGroupInfo } from "@pnp/sp/site-groups/types";
import { ISiteUserInfo } from "@pnp/sp/site-users/types";

export interface IHashmap<T> { [key: string]: T }

export interface IGroupMemberFlags {
  create: boolean;
  delete: boolean;
}

export interface IGroupMember extends IPeoplePickerGroupOrPersonWithEntityData {
  __flags: IGroupMemberFlags;
}

export interface IPeoplePickerGroupOrPerson {
  description: string;
  email?: string;
  fullName: string;
  id?: number;
  imageUrl?: string;
  initials?: string;
  jobTitle?: string;
  login: string;
}

export interface IPeoplePickerGroupOrPersonWithEntityData extends IPeoplePickerGroupOrPerson {
  entityData?: {
    SPGroupID?: string;
    SPUserID?: string;
    UserKey?: string;
  }
}

export type IPropertyFieldComponentContext =
  Omit<BaseComponentContext, "spHttpClient"> & { spHttpClient: SPHttpClient };

export interface IPropertyPaneGroupFilterValue {
  AllowMembersEditMembership?: boolean;
  Description?: string;
  OnlyAllowMembersViewMembership?: boolean;
  Owner?: "current" | "currentAndGroups" | "specific";
  OwnerTitle?: IPeoplePickerGroupOrPerson[];
  Title?: string;
}

export interface ISiteGroupWithUsers extends ISiteGroupInfo {
  Users: ISiteUserInfo[];
}

export interface ISiteGroupEditable extends ISiteGroupInfo {
  Members: IGroupMember[];
  Owner: IPeoplePickerGroupOrPersonWithEntityData;
}