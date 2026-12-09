export type GameLanguage='th'|'en';
export function gameLanguage():GameLanguage{return localStorage.getItem('emberwick.lang')==='en'?'en':'th'}
export function text(th:string,en:string):string{return gameLanguage()==='en'?en:th}
