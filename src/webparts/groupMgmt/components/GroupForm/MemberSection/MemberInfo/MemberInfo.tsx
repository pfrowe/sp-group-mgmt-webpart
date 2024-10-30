import { Button, Image } from "@fluentui/react-components";
import * as React from "react";
import { useTranslation } from "react-i18next";
import styles from "./MemberInfo.module.scss";
import { useAppContext } from "../../../../contexts/AppContext";
import { IGroupMember } from "../../../../helpers/types";

interface IMemberInfoProps {
  member: IGroupMember;
  onRemove: React.MouseEventHandler;
  onRestore: React.MouseEventHandler;
}

const MemberInfo = ({ member, onRemove, onRestore }: IMemberInfoProps): React.ReactElement =>
{
  const { properties: { permissions } } = useAppContext();
  const profileImage = React.useMemo(
    () => ((member.imageUrl ?? "").replace("size=S", "size=L")),
    [member.imageUrl]
  );
  const { t } = useTranslation("members");
  return (<section className={styles.memberInfo}>
    <section className={styles.memberImage}>
      <Image src={profileImage} />
    </section>
    <section className={styles.memberLines}>
      <div className={styles.memberLine}>
        <div className={styles.lineLabel}>{t("labels.Title")}</div>
        <div>{member.fullName}</div>
      </div>
      <div className={styles.memberLine}>
        <div className={styles.lineLabel}>{t("labels.Email")}</div>
        <div>{member.email}</div>
      </div>
      <div className={styles.memberLine}>
        <div className={styles.lineLabel}>{t("labels.LoginName")}</div>
        <div>{member.login}</div>
      </div>
      {permissions.removeMember
        ? (
          <div className={styles.buttons}>
            { member.__flags.delete
              ? <Button className={styles.restore} onClick={onRestore}>{t("buttons.restore")}</Button>
              : <Button className={styles.remove} onClick={onRemove}>{t("buttons.remove")}</Button>
            }
          </div>
        ) : (<></>)
      }
    </section>
  </section>);
};
MemberInfo.displayName = "MemberInfo";

export default MemberInfo;