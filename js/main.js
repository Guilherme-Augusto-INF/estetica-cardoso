(function(){
"use strict";
/* navbar recolhe ao descer, volta ao subir */
var topo=document.querySelector(".topo"),ultimoY=window.scrollY;
window.addEventListener("scroll",function(){
  var y=window.scrollY;
  if(y>140&&y>ultimoY+4)topo.classList.add("recolhido");
  else if(y<ultimoY-4||y<=140)topo.classList.remove("recolhido");
  ultimoY=y;
},{passive:true});
/* menu mobile */
var btn=document.querySelector(".menu-btn"),nav=document.querySelector(".nav");
if(btn&&nav){
  function fechar(){nav.classList.remove("aberta");btn.setAttribute("aria-expanded","false")}
  btn.addEventListener("click",function(){
    var aberta=nav.classList.toggle("aberta");
    btn.setAttribute("aria-expanded",String(aberta));
  });
  nav.addEventListener("click",function(e){if(e.target.closest("a"))fechar()});
  document.addEventListener("click",function(e){if(!e.target.closest(".topo"))fechar()});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"){fechar();btn.focus()}});
}
/* logo na home volta ao topo */
var marca=document.querySelector(".marca");
if(marca&&document.body.dataset.pagina==="home"){
  marca.addEventListener("click",function(e){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"})});
}
/* faq */
document.querySelectorAll(".faq-item").forEach(function(item){
  var b=item.querySelector(".faq-btn"),corpo=item.querySelector(".faq-corpo");
  b.addEventListener("click",function(){
    var aberto=item.classList.toggle("aberto");
    b.setAttribute("aria-expanded",String(aberto));
    corpo.style.maxHeight=aberto?corpo.scrollHeight+"px":"0px";
  });
});
/* consentimento: nenhum rastreador nesta entrega; guarda so a escolha */
var banner=document.querySelector(".consent");
if(banner){
  var escolha=null;
  try{escolha=localStorage.getItem("cardoso-consentimento")}catch(e){}
  if(!escolha){
    var mostrado=false;var mostrar=function(){if(mostrado)return;mostrado=true;banner.hidden=false};["scroll","pointerdown","keydown"].forEach(function(e){window.addEventListener(e,mostrar,{once:true,passive:true})});setTimeout(mostrar,12000);
  }
  banner.querySelectorAll("[data-consent]").forEach(function(b){
    b.addEventListener("click",function(){
      try{localStorage.setItem("cardoso-consentimento",b.dataset.consent)}catch(e){}
      banner.hidden=true;
    });
  });
}
/* formulario de orcamento -> WhatsApp */
var form=document.querySelector("form.orcamento");
if(form){
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var nome=form.nome.value.trim(),carro=form.carro.value.trim(),
        servico=form.servico.value,detalhe=form.detalhe.value.trim();
    var msg="Olá! Quero um orçamento de "+servico+".";
    if(carro)msg+=" Meu veículo: "+carro+".";
    if(detalhe)msg+=" "+detalhe;
    if(nome)msg+=" ("+nome+")";
    window.open("https://wa.me/5511939549516?text="+encodeURIComponent(msg),"_blank","noopener");
  });
}
})();
