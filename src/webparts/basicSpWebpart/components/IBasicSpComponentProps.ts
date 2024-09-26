import { WebPartContext } from "@microsoft/sp-webpart-base";
import { AppMode } from "../BasicSpWebpart";

export interface IBasicSpComponentProps {
  appMode: AppMode
  context: WebPartContext;
  hasTeamsContext: boolean;
  isDarkTheme: boolean;
  userDisplayName: string;
}
