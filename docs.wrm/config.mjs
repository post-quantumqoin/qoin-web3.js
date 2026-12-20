import { inspect } from "util";

import * as qoin from "../lib.esm/index.js";
import { version } from "../lib.esm/_version.js";

import { getModifiedTime } from "../lib.esm/_admin/utils/git.js";

const title = "qoin-web3.js";

const subtitle = (function(version) {
    const dash = version.indexOf("-");
    if (dash === -1) { return version; }
    return version.substring(dash + 1);
})(version);

const extraLinks = function() {
    return [
      `link-browser-bundle [qoin-web3.min.js](https:/\/github.com/post-quantumqoin/qoin-web3.js/tree/main/dist)`,
      `link-browser-wordlists [wordlists-extra.min.js](https:/\/github.com/post-quantumqoin/qoin-web3.js/tree/main/dist)`,
    ];
}

export default {
  title, subtitle,

  // Where all the basic documentation is
  docRoot: ".",

  // Where all the code is for the jsdocs API crawler
  codeRoot: "../src.ts/index.ts",

  // Place all files in the /v0.1/ folder
  prefix: "v0.1",

  // Prepare the context for running the examples
  contextify: function(context) {
    Object.assign(context, qoin);
    context.INFURA_APIKEY = process.env.INFURA_APIKEY || undefined;

    context.provider = new qoin.InfuraProvider("mainnet", context.INFURA_APIKEY);
    context.provider._requestRate = 1;
    context.Uint8Array = Uint8Array;

    qoin.InfuraProvider.prototype[inspect.custom] = function(depth, options, inspect) {
      if (depth > 0) { return `InfuraProvider { ... }`; }
      // Does this cause infinite recursion??
      return this;
    };

    qoin.Interface.prototype[inspect.custom] = function(depth, options, inspect) {
      if (depth > 0) { return `Interface { ... }`; }
      // Does this cause infinite recursion??
      return this;
    };

    qoin.Fragment.prototype[inspect.custom] = function(depth, options, inspect) {
      if (depth > 0) { return `${ this.constructor.name } { ... }`; }
      // Does this cause infinite recursion??
      return this;
    };
  },

  // The base URL to use for the <src> links
  srcBaseUrl: "https:/\/github.com/post-quantumqoin/qoin-web3.js/blob/main/src.ts/{FILENAME}#L{LINENO}",

  // Used at the bottom of each page to indicate the last-modified-time.
  // This uses the most recent time in the repo that the file was
  // updated.
  getTimestamp: function(path) {
      return getModifiedTime(path);
  },

  // All the links to pull in
  links: [
    "./links/javascript.txt",
    "./links/npm.txt",
    "./links/projects.txt",
    "./links/ricmoo.txt",
    "./links/specs.txt",
    "./links/wiki.txt",
    extraLinks
  ],

  // Extra files to copy over to the /static folder
  staticFiles: [
    "logo.svg",
    "social.jpg"
  ]
};
