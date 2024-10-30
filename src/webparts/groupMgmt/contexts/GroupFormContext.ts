import { createContext, Ref } from "react";
import { IHashmap, ISiteGroupEditable } from "../helpers/types";

interface IGroupFormContext {
  errors?: IHashmap<string>;
  group?: ISiteGroupEditable;
  onChange?: (newValue: Partial<ISiteGroupEditable>) => void;
  refVirtualParent?: Ref<HTMLDivElement>;
}

const GroupFormContext = createContext<IGroupFormContext>({});

export default GroupFormContext;