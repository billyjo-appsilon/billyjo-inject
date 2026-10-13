const APPLIED_TOKEN_BOOTSTRAP = `<script data-bj-applied-token-bootstrap>!function(){try{var r=(location.hash||"").replace(/^#/,""),p=new URLSearchParams(r),t=p.get("bj_applied")||"";if(!t)return;var n=r.replace(/(^|&)bj_applied=[^&]*(&|$)/,function(_,l,x){return l&&x?"&":""}).replace(/^&|&$/g,"");history.replaceState(history.state,document.title,location.pathname+location.search+(n?"#"+n:""));Object.defineProperty(window,"__bjTakeAppliedToken",{configurable:true,enumerable:false,value:function(){var v=t;t="";try{delete window.__bjTakeAppliedToken}catch(e){}return v}})}catch(e){}}();</script>`;

function ensureAppliedTokenBootstrap(content) {
  const withoutExistingBootstrap = String(content || '')
    .split(APPLIED_TOKEN_BOOTSTRAP)
    .join('');
  return APPLIED_TOKEN_BOOTSTRAP + withoutExistingBootstrap;
}

module.exports = {
  APPLIED_TOKEN_BOOTSTRAP,
  ensureAppliedTokenBootstrap,
};
