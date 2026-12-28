// @ts-nocheck
/* Catálogos y mapas de normalización bilingüe CA/ES para Lumbar y Espatlla. */
import { _n } from '../engine/lumbarEngine';

export const En=new Map;

export const Dn=new Map;

export const On=new Map;

export const kn=new Map;

export const An=new Map;

export const jn=new Map;

export function Mn(e,t,n,r){let i=Math.min(n.length,r.length);for(let a=0;a<i;a++){let i=n[a],o=r[a];i&&o&&(e.set(i,o),t.set(o,i))}}

export function Nn(e){_n(e,e=>{En.set(e.key,e.ca),En.set(e.es,e.ca),Dn.set(e.ca,e.key),Dn.set(e.es,e.key),Dn.set(e.id,e.key)})}

export function Pn(e){_n(e,(e,t)=>{if(On.set(e.key,e.ca),On.set(e.es,e.ca),kn.set(e.ca,e.key),kn.set(e.es,e.key),kn.set(e.id,e.key),t){let n=An.get(t);n||(n=new Map,An.set(t,n)),n.set(e.ca,e.key),n.set(e.es,e.key),n.set(e.id,e.key);let r=jn.get(t);r||(r=new Map,jn.set(t,r)),r.set(e.key,e.ca),r.set(e.es,e.ca)}})}

export function Fn(e){let t=Dn.get(e)??e;return t===`Sí (apto para grupo FisioAPiC)`?`Sí (apto para grupo lumbar FisioAPiC)`:t===`No (incapaz de ir al suelo -> valorar 9R o SR)`?`No (excluido de grupo lumbar -> si edad avanzada/fragilidad valorar Grupo Fragilidad FisioAPiC; resto valorar 9R o SR)`:t}

export function In(e,t){if(!e)return``;let n=Fn(e);return t===`ca`?En.get(n)??e:n}

export function Ln(e,t){if(t){let n=An.get(t)?.get(e);if(n)return n}return kn.get(e)??e}

export function Rn(e,t,n){if(!e)return``;let r=Ln(e,n);if(t===`ca`){if(n){let e=jn.get(n)?.get(r);if(e)return e}return On.get(r)??e}return r}

export const zn={TENDON_BIOLOGY:`Consejos de Tendón (48–72h y 12 semanas)`,YELLOW_FLAGS:`Banderas Amarillas (Kinesiofobia / PCS / PSEQ)`,ORANGE_FLAGS:`Banderas Naranjas (Estado de ánimo)`,BLUE_BLACK_FLAGS:`Banderas Azules / Negras (Ámbito laboral)`,SAFETY_NET:`Red de seguridad`,CORTICOID_LIMIT:`Límite de Infiltraciones de Corticoides (≥2)`};

export function Bn(e,t,n){return t===`ca`?(n===`lumbar`?En:On).get(e)??e:zn[e]??e}
