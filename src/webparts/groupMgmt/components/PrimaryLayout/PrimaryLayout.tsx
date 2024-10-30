import * as React from "react";
import { FluentProvider } from "@fluentui/react-components";
import "@pnp/sp/webs";
import "@pnp/sp/site-groups/web";
import { useMachine } from "@xstate/react";
import { createMachine } from "xstate";
import defMachine from "./PrimaryLayout.machine";
import GroupList from "../GroupList";
import GroupForm from "../GroupForm";
import LanguagePicker from "../LanguagePicker";
import SolarSystemSpinner from "../SolarSystemSpinner";
import { default as ThemePicker, ITheme } from "../ThemePicker/ThemePicker";
import { useAppContext } from "../../contexts/AppContext";
import { ISiteGroupWithUsers } from "../../helpers/types";
import { useBoundingRect } from "../../hooks";

import styles from "./PrimaryLayout.module.scss";

const PrimaryLayout = (): React.ReactElement =>
{
  const { contextWebpart: { domElement }, sp } = useAppContext();
  const [theme, setTheme] = React.useState<ITheme>({});
  const machine = React.useMemo(() => (createMachine(defMachine)), []);
  const [{ context }, send] = useMachine(machine);
  React.useEffect(() => (send({ type: "INIT", sp }) && undefined), [send, sp]);
  const parentElement = React.useMemo(
    (): HTMLElement|null =>
    {
      const queryWebpart = `[data-sp-web-part-id='${domElement.getAttribute("data-sp-web-part-id")}']`;
      const queryParent = `section.mainContent:has(${queryWebpart}), #workbenchPageContent:has(${queryWebpart})`;
      return document.querySelector(queryParent);
    },
    [domElement]
  );
  const { height } = useBoundingRect(parentElement ?? domElement);
  const [groupSelected, setGroupSelected] = React.useState<ISiteGroupWithUsers>(null);
  const refMain = React.useRef<HTMLElement>(null);
  React.useEffect(
    () =>
    {
      if (refMain.current != null)
      {
        refMain.current.style.height = `${height}px`;
        refMain.current.style.maxHeight = `${height}px`;
      }
    },
    [height, refMain]
  );
  return (
    <FluentProvider theme={theme}>
      <section className={[styles.main, styles[theme?.name ?? "dark"]].join(" ")} ref={refMain}>
        <section className={styles.header}>
          <ThemePicker onChange={setTheme} theme={theme} />
          <LanguagePicker />
        </section>
        {context.show.spinner ? <SolarSystemSpinner height={height} /> : (<></>)}
        {context.show.primary
          ? (<section className={styles.container}>
            <GroupList groups={context.data.groups} groupSelected={groupSelected} onSelectGroup={setGroupSelected} />
            <GroupForm group={groupSelected} />
          </section>)
          : (<></>)
        }
      </section>
    </FluentProvider>
  );
};
PrimaryLayout.displayName = "PrimaryLayout";

export default PrimaryLayout;