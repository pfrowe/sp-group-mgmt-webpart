import { ISiteGroupInfo } from "@pnp/sp/site-groups";
import * as React from "react";
import { IPeoplePickerGroupOrPerson, IPropertyPaneGroupFilterValue } from "../helpers/types";
import { useAppContext } from "../contexts/AppContext";

type SiteGroupTestFunction = (group: ISiteGroupInfo) => boolean;

export type IGroupFilterDetails = Partial< Record<keyof ISiteGroupInfo, boolean> >;

interface IGroupFilterResult {
  getDetails: (group: ISiteGroupInfo) => IGroupFilterDetails;
  isPassing: (group: ISiteGroupInfo) => boolean;
}

const useGroupFilter = (
  {
    AllowMembersEditMembership: filterAllowMembersEditMembership,
    Description: filterDescription,
    OnlyAllowMembersViewMembership: filterOnlyAllowMembersViewMembership,
    Owner: filterOwner,
    OwnerTitle: filterOwnerTitle,
    Title: filterTitle
  }: IPropertyPaneGroupFilterValue
): IGroupFilterResult =>
{
  const { contextWebpart: { pageContext: { user } }, sp } = useAppContext();
  const [userGroups, setUserGroups] = React.useState<ISiteGroupInfo[]>([]);
  React.useEffect(
    () => (sp.web.siteUsers.getByEmail(user.email).groups().then(setUserGroups) && undefined),
    [sp, user.email]
  );
  const filterByString = React.useCallback(
    (filterText: string|null, testString: string) =>
    {
      const getRegex = (): RegExp|null =>
      {
        let result = null;
        try
        {
          result = new RegExp(filterText, "i"); // eslint-disable-line @rushstack/security/no-unsafe-regexp
        }
        catch
        { /* The filter text isn't a regular expression, so we'll just do a plain text match. */ }
        return result;
      };
      const regex = getRegex();
      let result = false;
      if (regex != null)
      {
        result = regex.test(testString);
      }
      else
      {
        result = !!~testString.toLocaleLowerCase().indexOf(filterText.toLocaleLowerCase());
      }
      return result;
    },
    []
  );
  const isPassingAllowMembersEditMembership = React.useCallback(
    ({ AllowMembersEditMembership }: ISiteGroupInfo) =>
    {
      return (filterAllowMembersEditMembership == null) ||
        (filterAllowMembersEditMembership === AllowMembersEditMembership);
    },
    [filterAllowMembersEditMembership]
  );
  const isPassingDescription = React.useCallback(
    ({ Description }: ISiteGroupInfo) =>
      ((filterDescription == null) || filterByString(filterDescription, Description)),
    [filterByString, filterDescription]
  );
  const isPassingOnlyAllowMembersViewMembership = React.useCallback(
    ({ OnlyAllowMembersViewMembership }: ISiteGroupInfo) =>
    {
      return (filterOnlyAllowMembersViewMembership == null) ||
        (filterOnlyAllowMembersViewMembership === OnlyAllowMembersViewMembership);
    },
    [filterOnlyAllowMembersViewMembership]
  );
  const isPassingOwnerTitle = React.useCallback(
    ({ OwnerTitle }: ISiteGroupInfo) =>
    {
      const mapDisplayName = ({ fullName }: IPeoplePickerGroupOrPerson): string => (fullName);
      const mapGroupTitle = ({ Title }: ISiteGroupInfo): string => (Title);
      let result = filterOwner == null;
      if (!result)
      {
        switch (filterOwner)
        {
          case "current":
            result = (OwnerTitle === user.displayName);
            break;
          case "currentAndGroups":
            result = !!~[user.displayName, ...userGroups.map(mapGroupTitle)].indexOf(OwnerTitle);
            break;
          case "specific":
            result = !!~(filterOwnerTitle ?? []).map(mapDisplayName).indexOf(OwnerTitle);
            break;
        }
      }
      return result;
    },
    [filterOwner, filterOwnerTitle, user.displayName, userGroups]
  );
  const isPassingTitle = React.useCallback(
    ({ Title }: ISiteGroupInfo) => ((filterTitle == null) || filterByString(filterTitle, Title)),
    [filterByString, filterTitle]
  );
  const isPassing = React.useCallback(
    (group: ISiteGroupInfo) =>
    {
      const tests = [
        isPassingAllowMembersEditMembership, isPassingDescription, isPassingOnlyAllowMembersViewMembership,
        isPassingOwnerTitle, isPassingTitle
      ];
      return tests.every((test) => (test(group)));
    },
    [
      isPassingAllowMembersEditMembership, isPassingDescription, isPassingOnlyAllowMembersViewMembership,
      isPassingOwnerTitle, isPassingTitle
    ]
  );
  const getDetails = React.useCallback(
    (group: ISiteGroupInfo): IGroupFilterDetails =>
    {
      const tests: Partial< Record<keyof ISiteGroupInfo, SiteGroupTestFunction> > = {
        AllowMembersEditMembership: isPassingAllowMembersEditMembership,
        Description: isPassingDescription,
        OnlyAllowMembersViewMembership: isPassingOnlyAllowMembersViewMembership,
        OwnerTitle: isPassingOwnerTitle,
        Title: isPassingTitle
      };
      return Object.fromEntries(Object.entries(tests).map(([key, test]) => ([key, test(group)])));
    },
    [
      isPassingAllowMembersEditMembership, isPassingDescription, isPassingOnlyAllowMembersViewMembership,
      isPassingOwnerTitle, isPassingTitle
    ]
  );
  return { getDetails, isPassing };
};

export default useGroupFilter;