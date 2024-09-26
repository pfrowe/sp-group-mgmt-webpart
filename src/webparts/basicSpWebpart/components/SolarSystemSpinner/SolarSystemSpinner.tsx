import * as React from "react";

import styles from "./SolarSystemSpinner.module.scss";

interface ISolarSystemSpinnerProps
{
  height?: number;
  width?: number;
}

const SolarSystemSpinner = (
  { height, width }: ISolarSystemSpinnerProps
): React.ReactElement<ISolarSystemSpinnerProps> =>
{
  const [defaultHeight, defaultWidth] = React.useMemo(() => ([512, 1024]), []);
  const [viewHeight, viewWidth] = React.useMemo(
    () =>
    {
      let resultHeight: number;
      let resultWidth: number;
      if ((height != null) && (width != null))
      {
        resultHeight = height;
        resultWidth = width;
      }
      else if (height != null)
      {
        resultHeight = height;
        resultWidth = height * 2;
      }
      else if (width != null)
      {
        resultHeight = width / 2;
        resultWidth = width;
      }
      else
      {
        resultHeight = defaultHeight;
        resultWidth = defaultWidth;
      }
      return [resultHeight, resultWidth];
    },
    [defaultHeight, defaultWidth, height, width]
  );
  const radiusSun = React.useMemo(() => (128), []);
  const getCircularPath = React.useCallback(
    (distanceFromSun) =>
    {
      const radiusPath = radiusSun + distanceFromSun;
      return [
        `m-${radiusPath},0`, // Move to the starting point (9 o'clock)
        `a ${radiusPath},${radiusPath} 0 1,1 ${radiusPath * 2},0`, // clockwise to 3 o'clock
        `a ${radiusPath},${radiusPath} 0 1,1 ${radiusPath * -2},0` // clockwise back to 9 o'clock
      ].join(" ");
    },
    [radiusSun]
  );
  const getEarthPath = React.useCallback(
    (distanceFromSun, heightEarthImage) => // This assumes height and width are the same for Earth image.
    {
      const cxSun = viewWidth / 2;
      const cySun = viewHeight / 2;
      const radiusPath = radiusSun + distanceFromSun;
      return [
        `M${cxSun - radiusPath - (heightEarthImage / 2)},${cySun - (heightEarthImage / 2)}`,
        `a ${radiusPath},${radiusPath} 0 1,1 ${radiusPath * 2},0`,
        `a ${radiusPath},${radiusPath} 0 1,1 ${radiusPath * -2},0`
      ].join(" ");
    },
    [radiusSun, viewHeight, viewWidth]
  );
  const distanceJupiter = React.useMemo(
    () => (Math.max(62, Math.min(168, viewHeight - (radiusSun + 62), viewWidth - (radiusSun + 62)))),
    [radiusSun, viewHeight, viewWidth]
  );
  const stars = React.useMemo(
    () => 
    {
      const generateStar = (): React.ReactElement =>
      {
        const cx = Math.floor(Math.random() * viewWidth);
        const cy = Math.floor(Math.random() * viewHeight);
        const dur = (Math.random() * 10) + 10;
        const r = (Math.random() * 2) + 1;
        const pathDraw = [
          `M ${cx},${cy}`,
          `m ${-r},0`,
          `a ${r},${-r},0,0,0,${r},${-r}`, // clockwise arc to 12 o'clock
          `a ${r},${r},0,0,0,${r},${r}`, // clockwise arc to 3 o'clock
          `a ${-r},${r},0,0,0,${-r},${r}`, // clockwise arc to 6 o'clock
          `a ${-r},${-r},0,0,0,${-r},${-r}`, // clockwise arc to 9 o'clock
          "z" // close the path  
        ].join(" ");
        const pathMove = `m0,0 H-${cx + 4} M${(viewWidth + 4) - cx},0 H0`;
        return (
          <path className={styles.star} d={pathDraw}>
            <animateMotion begin="0s" dur={`${dur}s`} path={pathMove} repeatCount="indefinite" />
          </path>
        );
      };
      const stars = [];
      for (let i = 0; i < (viewHeight / 2); ++i)
      {
        stars[i] = generateStar();
      }
      return stars;
    },
    [viewHeight, viewWidth]
  );
  return (
    <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="jupiterGradient" x1="0%" x2="0%" y1="0%" y2="100%">
          <stop offset="0%" stop-color="rgba(70, 61, 49, 1)" />
          <stop offset="9%" stop-color="rgba(133, 120, 107, 1)" />
          <stop offset="11%" stop-color="rgba(133, 120, 107, 1)" />
          <stop offset="16%" stop-color="rgba(145, 145, 141, 1)" />
          <stop offset="32%" stop-color="rgba(145, 145, 141, 1)" />
          <stop offset="33%" stop-color="rgba(84, 52, 54, 1)" />
          <stop offset="43%" stop-color="rgba(84, 52, 54, 1)" />
          <stop offset="44%" stop-color="rgba(142, 133, 124, 1)" />
          <stop offset="61%" stop-color="rgba(142, 133, 124, 1)" />
          <stop offset="62%" stop-color="rgba(124, 108, 94, 1)" />
          <stop offset="68%" stop-color="rgba(124, 108, 94, 1)" />
          <stop offset="69%" stop-color="rgba(84, 54, 47, 1)" />
          <stop offset="76%" stop-color="rgba(84, 54, 47, 1)" />
          <stop offset="77%" stop-color="rgba(121, 111, 104, 1)" />
          <stop offset="84%" stop-color="rgba(121, 111, 104, 1)" />
          <stop offset="85%" stop-color="rgba(116, 107, 94, 1)" />
          <stop offset="95%" stop-color="rgba(105, 95, 88, 1)" />
          <stop offset="100%" stop-color="rgba(85, 69, 57, 1)" />
        </linearGradient>
        <radialGradient id="sunGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
          <stop offset="0%" stop-color="#e28c0d" />
          <stop offset="100%" stop-color="#cccc00" />
        </radialGradient>
        <pattern id="earth-map" patternUnits="userSpaceOnUse" height="75" width="75">
          <rect x="0" y="0" height="75" width="150" fill="#3d519c" />
          <image x="-75" y="0" height="75" width="150" href="data:image/png;base64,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">
            <animate
              attributeType="XML"
              attributeName="x"
              from="-75"
              to="0"
              dur="1.31s"
              repeatCount="indefinite"
              restart="always"
            />
          </image>
        </pattern>
        <symbol id="earth-system" height="75" width="75" viewBox="0 0 75 75">
          <circle cx="0" cy="0" fill="#888888" id="moon-back" r="4.08">
            <animateMotion
              begin="0s"
              dur="1.31s"
              path="M5,37.5 a 30,15 0 1,1 60,0 a 30,15 0 1,1 -60,0"
              repeatCount="indefinite"
            />
            <animate
              attributeName="visibility"
              begin="0s"
              from="visible"
              to="hidden"
              dur="1.31s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="37.5" cy="37.5" fill="url(#earth-map)" id="earth" r="15" />
          <circle cx="0" cy="0" fill="#888888" id="moon-fore" r="4.08">
            <animateMotion
              begin="0s"
              dur="1.31s"
              path="M5,37.5 a 30,15 0 1,1 60,0 a 30,15 0 1,1 -60,0"
              repeatCount="indefinite"
            />
            <animate
              attributeName="visibility"
              begin="0s"
              from="hidden"
              to="visible"
              dur="1.31s"
              repeatCount="indefinite"
            />
          </circle>
        </symbol>
      </defs>
      <rect fill="#003" height={viewHeight} width={viewWidth} x="0" y="0" />
      {stars}
      <circle
        cx={viewWidth / 2}
        cy={viewHeight / 2}
        fill="url(#sunGradient)"
        id="sun"
        r={radiusSun}
      />
      <circle cx={viewWidth / 2} cy={viewHeight / 2} fill="url(#jupiterGradient)" id="jupiter" r="32">
        <animateMotion
          begin="0s"
          dur="108.31"
          path={getCircularPath(distanceJupiter)}
          repeatCount="indefinite"
        />
      </circle>
      <circle cx={viewWidth / 2} cy={viewHeight / 2} fill="#8f8c90" id="mercury" r="5.75">
        <animateMotion
          begin="0s"
          dur="2.2s"
          path={getCircularPath(7)}
          repeatCount="indefinite"
        />
      </circle>
      <circle cx={viewWidth / 2} cy={viewHeight / 2} fill="#b97725" id="venus" r="14.24">
        <animateMotion
          begin="0s"
          dur="5.61s"
          path={getCircularPath(32)}
          repeatCount="indefinite"
        />
      </circle>
      <g>
        <use href="#earth-system">
          <animateMotion
            begin="0s"
            dur="9.13s"
            path={getEarthPath(68, 75)}
            repeatCount="indefinite"
          />
        </use>
      </g>
      <circle cx={viewWidth / 2} cy={viewHeight / 2} fill="#c16c4b" id="mars" r="7.98">
        <animateMotion
          begin="0s"
          dur="14.67s"
          path={getCircularPath(120)}
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
};
SolarSystemSpinner.displayName = "SolarSystemSpinner";

export default SolarSystemSpinner;