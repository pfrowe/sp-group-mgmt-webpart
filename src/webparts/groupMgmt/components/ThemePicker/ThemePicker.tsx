import * as React from "react";
import { PartialTheme, Switch, SwitchOnChangeData } from "@fluentui/react-components";
import { WeatherMoonRegular, WeatherSunnyRegular } from "@fluentui/react-icons";
import { useTranslation } from "react-i18next";
import themes from "./ThemePicker.constants";

type ThemeName = "dark" | "light";

export interface ITheme extends PartialTheme {
  name?: ThemeName;
}

interface IThemePickerProps {
  onChange: (newTheme: ITheme) => void;
  theme: ITheme;
}

const ThemePicker = ({ onChange, theme }: IThemePickerProps): React.ReactElement =>
{
  const { t } = useTranslation("header");
  const handleChange = React.useCallback(
    (name: ThemeName) => (onChange?.({ ...themes[name], name })),
    [onChange]
  );
  const icon = React.useMemo(
    () =>
    {
      const label = theme?.name ? t(`theme.${theme?.name}`) : "";
      return (theme?.name === "dark")
        ? <WeatherMoonRegular aria-label={label} />
        : <WeatherSunnyRegular aria-label={label} />;
    },
    [t, theme?.name]
  );
  React.useEffect(
    (): void =>
    {
      const getDefaultThemeName = (): ThemeName =>
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      handleChange(getDefaultThemeName());
    },
    [handleChange]
  );
  const onChange_toggle = (_: React.ChangeEvent<HTMLInputElement>, data: SwitchOnChangeData): void =>
    (handleChange(data.checked ? "dark" : "light"));
  return (
    <Switch label={icon} checked={theme?.name === "dark"} onChange={onChange_toggle} />
  );
};
ThemePicker.displayName = "ThemePicker";

export default ThemePicker;