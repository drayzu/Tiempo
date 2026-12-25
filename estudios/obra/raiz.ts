/** Where the public files are, from wherever this page is: the built code lives in `assets/`, next to them. */
const aqui = import.meta.url;
export const RAIZ = import.meta.env.DEV ? '/' : new URL('../', aqui).href;
