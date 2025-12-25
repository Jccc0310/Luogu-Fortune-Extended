// ==UserScript==
// @name         洛谷扩展运势 (Luogu Fortune Extended)
// @namespace    http://tampermonkey.net/
// @version      3.3
// @description  为洛谷首页增加 § 猎奇 §、§ 爆零 §、§ 摆 §、§ AC §、§ ？？？ § 等新运势，仅适配旧版 UI。
// @author       Jccc_0310和Gemini
// @match        https://www.luogu.com.cn/*
// @match        https://www.luogu.com.cn
// @icon         https://www.luogu.com.cn/favicon.ico
// @grant        unsafeWindow
// ==/UserScript==

(function() {
    'use strict';

    // ================= 样式注入 (用于变色特效) =================
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes rainbow-text {
            0% { color: #e74c3c; }
            20% { color: #e67e22; }
            40% { color: #f1c40f; }
            60% { color: #2ecc71; }
            80% { color: #3498db; }
            100% { color: #9b59b6; }
        }
        .lg-rainbow {
            animation: rainbow-text 3s linear infinite;
            font-weight: bold;
        }
    `;
    document.head.appendChild(style);

    // ================= 配置区域 =================

    // 【测试后门】修改此变量为任意非0整数（如 12345），即可强制使用该 UID 测试运势
    const TEST_UID = 0;

    const CUSTOM_FORTUNES = [
        {
            name: "§ 猎奇 §",
            color: "#8e44ad", // 紫色
            summary: "未知领域",
            pros: [
                { title: "手写压位高精", desc: "重载运算符爽歪歪" },
                { title: "研究 SPFA", desc: "关于 SPFA 它复活了" },
                { title: "暴力枚举", desc: "O(n!) 奇迹" },
                { title: "乱搞", desc: "骗分过样例" },
                { title: "模拟退火", desc: "玄学调参 100 次" },
                { title: "卡常数", desc: "火车头 #pragma 加上" }
            ],
            cons: [
                { title: "写正解", desc: "容易写挂" },
                { title: "用 STL", desc: "常数太大 TLE" },
                { title: "读题", desc: "太长不看，直接看样例" }
            ]
        },
        {
            name: "§ 解脱 §",
            color: "#f1c40f", // 黄色
            summary: "立地成佛",
            pros: [
                { title: "关机睡觉", desc: "梦里什么都有" },
                { title: "玩原神", desc: "启动！" },
                { title: "玩 MC", desc: "挖矿致富" },
                { title: "文化课", desc: "还是作业太少了" },
                { title: "看番剧", desc: "二次元万岁" }
            ],
            cons: [
                { title: "打开洛谷", desc: "万恶之源" },
                { title: "模拟赛", desc: "心态爆炸" },
                { title: "通宵 Debug", desc: "头发掉光" },
                { title: "补题", desc: "越补越菜" }
            ]
        },
        {
            name: "§ 死亡 §",
            color: "#000000", // 黑色
            summary: "建议重开",
            pros: [
                { title: "删库跑路", desc: "从入门到入狱" },
                { title: "写死循环", desc: "卡死评测机" },
                { title: "不开 long long 见祖宗", desc: "十年 OI 一场空" },
                { title: "多测不清空", desc: "爆零两行泪" },
                { title: "UB 行为", desc: "本地 AC 提交 RE" }
            ],
            cons: [
                { title: "备份数据", desc: "多此一举" },
                { title: "检查数组", desc: "浪费时间" },
                { title: "提交代码", desc: "CE/WA/TLE/MLE" },
                { title: "写 freopen", desc: "注释忘了删" }
            ]
        },
        {
            name: "§ 作弊 §",
            color: "#8C7310", // 深金色
            summary: "Copy & Paste",
            pros: [
                { title: "贺题解", desc: "Ctrl+C/V" },
                { title: "面向数据", desc: "打表过题" },
                { title: "下数据", desc: "精准过题" },
                { title: "查 OEIS", desc: "数列通项公式" },
                { title: "根据样例猜题意", desc: "人工智障" }
            ],
            cons: [
                { title: "独立思考", desc: "太累了" },
                { title: "手写平衡树", desc: "并不需要" },
                { title: "推公式", desc: "头发不够掉" },
                { title: "证明贪心", desc: "感性理解即可" }
            ]
        },
        {
            name: "§ 爆零 §",
            color: "#e74c3c", // 红色
            summary: "跌落神坛",
            pros: [
                { title: "相信数据", desc: "其实全是错的" },
                { title: "写暴力", desc: "总比爆零好" },
                { title: "Hack 别人", desc: "虽然自己也没过" },
                { title: "坐牢", desc: "比赛发呆 4 小时" }
            ],
            cons: [
                { title: "交题", desc: "Waiting -> CE" },
                { title: "看榜", desc: "心态崩了" },
                { title: "立 Flag", desc: "这题我必过" }
            ]
        },
        {
            name: "§ 摆 §",
            color: "#3498db", // 蓝色
            summary: "只要我够摆",
            pros: [
                { title: "摸鱼", desc: "带薪难受" },
                { title: "水群", desc: "复读机上线" },
                { title: "睡觉", desc: "什么都不想做" },
                { title: "玩手机", desc: "教练看不见" }
            ],
            cons: [
                { title: "卷题", desc: "太累了" },
                { title: "学习", desc: "下次一定" },
                { title: "奋斗", desc: "那是别人的事" }
            ]
        },
        {
            name: "§ AC §",
            color: "#52c41a", // 绿色
            summary: "气势如虹",
            pros: [
                { title: "随便写写", desc: "一发入魂" },
                { title: "AK IOI", desc: "基操勿六" },
                { title: "吊打集训队", desc: "强者的世界" },
                { title: "写题解", desc: "造福人类" }
            ],
            cons: [
                { title: "骄傲", desc: "会被反杀" },
                { title: "乱改代码", desc: "改完 WA 了" },
                { title: "帮人调题", desc: "会被降智传染" }
            ]
        },
        {
            name: "§ ??? §",
            color: "", // 留空，使用 rainbow class
            isRainbow: true,
            summary: "无法观测",
            pros: [
                { title: "女装", desc: "只有0次和无数次" },
                { title: "KFC V50", desc: "疯狂星期四" },
                { title: "锟斤拷", desc: "烫烫烫" },
                { title: "404", desc: "Not Found" }
            ],
            cons: [
                { title: "试图理解", desc: "SAN值狂掉" },
                { title: "寻找意义", desc: "虚无主义" },
                { title: "相信科学", desc: "这是玄学" }
            ]
        }
    ];

    // ================= 核心逻辑 =================

    let lastRenderedUid = null;

    // 哈希算法
    function cyrb53(str, seed = 0) {
        let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
        for (let i = 0, ch; i < str.length; i++) {
            ch = str.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return 4294967296 * (2097151 & h2) + (h1 >>> 0);
    }

    // 随机数生成器
    function seededRandom(seed) {
        const m = 0x80000000;
        const a = 1103515245;
        const c = 12345;
        let state = seed % m;
        return function() {
            state = (a * state + c) % m;
            return state / (m - 1);
        };
    }

    // 提取 UID
    function getUid() {
        // 如果定义了测试 UID 且不为 0，直接使用测试 UID
        if (TEST_UID && TEST_UID !== 0) {
            console.log(`[洛谷扩展运势] ⚠️ 正在使用测试 UID: ${TEST_UID}`);
            return TEST_UID;
        }

        let uid = 0;
        if (unsafeWindow._feInjection && unsafeWindow._feInjection.currentUser) {
            uid = unsafeWindow._feInjection.currentUser.uid;
        }
        if (!uid) {
            const punchUserLink = document.querySelector('.lg-punch a[href^="/user/"]');
            if (punchUserLink) {
                 const match = punchUserLink.href.match(/\/user\/(\d+)/);
                 if (match) uid = parseInt(match[1]);
            }
        }
        if (!uid) {
             const topUserLink = document.querySelector('.am-topbar a[href^="/user/"], .user-nav a[href^="/user/"]');
             if (topUserLink) {
                 const match = topUserLink.href.match(/\/user\/(\d+)/);
                 if (match) uid = parseInt(match[1]);
             }
        }
        return uid || 999999;
    }

    function getSeed(uid) {
        const date = new Date();
        const dateStr = date.getFullYear().toString() + (date.getMonth() + 1).toString() + date.getDate().toString();
        const seedStr = dateStr + "_" + uid.toString();
        return cyrb53(seedStr);
    }

    // 渲染：旧版 UI (Classic)
    function renderFortuneClassic(container, fortune, rng) {
        const resultSpan = container.querySelector('.lg-punch-result');
        if (resultSpan) {
            resultSpan.textContent = fortune.name;
            resultSpan.className = 'lg-punch-result';

            if (fortune.isRainbow) {
                resultSpan.classList.add('lg-rainbow');
                resultSpan.style.color = ''; // 清除内联颜色以便动画生效
            } else {
                resultSpan.classList.remove('lg-rainbow');
                resultSpan.style.setProperty('color', fortune.color, 'important');
            }
            resultSpan.style.fontWeight = 'bold';
        }

        const row = container.querySelector('.am-g');
        if (row) {
            const cols = row.querySelectorAll('.am-u-sm-6');
            if (cols.length >= 2) {
                const goodCol = cols[0];
                const badCol = cols[1];

                goodCol.className = 'am-u-sm-6';
                badCol.className = 'am-u-sm-6';
                goodCol.style.setProperty('color', '#e74c3c', 'important');
                badCol.style.setProperty('color', '#000000', 'important');

                const p1 = fortune.pros[Math.floor(rng() * fortune.pros.length)];
                let p2 = fortune.pros[Math.floor(rng() * fortune.pros.length)];
                while (p1 === p2 && fortune.pros.length > 1) p2 = fortune.pros[Math.floor(rng() * fortune.pros.length)];

                const c1 = fortune.cons[Math.floor(rng() * fortune.cons.length)];
                let c2 = fortune.cons[Math.floor(rng() * fortune.cons.length)];
                while (c1 === c2 && fortune.cons.length > 1) c2 = fortune.cons[Math.floor(rng() * fortune.cons.length)];

                goodCol.innerHTML = `
                    <span class="lg-bold" style="color: #e74c3c !important">宜：</span>${p1.title}<br>
                    <span class="lg-small" style="color: #7f8c8d !important">${p1.desc}</span><br>
                    <span class="lg-bold" style="color: #e74c3c !important">宜：</span>${p2.title}<br>
                    <span class="lg-small" style="color: #7f8c8d !important">${p2.desc}</span>
                `;

                badCol.innerHTML = `
                    <span class="lg-bold" style="color: #000000 !important">忌：</span>${c1.title}<br>
                    <span class="lg-small" style="color: #7f8c8d !important">${c1.desc}</span><br>
                    <span class="lg-bold" style="color: #000000 !important">忌：</span>${c2.title}<br>
                    <span class="lg-small" style="color: #7f8c8d !important">${c2.desc}</span>
                `;
            }
        }
    }

    // ================= 启动逻辑 =================

    function checkAndInject() {
        const currentUid = getUid();

        // 账号切换重置逻辑
        if (lastRenderedUid !== null && lastRenderedUid !== currentUid) {
             console.log(`洛谷扩展运势：检测到账号切换，重置状态...`);
             const containers = document.querySelectorAll('[data-extended]');
             containers.forEach(el => el.removeAttribute('data-extended'));
        }

        const classicContainer = document.querySelector('.lg-punch');

        // 如果已经渲染过且 UID 没变，直接跳过
        if (classicContainer && classicContainer.getAttribute('data-extended')) {
            if (lastRenderedUid === currentUid) return;
        }

        const seed = getSeed(currentUid);
        const rng = seededRandom(seed);
        const randVal = rng();

        // 100% 概率触发，替换原版
        if (true) {
            const fortune = CUSTOM_FORTUNES[Math.floor(randVal * CUSTOM_FORTUNES.length)];

            if (classicContainer && !classicContainer.getAttribute('data-extended')) {
                classicContainer.setAttribute('data-extended', 'true');
                renderFortuneClassic(classicContainer, fortune, rng);
                lastRenderedUid = currentUid;
            }
        }
    }

    const observer = new MutationObserver((mutations) => {
        checkAndInject();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    setInterval(checkAndInject, 500);
    setTimeout(checkAndInject, 500);
    window.addEventListener('load', checkAndInject);

})();