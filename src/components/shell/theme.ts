export const THEME_KEY = "bioprep:theme";

/**
 * Выполняется до первой отрисовки: применяет сохранённую тему,
 * чтобы страница не мигала светлой темой при выбранной тёмной.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
