import { SPFI } from "@pnp/sp";
import { assign, DoneInvokeEvent, MachineConfig } from "xstate";
import { ISiteGroupWithUsers } from "../../helpers/types";

interface IPrimaryLayoutContext {
  data: {
    groups: ISiteGroupWithUsers[];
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

const defMachine: MachineConfig<IPrimaryLayoutContext, any, IPrimaryLayoutEvent> = { // eslint-disable-line @typescript-eslint/no-explicit-any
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
      entry: [assign((context) => ({ ...context, data: { groups: [] }, show: { primary: false, spinner: true }}))],
      invoke: {
        src: async ({ sp }) => (await sp.web.siteGroups.expand("Users")()),
        onDone: {
          actions: assign(
            (context, event: DoneInvokeEvent<ISiteGroupWithUsers[]>) => (
              { ...context, data: { groups: event.data } }
            )
          ),
          target: "ready"
        }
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
};

export default defMachine;