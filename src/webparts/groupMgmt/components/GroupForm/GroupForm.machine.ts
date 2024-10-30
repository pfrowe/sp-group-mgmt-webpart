import { SPFI } from "@pnp/sp";
import { assign, MachineConfig } from "xstate";

interface IGroupFormContext {
  show: {
    errors: boolean;
    placeholder: boolean;
  },
  sp: SPFI
}

type GroupFormEvent =
  | { type: "FAIL_VALIDATION" }
  | { type: "INIT_SP", sp: SPFI}
  | { type: "LOAD_GROUP" }
  | { type: "SUBMIT" };

const defMachine: MachineConfig<IGroupFormContext, any, GroupFormEvent> = { // eslint-disable-line @typescript-eslint/no-explicit-any
  context: {
    show: {
      errors: false,
      placeholder: true
    },
    sp: null
  } as IGroupFormContext,
  initial: "empty",
  on: {
    INIT_SP: { actions: [assign(({ sp }) => ({ sp }))] }
  },
  predictableActionArguments: true,
  states: {
    correcting: {
      entry: [assign((context) => ({ ...context, show: { errors: true, placeholder: false } }))],
      on: { SUBMIT: "editing" }
    },
    empty: {
      entry: [assign((context) => ({ ...context, show: { errors: false, placeholder: true } }))],
      on: { LOAD_GROUP: "editing" }
    },
    editing: {
      entry: [assign((context) => ({ ...context, show: { errors: false, placeholder: false } }))],
      on: { FAIL_VALIDATION: "correcting" }
    }
  }
};

export default defMachine;