import { WebPartContext } from "@microsoft/sp-webpart-base";
import { createContext, useContext, useMemo } from "react";
import { getSP } from "../helpers/sp";
import { SPFI } from "@pnp/sp";

interface IGroupMgmtProps {
  permissions: {
    addMember: boolean;
    createGroup: boolean;
    deleteGroup: boolean;
    removeMember: boolean;
    updateGroup: boolean;
  }
}

interface IAppContext {
  contextWebpart?: WebPartContext;
  properties?: IGroupMgmtProps;
}

interface IAppContextWithSp extends IAppContext {
  sp?: SPFI;
}

const AppContext = createContext<IAppContext>({});

const AppContextProvider = AppContext.Provider;

const useAppContext = (): IAppContextWithSp =>
{
  const { contextWebpart, properties } = useContext(AppContext);
  const sp = useMemo(
    () => (contextWebpart != null ? getSP(contextWebpart.pageContext.legacyPageContext) : null),
    [contextWebpart]
  );
  return { contextWebpart, properties, sp };
};

export { AppContextProvider, IGroupMgmtProps, useAppContext };