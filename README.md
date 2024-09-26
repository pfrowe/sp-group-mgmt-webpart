# KBR MIS Basic Webpart

## Table of Contents
   *  [Purpose](#purpose)
   *  [What are the prerequisites for SharePoint custom webpart development?](#what-are-the-prerequisites-for-sharepoint-custom-webpart-development)
   *  [Naming styles to know](#naming-styles-to-know)
   *  [How do I get started with a new webpart?](#how-do-i-get-started-with-a-new-webpart)
   *  [How do I test my webpart?](#how-do-i-test-my-webpart)
   *  [How do I publish my webpart?](#how-do-i-publish-my-webpart)

## Purpose
This webpart serves the purpose of providing the developer with a launching point for the development of SharePoint
custom webparts using React, Fluent UI, and SPFx with PnP.

### Documentation Resources
 * [Fluent UI](https://developer.microsoft.com/en-us/fabric#/controls/web)
 * [React Docs](https://react.dev/)
 * [PnP](https://pnp.github.io/pnpjs/getting-started/)

[[&uarr; Back to Top]](#table-of-contents)
## What are the prerequisites for SharePoint custom webpart development?
You should only need to complete these steps once. Once you&rsquo;ve completed these steps for one webpart, they should
already be met for any future webpart development.

### Node and Node Version Manager
Make sure NodeJS version 18.17 (or a higher minor version of NodeJS 18) is running on your computer to develop webparts
for SharePoint Online. This version restriction is defined by the value of `engines.node` in the `package.json` file.

As the Fluent UI and PnP libraries are maintained, it may become necessary to maintain multiple versions of NodeJS on
your computer and switch between them as you maintain webparts using different versions of these libraries.

Node Version Manager simplifies the process of installing and switching between different versions of NodeJS.
[How do I install and use NVM?](https://www.linode.com/docs/guides/how-to-install-use-node-version-manager-nvm/)

### Git Setup
Make sure to link Git to your Windows certificate store and set up your identification information in Git.
   1. Open a terminal window in VS Code.
   1. Run the following command so that Git will use your Windows certificate store.
      ```
      git config --global http.sslBackend schannel
      ```
   1. Run the following command.
      ```
      git config --global --get user.name
      ```
   1. If the command yields an empty response, run the following command.
      ```
      git config --global --add user.name "User Name"
      ```
      Replace `User Name` with your name, making sure it&rsquo;s wrapped in double-quotes.
   1. Run the following command.
      ```
      git config --global --get user.email
      ```
   1. If the command yields an empty response, run the following command.
      ```
      git config --global --add user.email "useremail@us.kbr.com"
      ```
      Replace `useremail@us.kbr.com` with your email address, making sure it&rsquo;s wrapped in double-quotes.

[[&uarr; Back to Top]](#table-of-contents)
## Naming styles to know
These are the different naming styles to know as you complete the steps below.
* **hyphenated lowercase**<br />
   * Everything is in lowercase.
   * Words are separated by hyphens.
   * Example: `basic-sp-webpart`
* **camel-case**<br />
   * Almost everything is lowercase.
   * There are no spaces between words.
   * The first letter for the first word is lowercase.
   * The first letter for every post-positive word is capitalized.
   * Example: `basicSpWebpart`
* **Pascal-case**<br />
   * Almost everything is lowercase.
   * There are no spaces between words.
   * The first letter for every word is capitalized.
   * Example: `BasicSpWebpart`

[[&uarr; Back to Top]](#table-of-contents)
## How do I get started with a new webpart?
You will need to complete these steps for every webpart you develop, preferably before you make your first Git commit.

   1. Request a repository for your new webpart.
   1. Set up the workspace on your computer by creating a clone of this repository.
   1. Run the following command to install the package dependencies.
      ```
      npm i
      ```
   1. Run the following command to trust the developer certificate.
      ```
      gulp trust-dev-cert
      ```
   1. Update the Gulp Serve settings to point to the workbench where you will do your testing.
      1. Browse to the subsite where you plan to do your testing.
      1. Copy the URL for that subsite to your clipboard.
      1. Open the [Gulp Serve settings file](config/serve.json) in VS Code.
      1. Identify the `initialPage` property.
      1. Replace the portion preceding `/_layouts` with the path to the subsite where you will be testing your webpart.
         * How do I know where I will be testing my webpart? Does your webpart rely on the site to have specific lists or libraries? If so, that is where you will be testing your webpart. If not, you can test your webpart wherever you have access.
         * Make sure to strip anything after the root of the subsite when you do the replace. For instance, if you copied<br />
         `https://kbrcorp.sharepoint.com/sites/gs-us-s-ext-GEMS/BizOps/CAMS/SitePages/Home.aspx`<br />
         to the clipboard, the resulting value of `initialPage` should read<br />
         `https://kbrcorp.sharepoint.com/sites/gs-us-s-ext-GEMS/BizOps/CAMS/_layouts/workbench.aspx`.
      1. Save your changes.
   1. Rename your webpart and choose its icon.<br />
      1. [Browse for a suitable icon](https://developer.microsoft.com/en-us/fluentui#/styles/web/icons#available-icons) and note its name.
      1. Run the following command to update the metadata for your webpart.
         *  It will prompt you for the webpart name, the description, and the icon name.
         *  It will back up each file that it changes.<br />
         ```
         gulp rename-webpart
         ```
[[&uarr; Back to Top]](#table-of-contents)
## How do I test my webpart?
The following command will start the Gulp server so that you can test your webpart in a SharePoint workbench. It will also launch a browser window to the path you specified in the Gulp Serve settings.
```
gulp serve
```
What if I already have a browser window open to the workbench? What if I want to test my webpart in a different browser? What if I just don&rsquo;t want Gulp to automatically open a browser window?
```
gulp serve --nobrowser
```
Do you have the React DevTools extension installed for your browser?
   *  [Chrome Extension](https://chromewebstore.google.com/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
   *  [Edge Extension](https://microsoftedge.microsoft.com/addons/detail/react-developer-tools/gpphkfbcpidddadnkolkpfckpihlkkil)
   *  [Firefox Extension](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

[[&uarr; Back to Top]](#table-of-contents)
## How do I publish my webpart?
You&rsquo;re ready to make your webpart available for the MIS Team to test or others to use. Here&rsquo;s how to publish your webpart.
   1. Is this your first time publishing this webpart? If so, skip this step. Otherwise, increment the version number.
      ```
      gulp increment-version
      ```
      Is this more than a bug fix? Choose the appropriate following command.
      *  `gulp increment-version --build`: _e.g._, <span style="color: green">1.0.0.0</span> &rarr; <span style="color: lime">1.0.1.0</span>
      *  `gulp increment-version --minor`: _e.g._, <span style="color: green">1.0.0.0</span> &rarr; <span style="color: lime">1.1.0.0</span>
      *  `gulp increment-version --major`: _e.g._, <span style="color: green">1.0.0.0</span> &rarr; <span style="color: lime">2.0.0.0</span>
   1. Include or update screenshots of your webpart.
      1. Take screenshots of your app and save them to [the assets folder](./assets/).
      1. Update the [package solution file](./config/package-solution.json).
         1. Identify the `solution.metadata.screenshotPaths` array.
         1. Replace any existing paths with those for your saved screenshots.
         1. Save the package solution file.
   1. Run this series of commands to clear out any old files and build the SharePoint webpart package.
      ```
      gulp clean; gulp bundle --ship; gulp package-solution --ship
      ```
   1. Commit your changes and tag that commit with the new version number.
      1. Switch to the Version Control tab of the sidebar in VS Code.
      1. Provide a descriptive message of the changes you&rsquo;re including in this commit.
      1. Commit your changes and sync them if you have a remote repository set up.
      1. Hover your mouse over the accordion header labeled &ldquo;Source Control&rdquo; immediately above the commit message text box.
      1. Click the ellipsis button to expand the Source Control menu.
      1. Expand the &ldquo;Tags&rdquo; menu and select &ldquo;Create Tag&rdquo;. The menu will close. A prompt labeled &ldquo;Tag name&rdquo; will appear above the editor section and keyboard focus will automatically move there.
      1. Type in the new version number and hit `<Enter>`.
   1. Create a copy of the package file.
      1. Browse to the [package file directory](./sharepoint/solution/).
      1. Right-click the `.sppkg` file and select &ldquo;Copy&rdquo;.
      1. Right-click the `solution` folder and select &ldquo;Paste&rdquo;.
      1. Rename the copy to include the version number and use the `.zip` extension, _e.g._, `basic-sp-webpart 1.0.0.0.zip`.
   1. [Open an Application Services DASH ticket](https://kbrsupport.service-now.com/kbr_sp?id=sc_cat_item&sys_id=2588573adb99f6008481fb37bf9619f4) to publish the webpart.
      1. Use these values when creating the ticket.
         *  **What type of service do you need?**<br />Enhancement.
         *  **Application**<br />Microsoft SharePoint Online
         *  Click the link labeled &ldquo;Add attachments&rdquo; and attach the `.zip` file you created.
      1. Otherwise, complete the fields as appropriate.
      1. Click the button labeled &ldquo;Add to Cart&rdquo;.
      1. After you add the ticket to the cart, you will be asked to provide more information.
         *  **Approver**<br />Select someone who will approve your request quickly. Let that person know why you made this request and encourage them to approve it promptly.
      1. Once the ticket is approved, contact the KBR SPO team and send them the Ticket Number.
   1. Confirm that the webpart has been updated. (These instructions should work until 2 Apr 2026.)
      1. Open the site where the webpart was published.
      1. Browse to Site Contents.
      1. Click the menu button labeled &ldquo;New&rdquo; and select &ldquo;App&rdquo;.
      1. Search for your webpart by name using the search text box in the upper right.
      1. Click the tile for your webpart. Do not click on the button labeled &ldquo;Add&rdquo;.
      1. Click the link labeled &ldquo;Details &amp; Support&rdquo;.
      1. Confirm that the text under the header labeled &ldquo;Latest version&rdquo; matches the latest version you sent to the KBR SPO team.

[[&uarr; Back to Top]](#table-of-contents)