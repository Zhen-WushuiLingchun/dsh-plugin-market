//#region src/index.js
/** Host half of the persistent plugin-market bundle. */
const name = "dsh-plugin-market";
/**
* Keep one Host Loader row so dsh-client-modules discovers this package's
* `dsh.client` declaration and loads its browser half.
*/
function apply() {}
//#endregion
export { apply, name };
