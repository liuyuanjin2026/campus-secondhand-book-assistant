// 图书模拟数据
const booksData = [
  {id:1,title:"机器学习",major:"人工智能",course:"机器学习",price:55,quality:"九成新",seller:"23级学长",tags:["机器学习","算法","专业核心","笔记"]},
  {id:2,title:"Python编程从入门到实践",major:"人工智能",course:"Python",price:38,quality:"八成新",seller:"24级同学",tags:["Python","编程","入门","代码"]},
  {id:3,title:"数据结构（C语言版）",major:"人工智能",course:"数据结构",price:30,quality:"八成新",seller:"23级学姐",tags:["C语言","数据结构","算法"]},
  {id:4,title:"深度学习（花书）",major:"人工智能",course:"深度学习",price:72,quality:"七成新",seller:"22级学长",tags:["深度学习","神经网络"]},
  {id:5,title:"计算机操作系统",major:"人工智能",course:"操作系统",price:32,quality:"八成新",seller:"23级",tags:["操作系统","计算机基础"]},
  {id:6,title:"人工智能导论",major:"人工智能",course:"人工智能导论",price:25,quality:"九成新",seller:"24级",tags:["人工智能","导论"]}
];

//问答知识库
const qaKnowledge = [
  {kw:["怎么买","购买"],ans:"在列表上方输入书名或者课程关键词，或按专业筛选；点击任意图书卡片上的「看相似推荐」，可查看系统匹配的相近书籍，再通过留言区与卖家协商。"},
  {kw:["砍价","价格","便宜"],ans:"校园二手书价格可以和卖家私下协商，建议参考书本成色、笔记多少来沟通。"},
  {kw:["成色","新旧"],ans:"九成新：几乎无划痕；八成新少量笔记；七成新较多笔记，购买前建议向卖家确认实拍照片。"},
  {kw:["运费","邮寄"],ans:"校园优先线下当面交易，大部分情况没有运费；需要邮寄需要双方协商邮费。"},
  {kw:["卖书","出售"],ans:"原型仅演示，正式版本支持发布图书，填写书名，专业，价格，成色等信息。"}
];

//情感词典
const posWords = ["便宜","干净","齐全","完好","九成新","笔记很全","划算","不错"];
const negWords = ["磨损","划痕","破损","折角","脏","缺页"];

//问答匹配
function qaMatch(qStr){
  if(!qStr.trim()) return "请输入你的问题";
  let bestScore=0,bestAns=null;
  for(let item of qaKnowledge){
    let score=0;
    item.kw.forEach(k=>{if(qStr.includes(k)) score++;});
    if(score>bestScore){bestScore=score;bestAns=item.ans;}
  }
  return bestScore>0 ? bestAns:"抱歉知识库没有该问题，请咨询和二手书交易相关内容。";
}

//相似度打分推荐
function getSimilarList(targetBook,allBooks){
  const resList = allBooks.filter(b=>b.id !== targetBook.id).map(bk=>{
    let tagOverlap = bk.tags.filter(t=>targetBook.tags.includes(t)).length;
    let majorScore = (bk.major === targetBook.major) ? 1 :0;
    let priceDiff = Math.abs(bk.price‑targetBook.price);
    let priceScore = Math.max(0, 1.5‑ priceDiff/20);
    let total = tagOverlap*2 + majorScore*1 + priceScore;
    return {...bk,score:total};
  });
  return resList.sort((a,b)=>b.score‑a.score).slice(0,3);
}

//情感分析
function sentimentAnalyze(text){
  if(!text.trim()) return {tip:"请输入留言文本",posCnt:0,negCnt:0,score:0};
  let posCnt=0,negCnt=0;
  posWords.forEach(w=>{if(text.includes(w)) posCnt++;});
  negWords.forEach(w=>{if(text.includes(w)) negCnt++;});
  const score = posCnt‑negCnt;
  let tip;
  if(score>0) tip="正面";
  else if(score<0) tip="负面";
  else tip="中性";
  return {tip,posCnt,negCnt,score};
}

//渲染图书列表
function renderBookList(list){
  const dom = document.getElementById("bookList");
  dom.innerHTML = "";
  list.forEach(book=>{
    const div = document.createElement("div");
    div.className="book‑card";
    div.innerHTML = `
    <h4>${book.title}</h4>
    <div>专业：${book.major}</div>
    <div>价格：¥${book.price} · ${book.quality}</div>
    <div>卖家：${book.seller}</div>
    <div>${book.tags.map(t=>`<span class="book‑tag">${t}</span>`).join("")}</div>
    <button class="recBtn" data‑id="${book.id}" style="margin‑top:8px;">看相似推荐</button>
    `;
    dom.appendChild(div);
  })
  document.querySelectorAll(".recBtn").forEach(btn=>{
    btn.onclick=()=>{
      const bid = Number(btn.dataset.id);
      const tar = booksData.find(b=>b.id===bid);
      const sim = getSimilarList(tar,booksData);
      document.getElementById("recommendBox").style.display="block";
      const rDom = document.getElementById("recommendList");
      rDom.innerHTML = "";
      sim.forEach(b=>{
        const d = document.createElement("div");
        d.className="book‑card";
        d.innerHTML=`<h4>${b.title}</h4><div>¥${b.price} · ${b.quality}</div><div>${b.tags.map(t=>`<span class="book‑tag">${t}</span>`).join("")}</div>`;
        rDom.appendChild(d);
      })
    }
  })
}

//初始化
renderBookList(booksData);

//问答按钮
document.getElementById("qaBtn").onclick=()=>{
  const q = document.getElementById("qaInput").value;
  const ans = qaMatch(q);
  document.getElementById("qaResult").innerText = ans;
}

//搜索筛选
function filterBooks(){
  const kw = document.getElementById("searchInput").value.toLowerCase();
  const selMajor = document.getElementById("majorSelect").value;
  let arr = booksData;
  if(kw){
    arr = arr.filter(b=>b.title.toLowerCase().includes(kw) || b.tags.some(t=>t.toLowerCase().includes(kw)));
  }
  if(selMajor){
    arr = arr.filter(b=>b.major === selMajor);
  }
  renderBookList(arr);
}
document.getElementById("searchInput").oninput = filterBooks;
document.getElementById("majorSelect").onchange = filterBooks;

//情感分析按钮
document.getElementById("sentimentBtn").onclick = ()=>{
  const txt = document.getElementById("sentimentInput").value;
  const obj = sentimentAnalyze(txt);
  document.getElementById("sentimentResult").innerText = `倾向：${obj.tip} | 正面词：${obj.posCnt} 个，负面词：${obj.negCnt} 个，得分：${obj.score}`;
}