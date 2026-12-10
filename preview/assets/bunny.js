(() => {
  const SITE_URL = "https://yz6953807-cmd.github.io/daily-global-briefing/";
  const bunny = document.getElementById("briefingBunny");
  const body = document.getElementById("bunnyBody");
  const bubble = document.getElementById("bunnyBubble");
  const line = document.getElementById("bunnyLine");
  const chat = document.getElementById("bunnyChat");
  const chatLog = document.getElementById("bunnyChatLog");
  const chatForm = document.getElementById("bunnyChatForm");
  const input = document.getElementById("bunnyInput");
  const briefingArticles = Array.from(document.querySelectorAll("main article"));
  const basket = document.getElementById("bunnyBasket");
  const basketToggle = document.getElementById("basketToggle");
  const basketStatus = document.getElementById("basketStatus");
  const basketProgress = document.getElementById("basketProgress");
  const carrotCount = document.getElementById("carrotCount");
  const alfalfaCount = document.getElementById("alfalfaCount");
  const bunnyHouse = document.getElementById("bunnyHouse");
  const houseToggle = document.getElementById("houseToggle");
  const bunnyHouseStatus = document.getElementById("bunnyHouseStatus");
  const now = Date.now();
  const getStore = (key, fallback = "0") => { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } };
  const setStore = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  const removeStore = (key) => { try { localStorage.removeItem(key); } catch (_) {} };
  const DOUBAO_PROXY_URL = "";
  const llmHistory = [];
  const FIVE_MINUTES = 5 * 60;
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const HOUSE_QUIET_MS = 2 * 60 * 1000;
  const BITE_MIN_MS = 20000;
  const BITE_MAX_MS = 30000;
  const MAX_ACTIVE_BITES = 3;
  const lastVisit = Number(getStore("briefingBunnyLastVisit"));
  const visits = Number(getStore("briefingBunnyVisits")) + 1;
  setStore("briefingBunnyVisits", String(visits));
  setStore("briefingBunnyLastVisit", String(now));

      const snarks = [
        "别只看标题，标题负责诱惑你，数据负责打脸。",
        "今天也要读完再焦虑，先后顺序很重要。",
        "市场不是情绪垃圾桶，虽然很多人确实这么用。",
        "你以为你在看新闻，其实是在查自己钱包的天气预报。",
        "AI 很厉害，但别把所有 PPT 都叫生产力革命。",
        "能源通道一紧张，通胀就开始在门口换鞋。",
        "政策新闻别跳过，钱经常就是从规则缝里流走的。",
        "看三分钟不亏，看三十秒也行，至少比刷玄学建议强。",
        "别把转发截图当研究，那叫情绪二次加工。",
        "你可以不懂宏观，但宏观很懂怎么扣你工资的购买力。",
        "新闻不是许愿池，看到利好就冲进去的人通常负责给别人提供流动性。",
        "读完再骂世界，没读完只能算跟风发脾气。",
        "别急着站队，先看看谁付钱、谁受益、谁装无辜。",
        "如果一个趋势只靠口号支撑，那它迟早要靠财报认错。",
        "今天的信息密度不高？那是你没看数据，数据已经在角落翻白眼了。",
        "别问市场为什么不讲道理，先问你是不是只听了最顺耳的那半句。",
        "政策细节像牙线，不好看，但真能抠出脏东西。",
        "你不是信息过载，你是筛选系统还在试用期。"
      ];
      const dragSnarks = [
        "放手！我不是你拖延症的进度条。",
        "你拖我干嘛，拖项目了吗？",
        "轻点，我还要监督你明天继续看。",
        "别拽了，K 线都没你这么曲折。",
        "手劲挺大，阅读意志怎么像低电量模式。",
        "把我拖远也没用，未读新闻不会自己蒸发。",
        "别演了，你拖的是我，逃的是重点。",
        "再拽我就把你的注意力评级下调。"
      ];
      const absentSnarks = [
        "你可算来了。我还以为你把世界经济外包给玄学了。",
        "超过一天没来，信息素养已经开始打哈欠了。",
        "昨天没看？没事，世界没有等你，挺残酷但很公平。",
        "我等你等到背景图都快懂财政政策了。",
        "缺席超过一天，别担心，通胀和 AI 泡沫都替你加班了。",
        "你不来读，我只能跟缓存聊天，场面非常职业但很凄凉。"
      ];
      const lureSnarks = [
        "胡萝卜？拿来。顺便把这段读完，别想白嫖可爱。",
        "你拿胡萝卜靠近我，我拿事实靠近你，公平交易。",
        "别晃了，我看见胡萝卜了，也看见你没看完报告。",
        "诱惑我可以，诱惑自己读完更有用。",
        "我过来了。现在轮到你的注意力别逃跑。"
      ];
      const biteSnarks = [
        "我张嘴了，吧唧吧唧。想要回来？双击我，别只会瞪屏幕。",
        "这句我先咬走了。谁让你刚刚走神。",
        "文字口感一般，信息密度还行，比热搜有嚼劲。",
        "我一个字一个字吃，看看你是不是终于紧张了。",
        "别找了，在我嘴里。双击我才还，阅读也要有点互动成本。"
      ];
      const restoreSnarks = [
        "吐回去了。你看，恢复速度比很多公司指引还诚实。",
        "文字还你。下次认真看，我就少加餐。",
        "重点归位。你也可以稍微归位一下。",
        "恢复了，别装作刚才真的在读。"
      ];
      const carrotModeSnarks = [
        "胡萝卜模式开启。你负责晃，我负责判断你是不是在摸鱼。",
        "行，胡萝卜上桌。我会跟着，但不会因此尊重你的拖延。",
        "诱饵生效。现在你有一只会追着胡萝卜骂人的小兔。",
        "胡萝卜模式开了，别把这当生产力工具，虽然它已经比你很多会议有效。"
      ];
      const carrotOffSnarks = [
        "胡萝卜收走。终于不用被你的鼠标牵着走了。",
        "正常鼠标恢复。阅读秩序短暂回归，值得纪念。",
        "诱饵撤下。现在请把注意力放回文字，别放回虚空。",
        "胡萝卜下线。你也可以顺便让拖延症下线。"
      ];
      const knowledgeSnarks = [
        "查到了。你看，提问比假装懂强多了。",
        "我联网翻了一下，免得你用半瓶水的自信淹没自己。",
        "资料在这，别只收藏不消化，那是知识囤积症。",
        "这次问题还可以，已经超过评论区平均水位。",
        "我给你查，不代表你可以把脑子长期托管给我。"
      ];
      const rewardSnarks = [
        "停留满 5 分钟，草框进货。你终于不是只路过标题的人了。",
        "奖励到手。胡萝卜或苜蓿草，比空洞自律更实在。",
        "五分钟达标。小兔记账了，你的注意力今天暂时没有破产。"
      ];
      const feedSnarks = [
        "喂得不错。总算有人记得监督员也要能量守恒。",
        "啊呜。这个比你刚才的注意力更有营养。",
        "收到投喂。今天先少吃两口字，算你会做人。",
        "食物到账。别得意，你只是达到了基础饲养标准。"
      ];
      const hungrySnarks = [
        "一周没喂我？很好，我现在要把文字当自助餐。",
        "草框空得像你的长期计划。我开吃了。",
        "七天不投喂，监督员进入暴走模式。知识先替你受苦。",
        "我饿到能听见数据在喊救命。开饭。"
      ];

      function clamp(value, min, max) {
        return Math.max(min, Math.min(value, max));
      }

      function pick(list) {
        return list[Math.floor(Math.random() * list.length)];
      }

      function readFoodStore() {
        try {
          const saved = JSON.parse(getStore("bunnyFoodStore", "{}"));
          return {
            carrot: Math.max(0, Number(saved.carrot || 0)),
            alfalfa: Math.max(0, Number(saved.alfalfa || 0))
          };
        } catch (_) {
          return { carrot: 0, alfalfa: 0 };
        }
      }

      function saveFoodStore(store) {
        setStore("bunnyFoodStore", JSON.stringify({
          carrot: Math.max(0, Number(store.carrot || 0)),
          alfalfa: Math.max(0, Number(store.alfalfa || 0))
        }));
      }

      let foodStore = readFoodStore();

      function updateBasket() {
        carrotCount.textContent = `x${foodStore.carrot}`;
        alfalfaCount.textContent = `x${foodStore.alfalfa}`;
        document.querySelectorAll(".bunny-food").forEach((item) => {
          const food = item.dataset.food;
          item.setAttribute("aria-disabled", foodStore[food] > 0 ? "false" : "true");
        });
      }

      function awardFood(reason = "session") {
        const food = Math.random() > 0.48 ? "carrot" : "alfalfa";
        foodStore[food] += 1;
        saveFoodStore(foodStore);
        updateBasket();
        setLine(`${food === "carrot" ? "胡萝卜" : "苜蓿草"} +1。${pick(rewardSnarks)}`);
        basket.classList.add("is-rewarded");
        setTimeout(() => basket.classList.remove("is-rewarded"), 900);
        setStore("bunnyLastRewardReason", reason);
      }

      function markFed(food) {
        setStore("bunnyLastFedAt", String(Date.now()));
        hungryMode = false;
        bunny.classList.remove("is-hungry");
        bunny.classList.add("is-fed", "is-eating");
        setLine(`${food === "carrot" ? "胡萝卜" : "苜蓿草"}已投喂。${pick(feedSnarks)}`);
        setTimeout(() => bunny.classList.remove("is-fed", "is-eating"), 1100);
      }

      function feedBunny(food) {
        if (!foodStore[food]) {
          setLine("草框是空的。你拖空气喂我，想象力倒是挺饱。");
          return false;
        }
        foodStore[food] -= 1;
        saveFoodStore(foodStore);
        updateBasket();
        markFed(food);
        return true;
      }

      function setLine(text, sticky = false) {
        line.textContent = text;
        bubble.classList.add("is-visible");
        clearTimeout(setLine.timer);
        if (!sticky) {
          setLine.timer = setTimeout(() => bubble.classList.remove("is-visible"), 6200);
        }
      }

      function setUtilityCollapsed(panel, button, storageKey, collapsed, quiet = false) {
        panel.classList.toggle("is-collapsed", collapsed);
        button.textContent = collapsed ? "展开" : "收起";
        button.setAttribute("aria-expanded", collapsed ? "false" : "true");
        setStore(storageKey, collapsed ? "1" : "0");
        if (!quiet) {
          setLine(collapsed ? "好，给界面留点呼吸空间。别以为我也会闭嘴。" : "展开了。你终于想起这些功能不是摆设。");
        }
      }

      setUtilityCollapsed(basket, basketToggle, "bunnyBasketCollapsed", getStore("bunnyBasketCollapsed") === "1", true);
      setUtilityCollapsed(bunnyHouse, houseToggle, "bunnyHouseCollapsed", getStore("bunnyHouseCollapsed") === "1", true);

      basketToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        setUtilityCollapsed(basket, basketToggle, "bunnyBasketCollapsed", !basket.classList.contains("is-collapsed"));
      });

      houseToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        if (bunnyInHouse) {
          setLine("我在屋里呢。你现在收房子，多少有点拆迁队气质。");
          return;
        }
        setUtilityCollapsed(bunnyHouse, houseToggle, "bunnyHouseCollapsed", !bunnyHouse.classList.contains("is-collapsed"));
      });

      function setBunnyPosition(x, y) {
        const rect = bunny.getBoundingClientRect();
        bunny.style.left = `${clamp(x, 8, window.innerWidth - rect.width - 8)}px`;
        bunny.style.top = `${clamp(y, 8, window.innerHeight - rect.height - 8)}px`;
      }

      let bunnyInHouse = false;
      let houseUntil = 0;
      const houseTimers = { release: null, countdown: null };

      function isPointInHouse(x, y) {
        if (bunnyHouse.classList.contains("is-collapsed")) return false;
        const rect = bunnyHouse.getBoundingClientRect();
        return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
      }

      function setHouseHover(x, y) {
        bunnyHouse.classList.toggle("is-hovering", isPointInHouse(x, y));
      }

      function clearHouseTimers() {
        Object.keys(houseTimers).forEach((key) => {
          clearTimeout(houseTimers[key]);
          clearInterval(houseTimers[key]);
          houseTimers[key] = null;
        });
      }

      function updateHouseCountdown() {
        if (!bunnyInHouse) {
          bunnyHouseStatus.textContent = "拖她进来，安静 2 分钟";
          return;
        }
        const remaining = Math.max(0, houseUntil - Date.now());
        const seconds = Math.ceil(remaining / 1000);
        const minutes = Math.floor(seconds / 60);
        const rest = String(seconds % 60).padStart(2, "0");
        bunnyHouseStatus.textContent = `安静中 ${minutes}:${rest}`;
      }

      function positionBunnyInHouse() {
        const houseRect = bunnyHouse.getBoundingClientRect();
        const bunnyRect = bunny.getBoundingClientRect();
        setBunnyPosition(houseRect.left + houseRect.width / 2 - bunnyRect.width / 2, houseRect.top + 22);
      }

      function releaseBunnyFromHouse(reason = "timeout") {
        if (!bunnyInHouse) return;
        clearHouseTimers();
        bunnyInHouse = false;
        houseUntil = 0;
        removeStore("bunnyHouseUntil");
        bunny.classList.remove("is-in-house");
        bunnyHouse.classList.remove("is-active", "is-hovering");
        bunnyHouseStatus.textContent = "拖她进来，安静 2 分钟";
        const houseRect = bunnyHouse.getBoundingClientRect();
        setBunnyPosition(houseRect.right + 12, Math.max(92, houseRect.top - 24));
        if (reason === "timeout") {
          setLine("两分钟到，我出门放风。文字们最好开始做心理建设。");
        } else if (reason === "drag") {
          setLine("提前放风？很好，我会把这理解成你同意我继续监督。");
        }
        hop();
      }

      function tuckBunnyInHouse(remainingMs = HOUSE_QUIET_MS, resumed = false) {
        clearHouseTimers();
        setUtilityCollapsed(bunnyHouse, houseToggle, "bunnyHouseCollapsed", false, true);
        bunnyInHouse = true;
        houseUntil = Date.now() + remainingMs;
        setStore("bunnyHouseUntil", String(houseUntil));
        bunny.classList.add("is-in-house");
        bunny.classList.remove("is-eating", "is-lured");
        bunnyHouse.classList.add("is-active");
        bunnyHouse.classList.remove("is-hovering");
        setCarrotMode(false, true);
        positionBunnyInHouse();
        updateHouseCountdown();
        houseTimers.countdown = setInterval(updateHouseCountdown, 1000);
        houseTimers.release = setTimeout(() => releaseBunnyFromHouse("timeout"), remainingMs);
        if (!resumed) {
          setLine("好，我进小屋。两分钟内不乱啃字，算我给阅读秩序一点面子。");
        }
      }

      function moveBunnyNearRect(targetRect, direction = "left") {
        const bunnyRect = bunny.getBoundingClientRect();
        const preferLeft = targetRect.left > bunnyRect.width + 34;
        const x = direction === "right" || !preferLeft
          ? targetRect.right - 10
          : targetRect.left - bunnyRect.width + 18;
        const y = targetRect.top - 88;
        setBunnyPosition(x, y);
      }

      function hop() {
        bunny.classList.add("is-hopping");
        setTimeout(() => bunny.classList.remove("is-hopping"), 1300);
      }

      function moveRandomly() {
        if (bunnyInHouse || bunny.classList.contains("is-dragging") || chat.classList.contains("is-open") || carrotMode) return;
        const rect = bunny.getBoundingClientRect();
        const maxX = window.innerWidth - rect.width - 12;
        const maxY = window.innerHeight - rect.height - 12;
        const x = clamp(rect.left + (Math.random() * 160 - 80), 12, maxX);
        const y = clamp(rect.top + (Math.random() * 120 - 60), 80, maxY);
        setBunnyPosition(x, y);
        hop();
      }

      const gapHours = lastVisit ? (now - lastVisit) / 36e5 : 0;
      const firstSeenAt = Number(getStore("bunnyFirstSeenAt", String(now)));
      setStore("bunnyFirstSeenAt", String(firstSeenAt || now));
      if (!Number(getStore("bunnyLastFedAt"))) {
        setStore("bunnyLastFedAt", String(now));
      }
      updateBasket();
      if (!lastVisit) {
        setLine("初次见面。我负责可爱，也负责戳破你对信息摄入的幻想。", true);
      } else if (gapHours > 30) {
        setLine(pick(absentSnarks), true);
      } else {
        setLine(pick(snarks));
      }

      let activeSeconds = Number(sessionStorage.getItem("bunnyActiveSeconds") || 0);
      function updateRewardProgress() {
        const minutes = Math.min(5, Math.floor(activeSeconds / 60));
        basketStatus.textContent = `浏览 ${minutes}/5 分钟`;
        basketProgress.style.width = `${Math.min(100, (activeSeconds / FIVE_MINUTES) * 100)}%`;
      }
      updateRewardProgress();
      setInterval(() => {
        if (document.hidden) return;
        activeSeconds += 1;
        while (activeSeconds >= FIVE_MINUTES) {
          awardFood("five-minute-session");
          activeSeconds -= FIVE_MINUTES;
        }
        sessionStorage.setItem("bunnyActiveSeconds", String(activeSeconds));
        updateRewardProgress();
      }, 1000);

      let hungryMode = false;
      function checkHunger() {
        const lastFedAt = Number(getStore("bunnyLastFedAt", String(now)));
        hungryMode = Date.now() - lastFedAt > WEEK_MS;
        bunny.classList.toggle("is-hungry", hungryMode);
        if (hungryMode && !sessionStorage.getItem("bunnyHungryWarned")) {
          sessionStorage.setItem("bunnyHungryWarned", "1");
          setLine(pick(hungrySnarks), true);
        }
      }
      checkHunger();
      const savedHouseUntil = Number(getStore("bunnyHouseUntil", "0"));
      if (savedHouseUntil > Date.now()) {
        tuckBunnyInHouse(savedHouseUntil - Date.now(), true);
      } else {
        removeStore("bunnyHouseUntil");
      }

      let drag = null;
      let lastPointerAt = Date.now();
      let lastLureLineAt = 0;
      let carrotMode = false;
      const activeBites = [];
      body.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        if (bunnyInHouse) {
          releaseBunnyFromHouse("drag");
        }
        body.setPointerCapture(event.pointerId);
        const rect = bunny.getBoundingClientRect();
        drag = {
          dx: event.clientX - rect.left,
          dy: event.clientY - rect.top,
          moved: false
        };
        bunny.classList.add("is-dragging");
        setLine(pick(dragSnarks));
      });

      body.addEventListener("pointermove", (event) => {
        if (!drag) return;
        drag.moved = true;
        const rect = bunny.getBoundingClientRect();
        const x = clamp(event.clientX - drag.dx, 8, window.innerWidth - rect.width - 8);
        const y = clamp(event.clientY - drag.dy, 8, window.innerHeight - rect.height - 8);
        setBunnyPosition(x, y);
        setHouseHover(event.clientX, event.clientY);
      });

      function endDrag(event) {
        if (!drag) return;
        try { body.releasePointerCapture(event.pointerId); } catch (_) {}
        bunny.classList.remove("is-dragging");
        bunnyHouse.classList.remove("is-hovering");
        if (drag.moved && isPointInHouse(event.clientX, event.clientY)) {
          tuckBunnyInHouse();
        } else if (!drag.moved) {
          setLine(activeBites.length ? "双击我才吐字。单击只会显得你很急。" : pick(snarks), true);
          hop();
        } else {
          setLine("行吧，位置你定；观点我定。", false);
        }
        drag = null;
      }
      body.addEventListener("pointerup", endDrag);
      body.addEventListener("pointercancel", endDrag);
      body.addEventListener("dblclick", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (carrotMode) {
          setCarrotMode(false);
          return;
        }
        restoreBites();
        hop();
      });
      body.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (activeBites.length) {
            restoreBites();
          } else {
            setLine(pick(snarks), true);
          }
          hop();
        }
      });

      function setCarrotMode(enabled, quiet = false) {
        carrotMode = enabled;
        document.body.classList.toggle("bunny-carrot-mode", carrotMode);
        bunny.classList.toggle("is-lured", carrotMode);
        if (!quiet) {
          setLine(pick(carrotMode ? carrotModeSnarks : carrotOffSnarks));
        }
      }

      document.addEventListener("dblclick", (event) => {
        if (event.target.closest("button, input, a, .bunny-chat")) return;
        if (carrotMode) {
          event.preventDefault();
          event.stopPropagation();
          setCarrotMode(false);
          return;
        }
        if (event.target.closest(".briefing-bunny")) return;
        setCarrotMode(true);
      }, true);

      document.addEventListener("pointermove", (event) => {
        lastPointerAt = Date.now();
        if (!carrotMode) return;
        if (bunnyInHouse) return;
        if (event.pointerType && event.pointerType !== "mouse") return;
        if (drag || chat.classList.contains("is-open")) return;
        const rect = bunny.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);
        const pull = distance > 340 ? 0.10 : 0.18;
        const nextX = rect.left + (event.clientX - centerX) * pull;
        const nextY = rect.top + (event.clientY - centerY) * pull;
        setBunnyPosition(nextX, nextY);
        if (Date.now() - lastLureLineAt > 4200) {
          setLine(pick(lureSnarks));
          lastLureLineAt = Date.now();
        }
      }, { passive: true });
      document.addEventListener("pointerleave", () => {
        if (!carrotMode) bunny.classList.remove("is-lured");
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && carrotMode) {
          setCarrotMode(false);
        }
      });

      document.getElementById("bunnyOpen").addEventListener("click", () => {
        setStore("briefingBunnyLinkClicks", String(Number(getStore("briefingBunnyLinkClicks")) + 1));
        window.open(SITE_URL, "_blank", "noopener");
      });
      document.getElementById("bunnyTalk").addEventListener("click", () => {
        chat.classList.add("is-open");
        input.focus();
      });
      document.getElementById("bunnyClose").addEventListener("click", () => chat.classList.remove("is-open"));

      function beginFoodDrag(event) {
        const item = event.currentTarget;
        const food = item.dataset.food;
        if (!foodStore[food]) {
          setLine("草框是空的。你拖空气喂我，想象力倒是挺饱。");
          return;
        }
        event.preventDefault();
        item.setPointerCapture?.(event.pointerId);
        item.classList.add("is-dragging");
        const ghost = document.createElement("div");
        ghost.className = "bunny-food-ghost";
        ghost.textContent = food === "carrot" ? "🥕" : "🌿";
        document.body.appendChild(ghost);
        const dragFood = { item, food, ghost, pointerId: event.pointerId };
        function moveGhost(clientX, clientY) {
          ghost.style.transform = `translate(${clientX - 21}px, ${clientY - 21}px)`;
        }
        moveGhost(event.clientX, event.clientY);
        function onMove(moveEvent) {
          moveGhost(moveEvent.clientX, moveEvent.clientY);
          const bunnyRect = bunny.getBoundingClientRect();
          const overBunny = moveEvent.clientX >= bunnyRect.left && moveEvent.clientX <= bunnyRect.right && moveEvent.clientY >= bunnyRect.top && moveEvent.clientY <= bunnyRect.bottom;
          bunny.classList.toggle("is-eating", overBunny);
        }
        function onUp(upEvent) {
          document.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerup", onUp);
          document.removeEventListener("pointercancel", onUp);
          try { dragFood.item.releasePointerCapture?.(dragFood.pointerId); } catch (_) {}
          dragFood.item.classList.remove("is-dragging");
          dragFood.ghost.remove();
          bunny.classList.remove("is-eating");
          const bunnyRect = bunny.getBoundingClientRect();
          const overBunny = upEvent.clientX >= bunnyRect.left && upEvent.clientX <= bunnyRect.right && upEvent.clientY >= bunnyRect.top && upEvent.clientY <= bunnyRect.bottom;
          if (overBunny) {
            feedBunny(dragFood.food);
          } else {
            setLine("食物没送到嘴边。投喂失败，动作像没保存的草稿。");
          }
        }
        document.addEventListener("pointermove", onMove);
        document.addEventListener("pointerup", onUp);
        document.addEventListener("pointercancel", onUp);
      }

      document.querySelectorAll(".bunny-food").forEach((item) => {
        item.addEventListener("pointerdown", beginFoodDrag);
        item.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            feedBunny(item.dataset.food);
          }
        });
      });

      function addChat(text, who, options = {}) {
        const item = document.createElement("div");
        item.className = who;
        if (options.thinking) item.classList.add("is-thinking");
        item.textContent = text;
        if (options.url) {
          const link = document.createElement("a");
          link.href = options.url;
          link.target = "_blank";
          link.rel = "noopener";
          link.textContent = options.linkLabel || "打开来源";
          item.appendChild(link);
        }
        chatLog.appendChild(item);
        chatLog.scrollTop = chatLog.scrollHeight;
        return item;
      }

      function stripHtml(value) {
        const box = document.createElement("span");
        box.innerHTML = value || "";
        return box.textContent || box.innerText || "";
      }

      function compact(value, max = 260) {
        const cleaned = String(value || "").replace(/\s+/g, " ").trim();
        return cleaned.length > max ? `${cleaned.slice(0, max)}...` : cleaned;
      }

      function pickSearchTerm(text) {
        let term = text
          .replace(/[？?。！!，,；;：:]/g, " ")
          .replace(/^(请|麻烦|帮我|给我|小兔|兔子|你)\s*/g, "")
          .trim();
        const patterns = [
          /(?:联网)?(?:搜索|查|搜)(?:一下|下)?(.+)/,
          /(?:解释|讲讲|说说)(?:一下|下)?(.+)/,
          /什么是(.+)/,
          /(.+)是什么/,
          /(.+)什么意思/,
          /why\s+(.+)/i,
          /what\s+is\s+(.+)/i
        ];
        for (const pattern of patterns) {
          const match = term.match(pattern);
          if (match && match[1]) {
            term = match[1].trim();
            break;
          }
        }
        term = term
          .replace(/(里面|新闻|报告|专业知识|概念|资料|一下|这个|那个|的影响|为什么重要)/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        return term.length > 34 ? term.slice(0, 34).trim() : term;
      }

      function briefingSnippets(term) {
        if (!term || term.length < 2) return [];
        const keywords = term.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 4);
        const blocks = Array.from(document.querySelectorAll("main article h2, main article p, main article .why, main article .watch, main article .readout div"));
        return blocks
          .map((node) => node.textContent.replace(/\s+/g, " ").trim())
          .filter((text) => {
            const lower = text.toLowerCase();
            return lower.includes(term.toLowerCase()) || keywords.some((word) => word.length > 1 && lower.includes(word));
          })
          .slice(0, 2)
          .map((text) => compact(text, 120));
      }

      function getDoubaoProxyUrl() {
        return (getStore("bunnyDoubaoProxyUrl", "").trim() || DOUBAO_PROXY_URL).trim();
      }

      function setDoubaoProxyFromText(text) {
        const match = text.match(/(?:设置|配置|连接|接入)?(?:豆包|doubao|大模型|llm)?(?:代理|接口|endpoint|url)?\s*(https?:\/\/\S+)/i);
        if (!match) return null;
        const url = match[1].replace(/[，。；;,.]$/, "");
        setStore("bunnyDoubaoProxyUrl", url);
        return {
          text: `豆包代理接口已记住：${url}\n\n以后你问专业问题，我会优先叫大模型来答。别高兴太早，它负责聪明，我负责提醒你别偷懒。`,
          url,
          linkLabel: "打开代理地址"
        };
      }

      function pageContextForLLM() {
        const headline = document.querySelector("h1")?.textContent?.trim() || document.title;
        const overview = document.querySelector(".subtitle, .lead, .summary")?.textContent?.trim() || "";
        const keyNumbers = Array.from(document.querySelectorAll(".metric, .stat, .dashboard div, .point"))
          .slice(0, 8)
          .map((node) => compact(node.textContent, 80))
          .filter(Boolean);
        const articles = Array.from(document.querySelectorAll("main article"))
          .slice(0, 8)
          .map((article, index) => {
            const title = article.querySelector("h2")?.textContent?.trim() || `新闻 ${index + 1}`;
            const why = article.querySelector(".why")?.textContent?.trim() || "";
            const watch = article.querySelector(".watch")?.textContent?.trim() || "";
            const bodyText = Array.from(article.querySelectorAll("p"))
              .slice(0, 2)
              .map((node) => compact(node.textContent, 180))
              .join(" ");
            return compact(`${index + 1}. ${title} ${bodyText} ${why} ${watch}`, 420);
          });
        return compact([
          `页面标题：${headline}`,
          overview ? `总览：${overview}` : "",
          keyNumbers.length ? `关键数字：${keyNumbers.join("；")}` : "",
          articles.length ? `新闻上下文：${articles.join("\n")}` : ""
        ].filter(Boolean).join("\n"), 4200);
      }

      async function askDoubao(text) {
        const proxyUrl = getDoubaoProxyUrl();
        if (!proxyUrl) return null;
        const response = await fetch(proxyUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            context: pageContextForLLM(),
            history: llmHistory.slice(-6)
          })
        });
        if (!response.ok) throw new Error("doubao proxy failed");
        const data = await response.json();
        const reply = compact(data.reply || data.text || "", 900);
        if (!reply) throw new Error("empty doubao reply");
        llmHistory.push({ role: "user", content: text }, { role: "assistant", content: reply });
        return {
          text: `${reply}\n\n小兔点评：${pick(knowledgeSnarks)}`,
          url: data.source || proxyUrl,
          linkLabel: data.source ? "查看来源" : "豆包代理"
        };
      }

      async function searchWiki(host, term, sourceLabel) {
        const searchUrl = `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&format=json&origin=*`;
        const searchResponse = await fetch(searchUrl, { headers: { Accept: "application/json" } });
        if (!searchResponse.ok) return null;
        const searchData = await searchResponse.json();
        const first = searchData?.query?.search?.[0];
        if (!first?.title) return null;
        const detailUrl = `https://${host}/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=${encodeURIComponent(first.title)}&format=json&origin=*`;
        const detailResponse = await fetch(detailUrl, { headers: { Accept: "application/json" } });
        let summary = stripHtml(first.snippet);
        if (detailResponse.ok) {
          const detailData = await detailResponse.json();
          const page = Object.values(detailData?.query?.pages || {})[0];
          if (page?.extract) summary = page.extract;
        }
        return {
          title: first.title,
          summary: compact(summary, 260),
          url: `https://${host}/wiki/${encodeURIComponent(first.title.replace(/ /g, "_"))}`,
          source: sourceLabel
        };
      }

      async function onlineLookup(term) {
        try {
          return await searchWiki("zh.wikipedia.org", term, "中文维基百科") || await searchWiki("en.wikipedia.org", term, "English Wikipedia");
        } catch (_) {
          return null;
        }
      }

      async function knowledgeReply(text) {
        const term = pickSearchTerm(text);
        if (!term || term.length < 2) {
          return {
            text: "你这个问题短得像没睡醒。给我一个具体词，比如“霍尔木兹海峡”“回购工具”“AI 资本开支”。"
          };
        }
        const snippets = briefingSnippets(term);
        const online = await onlineLookup(term);
        if (online) {
          const localPart = snippets.length ? `\n\n本页相关：${snippets.join(" / ")}` : "";
          return {
            text: `我联网查到「${online.title}」（${online.source}）：${online.summary}${localPart}\n\n小兔点评：${pick(knowledgeSnarks)}`,
            url: online.url,
            linkLabel: "打开来源"
          };
        }
        if (snippets.length) {
          return {
            text: `外部公开摘要暂时没捞到，但报告里相关内容是：${snippets.join(" / ")}\n\n小兔点评：先把本页证据读完，再去外面冲浪，顺序别反。`,
            url: `https://www.bing.com/search?q=${encodeURIComponent(term)}`,
            linkLabel: "继续搜索"
          };
        }
        return {
          text: `我没搜到足够靠谱的公开摘要。别急着脑补，我给你留了搜索入口。\n\n小兔点评：查不到不丢人，查不到还硬装才比较有观赏性。`,
          url: `https://www.bing.com/search?q=${encodeURIComponent(term)}`,
          linkLabel: "继续搜索"
        };
      }

      async function replyTo(text) {
        const value = text.toLowerCase();
        const setup = setDoubaoProxyFromText(text);
        if (setup) return setup;
        if (/关闭|取消|不用|清除/.test(value) && /(豆包|doubao|大模型|llm|代理|接口)/i.test(value)) {
          removeStore("bunnyDoubaoProxyUrl");
          return { text: "豆包代理接口已清除。现在我会退回本页搜索和公开知识源。大模型下班了，你的大脑最好不要也跟着下班。" };
        }
        if (/豆包|doubao|大模型|llm/i.test(value) && !getDoubaoProxyUrl()) {
          return {
            text: "豆包还没真正接上。GitHub Pages 是公开静态网页，不能把 API Key 直接塞进页面里，不然等于把钱包钥匙挂门口。先部署我给你的 doubao-worker 代理，再把代理地址告诉我：设置豆包接口 https://你的代理地址/chat"
          };
        }
        try {
          const doubaoAnswer = await askDoubao(text);
          if (doubaoAnswer) return doubaoAnswer;
        } catch (_) {
          if (/查|搜|搜索|解释|什么是|是什么|什么意思|为什么|概念|专业|知识|research|search|what|why|how|\?/.test(value) || text.trim().length > 12) {
            const fallback = await knowledgeReply(text);
            return {
              ...fallback,
              text: `豆包代理刚才掉链子了，我先用公开知识源兜底。\n\n${fallback.text}`
            };
          }
          return { text: "豆包代理刚才没接住。先别急着怪 AI，很多时候是人类配置比较有创造力。你可以稍后再问，或者输入“关闭豆包接口”退回普通模式。" };
        }
        if (/查|搜|搜索|解释|什么是|是什么|什么意思|为什么|概念|专业|知识|research|search|what|why|how|\?/.test(value) || text.trim().length > 12) {
          return knowledgeReply(text);
        }
        if (/ai|人工智能|芯片|算力|模型/.test(value)) {
          return { text: "AI 的重点不是谁嗓门大，是谁付得起电费、芯片和耐心。今天的报告先看资本开支和回报周期，别被口号哄睡。" };
        }
        if (/能源|油|霍尔木兹|航运|通胀/.test(value)) {
          return { text: "能源新闻最烦人的地方是：你以为它离你很远，它会从油价、运费、食品价格一路绕回你的账单。" };
        }
        if (/政策|央行|利率|人民币|美元/.test(value)) {
          return { text: "政策不是背景音，是游戏规则。真正影响钱包的，经常不是新闻里最大声的那句。" };
        }
        if (/累|烦|不想|摸鱼|焦虑/.test(value)) {
          return { text: "允许你累，但不允许你用短视频假装休息。看两条关键数据就走，今天也算没完全输。" };
        }
        if (/链接|网站|打开/.test(value)) {
          return { text: `固定链接在这儿：${SITE_URL}。点进去，别让我的监督职业生涯显得太荒凉。`, url: SITE_URL, linkLabel: "打开固定链接" };
        }
        const replies = [
          "这问题问得不错，至少比“今天买啥”成熟一点点。",
          "我的建议：先看数据，再有情绪。顺序反了容易被市场教育。",
          "听起来像个大问题。先把它拆成：谁受益、谁买单、持续多久。",
          "如果一个新闻没有数字、没有时间、没有影响链条，那它多半只是在热闹。",
          "你这个表达很像早盘情绪：方向有，但波动大。",
          "我建议你把问题问尖一点，别像新闻发布会一样留退路。",
          "先别急着得出结论，你现在只是对一个标题产生了感情。"
        ];
        return { text: pick(replies) };
      }

      chatForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        addChat(text, "user");
        input.value = "";
        const thinking = addChat("我去翻资料。别催，催也不能把你的知识盲区变小。", "bot", { thinking: true });
        try {
          const answer = await replyTo(text);
          thinking.remove();
          addChat(answer.text, "bot", answer);
          if (/查|搜|搜索|解释|什么是|是什么|什么意思|为什么|概念|专业|知识|research|search|what|why|how|\?/.test(text.toLowerCase())) {
            setLine(pick(knowledgeSnarks));
          }
        } catch (_) {
          thinking.remove();
          addChat("联网速查刚才卡住了。可能是公开接口抽风，也可能是互联网在用行动讽刺你。换个词再问我。", "bot", {
            url: `https://www.bing.com/search?q=${encodeURIComponent(text)}`,
            linkLabel: "自己继续搜"
          });
        }
      });

      function collectBiteNodes() {
        const nodes = [];
        const blocks = document.querySelectorAll("main article p, main article .point span, main article .readout div, main article .why, main article .watch");
        blocks.forEach((block) => {
          const blockRect = block.getBoundingClientRect();
          if (blockRect.bottom < 90 || blockRect.top > window.innerHeight - 60) return;
          const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
              if (node.parentElement?.closest(".bunny-bite-word")) return NodeFilter.FILTER_REJECT;
              const value = node.nodeValue || "";
              return /[\u4e00-\u9fa5A-Za-z0-9]/.test(value) && value.trim().length > 18
                ? NodeFilter.FILTER_ACCEPT
                : NodeFilter.FILTER_REJECT;
            }
          });
          while (walker.nextNode()) nodes.push(walker.currentNode);
        });
        return nodes;
      }

      function biteText(options = {}) {
        const force = Boolean(options.force);
        if (bunnyInHouse) return;
        if (document.hidden || drag || chat.classList.contains("is-open")) return;
        if (activeBites.length >= (force ? 8 : MAX_ACTIVE_BITES)) return;
        if (bunny.classList.contains("is-eating")) return;
        const nodes = collectBiteNodes();
        if (!nodes.length) return;
        const node = pick(nodes);
        const text = node.nodeValue;
        const trimmedStart = text.search(/\S/);
        const usable = text.trim();
        if (trimmedStart < 0 || usable.length < 18) return;
        const biteLength = clamp(Math.floor(usable.length * (0.18 + Math.random() * 0.14)), 6, 18);
        const localStart = Math.floor(Math.random() * Math.max(1, usable.length - biteLength));
        const start = trimmedStart + localStart;
        const bite = text.slice(start, start + biteLength);
        const before = document.createTextNode(text.slice(0, start));
        const wrapper = document.createElement("span");
        wrapper.className = "bunny-bite-word";
        wrapper.setAttribute("aria-label", `正在被小兔偷吃的文字：${bite}`);
        Array.from(bite).forEach((char) => {
          const item = document.createElement("span");
          item.className = "bunny-food-char";
          item.textContent = char;
          wrapper.appendChild(item);
        });
        const after = document.createTextNode(text.slice(start + biteLength));
        node.replaceWith(before, wrapper, after);
        const record = { wrapper, text: bite, timer: null };
        activeBites.push(record);
        setLine(pick(biteSnarks));
        bunny.classList.add("is-eating");
        moveBunnyNearRect(wrapper.getBoundingClientRect());
        hop();
        const chars = Array.from(wrapper.querySelectorAll(".bunny-food-char"));
        let index = 0;
        record.timer = setInterval(() => {
          if (!wrapper.isConnected) {
            clearInterval(record.timer);
            bunny.classList.remove("is-eating");
            return;
          }
          if (index < chars.length) {
            const charRect = chars[index].getBoundingClientRect();
            moveBunnyNearRect(charRect);
            chars[index].classList.add("is-chomped");
            index += 1;
            return;
          }
          clearInterval(record.timer);
          record.timer = null;
          wrapper.textContent = "";
          wrapper.classList.add("is-eaten");
          wrapper.setAttribute("aria-label", `被小兔偷吃的文字：${bite}`);
          bunny.classList.remove("is-eating");
          setLine("咽下去了。双击我，我再考虑吐回来。");
        }, 120);
      }

      function restoreBites() {
        let restored = 0;
        while (activeBites.length) {
          const bite = activeBites.shift();
          if (bite.timer) clearInterval(bite.timer);
          if (bite.wrapper.isConnected) {
            bite.wrapper.replaceWith(document.createTextNode(bite.text));
            restored += 1;
          }
        }
        bunny.classList.remove("is-eating");
        setLine(restored ? pick(restoreSnarks) : pick(snarks), true);
      }

      function scheduleNextBite() {
        const delay = BITE_MIN_MS + Math.random() * (BITE_MAX_MS - BITE_MIN_MS);
        setTimeout(() => {
          biteText();
          scheduleNextBite();
        }, delay);
      }

      setInterval(moveRandomly, 7600);
      setInterval(() => {
        if (!bunnyInHouse && !chat.classList.contains("is-open") && Math.random() > 0.62) {
          setLine(pick(snarks));
        }
      }, 18000);
      scheduleNextBite();
      setInterval(checkHunger, 60000);
      setInterval(() => {
        if (!bunnyInHouse && hungryMode && Math.random() > 0.34) biteText({ force: true });
      }, 2800);
    })();
  