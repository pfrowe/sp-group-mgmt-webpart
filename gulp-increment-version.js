/* eslint-disable @typescript-eslint/no-var-requires */
const gulp = require("gulp");
/**
 * Increment the version number for the SharePoint package. The version number is a dot-separated collection of four
 * integers progressing from most significant to least significant and identified as follows: Major, Minor, Build,
 * Revision. This function uses a schema such that Revision always reflects the timestamp (YYYYMMDDhhmm) when the
 * version number was set. Aside from Revision, whenever a more significant number is incremented, the less significant
 * numbers are reset to zero: if Major is incremented, Minor and Build are reset to zero; if Minor is incremented, Build
 * is reset to zero.
 * 
 * @example gulp increment-version
 *  This default execution updates the Revision.
 * @example gulp increment-version --part (major|minor|build|revision)
 *  This explicitly indicates which portion of the version number to update.
 * @example gulp increment-version (--M | --major)
 *  This is equivalent to "--part major".
 * @example gulp increment-version (--m | --minor)
 *  This is equivalent to "--part minor".
 * @example gulp increment-version (--b | --build)
 *  This is equivalent to "--part build".
 * @example gulp increment-version (--r | --revision | --timestamp | --ts)
 *  This is equivalent to "--part revision".
 * @modifies ./package.json and ./config/package-solution.json to reflect the new version number.
 */
gulp.task("increment-version", function ()
{
  const pathConfig = "./package.json";
  const pathSolution = "./config/package-solution.json";
  const parts = ["major", "minor", "build", "revision"];
  const mapParts = {
    M: "major",
    major: "major",
    m: "minor",
    minor: "minor",
    b: "build",
    build: "build",
    r: "revision",
    revision: "revision",
    timestamp: "revision",
    ts: "revision"
  };
  const fs = require("fs");
  const args = require("yargs").argv;
  const pkgConfig = require(pathConfig);
  const pkgSolution = require(pathSolution);
  let partToIncrement = [...parts].pop();
  const promise_writeFile = (pathFile, valueJson) => (resolve) =>
    (fs.writeFile(pathFile, JSON.stringify(valueJson, null, 2), null, resolve));
  const getNewVersion = (oldVersion, partToIncrement) =>
  {
    const indexIncrement = ~parts.indexOf(partToIncrement) ? parts.indexOf(partToIncrement) : parts.length - 1;
    let newVersion = [...oldVersion.slice().slice(0, indexIncrement + 1), ...[0, 0, 0, 0].slice(indexIncrement + 1)];
    if (indexIncrement < newVersion.length)
    {
      newVersion[indexIncrement] = parseInt(newVersion[indexIncrement]) + 1;
      if (newVersion[indexIncrement] >= 1000)
      {
        newVersion = getNewVersion(oldVersion, parts[indexIncrement - 1]);
      }
    }
    return newVersion;
  };
  if ((args.part != null) && ~parts.indexOf(args.part))
  {
    partToIncrement = args.part ?? [...parts].pop();
  }
  else if (Object.keys(mapParts).filter((part) => (args[part] != null)).length)
  {
    partToIncrement = Object.entries(mapParts).filter(([key]) => (args[key])).map(([, value]) => (value)).shift();
  }
  const oldVersion = pkgConfig.version.split(".");
  const newVersion = getNewVersion(oldVersion, partToIncrement);
  pkgConfig.version = newVersion.join(".");
  pkgSolution.solution.version = newVersion.join(".");
  console.log(
    "Incrementing " + partToIncrement + ":\t" +
    "\x1b[32m" + oldVersion.join(".") +
    "\t\x1b[0m==>\t" +
    "\x1b[1m\x1b[32m" + newVersion.join(".") + "\x1b[0m");
  return Promise.all([
    new Promise(promise_writeFile(pathConfig, pkgConfig)),
    new Promise(promise_writeFile(pathSolution, pkgSolution))
  ]).then(() => (newVersion));
});
