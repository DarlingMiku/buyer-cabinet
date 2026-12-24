export const THEME_STORAGE_KEY = 'buyer:appearance'
export const themeBootstrap = `try{document.documentElement.dataset.theme=localStorage.getItem('${THEME_STORAGE_KEY}')==='dark'?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}`
