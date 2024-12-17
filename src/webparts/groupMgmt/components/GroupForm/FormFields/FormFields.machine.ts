import { WebPartContext } from "@microsoft/sp-webpart-base";
import { ISiteGroupInfo } from "@pnp/sp/site-groups/types";
import { assign, createMachine, DoneInvokeEvent } from "xstate";
import searchPeople from "../../../helpers/searchPeople";
import { IPeoplePickerGroupOrPersonWithEntityData } from "../../../helpers/types";

interface IFormFieldsMachineContext {
  context: WebPartContext;
  owner: IPeoplePickerGroupOrPersonWithEntityData;
  showFields: boolean;
  title: string;
}

type IFormFieldsMachineEvent =
  | { type: "INIT", context: WebPartContext }
  | { type: "LOAD", group: ISiteGroupInfo };

const machine = createMachine<IFormFieldsMachineContext, IFormFieldsMachineEvent>({
  context: { context: null, owner: null, showFields: false, title: null },
  initial: "waiting",
  on: {
    LOAD: {
      actions: [assign((_, event) => ({ title: event.group.OwnerTitle }))],
      target: "loading"
    }
  },
  predictableActionArguments: true,
  states: {
    loading: {
      entry: [assign({ showFields: false })],
      invoke: {
        src: async ({ context, title }) => ((await searchPeople(title, context)).shift()),
        onDone: {
          actions: [
            assign((_, event: DoneInvokeEvent<IPeoplePickerGroupOrPersonWithEntityData>) => ({ owner: event.data }))
          ],
          target: "ready"
        }
      }
    },
    ready: { entry: [assign({ showFields: true })]},
    waiting: {
      entry: [assign({ showFields: false })],
      on: {
        INIT: { actions: [assign((_, event) => ({ context: event.context }))] }
      }
    }
  }
});

export default machine;