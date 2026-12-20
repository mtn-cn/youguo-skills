---
name: game-reward-closure
description: 领取奖励的 150 毫秒三段式爽感闭环——0ms 按钮压缩回弹、50ms 金币沿贝塞尔曲线飞向顶栏、撞击瞬间图标放大 1.2 倍并播放音调递增的音效。中文：用户说"领取奖励没感觉""金币飞向顶栏""按钮要回弹""奖励音效要递进""点击反馈要爽"时使用。
---

# 领取奖励的 150ms 三段式闭环

> 本机技能，2026-12-20 按 69 款爆款小游戏的公开拆解整理。

## 一句话

**点击之后的 150 毫秒决定玩家觉得"爽不爽"。** 三个动作卡着毫秒依次发生：手上有反馈 → 眼睛跟着东西走 → 落点给奖励。

## 何时用

- 领取奖励、翻开卡包、结算领奖、抽卡结果揭晓、道具到账。
- 玩家说"点了没反应""领取不爽""不知道东西去哪了"。

**不适用**：纯数值型反馈（伤害数字）；长动画流程（过场、剧情）。

## 三段与时间点

| 时间 | 事件 | 做法 |
|---|---|---|
| **0ms** | 按钮压缩回弹 | `scale(1) → scale(.88) → scale(1)`，总时长约 180ms（压缩 60ms、回弹 120ms带过冲） |
| **50ms** | 金币/碎片沿贝塞尔曲线飞向顶栏 | 二次贝塞尔（起点=按钮中心，控制点=中上方，终点=顶栏货币图标），时长 420–520ms，错开 30–50ms 逐枚发出 |
| **撞击瞬间** | 顶栏图标放大 1.2 倍 + 音调递增音效 | 撞击帧图标 `scale(1) → scale(1.2) → scale(1)`，约 200ms；同时播放音高更高的第二声 |

关键是**三段都不能省**：只有音效没有飞币，玩家不知道钱去哪了；只有飞币没有撞击反馈，奖励像被系统吞了。

## 实现（DOM）

```js
// 0ms：按钮压缩回弹
btn.animate(
  [{ transform: 'scale(1)' }, { transform: 'scale(.88)', offset: .33 }, { transform: 'scale(1)' }],
  { duration: 180, easing: 'cubic-bezier(.2,1.6,.4,1)' }
);

// 50ms：金币沿二次贝塞尔飞向顶栏
function flyCoin(fromEl, toEl, delay = 50) {
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const s = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  const e = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  const c = { x: (s.x + e.x) / 2, y: Math.min(s.y, e.y) - 120 };   // 控制点：上抛
  const coin = document.createElement('div');
  coin.className = 'fly-coin';
  coin.style.cssText = `position:fixed;left:${s.x}px;top:${s.y}px;width:28px;height:28px;
    margin:-14px 0 0 -14px;border-radius:50%;background:linear-gradient(#ffe9a1,#e0a429);
    box-shadow:0 2px 6px #0006;z-index:9999;pointer-events:none`;
  document.body.append(coin);
  const t0 = performance.now(), dur = 460;
  (function step(now) {
    const t = Math.min(1, (now - t0) / dur), u = 1 - t;
    const x = u * u * s.x + 2 * u * t * c.x + t * t * e.x;
    const y = u * u * s.y + 2 * u * t * c.y + t * t * e.y;
    coin.style.transform = `translate(${x - s.x}px,${y - s.y}px) scale(${1 - .3 * t})`;
    if (t < 1) requestAnimationFrame(step);
    else {
      coin.remove();
      // 撞击瞬间：顶栏图标放大 1.2 倍 + 音调递增
      toEl.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }],
        { duration: 200, easing: 'ease-out' }
      );
      beep(880); setTimeout(() => beep(1320), 70);   // 第二声更高
    }
  })(t0);
}
```

## 音效：音调递增

- 第一声（撞击）基频 660–990Hz，第二声高 1.5 倍（例：880 → 1320），间隔 60–80ms。
- 用 WebAudio 的 `OscillatorNode` + `GainNode` 短包络（攻击 5ms、衰减 120ms）最省事；没有音频资源时也能做。
- **不要用同一采样重复播放**做"变调"，听感会糊。

```js
function beep(freq, dur = 0.12) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start(); o.stop(ac.currentTime + dur + 0.02);
}
```

## 实现（canvas 游戏）

- 画布内没有 DOM 元素，用一个 sprite 精灵沿同一条贝塞尔曲线飞，顶栏货币位置用 `ctx.measureText` 或固定锚点算。
- 撞击用 `scale(1.2)` 画 2 帧 + 粒子；音效同 DOM 版。

## 注意事项

- **别把动画做长**：超过 700ms 玩家会觉得卡；整条闭环（含撞击）控制在 700ms 内。
- **别打断输入**：飞行期间按钮仍可再次点击；用计数而不是布尔锁（连续领取要能连续飞）。
- **减少动态效果**：`prefers-reduced-motion: reduce` 时跳过贝塞尔飞行，改为直接加数字 + 一声短音。
- **静音开关**：游戏有音效开关时，这套音效必须受它控制。
- **别遮挡**：飞行层 `pointer-events:none`，避免挡住底下的按钮。

## 自查清单

- [ ] 0ms 有按钮压缩回弹
- [ ] 约 50ms 开始飞币，走二次贝塞尔
- [ ] 撞击时顶栏图标放大 1.2 倍并有更高音的第二声
- [ ] 连续领取时逐枚错开发出，次数对得上
- [ ] 减少动态效果与静音开关都生效
- [ ] 动画层不挡点击

## 配套

- 结算进度与留存钩子：`game-progress-tease`
- 拇指黄金扇形区：`game-thumb-zone`
- 打击感/震屏/顿帧：`game-feel`
