import { SPHttpClient } from "@microsoft/sp-http-base";
import { WebPartContext } from "@microsoft/sp-webpart-base";
import { PrincipalSource, PrincipalType } from "@pnp/sp";
import { IPeoplePickerGroupOrPerson, IPeoplePickerGroupOrPersonWithEntityData } from "../components/GroupForm/PeoplePicker";

interface ISearchPeopleResponse {
  value: string;
}

interface ISearchUserResult {
  Description: string;
  DisplayText: string;
  Email: string;
  EntityData: {
    AccountName: string;
    Email: string;
    PrincipalType: string;
    SPGroupID: string;
    SPUserID: string;
    Title: string;
  }
  EntityType: string;
  Key?: string;
  ProviderName: string;
}

const searchPeople = async (
  queryString: string, context: WebPartContext, principalTypes: PrincipalType[] = [PrincipalType.All]
): Promise<IPeoplePickerGroupOrPerson[]> =>
{
  const parseResults = (results: ISearchPeopleResponse): IPeoplePickerGroupOrPerson[] =>
  {
    const filterValid = ({ EntityData, Key }: ISearchUserResult): boolean =>
      ((EntityData?.PrincipalType !== "UNVALIDATED_EMAIL_ADDRESS") && (Key !== null));
    const getUserPhotoUrl = (email: string): string =>
    {
      const urlWeb = context.pageContext.web.absoluteUrl;
      return `${urlWeb}/_layouts/15/userphoto.aspx?size=S&accountname=${encodeURIComponent(email)}`;
    };
    const mapGroupOrPerson = (result: ISearchUserResult): IPeoplePickerGroupOrPerson =>
    {
      const identity: IPeoplePickerGroupOrPersonWithEntityData = {
        description: result.Description,
        email: result.EntityData.Email ?? result.Description,
        entityData: result.EntityData,
        fullName: result.DisplayText,
        id: parseInt(result.EntityData.SPGroupID ?? result.EntityData.SPUserID),
        imageUrl: getUserPhotoUrl(result.EntityData.Email ?? result.Description),
        jobTitle: result.EntityData.Title,
        login: result.Description
      };
      switch (result.EntityType)
      {
        case "User": break;
        case "FormsRole":
        case "SecGroup":
          identity.login = result.ProviderName;
          break;
        default:
          identity.login = result.EntityData.AccountName;
          break;
      }
      return identity;
    };
    return (JSON.parse(results.value) as ISearchUserResult[]).filter(filterValid).map(mapGroupOrPerson);
  };
  const principalTypeSum = principalTypes.reduce((result, value) => (result + value), 0);
  const urlWeb = context.pageContext.web.absoluteUrl;
  const urlRequest = `${urlWeb}/_api/SP.UI.ApplicationPages.ClientPeoplePickerWebServiceInterface.clientPeoplePickerSearchUser`;
  const body = {
    queryParams: {
      AllowEmailAddresses: true,
      AllowMultipleEntities: false,
      AllUrlZones: false,
      MaximumEntitySuggestions: 20,
      PrincipalSource: PrincipalSource.All,
      PrincipalType: principalTypeSum,
      QueryString: queryString
    }
  };
  const httpPostOptions = {
    body: JSON.stringify(body),
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    }
  };
  return (await context.spHttpClient.post(urlRequest, SPHttpClient.configurations.v1, httpPostOptions))
    .json()
    .then(parseResults);
};

export default searchPeople;