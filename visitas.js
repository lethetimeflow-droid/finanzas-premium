(() => {
  const id = 'G-LCX2EV23CD';
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  const key = 'fp.web.analytics.v1', ttl = 180 * 86400000;
  let active = false;
  const box = document.createElement('section');
  box.hidden = true;
  box.setAttribute('aria-label','Cookies de análisis');
  box.style.cssText = 'position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:9999;background:#102441;color:white;width:min(520px,94vw);padding:20px;border-radius:16px;box-shadow:0 6px 32px #0005;font:15px/1.5 system-ui;max-height:85vh;overflow:auto;box-sizing:border-box';
  box.innerHTML = '<strong>Cookies de análisis</strong><p style="color:white;margin:8px 0">Si aceptas, Google Analytics usará cookies para medir las visitas, las páginas consultadas y los clics hacia la App Store. Puedes utilizar toda la web si rechazas las cookies y cambiar tu decisión en el pie de página.</p><details><summary style="cursor:pointer">Más información sobre privacidad</summary>Con tu consentimiento, Finanzas Premium comparte con Google datos de navegación, dispositivo, procedencia e identificadores de cookies para elaborar estadísticas. Puedes retirar tu consentimiento en «Configurar cookies». Las cookies _ga y _ga_* duran hasta 180 días. La preferencia se guarda en este navegador durante 180 días. Contacto: finanzaspremium.soporte@gmail.com. <a style="color:white;text-decoration:underline" href="https://policies.google.com/technologies/partner-sites?hl=es" target="_blank" rel="noopener noreferrer">Tratamiento de datos por Google</a></details><div style="display:flex;gap:12px;margin-top:12px"></div>';
  document.body.append(box);
  const settings = document.createElement('button');
  settings.textContent = 'Configurar cookies';
  settings.style.cssText='display:block;margin:10px 0;padding:0;color:inherit;background:none;border:none;text-decoration:underline;cursor:pointer;font:inherit';
  (document.querySelector('footer .foot > div:last-child') || document.body).append(settings);
  settings.onclick = () => { box.hidden = false; box.querySelector('button').focus(); };
  function start() {
    if(active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    function tag(){ window.dataLayer.push(arguments); }
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    tag('config',id,{cookie_domain:'none',cookie_path:'/finanzas-premium/',cookie_expires:ttl/1000,cookie_update:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,
      page_referrer:document.referrer.split(/[?#]/)[0]});
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
    document.addEventListener('click',e=>{
      const a = e.target.closest('a');
      if(active && a?.hostname==='apps.apple.com') tag('event','app_store_click');
    });
  }
  for(const allow of [false,true]){
    const b = document.createElement('button');
    b.textContent = allow?'Aceptar':'Rechazar';
    b.style.cssText='flex:1;background:white;color:#102441;border:0;border-radius:8px;font:bold 15px system-ui;padding:12px;cursor:pointer';
    box.querySelector('div').append(b);
    b.onclick = () => {
      try { localStorage.setItem(key,JSON.stringify({allow,until:Date.now()+ttl})); } catch {}
      box.hidden = true;
      if(allow) start();
      else if(active){
        active=false;
        window['ga-disable-'+id]=true;
        for(const name of ['_ga','_ga_'+id.slice(2)]) document.cookie=name+'=; Max-Age=0; Path=/finanzas-premium/';
        location.reload();
      }
    };
  }
  box.hidden = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if(saved?.until>Date.now()){
      box.hidden=true;
      if(saved.allow===true) start();
    }
  } catch {}
})();
