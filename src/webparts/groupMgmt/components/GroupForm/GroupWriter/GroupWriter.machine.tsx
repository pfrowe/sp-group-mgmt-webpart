import { Spinner } from "@fluentui/react-components";
import { Checkmark16Regular, Dismiss16Regular } from "@fluentui/react-icons";
import * as React from "react";
import { assign, MachineConfig } from "xstate";
import styles from "./GroupWriter.module.scss";

type GroupWriterEvent =
  | { type: "FAILED", message: string }
  | { type: "IDLE" }
  | { type: "SUCCEEDED" }
  | { type: "WRITE" };

type GroupWriterStatus = "idle" | "pending" | "rejected" | "resolved";

interface IGroupWriterContext {
  icon: React.ReactElement;
  message?: string;
  showButton: boolean;
  showDialog: boolean;
  status: GroupWriterStatus;
}

const defMachine: MachineConfig<IGroupWriterContext, any, GroupWriterEvent> = { // eslint-disable-line @typescript-eslint/no-explicit-any
  context: {
    icon: (<></>),
    message: null,
    showButton: false,
    showDialog: false,
    status: "idle"
  } as IGroupWriterContext,
  initial: "idle",
  predictableActionArguments: true,
  states: {
    failed: {
      entry: [assign(
        (context) => ({
          ...context, icon: (<Dismiss16Regular className={styles.error} />), showButton: true, status: "rejected"
        })
      )],
      on: { IDLE: "idle" }
    },
    idle: {
      entry: [assign((context) => ({ ...context, icon: (<></>), message: "", showDialog: false }))],
      on: { WRITE: "processing" }
    },
    processing: {
      entry: [assign(
        (context) => ({
          ...context, icon: (<Spinner size="small" />), showButton: false, showDialog: true, status: "pending"
        })
      )],
      on: {
        FAILED: {
          actions: [assign((context, event) => ({ ...context, message: event.message }))],
          target: "failed"
        },
        SUCCEEDED: "succeeded"
      }
    },
    succeeded: {
      entry: [assign(
        (context) => ({
          ...context,
          icon: (<Checkmark16Regular className={styles.success} />),
          showButton: true,
          status: "resolved"
        })
      )],
      after: {
        5000: "idle"
      },
      on: { IDLE: "idle" }
    }
  }
};

export default defMachine;