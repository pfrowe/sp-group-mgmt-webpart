import { WindowNewRegular } from "@fluentui/react-icons";
import { ISiteGroupInfo } from "@pnp/sp/site-groups/types";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { AppContext } from "../../../contexts";

import styles from "./FormTitle.module.scss";

interface IFormTitleProps {
  group?: ISiteGroupInfo;
}

const FormTitle = ({ group }: IFormTitleProps): React.ReactElement =>
{
  const { contextWebpart } = AppContext.useAppContext();
  const { t } = useTranslation("groupForm");
  const url = React.useMemo(
    () => (
      (group.Id > 0)
        ? `${contextWebpart.pageContext.site.absoluteUrl}/_layouts/15/people.aspx?MembershipGroupId=${group.Id}`
        : ""
    ),
    [contextWebpart, group]
  );
  return (group.Id > 0)
    ? (
      <h1 className={styles.title}>
        <a className={styles.titleLink} href={url} rel="noreferrer" target="_blank">
          {group.Title}
          <WindowNewRegular />
        </a>
      </h1>
    ) : (<h1 className={styles.title}>{t("title.newGroup")}</h1>);
};
FormTitle.displayName = "FormTitle";

export default FormTitle;