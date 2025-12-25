<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>神秘礼物</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Microsoft YaHei', sans-serif; }
        body { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            min-height: 100vh; 
            overflow: hidden;
            position: relative;
        }
        
        /* 粒子动画 */
        @keyframes particleFloat {
            0% { opacity: 0; transform: translate(-50%, -50%) scale(0); }
            20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            80% { opacity: 1; }
            100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% - var(--dy))) scale(0.5); }
        }
        
        /* 弹窗出现动画 */
        @keyframes tipAppear {
            from { opacity: 0; transform: scale(0); }
            to { opacity: 1; transform: scale(1); }
        }
        
        /* 礼物动画 */
        @keyframes giftOpen { from { transform: translateY(0); } to { transform: translateY(-50px); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    </style>
</head>
<body>
    <!-- 初始弹窗 -->
    <div id="start-backdrop" style="
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.85);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        transition: opacity 0.6s ease;
    ">
        <div style="
            background: white;
            border-radius: 20px;
            padding: 40px 30px;
            width: 90%;
            max-width: 500px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            text-align: center;
            animation: tipAppear 0.5s ease-out;
        ">
            <h2 style="color: #333; font-size: 32px; margin-bottom: 20px; color: #764ba2;">神秘礼物</h2>
            <p style="color: #666; font-size: 18px; margin-bottom: 30px; line-height: 1.5;">
                点击确认按钮，开启神秘礼物...
            </p >
            <button id="confirm-btn" style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                padding: 15px 40px;
                font-size: 20px;
                border-radius: 50px;
                cursor: pointer;
                transition: transform 0.3s, box-shadow 0.3s;
                box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
            " onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 15px 25px rgba(102, 126, 234, 0.4)';"
              onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 10px 20px rgba(102, 126, 234, 0.3)';">
                确认开启
            </button>
        </div>
    </div>

    <!-- 动画层 -->
    <div id="popup-layer"></div>

    <!-- 背景音乐 -->
    <audio id="bgMusic" loop>
        <!-- 如果没有音乐文件，可以使用在线音乐URL -->
        <!-- <source src="https://你的音乐URL.mp3" type="audio/mpeg"> -->
        您的浏览器不支持音频元素。
    </audio>

    <script>
        // DOM 元素缓存
        const elements = {
            confirmBtn: document.getElementById('confirm-btn'),
            startBackdrop: document.getElementById('start-backdrop'),
            popupLayer: document.getElementById('popup-layer'),
            bgMusic: document.getElementById('bgMusic')
        };

        // 温馨提示数据
        const tipsData = {
            messages: [
                "生辰快乐", 
                "你的正面与负面，我全都痴迷", 
                "她是我暗室逢灯的际遇、绝渡逢舟的功德",
                "她对世界来说可能是个麻烦，对我不是",
                "天地之宽，容得下你的不喜欢", 
                "天地之宽，出路万万千", 
                "人总要接受低谷时的不圆满、允许无法左右的错误发生",
                "我想你了", 
                "我就拉着你，一直拉着你。", 
                "既然这个世界没有真正的感同，那我就身受",
                "因为你，我第一次感受到这个世界还在喘气", 
                "疾病从来不能将狂热的爱意平息", 
                "如果你不愿意，你想去哪里，我都陪你",
                "柜到一级，就是藏品",
                "蒋伯驾，我们在相同的频道里"
            ]
        };

        // 弹窗颜色主题
        const colorThemes = [
            { header: '#ffb6c1', content: '#fff5f7' }, // 粉色
            { header: '#87ceeb', content: '#f0f8ff' }, // 蓝色
            { header: '#fffacd', content: '#fffff0' }, // 黄色
            { header: '#d8bfd8', content: '#f8f0ff' }, // 紫色
            { header: '#98fb98', content: '#f0fff0' }  // 绿色
        ];

        let titleText = "蒋伯驾";
        let tipsQueue = [];
        let tipsTimer = null;

        // 初始化事件监听
        document.addEventListener('DOMContentLoaded', function() {
            if (elements.confirmBtn) {
                elements.confirmBtn.addEventListener('click', handleConfirmClick);
            }
            
            if (elements.startBackdrop) {
                elements.startBackdrop.addEventListener('click', function(e) {
                    if (e.target === this) e.stopPropagation();
                });
            }
            
            // ESC键关闭所有弹窗
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    stopTipsTimer();
                    closeAllTips();
                }
            });
            
            // 尝试播放音乐（需要用户交互）
            document.addEventListener('click', function playAudioOnce() {
                playBackgroundMusic();
                document.removeEventListener('click', playAudioOnce);
            }, { once: true });
        });

        function playBackgroundMusic() {
            try {
                if (elements.bgMusic) {
                    elements.bgMusic.volume = 0.5;
                    elements.bgMusic.play().catch(e => console.log('音乐播放需要用户交互'));
                }
            } catch (error) {
                console.error('播放音乐错误:', error);
            }
        }

        function handleConfirmClick() {
            playBackgroundMusic();
            hideStartModal();
            showGiftAnimation();
            
            setTimeout(() => {
                startShowingTips();
                sessionStorage.setItem('jumpOut', '1');
            }, 3500);
        }

        function hideStartModal() {
            if (!elements.startBackdrop) return;
            
            elements.startBackdrop.style.opacity = '0';
            setTimeout(() => {
                elements.startBackdrop.style.display = 'none';
            }, 600);
        }

        function showGiftAnimation() {
            createParticles();
            createGiftOpeningEffect();
        }

        function createParticles() {
            if (!elements.popupLayer) return;
            
            const colors = ['#FF6B6B', '#4ECDC4', '#FFD166', '#6A0572', '#AB83A1'];
            
            for (let i = 0; i < 50; i++) {
                const particle = document.createElement('div');
                const size = Math.random() * 10 + 5;
                const color = colors[Math.floor(Math.random() * colors.length)];
                const left = Math.random() * 100;
                const top = Math.random() * 100;
                const duration = Math.random() * 3 + 2;
                const delay = Math.random() * 0.5;
                const dx = Math.random() * 100 - 50;
                const dy = Math.random() * 100 + 100;
                
                particle.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    background-color: ${color};
                    border-radius: 50%;
                    left: ${left}%;
                    top: ${top}%;
                    opacity: 0;
                    transform: translate(-50%, -50%) scale(0);
                    pointer-events: none;
                    z-index: 100;
                `;
                
                // 使用CSS变量传递随机值
                particle.style.setProperty('--dx', `${dx}px`);
                particle.style.setProperty('--dy', `${dy}px`);
                particle.style.animation = `particleFloat ${duration}s ease ${delay}s forwards`;
                
                elements.popupLayer.appendChild(particle);
            }
        }

        function createGiftOpeningEffect() {
            const giftElement = document.createElement('div');
            giftElement.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                text-align: center;
                z-index: 101;
            `;
            
            giftElement.innerHTML = `
                <div style="position:relative; width:120px; height:120px; margin:0 auto 20px;">
                    <div style="position:absolute; top:0; left:0; width:100%; height:100%; background:#ff4757; border-radius:8px; display:flex; align-items:center; justify-content:center; color:white; font-size:36px;">
                        🎁
                    </div>
                    <div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); font-size:48px; opacity:0; transition:opacity 0.6s ease 0.6s;">
                        🎉
                    </div>
                </div>
                <div style="font-size:24px; font-weight:bold; color:#333; opacity:0; animation:fadeIn 0.6s ease 1.2s forwards;">
                    礼物已打开！
                </div>
            `;
            
            elements.popupLayer.appendChild(giftElement);
            
            setTimeout(() => {
                const lid = giftElement.querySelector('div > div:nth-child(1)');
                const content = giftElement.querySelector('div > div:nth-child(2)');
                if (lid) lid.style.animation = 'giftOpen 0.6s ease forwards';
                if (content) content.style.opacity = '1';
            }, 100);
            
            setTimeout(() => {
                if (giftElement.parentNode) giftElement.parentNode.removeChild(giftElement);
            }, 2000);
        }

        function startShowingTips() {
            stopTipsTimer();
            tipsQueue = [];
            
            tipsTimer = setInterval(() => {
                showRandomTip();
                if (tipsQueue.length > 100) {
                    const oldestTip = tipsQueue.shift();
                    if (oldestTip && oldestTip.parentNode) {
                        oldestTip.parentNode.removeChild(oldestTip);
                    }
                }
            }, 100);
        }

        function stopTipsTimer() {
            if (tipsTimer) {
                clearInterval(tipsTimer);
                tipsTimer = null;
            }
        }

        function closeAllTips() {
            tipsQueue.forEach(tip => {
                if (tip && tip.parentNode) tip.parentNode.removeChild(tip);
            });
            tipsQueue = [];
        }

        function showRandomTip() {
            const message = tipsData.messages[Math.floor(Math.random() * tipsData.messages.length)];
            const tipElement = createTipElement(message);
            tipsQueue.push(tipElement);
            document.body.appendChild(tipElement);
            
            setTimeout(() => {
                if (tipElement.parentNode) {
                    tipElement.style.opacity = '0';
                    tipElement.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        if (tipElement.parentNode) {
                            tipElement.parentNode.removeChild(tipElement);
                            const index = tipsQueue.indexOf(tipElement);
                            if (index > -1) tipsQueue.splice(index, 1);
                        }
                    }, 300);
                }
            }, 5000);
        }

        function createTipElement(message) {
            const tip = document.createElement('div');
            const theme = colorThemes[Math.floor(Math.random() * colorThemes.length)];
            
            // 随机位置，确保在窗口内
            const left = Math.random() * (window.innerWidth - 250);
            const top = Math.random() * (window.innerHeight - 150);
            
            tip.style.cssText = `
                position: fixed;
                left: ${left}px;
                top: ${top}px;
                width: 230px;
                min-height: 120px;
                background: ${theme.content};
                border-radius: 12px;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
                overflow: hidden;
                z-index: 999;
                opacity: 0;
                transform: scale(0);
                animation: tipAppear 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                border: 1px solid rgba(255, 255, 255, 0.2);
                cursor: move;
                user-select: none;
                transition: all 0.3s ease;
            `;
            
            tip.innerHTML = `
                <div style="height:36px; background:${theme.header}; display:flex; align-items:center; padding:0 15px; cursor:move;">
                    <div style="font-size:18px; margin-right:10px;">💝</div>
                    <div style="font-size:15px; font-weight:600; color:#fff; text-shadow:0 1px 2px rgba(0,0,0,0.1);">${titleText}</div>
                </div>
                <div style="padding:20px; font-size:14px; font-weight:500; color:#333; text-align:center; line-height:1.5;">
                    ${message}
                </div>
            `;
            
            makeDraggable(tip, tip.querySelector('div'));
            tip.addEventListener('mouseenter', () => {
                tip.style.transform = 'scale(1.05)';
                tip.style.boxShadow = '0 12px 30px rgba(0, 0, 0, 0.2)';
                tip.style.zIndex = '1000';
            });
            tip.addEventListener('mouseleave', () => {
                tip.style.transform = 'scale(1)';
                tip.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
            });
            
            return tip;
        }

        function makeDraggable(element, handle) {
            let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
            
            handle.onmousedown = dragMouseDown;
            
            function dragMouseDown(e) {
                e.preventDefault();
                pos3 = e.clientX;
                pos4 = e.clientY;
                document.onmouseup = closeDragElement;
                document.onmousemove = elementDrag;
            }
            
            function elementDrag(e) {
                e.preventDefault();
                pos1 = pos3 - e.clientX;
                pos2 = pos4 - e.clientY;
                pos3 = e.clientX;
                pos4 = e.clientY;
                element.style.top = (element.offsetTop - pos2) + "px";
                element.style.left = (element.offsetLeft - pos1) + "px";
            }
            
            function closeDragElement() {
                document.onmouseup = null;
                document.onmousemove = null;
            }
        }

        // 导出函数供外部使用
        window.app = {
            startShowingTips,
            stopTipsTimer,
            closeAllTips
        };
    </script>
</body>
</html>