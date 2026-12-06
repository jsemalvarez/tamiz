/** Tema claro u oscuro: lo comparten el script de <head> (servidor) y el botón (cliente). */

export type Tema = "claro" | "oscuro";

export const CLAVE_TEMA = "tema";
export const CONSULTA_OSCURO = "(prefers-color-scheme: dark)";

/**
 * Corre en <head> antes de pintar, para que no haya un destello del tema equivocado.
 * Usa la elección guardada o, si no hay, la preferencia del sistema.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CLAVE_TEMA}");if(t!=="claro"&&t!=="oscuro")t=matchMedia("${CONSULTA_OSCURO}").matches?"oscuro":"claro";document.documentElement.setAttribute("data-tema",t)}catch(e){}})()`;
