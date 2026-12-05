/* Самопроверка логики ux100/ux101: вставить в консоль собранного приложения (www/index.html).
   Меняет текущего персонажа — запускать на тестовом, не на настоящем. Итог: «selfcheck: OK» или список ошибок. */
(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),bad=[],ok=(c,m)=>{if(!c)bad.push(m);};
  const save0=JSON.stringify(C);try{
  // 1) бросок характеристик: 11 кубов 1..5, ОЗ и Судьба, пятёрок сверх двух нет (кроме повторной пятёрки)
  C.settings.fives=true;C.stats.hp=null;C.stats.fate=null;C.cls.i=3;STEP=1;render();await w(50);
  document.getElementById("rollPool").click();await w(50);const s=C.stats;
  ok(s.pool.length===11&&s.pool.every(v=>v>=1&&v<=5),"бросок: 11 кубов 1..5");
  ok(s.hp>=11&&s.hp<=15&&s.fate>=4&&s.fate<=6,"бросок: ОЗ d5+10 и Судьба d3+3");
  ok(s.fv5===true&&stepStatus(C,compute(C),1)!=="done","бросок: правило пятёрок отмечено, шаг ещё не готов");
  // 2) «Распределить по классу»: отброшен меньший, 10 значений, опора получает наибольшие
  document.getElementById("autoAssign").click();await w(50);
  const kept=keptPool(C).map(Number).sort((a,b)=>b-a),bk=parseBase(C).keys;
  ok(Number(s.pool[s.drop])===Math.min(...s.pool.map(Number)),"распределение: отброшен меньший кубик");
  ok(SKEYS.every(k=>s.assign[k]!=null),"распределение: все 10 характеристик");
  ok(bk.every((k,i)=>s.assign[k]===kept[i]),"распределение: опора класса получила наибольшие");
  ok(stepStatus(C,compute(C),1)==="done","распределение: шаг готов");
  // 3) инициатива: число из результата (в т.ч. с типографским «−») записывается в бой
  STEP=10;render();await w(50);let neg=false;
  for(let i=0;i<40&&!neg;i++){const b=document.querySelector("[data-rollini]");if(!b)break;b.click();await w(30);
    const v=document.querySelector("#rollNow .verdict"),m=v&&v.textContent.match(/Инициатива:\s*([-−]?\d+)/),x=CB().ini;
    ok(m&&x&&x.n===Number(m[1].replace("−","-")),"инициатива: записано "+(x&&x.n)+", в результате "+(m&&m[1]));if(m&&/[-−]/.test(m[1]))neg=true;}
  ok(neg,"инициатива: за 40 бросков не выпало отрицательной — проверка минуса не состоялась");
  }catch(e){bad.push("исключение: "+e.message);}
  Object.keys(C).forEach(k=>delete C[k]);Object.assign(C,JSON.parse(save0));save();STEP=7;render();
  console.log(bad.length?"selfcheck: ОШИБКИ\n- "+bad.join("\n- "):"selfcheck: OK");})();
