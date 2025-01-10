import { Button, Dialog, DialogBody, DialogSurface, DialogTitle, DialogTrigger } from "@fluentui/react-components";
import { FolderSearchRegular } from "@fluentui/react-icons";
import * as React from "react";
import { useTranslation } from "react-i18next";

import styles from "./PermissionsExplorer.module.scss";

const PermissionsExplorer = (): React.ReactElement =>
{
  const { t } = useTranslation("groupForm");
  return (<Dialog>
    <DialogTrigger>
      <Button className={styles.marginRight}>
        <FolderSearchRegular className={styles.buttonIcon} />
        {t("permissions.open")}
      </Button>
    </DialogTrigger>
    <DialogSurface>
      <DialogBody>
        <DialogTitle>{t("permissions.title")}</DialogTitle>
      </DialogBody>
    </DialogSurface>
  </Dialog>);
};
PermissionsExplorer.displayName = "PermissionsExplorer";

export default PermissionsExplorer;