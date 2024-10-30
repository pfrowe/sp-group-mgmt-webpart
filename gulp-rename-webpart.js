/* eslint-disable @typescript-eslint/no-var-requires */
const gulp = require("gulp");
/**
 * Rename the webpart and its root files, assuming that they're still called BasicSpWebpart. This will update
 * `/package.json`, `/config/config.json`, `/config/package-solution.json`,
 * `/src/webparts/basicSpWebpart/BasicSpWebpart.manifest.json`, and `/src/webparts/basicSpWebpart/BasicSpWebpart.ts`,
 * `/src/webparts/basicSpWebpart/loc/mystrings.d.ts`. It
 * will also rename the `basicSpWebpart` folder and any files starting with `BasicSpWebpart`.
 * 
 * This task uses prompts to interact with the user.
 *  1. It asks the user for the new name to use (and its variations).
 *  2. It asks the user whether to use a new GUID.
*/
gulp.task("rename-webpart", function ()
{
  const _ = require("lodash");
  const childProcess = require("child_process");
  const crypto = require("crypto");
  const fs = require("fs");
  const path = require("path");
  const paths = {
    configJson: "./config/config.json",
    configPackageSolution: "./config/package-solution.json",
    packageJson: "./package.json"
  };
  const readline = require("readline");
  const getOldValues = () =>
  {
    const buildPath = (dirent) => ([dirent.path, dirent.name].join("/"));
    const packageJson = require(paths.packageJson);
    const hyphenated = packageJson.name;
    const webpartFolder = fs.readdirSync("./src/webparts", { withFileTypes: true })
      .filter((dirent) => (dirent.isDirectory()))
      .shift();
    const pathFolder = buildPath(webpartFolder);
    const contentsFolder = fs.readdirSync(pathFolder, { withFileTypes: true });
    const webpartManifest = contentsFolder.filter((dirent) => (/\.manifest\.json$/.test(dirent.name))).shift();
    const webpartScript = contentsFolder.filter((dirent) => (/^\.tsx?$/.test(path.extname(dirent.name)))).shift();
    const pathManifest = buildPath(webpartManifest);
    const pathScript = buildPath(webpartScript);
    const pascalCase = require(pathManifest).alias;
    const camelCase = pascalCase.slice(0, 1).toLowerCase() + pascalCase.slice(1);
    const response = { camelCase, hyphenated, pascalCase, pathFolder, pathManifest, pathScript };
    return response;
  };
  const oldValues = getOldValues();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const configPackageSolution = require(paths.configPackageSolution);
  const manifestWebpart = require(oldValues.pathManifest);
  const getNewWebpartName = async () =>
  {
    const generatePascalCase = (string) => (
      string.replace(/\s+/g, " ")
        .split(" ")
        .map((string) => (string.slice(0, 1).toUpperCase() + string.slice(1).toLowerCase()))
        .join("")
    );
    const generateHyphenatedLowercase = (string) =>
      (string.replace(/\s+/g, " ").split(" ").map((string) => (string.toLowerCase())).join("-"));
    const confirm = (query) => new Promise(
      (resolve, reject) =>
      {
        const checkResponse = (response) =>
        {
          if (~["n", "no", "y", "yes"].indexOf(response.split("\x1b").shift().toLowerCase()))
          {
            if (response.slice(0, 1).toLowerCase() === "y") { resolve(); }
            else { reject(); }
          }
          else
          {
            rl.write(`${codes.red}Please respond with: [y]es or [n]o.\n${codes.reset}`);
            return confirm(query).then(resolve).catch(reject);
          }
        };
        return rl.question(getPaddedQuery(query), checkResponse);
      }
    );
    const getPaddedQuery = (query) =>
    {
      const removeCode = (sub, index) => (index > 0 ? sub.slice(sub.indexOf("m") + 1) : sub);
      const bareQuery = query.split("\x1b").map(removeCode).join("");
      const padding = _.padEnd("", 61 - bareQuery.length);
      return query + padding;
    };
    const prompt = (query, defaultValue = "") => (
      new Promise(
        (resolve) =>
        {
          const checkResponse = (response) =>
          {
            const result = response.split("\x1b").shift().trim() || defaultValue;
            if (result.length > 0) { resolve(result); }
            else
            {
              rl.write(`${codes.red}A value is required.\n${codes.reset}`);
              return prompt(query, defaultValue).then(resolve);
            }
          };
          return rl.question(getPaddedQuery(query), checkResponse);
        }
      )
    );
    try
    {
      const title = await prompt(`${codes.green}What is the name of your new webpart? ${codes.reset}`);
      const defaultHyphenated = generateHyphenatedLowercase(title);
      const defaultIconName = manifestWebpart.preconfiguredEntries?.officeFabricIconFontName ?? "Page";
      const defaultPascalCase = generatePascalCase(title);
      const hyphenated = await prompt(
        `${codes.green}What is the package name [${codes.yellow}${defaultHyphenated}${codes.green}]? ${codes.reset}`,
        defaultHyphenated
      );
      const pascalCase = await prompt(
        `${codes.green}What is the internal name of the webpart ` +
        `[${codes.yellow}${defaultPascalCase}${codes.green}]? ${codes.reset}`,
        defaultPascalCase
      );
      const description = await prompt(`${codes.green}What does this webpart do? ${codes.reset}`);
      const iconName = await prompt(
        `${codes.green}What is the name of the icon to use for this webpart ` +
        `[${codes.yellow}${defaultIconName}${codes.green}]? ${codes.reset}`,
        defaultIconName
      );
      const guid = await confirm(`${codes.green}Get a new GUID for this webpart (y/n)? ${codes.reset}`)
        .then(() => (crypto.randomUUID()))
        .catch(() => (configPackageSolution.solution.id));
      const camelCase = pascalCase.slice(0, 1).toLowerCase() + pascalCase.slice(1);
      return { camelCase, description, guid, hyphenated, iconName, pascalCase, title };
    }
    catch (error)
    {
      console.error("An error occurred:\t", error);
    }
  };
  const updateWebpart = (newValues) =>
  {
    const renameFile = (oldPath, newPath) =>
    {
      // The following stream will suppress any errors.
      try
      {
        // Try using Git so the history is retained when the file is renamed.
        childProcess.execSync(`git mv ${oldPath} ${newPath}`, { stdio: "ignore" });
      }
      catch { fs.renameSync(oldPath, newPath); } // Fall-back to using the OS to rename the file.
    };
    const replaceAll = (text, searchFor, replaceWith) =>
    {
      let resultText = text.replace(searchFor, replaceWith);
      while (~resultText.indexOf(searchFor))
      { resultText = resultText.replace(searchFor, replaceWith); }
      return resultText;
    };
    const updateConfig = (oldValues, newValues) =>
    {
      const configJson = require(paths.configJson);
      const updatedJson = {
        ...configJson,
        bundles: {
          [newValues.hyphenated]: {
            components: [
              {
                entrypoint: `./lib/webparts/${newValues.camelCase}/${newValues.pascalCase}.js`,
                manifest: `./src/webparts/${newValues.camelCase}/${newValues.pascalCase}.manifest.json`
              }
            ]
          }
        },
        localizedResources: {
          [`${newValues.pascalCase}Strings`]: `lib/webparts/${newValues.camelCase}/loc/{locale}.js`
        }
      };
      return Promise.all([
        writeJsonFile(paths.configJson.replace(".json", ".backup.json"), configJson),
        writeJsonFile(paths.configJson, updatedJson)
      ]);
    };
    const updateFolder = (oldValues, newValues) =>
    {
      const pathNewFolder = [path.dirname(oldValues.pathFolder), newValues.camelCase].join("/");
      try { childProcess.execSync(`git mv ${oldValues.pathFolder} ${pathNewFolder}`, { stdio: "ignore" }); }
      catch (error)
      {
        try
        {
          childProcess.execSync(`robocopy ${oldValues.pathFolder} ${pathNewFolder} /E /MOVE`, { stdio: "ignore" });
        }
        catch (error)
        {
          if (!~[0, 1].indexOf(error.status))
          { console.log(`${codes.red}Failed to rename ${oldValues.pathFolder}. Is there a conflict?${codes.reset}`); }
        }
      }      
      console.log(`${codes.blue}Renamed ${oldValues.pathFolder} => ${pathNewFolder}.${codes.reset}`);
    };
    const updateManifest = (oldValues, newValues) =>
    {
      const manifestJson = require(oldValues.pathManifest);
      const pathNewManifest = oldValues.pathManifest.replace(
        path.basename(oldValues.pathManifest),
        newValues.pascalCase + ".manifest.json"
      );
      const updatedManifestJson = {
        ...manifestJson,
        alias: newValues.pascalCase,
        preconfiguredEntries: [
          {
            ...manifestJson.preconfiguredEntries[0],
            description: { default: newValues.description },
            officeFabricIconFontName: newValues.iconName,
            title: { default: newValues.title }
          }
        ]
      };
      renameFile(oldValues.pathManifest, pathNewManifest);
      return Promise.all([
        writeJsonFile(pathNewManifest, updatedManifestJson),
        writeJsonFile(oldValues.pathManifest.replace(".json", ".backup.json"), manifestJson)
      ]);
    };
    const updatePackageJson = (oldValues, newValues) =>
    {
      const packageJson = require(paths.packageJson);
      const updatedPackageJson = {
        ...packageJson,
        description: newValues.description,
        main:
          packageJson.main
            .replace(oldValues.camelCase, newValues.camelCase)
            .replace(oldValues.pascalCase, newValues.pascalCase),
        name: newValues.hyphenated,
        version: "1.0.0.0"
      };
      return Promise.all([
        writeJsonFile(paths.packageJson.replace(".json", ".backup.json"), packageJson),
        writeJsonFile(paths.packageJson, updatedPackageJson)
      ]);
    };
    const updatePackageSolution = (oldValues, newValues) =>
    {
      const packageSolution = require(paths.configPackageSolution);
      const updatedPackageSolution = {
        ...packageSolution,
        paths: {
          zippedPackage: packageSolution.paths.zippedPackage.replace(oldValues.hyphenated, newValues.hyphenated)
        },
        solution: {
          ...packageSolution.solution,
          features: [],
          id: newValues.guid,
          metadata: {
            ...packageSolution.solution.metadata,
            longDescription: { default: newValues.description },
            screenshotPaths: [],
            shortDescription: { default: newValues.description }
          },
          name: newValues.hyphenated,
          title: newValues.title,
          version: "1.0.0.0"
        }
      };
      return Promise.all([
        writeJsonFile(paths.configPackageSolution.replace(".json", ".backup.json"), packageSolution),
        writeJsonFile(paths.configPackageSolution, updatedPackageSolution)
      ]);
    };
    const updateStringDefs = (oldValues, newValues) =>
    {
      const pathStringDefs = [oldValues.pathFolder, "loc/mystrings.d.ts"].join("/");
      const contentStringDefs = fs.readFileSync(pathStringDefs, { encoding: "utf8", flag: "r" });
      const pathBackup = pathStringDefs.replace(".d.ts", ".backup.d.ts");
      const updatedStringDefs = replaceAll(contentStringDefs, oldValues.pascalCase, newValues.pascalCase);
      return Promise.all([
        writeTextFile(pathBackup, contentStringDefs),
        writeTextFile(pathStringDefs, updatedStringDefs)
      ]);
    };
    const updateWebpartScript = (oldValues, newValues) =>
    {
      const contentScript = fs.readFileSync(oldValues.pathScript, { encoding: "utf8", flag: "r" });
      const extScript = path.extname(oldValues.pathScript);
      const pathBackup = oldValues.pathScript.replace(extScript, ".backup" + extScript);
      const pathNewScript = oldValues.pathScript.replace(
        path.basename(oldValues.pathScript),
        newValues.pascalCase + extScript
      );
      const updatedScript = replaceAll(contentScript, oldValues.pascalCase, newValues.pascalCase);
      renameFile(oldValues.pathScript, pathNewScript);
      return Promise.all([
        writeTextFile(pathBackup, contentScript),
        writeTextFile(pathNewScript, updatedScript)
      ]);
    };
    const writeJsonFile = (pathFile, valueJson) =>
    {
      const promise_writeFile = (resolve) =>
        (fs.writeFile(pathFile, JSON.stringify(valueJson, null, 2), null, resolve));
      const result = new Promise(promise_writeFile);
      result.then(() => (console.log(`${codes.blue}${pathFile} saved.${codes.reset}`)));
      return result;
    };
    const writeTextFile = (pathFile, textContent) =>
    {
      const promise_writeFile = (resolve) => (fs.writeFile(pathFile, textContent, null, resolve));
      const result = new Promise(promise_writeFile);
      result.then(() => (console.log(`${codes.blue}${pathFile} saved.${codes.reset}`)));
      return result;
    };
    return Promise.all([
      updateManifest(oldValues, newValues),
      updatePackageJson(oldValues, newValues),
      updatePackageSolution(oldValues, newValues),
      updateWebpartScript(oldValues, newValues),
      updateStringDefs(oldValues, newValues),
      updateConfig(oldValues, newValues)
    ])
      .then(() => (updateFolder(oldValues, newValues)))
      .then(() => (newValues));
  };
  const codes = {
    blue: "\x1b[0;34m",
    green: "\x1b[0;32m",
    purple: "\x1b[0;35m",
    red: "\x1b[0;31m",
    reset: "\x1b[0m",
    yellow: "\x1b[0;33m"
  };
  return getNewWebpartName().then(updateWebpart).then(() => (rl.close()));
});