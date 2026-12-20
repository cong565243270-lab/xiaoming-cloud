const n={};function r(t,o,a=5e3){const c=n[t];if(c&&Date.now()-c.at<a)return c.promise;const e=o();return n[t]={at:Date.now(),promise:e},e.catch(()=>delete n[t]),e}export{r as c};
