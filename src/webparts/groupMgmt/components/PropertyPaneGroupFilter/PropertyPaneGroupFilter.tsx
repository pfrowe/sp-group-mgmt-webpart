/* eslint-disable @microsoft/spfx/pair-react-dom-render-unmount */

import { Filter16Filled, Filter16Regular } from "@fluentui/react-icons";
import { IPropertyPaneField, PropertyPaneFieldType } from "@microsoft/sp-property-pane";
import * as React from "react";
import * as ReactDom from "react-dom";
import { useTranslation } from "react-i18next";
import FilterSettingsDialog from "./FilterSettingsDialog";
import { ITheme } from "../ThemePicker/ThemePicker";
import { AppContextProvider, IAppContext } from "../../contexts/AppContext";
import { IPropertyFieldComponentContext, IPropertyPaneGroupFilterValue } from "../../helpers/types";
import styles from "./PropertyPaneGroupFilter.module.scss";
import _ from "lodash";

export interface IPropertyPaneGroupFilterProps extends IPropertyPaneGroupFilterValue {
  context: IAppContext;
  initialData: IPropertyPaneGroupFilterValue;
  key: string;
  label: string;
  onPropertyChange(propertyPath: string, oldValue: any, newValue: any): void; // eslint-disable-line @typescript-eslint/no-explicit-any
  properties: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  targetSiteUrl?: string;
  theme?: ITheme;
}

type IChangeCallback = (targetProperty: string, newValue: IPropertyPaneGroupFilterValue) => any | void; // eslint-disable-line @typescript-eslint/no-explicit-any

interface IPropertyPaneGroupFilterPropsInternal extends IPropertyPaneGroupFilterProps {
  onChange?: IChangeCallback;
  onRender(elem: HTMLElement, _: IPropertyFieldComponentContext, changeCallback: IChangeCallback): void;
  onDispose(elem: HTMLElement): void;
  targetProperty: string;
}

const PropertyPaneGroupFilterHost = (
  { initialData, onChange, onPropertyChange, properties, targetProperty, theme }: IPropertyPaneGroupFilterPropsInternal
): JSX.Element =>
{
  const value: IPropertyPaneGroupFilterValue = React.useMemo(
    () =>
    {
      const {
        AllowMembersEditMembership, Description, OnlyAllowMembersViewMembership, Owner, OwnerTitle, Title
      } = initialData;
      return { AllowMembersEditMembership, Description, OnlyAllowMembersViewMembership, Owner, OwnerTitle, Title };
    },
    [initialData]
  );
  const { t } = useTranslation();
  const filterNotNull = ([key, value]: [PropertyKey, unknown]): boolean => ((key !== "Owner") && (value != null));
  const mapFilterValue = ([key]: [PropertyKey, unknown]): JSX.Element => (
    <div className={styles.filterEnabled} key={`${properties.key}--${key.toString()}`}>
      <Filter16Filled />
      <span className={styles.filterLabel}>{t(`groupForm:label.${key.toString()}`)}</span>
    </div>
  );
  const onFilterChange = React.useCallback(
    (newValue: IPropertyPaneGroupFilterValue) =>
    {
      const setPropertyValue = (properties: Record<string, any>, targetProperty: string, value: any): void => // eslint-disable-line @typescript-eslint/no-explicit-any
      {
        if (properties != null) 
        {
          if (!~targetProperty.indexOf(".")) 
          {
            properties[targetProperty] = value;
          }
          else 
          {
            _.set(properties, targetProperty, value);
          }
        }
      };
      setPropertyValue(properties, targetProperty, newValue);
      onPropertyChange(targetProperty, initialData, newValue);
      onChange?.(targetProperty, newValue);
    },
    [initialData, onChange, onPropertyChange, properties, targetProperty]
  );
  const filtersEnabled = React.useMemo(
    () => (Object.entries(value).filter(filterNotNull)),
    [value]
  );
  return (<>
    <div>{properties.label}</div>
    <div className={styles.filterList}>
      {
        filtersEnabled.length
        ? (<>{filtersEnabled.map(mapFilterValue)}</>)
        : (
          <div className={styles.filterEnabled} key={`${properties.key}--none`}>
            <Filter16Regular />
            {t("config:filters.noFiltersEnabled")}
          </div>
        )
      }
    </div>
    <FilterSettingsDialog onChange={onFilterChange} theme={theme} value={value} />
  </>);
};
PropertyPaneGroupFilterHost.displayName = "PropertyPaneGroupFilterHost";

class PropertyPaneGroupFilterBuilder
{
  static displayName = "PropertyPaneGroupFilterBuilder";
  context: IAppContext;
  customProperties: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  initialData: IPropertyPaneGroupFilterValue;
  key: string;
  label: string;
  onPropertyChange: (propertyPath: string, oldValue: any, newValue: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
  properties: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  targetProperty: string;
  targetSiteUrl: string;
  type: PropertyPaneFieldType;
  value: IPropertyPaneGroupFilterValue;
  constructor(_targetProperty: string, _properties: IPropertyPaneGroupFilterPropsInternal)
  {
    this.render = this.render.bind(this);
    this.type = PropertyPaneFieldType.Custom;
    this.context = _properties.context;
    this.customProperties = _properties.properties;
    this.initialData = _properties.initialData;
    this.key = _properties.key;
    this.label = _properties.label;
    this.onPropertyChange = _properties.onPropertyChange;
    this.properties = _properties;
    this.properties.onDispose = this.dispose;
    this.properties.onRender = this.render;
    const {
      AllowMembersEditMembership, Description, OnlyAllowMembersViewMembership, OwnerTitle, Title
    } = _properties.initialData;
    this.targetProperty = _targetProperty;
    this.value = { AllowMembersEditMembership, Description, OnlyAllowMembersViewMembership, OwnerTitle, Title };
  }

  render(elem: HTMLElement, _: IPropertyFieldComponentContext, changeCallback: IChangeCallback): void
  {
    ReactDom.render((
      <AppContextProvider value={this.context}>
        <PropertyPaneGroupFilterHost
          {...this.value}
          context={this.context}
          initialData={this.initialData}
          key={this.key}
          label={this.label}
          onChange={changeCallback}
          onDispose={this.dispose}
          onPropertyChange={this.onPropertyChange}
          onRender={this.render}
          properties={this.customProperties}
          targetProperty={this.targetProperty}
          theme={this.properties.theme}
        />
      </AppContextProvider>
    ), elem);
  }

  dispose(): void
  {
    console.log("PropertyPaneGroupFilterBuilder::dispose");
  }
}

export default function PropertyPaneGroupFilter(
  targetProperty: string,
  properties: IPropertyPaneGroupFilterProps
): IPropertyPaneField<IPropertyPaneGroupFilterProps>
{
  return new PropertyPaneGroupFilterBuilder(
    targetProperty,
    { ...properties, targetProperty, onDispose: null, onRender: null }
  );
}