import { SPFI } from "@pnp/sp";
import { assign, createMachine, MachineConfig } from "xstate";
import { ISiteGroupInfo } from "@pnp/sp/site-groups/types";

interface IFilterSettingsDialogContext {
  data: {
    groups: ISiteGroupInfo[];
  }
  show: {
    primary: boolean;
    spinner: boolean;
  }
  sp: SPFI;
}

type IFilterSettingsDialogEvent =
  | { type: "INIT", sp: SPFI }
  | { type: "RELOAD" }

const defMachine: MachineConfig<IFilterSettingsDialogContext, any, IFilterSettingsDialogEvent> = { // eslint-disable-line @typescript-eslint/no-explicit-any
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
        src: async ({ sp }) => (await sp.web.siteGroups()),
        onDone: {
          actions: assign((context, event) => ({ ...context, data: { groups: event.data } })),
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

export default createMachine(defMachine);