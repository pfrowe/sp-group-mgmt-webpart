import { Version } from "@microsoft/sp-core-library";
import { BaseClientSideWebPart } from "@microsoft/sp-webpart-base";
import * as i18next from "i18next";
import * as React from "react";
import * as ReactDom from "react-dom";
import { I18nextProvider } from "react-i18next";
import PrimaryLayout from "./components/PrimaryLayout";
import i18n from "./i18n";
import { AppContextProvider, IGroupMgmtProps } from "./contexts/AppContext";
import { IPropertyPaneConfiguration, PropertyPaneCheckbox } from "@microsoft/sp-property-pane";

export default class GroupMgmt extends BaseClientSideWebPart<IGroupMgmtProps>
{
  static displayName = "GroupMgmt";

  private i18n: i18next.i18n;

  protected getPropertyPaneConfiguration = (): IPropertyPaneConfiguration =>
  {
    return {
      pages: [
        {
          displayGroupsAsAccordion: true,
          groups: [
            {
              groupName: this.i18n.t("config:groups.permissions"),
              groupFields: [
                PropertyPaneCheckbox(
                  "permissions.addMember",
                  {
                    checked: this.properties.permissions?.addMember ?? true,
                    disabled: false,
                    text: this.i18n.t("config:labels.permissions.addMember")
                  }
                ),
                PropertyPaneCheckbox(
                  "permissions.removeMember",
                  {
                    checked: this.properties.permissions?.removeMember ?? true,
                    disabled: false,
                    text: this.i18n.t("config:labels.permissions.removeMember")
                  }
                ),
                PropertyPaneCheckbox(
                  "permissions.createGroup",
                  {
                    checked: this.properties.permissions?.createGroup ?? true,
                    disabled: false,
                    text: this.i18n.t("config:labels.permissions.createGroup")
                  }
                ),
                PropertyPaneCheckbox(
                  "permissions.deleteGroup",
                  {
                    checked: this.properties.permissions?.deleteGroup ?? true,
                    disabled: false,
                    text: this.i18n.t("config:labels.permissions.deleteGroup")
                  }
                ),
                PropertyPaneCheckbox(
                  "permissions.updateGroup",
                  {
                    checked: this.properties.permissions?.updateGroup ?? true,
                    disabled: false,
                    text: this.i18n.t("config:labels.permissions.updateGroup")
                  }
                )
              ]
            }
          ],
          header: {
            description: this.i18n.t("config:descriptions.permissions")
          }
        }
      ]
    };
  };

  protected onInit = (): Promise<void> =>
  {
    this.i18n = i18n;
    return super.onInit();
  };

  public render(): void
  {
    ReactDom.render(
      (<I18nextProvider i18n={i18n}>
        <AppContextProvider value={{ contextWebpart: this.context, properties: this.properties }}>
          <PrimaryLayout />
        </AppContextProvider>
      </I18nextProvider>),
      this.domElement
    );
  }

  protected onDispose(): void
  {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version
  {
    return Version.parse("1.0");
  }
}