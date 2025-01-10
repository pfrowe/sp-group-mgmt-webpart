import { SPFI } from "@pnp/sp";
import { ISiteGroupInfo } from "@pnp/sp/site-groups";
import "@pnp/sp/sites";
import { assign, createMachine, DoneInvokeEvent } from "xstate";

interface IPrimaryLayoutContext {
  data: {
    groups: ISiteGroupInfo[];
  }
  show: {
    primary: boolean;
    spinner: boolean;
  }
  sp: SPFI;
}

type IPrimaryLayoutEvent =
  | { type: "INIT", sp: SPFI }
  | { type: "RELOAD" }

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
    data: { groups: [] },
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
        data: { groups: [] as ISiteGroupInfo[] },
        show: { primary: false, spinner: true }
      }))],
      invoke: [
        {
          src: async ({ sp }) => (await sp.web.siteGroups()),
          onDone: {
            actions: assign(
              (context, event: DoneInvokeEvent<ISiteGroupInfo[]>) => ({ ...context, data: { groups: event.data } })
            ),
            target: "ready"
          }
        },
        {
          src: readHierarchy
        }
      ]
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