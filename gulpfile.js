/* eslint-disable @typescript-eslint/no-var-requires */
const gulp = require("gulp");
const build = require("@microsoft/sp-build-web");
const path = require("path");

build.addSuppression(/Warning - [sass] The local CSS class 'ms-[^']+' is not camelCase and will not be type-safe./);
build.addSuppression(/export 'default' .+ was not found in /);
const getTasks = build.rig.getTasks;
build.configureWebpack.mergeConfig({
  additionalConfiguration: (prevConfig) =>
  {
    const includeRuleForSourceMapLoader = (rules) =>
    {
      for (const rule of rules)
      {
        if (rule.use && (typeof rule.use === "string") && ~rule.use.indexOf("source-map-loader"))
        {
          rule.include = [path.resolve(__dirname, "lib")];
        }
      }
    };
    prevConfig.module.rules = [
      ...(prevConfig.module.rules || []),
      {
        test: /\.jsx?$/,
        use: {
          loader: "babel-loader",
          options: {
            compact: false,
            plugins: ["@babel/plugin-transform-runtime"],
            presets: ["@babel/preset-env", "@babel/preset-react"],
            sourceType: "unambiguous"
          }
        }
      },
      {
        test: /\.(png|jpe?g|svg|gif)$/,
        use: {
          loader: "file-loader",
          options: {
            name: "images/[hash]-[name].[ext]"
          }
        }
      }
    ];
    includeRuleForSourceMapLoader(prevConfig.module.rules);
    return prevConfig;
  }
});
build.rig.getTasks = function () 
{
  const result = getTasks.call(build.rig);

  result.set("serve", result.get("serve-deprecated"));

  return result;
};
build.tslintCmd.enabled = false;
build.initialize(gulp);
require("./gulp-increment-version.js");
require("./gulp-rename-webpart.js");
