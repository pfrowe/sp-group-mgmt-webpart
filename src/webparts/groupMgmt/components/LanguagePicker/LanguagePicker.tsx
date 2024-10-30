import * as React from "react";
import { Menu, MenuButton, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-components";
import { LocalLanguageRegular } from "@fluentui/react-icons";
import { changeLanguage, ResourceLanguage } from "i18next";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";

const LanguagePicker = (): React.ReactElement =>
{
  const { t } = useTranslation("header");
  const getItems = (): React.ReactElement[] =>
  {
    const hasIdentification = ([, value]: [string, ResourceLanguage]): boolean => (value.identification != null);
    const mapChoice = ([key, { identification }]: [string, ResourceLanguage]): React.ReactElement =>
      (<MenuItem content={identification} key={key} onClick={() => (changeLanguage(key))} />);
    return Object.entries(i18n.options.resources).filter(hasIdentification).map(mapChoice);
  };
  return (<Menu>
    <MenuTrigger disableButtonEnhancement>
      <MenuButton aria-label={t("language.picker")} icon={<LocalLanguageRegular />} />
    </MenuTrigger>
    <MenuPopover><MenuList>{getItems()}</MenuList></MenuPopover>
  </Menu>);
};
LanguagePicker.displayName = "LanguagePicker";

export default LanguagePicker;