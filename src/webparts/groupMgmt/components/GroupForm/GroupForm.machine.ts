import { SPFI } from "@pnp/sp";
import { ISiteGroupInfo } from "@pnp/sp/site-groups";
import { assign, DoneInvokeEvent, MachineConfig } from "xstate";
import { IGroupMember, IPeoplePickerGroupOrPersonWithEntityData } from "../../helpers/types";
import searchPeople from "../../helpers/searchPeople";
import { WebPartContext } from "@microsoft/sp-webpart-base";
import { ISiteUserInfo } from "@pnp/sp/site-users";

interface IGroupFormContext {
  context: WebPartContext;
  group: {
    Info: ISiteGroupInfo;
    Members: IGroupMember[];
    Owner: IPeoplePickerGroupOrPersonWithEntityData;
  };
  show: {
    errors: boolean;
    members: boolean;
    placeholder: boolean;
  },
  sp: SPFI
}

type LoadGroup_GroupFormEvent = { type: "LOAD_GROUP", group: ISiteGroupInfo };

type GroupFormEvent =
  | { type: "FAIL_VALIDATION" }
  | { type: "INIT_SP", context: WebPartContext, sp: SPFI}
  | LoadGroup_GroupFormEvent
  | { type: "SUBMIT" };

const getMembersAndOwner = async (context: IGroupFormContext): Promise<IGroupFormContext> =>
{
  const getMembers = async (): Promise<IGroupMember[]> =>
  {
    const mapUserToMember = (user: ISiteUserInfo): IGroupMember =>
    {
      const getImageUrl = (email: string): string =>
      {
        const urlWeb = context.context.pageContext.web.absoluteUrl;
        return `${urlWeb}/_layouts/15/userphoto.aspx?size=S&accountname=${encodeURIComponent(email)}`;
      };
      return ({
        __flags: { create: false, delete: false },
        description: user.Title,
        email: user.Email,
        fullName: user.Title,
        id: user.Id,
        imageUrl: getImageUrl(user.Email),
        login: user.LoginName
      });
    };
    let result = null;
    try
    {
      result = (await context.sp.web.siteGroups.getById(context.group.Info.Id).users()).map(mapUserToMember);
    }
    catch
    { /* The current user probably cannot read the groups, so leave the result null. */ }
    return result;
  };
  return {
    ...context,
    group: {
      Info: context.group.Info,
      Members: await getMembers(),
      Owner: context.context != null
        ? (await searchPeople(context.group.Info.OwnerTitle, context.context)).shift()
        : null
    }
  };
};

const sendCustomEvent = (type: string, detail: unknown): void =>
{
  window.document.dispatchEvent(new CustomEvent(type, { detail }));
};

const defMachine: MachineConfig<IGroupFormContext, any, GroupFormEvent> = { // eslint-disable-line @typescript-eslint/no-explicit-any
  context: {
    context: null,
    show: {
      errors: false,
      members: false,
      placeholder: true
    },
    sp: null
  } as IGroupFormContext,
  initial: "empty",
  on: {
    INIT_SP: { actions: [assign((_, { context, sp }) => ({ context, sp }))] }
  },
  predictableActionArguments: true,
  states: {
    correcting: {
      entry: [assign((context) => ({ ...context, show: { ...context.show, errors: true, placeholder: false } }))],
      on: {
        LOAD_GROUP: {
          actions: assign(
            (_, { group }) => ({ group: { Info: group, Members: null, Owner: null } } as Partial<IGroupFormContext>)
          ),
          target: "loading"
        },
        SUBMIT: "editing"
      }
    },
    empty: {
      entry: [assign((context) => ({ ...context, show: { errors: false, members: false, placeholder: true } }))],
      on: {
        LOAD_GROUP: {
          actions: assign(
            (_, { group }) => ({ group: { Info: group, Members: null, Owner: null } } as Partial<IGroupFormContext>)
          ),
          target: "loading"
        }
      }
    },
    editing: {
      entry: assign(
        (context) => ({
          ...context,
          show: { errors: false, members: context.group?.Members != null, placeholder: false }
        })
      ),
      on: {
        FAIL_VALIDATION: "correcting",
        LOAD_GROUP: {
          actions: assign(
            (_, { group }) => ({ group: { Info: group, Members: null, Owner: null } } as Partial<IGroupFormContext>)
          ),
          target: "loading"
        }
      }
    },
    loading: {
      invoke: [
        {
          onDone: {
            actions: [
              assign((_, event: DoneInvokeEvent<IGroupFormContext>) => (event.data)),
              (_, event) => (sendCustomEvent("groupForm.loaded", event.data))
            ],
            target: "editing"
          },
          src: getMembersAndOwner
        }
      ]
    }
  }
};

export default defMachine;