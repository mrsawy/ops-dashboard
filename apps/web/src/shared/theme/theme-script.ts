export const STORAGE_KEY = 'ops.theme';
export const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Runs in <head> before anything is drawn, so a dark page never flashes white. Follows the device
 * until the user chooses.
 */
export const THEME_SCRIPT = `(function(){try{var c=localStorage.getItem('${STORAGE_KEY}')}catch(e){}
var d=c?c==='dark':matchMedia('${DARK_QUERY}').matches;
document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light'})()`;
