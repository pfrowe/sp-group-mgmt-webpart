/* globals _spPageContextInfo */
/**
 * This module simplifies the usage of the PnP SP library.
 * 
 * @module sp
 */
import { SPBrowser, spfi, SPFI } from "@pnp/sp";
import "@pnp/sp/fields";
import { IHashmap } from "./types";

export interface SPPageContextInfo {
  webAbsoluteUrl: string;
}

declare global {
  const _spPageContextInfo: SPPageContextInfo | undefined;
}

/**
 * This is a hashmap that stores singleton SP objects for different site/subsite URLs.
 * 
 * @member _sp
 * @memberof sp
 * @private
 */
const _sp: IHashmap<SPFI> = {};

/**
 * Get an [SPFI object]{@link https://pnp.github.io/pnpjs/concepts/auth-spfx/#spfx-sharepoint} for the specified site
 * (or the current site if one isn't provided). This object can then be used with the PnP SP library to interact with
 * the SharePoint site.
 * 
 * @function
 * @memberof sp
 * @param {Object} context Ostensibly, the legacy context provided by SharePoint to an SPFx component.
 * @public
 * @returns {SPFI} The SPFI object that can then be used with the PnP SP library to interact with the SharePoint site.
 */
const getSP = (context: SPPageContextInfo): SPFI =>
{
  let url = context?.webAbsoluteUrl;
  if ((url === undefined) && (_spPageContextInfo !== undefined))
  {
    url = _spPageContextInfo.webAbsoluteUrl;
  }
  if ((_sp[url] ?? null) === null)
  {
    _sp[url] = spfi(url).using(SPBrowser({ baseUrl: url }));
  }
  return _sp[url];
};

export { getSP };