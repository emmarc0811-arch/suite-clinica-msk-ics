// @ts-nocheck
/* Contexto bilingüe CA/ES (localStorage ics_msk_lang) y utilidades de idioma. */
import * as _ from 'react';
import * as b from 'react/jsx-runtime';

export const x=`ics_msk_lang`;

export function S(){try{if(typeof window<`u`&&window.localStorage){let e=window.localStorage.getItem(x);if(e===`es`||e===`ca`)return e}}catch{}return`ca`}

export function C(e,t,n){return e===`ca`?t:n}

export const w=(0,_.createContext)({lang:`ca`,isCa:!0,setLang:()=>void 0,tr:e=>e});

export const T=({children:e})=>{let[t,n]=(0,_.useState)(()=>S());(0,_.useEffect)(()=>{try{typeof window<`u`&&window.localStorage&&window.localStorage.setItem(x,t)}catch{}typeof document<`u`&&(document.documentElement.lang=t,document.title=t===`ca`?`Suite Clínica de Cribratge Musculoesquelètic (ICS · APiC / CatSalut)`:`Suite Clínica Musculoesquelética (ICS · APiC / CatSalut)`)},[t]);let r=(0,_.useCallback)(e=>{n(e)},[]),i=(0,_.useCallback)((e,n)=>t===`ca`?e:n,[t]);return(0,b.jsx)(w.Provider,{value:{lang:t,isCa:t===`ca`,setLang:r,tr:i},children:e})};

export function E(){return(0,_.useContext)(w)}
