// botão fixo no celular: aparece quando o botão da abertura sai da tela e some perto da compra
(()=>{const f=document.querySelector('.compra-fixa');if(!f)return;const vis=new Set();const o=new IntersectionObserver(l=>{l.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));f.classList.toggle('on',!vis.size&&scrollY>300)});document.querySelectorAll('[data-cta]').forEach(e=>o.observe(e))})();
// antes e depois: a pessoa arrasta a linha
document.querySelectorAll('.compara input').forEach(i=>i.oninput=()=>{i.parentNode.classList.add('mexeu');i.parentNode.style.setProperty('--x',i.value+'%')});
