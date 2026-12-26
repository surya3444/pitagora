/** First paint later than this, in ms, means a slow connection: no intro. Compiling makes dev slow too. */
const SLOW = process.env.NODE_ENV === "development" ? 1e9 : 500;

/**
 * Runs before first paint. Marks the page for the intro: on the home page, on arrival and on every
 * refresh, if motion is allowed and the connection quick enough not to keep the hero image waiting.
 * Links to a section, the back button and moving around inside the site go straight to the page.
 * Any input skips it. The intro itself is CSS on the header logo, so it needs neither React nor the
 * 3D code, and it never hides text.
 *
 * A refresh starts from the top. Browsers put the page back where it was whatever scrollRestoration
 * says, so the top is held until the intro ends or the visitor acts.
 */
export const introScript = `(()=>{
const r=document.documentElement,how=performance.getEntriesByType("navigation")[0]?.type,again=how==="reload";
try{
const c=navigator.connection||{};
if(c.saveData||/2g|3g/.test(c.effectiveType)||!/^\\/(en\\/?)?$/.test(location.pathname)||location.search.includes("stage=")||(!again&&(location.hash||how==="back_forward"||document.referrer.startsWith(location.origin+"/")))||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
if(again&&location.hash)history.replaceState(history.state,"",location.pathname+location.search);
}catch{return}
r.dataset.intro="";
new PerformanceObserver(l=>{if(l.getEntriesByName("first-contentful-paint")[0]?.startTime>${SLOW})delete r.dataset.intro}).observe({type:"paint",buffered:true});
const top=()=>scrollTo({top:0,behavior:"instant"}),held=["scroll","load"],free=()=>held.forEach(e=>removeEventListener(e,top));
if(again)held.forEach(e=>addEventListener(e,top));
const mine=()=>document.getAnimations().filter(a=>(a.animationName||"").startsWith("intro-"));
const skip=()=>{free();if("intro" in r.dataset)mine().forEach(a=>{a.currentTime=Math.max(a.currentTime,1600);a.playbackRate=3})};
["pointerdown","keydown","wheel","touchmove"].forEach(e=>addEventListener(e,skip,{once:true,passive:true}));
addEventListener("animationend",e=>{if(e.animationName==="intro-home"){free();delete r.dataset.intro}});
})()`;
/** When the drawn logo is complete and travels to the header, in ms. Same value in globals.css. */
export const INTRO_HOME = 1600;
