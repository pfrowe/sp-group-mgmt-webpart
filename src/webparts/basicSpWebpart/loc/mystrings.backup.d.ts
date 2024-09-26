declare interface IBasicSpWebpartStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
  AppLocalEnvironmentSharePoint: string;
  AppLocalEnvironmentTeams: string;
  AppSharePointEnvironment: string;
  AppTeamsTabEnvironment: string;
}

declare module 'BasicSpWebpartStrings' {
  const strings: IBasicSpWebpartStrings;
  export = strings;
}
