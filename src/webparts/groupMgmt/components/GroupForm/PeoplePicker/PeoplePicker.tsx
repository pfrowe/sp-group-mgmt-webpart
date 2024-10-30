import { PrincipalType } from "@pnp/sp";
import "@pnp/sp/site-users";
import {
  Avatar, PersonaProps, Tag, TagPicker, TagPickerControl, TagPickerGroup, TagPickerInput, TagPickerList,
  TagPickerOnOptionSelectData, TagPickerOption
} from "@fluentui/react-components";
import * as React from "react";
import { useTranslation } from "react-i18next";
import styles from "./PeoplePicker.module.scss";
import { useAppContext } from "../../../contexts/AppContext";
import searchPeople from "../../../helpers/searchPeople";
import { IHashmap } from "../../../helpers/types";
import { useDebounce } from "rooks";
import { ISiteUserInfo } from "@pnp/sp/site-users";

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

export interface IPeoplePickerProps {
  allowDuplicate?: boolean;
  deferredValidationTime?: number;
  disabled?: boolean;
  initialData?: IPeoplePickerGroupOrPerson[];
  key?: string;
  multiSelect?: boolean;
  onChange?: (newValue: IPeoplePickerGroupOrPerson[]) => void;
  onGetErrorMessage?: (value: IPeoplePickerGroupOrPerson[]) => string|Promise<string>;
  principalType?: PrincipalType[];
  properties?: {};
  refVirtualParent?: React.Ref<HTMLDivElement>;
  targetSiteUrl?: string;
}

const PeoplePicker = (props: IPeoplePickerProps): React.ReactElement =>
{
  const defaultProps = React.useMemo(
    (): IPeoplePickerProps => ({
      allowDuplicate: false,
      initialData: [],
      multiSelect: false,
      principalType: [PrincipalType.SecurityGroup, PrincipalType.SharePointGroup, PrincipalType.User]
    }),
    []
  );
  const propsConsolidated = React.useMemo(
    (): IPeoplePickerProps => ({ ...defaultProps, ...props }),
    [defaultProps, props]
  );
  const { contextWebpart, sp } = useAppContext();
  const [hashUsers, setHashUsers] = React.useState< IHashmap<ISiteUserInfo> >({});
  React.useEffect(
    () =>
    {
      const getUserHash = (key: keyof ISiteUserInfo) => (users: ISiteUserInfo[]) =>
      {
        const reduceUserHash = (result: IHashmap<ISiteUserInfo>, user: ISiteUserInfo): IHashmap<ISiteUserInfo> =>
          ({ ...result, [user[key].toString()]: user});
        return users.reduce(reduceUserHash, {});
      };
      sp.web.siteUsers().then(getUserHash("Email")).then(setHashUsers);
    },
    [setHashUsers, sp]
  );
  const mapLogin = React.useCallback(({ login }: IPeoplePickerGroupOrPerson) => (login), []);
  const mapPersona = React.useCallback(
    (infoGroupOrPerson: IPeoplePickerGroupOrPerson): PersonaProps =>
    {
      return {
        avatar: infoGroupOrPerson.imageUrl,
        id: infoGroupOrPerson.login,
        itemID: infoGroupOrPerson.id.toString(),
        key: infoGroupOrPerson.email,
        primaryText: infoGroupOrPerson.fullName,
        secondaryText: infoGroupOrPerson.jobTitle
      };
    },
    []
  );
  const updateSearchResults = React.useCallback(
    (
      store: IHashmap<IPeoplePickerGroupOrPersonWithEntityData[]>,
      newResults: IHashmap<IPeoplePickerGroupOrPersonWithEntityData[]>
    ) => ({ ...store, ...newResults }),
    []
  );
  const reducePeopleHash = React.useCallback(
    (key: keyof IPeoplePickerGroupOrPerson) =>
      (result: IHashmap<IPeoplePickerGroupOrPerson>, person: IPeoplePickerGroupOrPerson) =>
      ({ ...result, [person[key]]: person }),
    []
  );
  const [searchResults, saveSearchResults] = React.useReducer(updateSearchResults, {});
  const [searchText, setSearchText] = React.useState("");
  const people = React.useMemo<IPeoplePickerGroupOrPerson[]>(
    () => (Object.values((searchResults[searchText] ?? []).reduce(reducePeopleHash("login"), {}))),
    [reducePeopleHash, searchResults, searchText]
  );
  const setSearchTextDebounced = useDebounce(setSearchText, 500);
  const reduceSelected = React.useCallback(
    (oldValue: IPeoplePickerGroupOrPerson[], data: TagPickerOnOptionSelectData) =>
    {
      const newLogins = data.selectedOptions;
      const oldLogins = oldValue.map(mapLogin);
      let indexValue: number;
      const newValue = [...oldValue];
      if (oldLogins.length > newLogins.length)
      {
        indexValue = oldLogins.indexOf(data.value);
        newValue.splice(indexValue, 1);
      }
      else if (newLogins.length > oldLogins.length)
      {
        indexValue = people.map(mapLogin).indexOf(data.value);
        if (props.multiSelect)
        {
          newValue.push(people[indexValue]);
        }
        else
        {
          newValue.splice(0, newValue.length, people[indexValue]);
        }
      }
      props.onChange?.(newValue);
      return newValue;
    },
    [mapLogin, people, props]
  );
  const [selectedPeople, updateSelection] = React.useReducer(reduceSelected, props.initialData ?? []);
  const selectedLogins = React.useMemo(() => (selectedPeople.map(mapLogin)), [mapLogin, selectedPeople]);
  const selectedPersonas = React.useMemo(() => (selectedPeople.map(mapPersona)), [mapPersona, selectedPeople]);
  const { t } = useTranslation("groupForm");
  const getAvatar = React.useCallback(
    (displayText: string, email: string) =>
    {
      const webUrl = contextWebpart.pageContext.web.absoluteUrl;
      const imageUrl = `${webUrl}/_layouts/15/userphoto.aspx?size=S&accountname=${encodeURIComponent(email)}`;
      return (<Avatar aria-hidden color="colorful" image={{ src: imageUrl }} name={displayText} shape="circular" />);
    },
    [contextWebpart.pageContext.web.absoluteUrl]
  );
  const onOptionSelect = React.useCallback(
    (_: Event|React.SyntheticEvent, data: TagPickerOnOptionSelectData) => (updateSelection(data)),
    [updateSelection]
  );
  const onSearchFieldChanged = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => (setSearchTextDebounced(event.target.value)),
    [setSearchTextDebounced]
  );
  React.useEffect(
    () =>
    {
      const updatePeople = (results: IPeoplePickerGroupOrPersonWithEntityData[]): PersonaProps[] =>
      {
        const mapResult = (searchResult: IPeoplePickerGroupOrPersonWithEntityData): IPeoplePickerGroupOrPersonWithEntityData => (
          (searchResult.entityData.SPGroupID != null)
            ? searchResult
            : { ...searchResult, entityData: { SPUserID: hashUsers[searchResult.email].Id.toString() } }
        );
        saveSearchResults({ [searchText]: results.map(mapResult) });
        return results.map(mapPersona);
      };
      if ((searchText.length > 2) && (searchResults[searchText] === undefined))
      {
        searchPeople(searchText, contextWebpart, propsConsolidated.principalType).then(updatePeople);
      }
    },
    [contextWebpart, hashUsers, mapPersona, propsConsolidated.principalType, searchResults, searchText]
  );
  const mapTagOption = React.useCallback(
    (persona: PersonaProps): React.ReactElement =>
    {
      return (
        <Tag
          key={persona.id}
          media={getAvatar(persona.primaryText as string, persona.key as string)}
          size="medium"
          value={persona.id}
        >{persona.primaryText}</Tag>
      );
    },
    [getAvatar]
  );
  const mapTagPickerOption = React.useCallback(
    (person: IPeoplePickerGroupOrPerson): React.ReactElement =>
    {
      return (
        <TagPickerOption
          key={person.login}
          media={getAvatar(person.fullName, person.email)}
          value={person.login}
        >{person.fullName}</TagPickerOption>
      );
    },
    [getAvatar]
  );
  return (<TagPicker onOptionSelect={onOptionSelect} selectedOptions={selectedLogins}>
    <TagPickerControl>
      <TagPickerGroup aria-label={t("label.peoplePicker.selected")}>
        {selectedPersonas.map(mapTagOption)}
      </TagPickerGroup>
      <TagPickerInput aria-label={t("label.peoplePicker.input")} onChange={onSearchFieldChanged} />
    </TagPickerControl>
    <TagPickerList className={styles.optionList}>
      {people.length > 0 ? people.map(mapTagPickerOption) : t("label.peoplePicker.noResults")}
    </TagPickerList>
  </TagPicker>);
};
PeoplePicker.displayName = "PeoplePicker";

export default PeoplePicker;