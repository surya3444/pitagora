/** First paint later than this, in ms, means a slow connection: no intro. Compiling makes dev slow too. */
const SLOW = process.env.NODE_ENV === "development" ? 1e9 : 500;

/**
 * Runs before first paint. Marks the page for the intro (home page, once per session, motion
 * allowed, connection quick enough that the hero image is not kept waiting), and lets any
 * input skip it. The intro itself is CSS on the header logo, so it needs
 * neither React nor the 3D code, and it never hides text.
 */
export const introScript = `(()=>{
const r=document.documentElement;
try{
const c=navigator.connection||{};
if(c.saveData||/2g|3g/.test(c.effectiveType)||!/^\\/(en\\/?)?$/.test(location.pathname)||location.hash||location.search.includes("stage=")||sessionStorage.intro||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
sessionStorage.intro=1;
}catch{return}
r.dataset.intro="";
new PerformanceObserver(l=>{if(l.getEntriesByName("first-contentful-paint")[0]?.startTime>${SLOW}){delete r.dataset.intro;delete sessionStorage.intro}}).observe({type:"paint",buffered:true});
const mine=()=>document.getAnimations().filter(a=>(a.animationName||"").startsWith("intro-"));
const skip=()=>{if("intro" in r.dataset)mine().forEach(a=>{a.currentTime=Math.max(a.currentTime,1600);a.playbackRate=3})};
["pointerdown","keydown","wheel","touchmove"].forEach(e=>addEventListener(e,skip,{once:true,passive:true}));
addEventListener("animationend",e=>{if(e.animationName==="intro-home")delete r.dataset.intro});
})()`;
/** When the drawn logo is complete and travels to the header, in ms. Same value in globals.css. */
export const INTRO_HOME = 1600;
