import * as React from "react";

const useBoundingRect = (domElement: HTMLElement): DOMRect =>
{
  const emptyResult = React.useMemo(() => (new DOMRect()), []);
  const [boundingRect, setBoundingRect] = React.useState(domElement?.getBoundingClientRect?.() ?? emptyResult);
  const onResize = React.useCallback(
    (): void =>
    {
      const rect = domElement?.getBoundingClientRect?.() ?? { height: null, width: null } as DOMRect;
      setBoundingRect(rect);
    },
    [domElement, setBoundingRect]
  );
  React.useEffect(
    () =>
    {
      const interval = setInterval(onResize, 1000);
      return () => (clearInterval(interval));
    },
    [onResize]
  );
  React.useEffect(
    () =>
    {
      window.addEventListener("resize", onResize);
      return () => (window.removeEventListener("resize", onResize));
    },
    [onResize]
  );
  return boundingRect;
};

export default useBoundingRect;