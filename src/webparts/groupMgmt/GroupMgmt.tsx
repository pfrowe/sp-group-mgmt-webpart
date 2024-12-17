import { Version } from "@microsoft/sp-core-library";
import { BaseClientSideWebPart } from "@microsoft/sp-webpart-base";
import { IPropertyPaneCheckboxProps, IPropertyPaneConfiguration, IPropertyPaneField, PropertyPaneCheckbox } from "@microsoft/sp-property-pane";
import * as i18next from "i18next";
import * as React from "react";
import * as ReactDom from "react-dom";
import { I18nextProvider } from "react-i18next";
import PrimaryLayout from "./components/PrimaryLayout";
import i18n from "./i18n";
import PropertyPaneGroupFilter from "./components/PropertyPaneGroupFilter";
import { AppContextProvider, IAppContext, IGroupMgmtProps } from "./contexts/AppContext";
import { ITheme } from "./components/ThemePicker/ThemePicker";
import { Theme, webDarkTheme, webLightTheme } from "@fluentui/react-components";
import { get } from "@microsoft/sp-lodash-subset";

export default class GroupMgmt extends BaseClientSideWebPart<IGroupMgmtProps>
{
  static displayName = "GroupMgmt";

  private i18n: i18next.i18n;
  private theme: ITheme;

  private setTheme = (newTheme: ITheme): void => ((this.theme = newTheme) && this.render());

  protected getPropertyPaneConfiguration = (): IPropertyPaneConfiguration =>
  {
    const getCheckboxField = (key: string, i18nkey: string): IPropertyPaneField<IPropertyPaneCheckboxProps> =>
    {
      const checked = get(this.properties, key) as boolean;
      return PropertyPaneCheckbox(
        key, { checked, disabled: false, text: this.i18n.t(i18nkey) }
      );
    };
    const contextValue: IAppContext = {
      contextWebpart: this.context,
      properties: this.properties,
      setTheme: this.setTheme,
      theme: this.theme
    };
    return {
      pages: [
        {
          displayGroupsAsAccordion: true,
          groups: [
            {
              groupName: this.i18n.t("config:groups.filters"),
              groupFields: [
                PropertyPaneGroupFilter(
                  "filters",
                  {
                    ...(this.properties.filters ?? {}),
                    context: contextValue,
                    initialData: this.properties.filters,
                    key: "filters",
                    label: this.i18n.t("config:labels.filters"),
                    properties: this.properties,
                    onPropertyChange: this.onPropertyPaneFieldChanged,
                    theme: this.theme
                  }
                ),
              ]
            },
            {
              groupName: this.i18n.t("config:groups.permissions"),
              groupFields: [
                getCheckboxField("permissions.addMember", "config:labels.permissions.addMember"),
                getCheckboxField("permissions.removeMember", "config:labels.permissions.removeMember"),
                getCheckboxField("permissions.createGroup", "config:labels.permissions.createGroup"),
                getCheckboxField("permissions.deleteGroup", "config:labels.permissions.deleteGroup"),
                getCheckboxField("permissions.updateGroup", "config:labels.permissions.updateGroup")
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
    const getDefaultTheme = (): Theme =>
    {
      return (window.matchMedia("(prefers-color-scheme: dark)").matches ? webDarkTheme : webLightTheme);
    };
    this.i18n = i18n;
    this.theme = getDefaultTheme();
    return super.onInit();
  };

  public render(): void
  {
    ReactDom.render(
      (<I18nextProvider i18n={i18n}>
        <AppContextProvider
          value={
            { contextWebpart: this.context, properties: this.properties, setTheme: this.setTheme, theme: this.theme }
          }
        >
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