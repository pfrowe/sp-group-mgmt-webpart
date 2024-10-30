import {
  Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, DialogTrigger
} from "@fluentui/react-components";
import * as React from "react";
import { useTranslation } from "react-i18next";

interface IConfirmModalProps {
  labels?: {
    Cancel?: string;
    OK?: string;
  }
  onClose?: (response: boolean) => void;
  title?: string;
  trigger: React.ReactElement;
}

const ConfirmModal = (props: React.PropsWithChildren<IConfirmModalProps>): React.ReactElement =>
{
  const { t } = useTranslation("confirm");
  const {
    labels: { Cancel: labelCancel = t("labels.Cancel"), OK: labelOK = t("labels.OK") } = {},
    title
  } = props;
  const onClick_cancel = React.useCallback(() => (props.onClose?.(false)), [props]);
  const onClick_confirm = React.useCallback(() => (props.onClose?.(true)), [props]);
  return (<Dialog>
    <DialogTrigger>{props.trigger}</DialogTrigger>
    <DialogSurface>
      <DialogBody>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>{props.children}</DialogContent>
        <DialogActions>
          <DialogTrigger><Button onClick={onClick_cancel}>{labelCancel}</Button></DialogTrigger>
          <DialogTrigger><Button appearance="primary" onClick={onClick_confirm}>{labelOK}</Button></DialogTrigger>
        </DialogActions>
      </DialogBody>
    </DialogSurface>
  </Dialog>);
};
ConfirmModal.displayName = "ConfirmModal";

export default ConfirmModal;