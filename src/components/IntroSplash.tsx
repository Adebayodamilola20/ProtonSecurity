import { useEffect, useState } from "react";
import logo from "@/assets/logo.png";

const IntroSplash = () => {
  const [show, setShow] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = "hidden";
    const t1 = setTimeout(() => setLeaving(true), 4000);
    const t2 = setTimeout(() => setShow(false), 5000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = "";
    };
  }, [show]);

  if (!show) return null;

  return (
    <div className={`px-intro ${leaving ? "px-leave" : ""}`} aria-hidden="true">
      <style>{css}</style>
      <div className="px-inner">
        <img src={logo} alt="" className="px-logo" />
        <div className="px-text">
          <div className="px-slide">
            <span className="px-name">PROTON</span>
            <span className="px-sub">Security Services Nigeria Limited</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const css = `
.px-intro{position:fixed;inset:0;z-index:9999;background:#0b1530;display:flex;align-items:center;justify-content:center;transition:transform .9s cubic-bezier(.76,0,.24,1)}
.px-leave{transform:translateY(-100%)}
.px-inner{display:flex;align-items:center;padding:0 16px;transition:opacity .4s,transform .9s cubic-bezier(.76,0,.24,1)}
.px-leave .px-inner{opacity:0;transform:translateY(60px)}
.px-logo{position:relative;z-index:1;width:min(32vw,190px);flex-shrink:0;opacity:0;transform:scale(.9);animation:pxIn .9s cubic-bezier(.2,.7,.2,1) .3s forwards}
.px-text{max-width:0;overflow:hidden;animation:pxOpen 1.2s cubic-bezier(.65,0,.35,1) 1.4s forwards}
.px-slide{display:flex;flex-direction:column;padding-left:clamp(10px,2vw,20px);border-left:2px solid #f5b800;white-space:nowrap;transform:translateX(-100%);animation:pxOut 1.2s cubic-bezier(.65,0,.35,1) 1.4s forwards}
.px-name{color:#fff;font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:clamp(28px,8vw,60px);letter-spacing:.18em;line-height:1}
.px-sub{margin-top:8px;color:#f5b800;font-family:'Plus Jakarta Sans',sans-serif;font-weight:600;font-size:clamp(8px,2.2vw,14px);letter-spacing:.22em;text-transform:uppercase}
@keyframes pxIn{to{opacity:1;transform:none}}
@keyframes pxOpen{to{max-width:min(60vw,560px)}}
@keyframes pxOut{to{transform:none}}
@media (prefers-reduced-motion:reduce){.px-intro,.px-intro *{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important}}
`;

export default IntroSplash;
