import * as React from "react";
import { IBasicSpComponentProps } from "./IBasicSpComponentProps";
import SolarSystemSpinner from "./SolarSystemSpinner";
import "./BasicSpComponent.module.scss";

const BasicSpComponent = (props: IBasicSpComponentProps): React.ReactElement<IBasicSpComponentProps>  =>
{
  const [displayWidth, setDisplayWidth] = React.useState(props.context.domElement.getBoundingClientRect().width);
  React.useEffect(
    () =>
    {
      const onResize = (): void => (setDisplayWidth(props.context.domElement.getBoundingClientRect().width));
      window.addEventListener("resize", onResize);
      return () => (window.removeEventListener("resize", onResize));
    },
    [props.context.domElement, setDisplayWidth]
  );
  return (<section><SolarSystemSpinner width={displayWidth} /></section>);
};
BasicSpComponent.displayName = "BasicSpComponent";

export default BasicSpComponent;