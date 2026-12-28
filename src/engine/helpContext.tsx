// @ts-nocheck
/* Contexto global de ayuda contextual interactiva. */
import * as _ from 'react';
import * as b from 'react/jsx-runtime';

export const D=(0,_.createContext)({helpEnabled:!0,toggleHelp:()=>{},setHelpEnabled:()=>{}});

export const O=({children:e})=>{let[t,n]=(0,_.useState)(!0),r=(0,_.useCallback)(()=>{n(e=>!e)},[]);return(0,b.jsx)(D.Provider,{value:{helpEnabled:t,toggleHelp:r,setHelpEnabled:n},children:e})};

export function k(){return(0,_.useContext)(D)}
