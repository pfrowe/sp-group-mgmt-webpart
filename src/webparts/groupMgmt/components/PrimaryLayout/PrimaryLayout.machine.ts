import { SPFI } from "@pnp/sp";
import { assign, createMachine, DoneInvokeEvent } from "xstate";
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
});

export default machine;