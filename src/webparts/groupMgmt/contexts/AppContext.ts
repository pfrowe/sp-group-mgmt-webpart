import { WebPartContext } from "@microsoft/sp-webpart-base";
import { SPFI } from "@pnp/sp";
import { createContext, useContext, useMemo } from "react";
import { getSP } from "../helpers/sp";
import { IPropertyPaneGroupFilterValue } from "../helpers/types";
import { ITheme } from "../components/ThemePicker/ThemePicker";

interface IGroupMgmtProps {
  filters: IPropertyPaneGroupFilterValue;
  permissions: {
    addMember: boolean;
    createGroup: boolean;
    deleteGroup: boolean;
    removeMember: boolean;
    updateGroup: boolean;
  }
}

export interface IAppContext {
  contextWebpart?: WebPartContext;
  properties?: IGroupMgmtProps;
  setTheme?: (newTheme: ITheme) => void;
  theme?: ITheme;
}

interface IAppContextWithSp extends IAppContext {
  sp?: SPFI;
}

const AppContext = createContext<IAppContext>({});

const AppContextProvider = AppContext.Provider;

const useAppContext = (): IAppContextWithSp =>
{
  const { contextWebpart, properties, setTheme, theme } = useContext(AppContext);
  const sp = useMemo(
    () => (contextWebpart != null ? getSP(contextWebpart.pageContext.legacyPageContext) : null),
    [contextWebpart]
  );
  return { contextWebpart, properties, setTheme, sp, theme };
};

export { AppContextProvider, IGroupMgmtProps, useAppContext };