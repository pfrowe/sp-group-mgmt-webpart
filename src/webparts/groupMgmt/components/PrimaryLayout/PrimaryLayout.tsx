import * as React from "react";
import { FluentProvider } from "@fluentui/react-components";
import { PrincipalType } from "@pnp/sp";
import "@pnp/sp/webs";
import { ISiteGroupInfo } from "@pnp/sp/site-groups";
import "@pnp/sp/site-groups/web";
import { useMachine } from "@xstate/react";
import machine from "./PrimaryLayout.machine";
import GroupList from "../GroupList";
import GroupForm from "../GroupForm";
import LanguagePicker from "../LanguagePicker";
import SolarSystemSpinner from "../SolarSystemSpinner";
import { default as ThemePicker } from "../ThemePicker/ThemePicker";
import { useAppContext } from "../../contexts/AppContext";
import { useBoundingRect, useGroupFilter } from "../../hooks";

import styles from "./PrimaryLayout.module.scss";

const PrimaryLayout = (): React.ReactElement =>
{
  const { properties, contextWebpart: { domElement, pageContext }, setTheme, theme, sp } = useAppContext();
  const [{ context }, send] = useMachine(machine);
  const { isPassing } = useGroupFilter(properties.filters);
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
  const { top } = useBoundingRect(domElement ?? parentElement);
  const [groupSelected, setGroupSelected] = React.useState<ISiteGroupInfo>(null);
  const onCreate = React.useCallback(
    (): void =>
    {
      const newGroup: ISiteGroupInfo = {
        AllowMembersEditMembership: undefined,
        AllowRequestToJoinLeave: undefined,
        AutoAcceptRequestToJoinLeave: undefined,
        Description: "",
        Id: 0,
        IsHiddenInUI: false,
        LoginName: "",
        OnlyAllowMembersViewMembership: undefined,
        OwnerTitle: pageContext.user.displayName,
        PrincipalType: PrincipalType.SharePointGroup,
        RequestToJoinLeaveEmailSetting: undefined,
        Title: ""
      };
      setGroupSelected(newGroup);
    },
    [pageContext.user.displayName, setGroupSelected]
  );
  const refresh = React.useCallback((): void => (send("RELOAD") && undefined), [send]);
  const refMain = React.useRef<HTMLElement>(null);
  const height = React.useMemo(() => (window.innerHeight - top), [top]);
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
  const groupsFiltered = React.useMemo(
    () => (context.data.groups.filter(isPassing)),
    [context.data.groups, isPassing]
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
            <GroupList
              groups={groupsFiltered}
              groupSelected={groupSelected}
              onSelectGroup={setGroupSelected}
              users={context.data.users}
            />
            <GroupForm group={groupSelected} onCreate={onCreate} refresh={refresh} />
          </section>)
          : (<></>)
        }
      </section>
    </FluentProvider>
  );
};
PrimaryLayout.displayName = "PrimaryLayout";

export default PrimaryLayout;