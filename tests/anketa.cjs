const {chromium}=require('playwright-core');
(async()=>{let b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}:{channel:'msedge'});try{for(let width of [320,375,1280]){let p=await b.newPage({viewport:{width,height:870},deviceScaleFactor:1,reducedMotion:'reduce'});p.setDefaultTimeout(10000);p.on('pageerror',e=>console.log(e.message));await p.route('https://**',r=>r.request().url().startsWith(process.env.TEST_SITE||'file:')?r.continue():r.abort());await p.goto(process.env.TEST_SITE||require('url').pathToFileURL(process.cwd()+'/index.html').href);let joinHref=await p.locator('#joinCoin').getAttribute('href');console.log(joinHref);
/* Анкета «Начинающий» открывается с монеты «Участвовать». Открытые тарифы ведут в Chatium. */
const A='https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa?tariff=start';require('assert').equal(joinHref,A);
require('assert').equal(await p.locator('#join .roomreq').count(),1);
require('assert').equal(await p.locator('#pay .roomreq').count(),1);
require('assert').equal(await p.locator('#join .roomreq__title').innerText(),'ВАЖНО — ОБЯЗАТЕЛЬНОЕ УСЛОВИЕ ВХОДА В КОМНАТУ');
require('assert').equal(await p.evaluate(()=>{const box=document.querySelector('#join .roomreq');const form=document.querySelector('#join .joinnote');return !!(box&&form&&(box.compareDocumentPosition(form)&Node.DOCUMENT_POSITION_FOLLOWING))}),true);
require('assert').equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
require('assert').equal(await p.locator('#tariffs .tariff').count(),4);
require('assert').deepEqual(await p.locator('#tariffs .tariff__sum').allTextContents(),['Гостевой','3 000 ₽','10 000 ₽','100 000 ₽']);
require('assert').equal(await p.locator('#tariffs .tariff--start .tariff__btn').getAttribute('href'),A);
require('assert').equal(await p.locator('#tariffs .tariff--pro .tariff__btn').getAttribute('href'),'https://wtpflp.chatium.ru/ot-idei-do-deneg/anketa-pro');
require('assert').equal(await p.locator('#tariffs .tariff--charity .tariff__btn').isDisabled(),true);
require('assert').equal(await p.locator('#tariffs .tariff--corp .tariff__btn').isDisabled(),true);
/* Анкету проверяем в локальном демо: без тарифа (как с монеты) и с тарифом start (как с первой кнопки). */
await p.goto(new URL(width<=375?'opros/index.html':'opros/index.html?tariff=start',p.url()).href);
const l=s=>p.locator(s),next=()=>l('.an-primary').click(),check=async i=>{console.log(width,i,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('h1,h2')?.innerText]));await p.screenshot({path:__dirname+'/'+width+'-form'+i+'.jpg'})};
const agree=l('.charter input'), start=l('.charter button');
const verify=require('assert');
verify.equal(await l('.charter ol li').count(),18);
verify.equal(await l('.charter-roomreq').count(),1);
verify.equal(await l('.charter-roomreq__title').innerText(),'ВАЖНО — ОБЯЗАТЕЛЬНОЕ УСЛОВИЕ ВХОДА В КОМНАТУ');
verify((await l('.charter-roomreq__lead').innerText()).includes('Для участия в игре обязательны КАМЕРА и МИКРОФОН.'));
verify.equal(await l('.charter-roomreq__list li').count(),3);
verify.equal(await p.evaluate(()=>{const box=document.querySelector('.charter-roomreq');const list=document.querySelector('.charter ol');return !!(box&&list&&(box.compareDocumentPosition(list)&Node.DOCUMENT_POSITION_FOLLOWING))}),true);
verify.equal(await l('.charter-warning + .charter-respect + .charter-agree').count(),1);
verify.equal(await l('.charter-warning').innerText(),'Нарушитель будет немедленно и безвозвратно удалён из всех наших сообществ и всех проектов, в которых он участвует. Без предупреждений, обсуждений, исключений и возможности восстановления.');
verify(await start.isDisabled());
verify.equal(await l('.an-step:disabled').count(),4);
verify.equal(await l('.an-note').count(),0);
verify.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
verify.equal(await l('.charter ol li').last().innerText(),'ИИ-помощник постоянно контролирует соблюдение правил во всех чатах нашего комьюнити.');
verify((await l('.charter ol li').nth(2).innerText()).includes('моральные, физические и психологические'));
await p.evaluate(()=>document.fonts.ready);
verify(await p.evaluate(()=>document.fonts.check('700 32px CharterTT','ВНИМАНИЕ')));
await l('.charter').screenshot({path:__dirname+'/'+width+'-rules.png'});
await agree.check();await start.click();
await l('input').first().fill('Тестов');await l('.an-ghost').click();
await agree.uncheck();verify(await start.isDisabled());verify(await l('.an-step').nth(1).isDisabled());
await agree.check();await start.click();verify.equal(await l('input').first().inputValue(),'Тестов');
await l('input').first().fill('');
await check(1);await next();console.log('errors',await l('.an-err').count());
for(let [i,x] of ['Тестов','Тест','+10000000000','test@example.org','','1990-01-01'].entries())await l('input').nth(i).fill(x);
for(let i=0;i<4;i++)await l('input[type=checkbox]').nth(i).press('Space');await next();await check(2);
await l('textarea').first().fill('Тестовая проверка формы');for(let type of ['checkbox'])await l('input[type='+type+']').first().press('Space');await l('input[type=checkbox]').last().press('Space');
const assert=require('assert');await next();assert((await l('.an-err').allTextContents()).includes('Выберите хотя бы одну роль.'));
const roles=l('.an-choice');assert.equal(await roles.count(),4);
for(let i=0;i<4;i++)await roles.nth(i).click();
const count=async n=>{assert.equal(await l('[name=selfRole]:checked').count(),n);assert.equal(await l('.an-choice.is-on').count(),n)};
await count(4);await roles.nth(2).click();await count(3);await roles.nth(2).click();await count(4);
await next();await l('.an-ghost').click();await count(4);await next();console.log('roles OK');


for(let i of [3,4]){await check(i);let rows=l('.an-ws__range');if(i===4){await l('.method').first().click();assert.equal(await l('.chosen').count(),0)}
for(let x of await rows.all())await x.press('End');if(i===3)await next()}
if(width<=375){await l('.method').first().click();assert.equal(await l('.chosen').count(),0);assert(await l('#plan option[value=expert]').isDisabled());await l('#plan').selectOption('pro')}else assert.equal(await l('#plan').inputValue(),'start');
await l('.payment').screenshot({path:__dirname+'/'+width+'-methods.jpg'});
for(let i=0;i<3;i++){let x=l('.method').nth(i),title=await x.innerText();await x.click();assert.equal(await l('.chosen').innerText(),title);assert.equal(await l('.help a').getAttribute('href'),'https://t.me/otideidodenegBot');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);await l('.an-ghost').click()}console.log('methods OK',width)
}}finally{await b.close()}})()

