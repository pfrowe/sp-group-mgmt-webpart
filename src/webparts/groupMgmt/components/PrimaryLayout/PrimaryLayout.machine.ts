import { SPFI } from "@pnp/sp";
import { ISiteGroupInfo } from "@pnp/sp/site-groups";
import { ISiteUserInfo } from "@pnp/sp/site-users";
import "@pnp/sp/sites";
import { assign, choose, createMachine, DoneInvokeEvent, raise } from "xstate";

interface IPrimaryLayoutContext {
  data: {
    groups: ISiteGroupInfo[];
    users: ISiteUserInfo[];
  }
  show: {
    primary: boolean;
    spinner: boolean;
  }
  sp: SPFI;
}

type IPrimaryLayoutEvent =
  | { type: "INIT", sp: SPFI }
  | { type: "LOADED" }
  | { type: "RELOAD" }

const checkAllLoaded = choose([{
  actions: [raise(({ type: "LOADED" }))],
  cond: ({ data }: IPrimaryLayoutContext): boolean => ((data.groups.length > 0) && (data.users.length > 0))
}]);

const readHierarchy = async ({ sp }: IPrimaryLayoutContext): Promise<void> =>
{
  /* Get the children and role assignments.
   * await sp.site.rootWeb.expand("Lists/RoleAssignments,RoleAssignments,Webs")();
   */
  /* Get the information for the closest parent from which permissions are inherited.
   * await sp.site.rootWeb.firstUniqueAncestorSecurableObject();
   */
};

const machine = createMachine<IPrimaryLayoutContext, IPrimaryLayoutEvent>({
  context: {
    data: { groups: [], users: [] },
    show: { primary: false, spinner: true },
    sp: null
  },
  initial: "waiting",
  on: { RELOAD: "loading" },
  predictableActionArguments: true,
  states: {
    loading: {
      entry: [assign((context) => ({
        ...context,
        data: { groups: [] as ISiteGroupInfo[], users: [] as ISiteUserInfo[] },
        show: { primary: false, spinner: true }
      }))],
      invoke: [
        {
          src: async ({ sp }) => (await sp.web.siteGroups()),
          onDone: {
            actions: [
              assign(
                (context, event: DoneInvokeEvent<ISiteGroupInfo[]>) =>
                  ({ ...context, data: { ...context.data, groups: event.data } })
              ),
              checkAllLoaded
            ]
          }
        },
        {
          src: async ({ sp }) => (await sp.web.siteUsers.expand("Groups")()),
          onDone: {
            actions: [
              assign(
                (context, event: DoneInvokeEvent<ISiteUserInfo[]>) =>
                  ({ ...context, data: { ...context.data, users: event.data } })
              ),
              checkAllLoaded
            ]
          }
        },
        {
          src: readHierarchy
        }
      ],
      on: {
        LOADED: "ready"
      }
    },
    ready: {
      entry: [assign((context) => ({ ...context, show: { primary: true, spinner: false }}))]
    },
    waiting: {
      on: {
        INIT: {
          actions: [assign((context, { sp }) => ({ ...context, sp }))],
          target: "loading"
        }
      }
    }
  }
});

export default machine;