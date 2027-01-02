# Devil's Roulette / 恶魔轮盘赌

> 左轮弹仓 × 概率博弈的暗黑赌场风回合制小游戏。一份 C++11 代码同时构建 **Windows 桌面版** 与 **Web / PWA 版**。

**在线试玩**：<https://vathchysic.github.io/devils-roulette/><br>
**GitHub Pages 仓库**：<https://github.com/VathChysic/devils-roulette>

手机建议横屏游玩；iPhone Safari 可「添加到主屏幕」作为独立 PWA 离线使用。

---

## 游戏简介

你与恶魔轮流在一把装着实弹（LIVE）与空弹（BLANK）的左轮上扣下扳机：

- **你的回合**：先使用任意多件有效道具，然后点击左轮选择射击自己或恶魔。
- **打恶魔**：无论实弹还是空弹，行动结束后轮到恶魔。
- **打自己**：空弹无事并**保留回合**；实弹则自己掉血，然后轮到恶魔。
- 一方 HP 归零即分胜负；第三关还包含护盾与倒地机制。

### 两种模式

| 模式 | 规则 |
|---|---|
| **三关试炼 / The Trial** | ① 双方 2 HP、无道具 → ② 双方 4 HP、5 种基础道具各 2 件，每次换弹各补 2 件 → ③ 双方 4 HP + 2 护盾、各 4 件道具，每次换弹各补 4 件。连续三关一命通关，记录通关次数 |
| **无尽赌局 / Endless** | 每局（Set）固定 3 轮，每轮双方满血 2–4 HP、9 种道具全开。每轮开局与每次换弹，双方各随机获得 1–5 件道具；同局第 2、3 轮清空道具重发。第 1、2 轮获胜只推进，**第 3 轮获胜**才结算当前赌注，并可选择 **加倍** 或 **收手离场**。初始赌注 $10,000；选择加倍后下一局赌注翻倍，且第 3 轮未使用的道具会带入下一局第 1 轮（旧道具优先补填，溢出丢弃）。任意一轮失败则累计奖金归零。记录最高收手奖金、最高赌注与最高到达局数 |

### 恶魔难度

设置页可切换三档「恶魔难度」，难度在**开局时固定**，修改后对下一局 / 下一次 Run 生效：

| 难度 | 目标误判率 | 道具漏用率 | 说明 |
|---|---|---|---|
| **简单 / Easy** | 85% | 25% | 休闲档；不写入或刷新任何通关 / 战绩记录 |
| **标准 / Standard**（默认） | 70% | 30% | 默认体验 |
| **困难 / Hard** | 0% | 0% | 零失误 AI，不引入任何额外随机数 |

- **目标误判**只作用于「按剩余实弹 / 空弹计数选靶」的阶段；已经用放大镜 / 手机明确得知当前弹种时永不误判。
- **道具漏用**每回合最多触发一次；命中时该道具不消耗、不产生效果，保留在槽位中。
- 恶魔只使用公开状态与自己的合法已知信息，不读取玩家的 `known[]`。

### 九种道具

| 道具 | 效果 |
|---|---|
| 香烟 | 回复 1 HP；满血或倒地时不可用且不消耗 |
| 啤酒 | 弹出并揭示当前一发，立即结束用道具阶段，对下一发选择射击目标 |
| 放大镜 | 查看当前一发是实弹还是空弹，并在弹巢槽位标记 |
| 刀 | 本回合下一次伤害 ×2（对自伤也生效） |
| 手铐 | 跳过对手下一个回合；自己打空枪不会消耗手铐 |
| 肾上腺素 | 偷取恶魔一件可用道具并立即使用（无尽道具池） |
| 翻转器 | 将当前一发实弹 ↔ 空弹互换并同步计数（无尽道具池） |
| 手机 | 随机查看后面某一发并标记（无尽道具池） |
| 药品 | 40% 回复 2 HP（满血也消耗但无效果），60% 自己 −1 HP（无尽道具池） |

完整规则、边界行为与不变量见源码文档 `RULES.md`（v3.2.1）。

### 操作

- **整桌交互（桌面与触屏通用）**：点击桌上道具直接使用；点击左轮进入瞄准，再点恶魔（Joker）或自己的名牌开枪，点空白可取消；右上角暂停按钮随时可打开暂停菜单。
- **桌面**：鼠标悬停道具查看说明；数字键 `1` 打自己、`0` 打恶魔；道具阶段数字键选槽位、`0` 跳过 / 取消；`Y/N` 回答确认，`Enter` 确认，`Esc` 暂停 / 优先收起账簿；`F11` 或 `Alt+Enter` 切换全屏；鼠标滚轮滚动日志。
- **触屏**：横屏游玩（竖屏会显示旋转提示）；长按桌上道具 0.45 秒查看完整说明，松手不会使用；道具说明采用长按浮层。
- **日志与提示**：底部账簿默认只显示最新 3 条，点击可展开并滚动查看完整记录；机制说明以桌面便签卡形式出现，不阻塞操作。
- **语言**：默认中文，设置页可即时切换 English（弹窗、按钮、日志、屏幕键盘同步切换）。

---

## 特性

- **一份代码双端**：`raylib_main.cpp` 同时编译为 Windows 原生与 WebAssembly；桌面端 2× 超采样渲染，Web 端按 `min(devicePixelRatio, 2)` 适配 HiDPI，并支持窗口缩放 / 全屏虚拟画布。
- **地下赌场牌桌视觉**：墨绿毛毡桌面、深胡桃木桌沿与黄铜件构成的 2D 仿 3D 牌桌；Joker 恶魔头像、第一人称黄铜名牌、桌面中央斜放左轮、右侧黄铜玻璃罩机械弹仓仪表盘，道具直接摆放在桌面两排。
- **不剧透的弹仓**：未揭示槽位统一显示 `?`，只有放大镜 / 手机揭示后才显示实弹或空弹图标；计数区实时显示实弹 / 空弹 / 剩余。
- **演出与反馈**：枪口瞄准目标与后坐力、枪口闪光 / 空枪反馈、放大镜沿枪身扫过并透视枪膛、恶魔行动队列错峰播放（转轮震动、弹壳飞出、指针跳槽等，不泄露隐藏弹巢信息）、飘字与脉冲；支持「完整 / 精简」动画强度。
- **Web / PWA 体验**：暗黑赌场主题加载界面，实时显示资源下载进度与当前阶段，**首帧真正绘制完成后**才到 100% 并淡出；首帧后再注册 Service Worker 预热缓存，版本化缓存桶隔离并自动清理旧版本，支持离线秒开；竖屏遮罩提示横屏。
- **新手引导**：三关试炼首次进入触发五步 coach marks（可跳过）；9 张机制说明便签卡；设置页可「重看新手引导」。
- **程序合成音效**：25 个 WAV 全部由 `tools/gen_sfx.py` 用 Python 标准库合成（无外部音频素材），包含选择、步进、无效提示等专用 UI 音效；支持音量调节与静默降级。
- **中英双语 + 字体子集**：Noto Sans / Noto Serif 与按实际用字子集化的 Noto Sans SC / Noto Serif SC（SIL Open Font License 1.1），内嵌于 `index.data`。
- **本地持久化**：语言、音量、动画强度、恶魔难度、教学标记、玩家名与各类战绩（Web `localStorage` / 桌面 `dr_save.txt`）；写入采用原子替换策略，设置修改立即落盘；「清除记录」只清战绩，保留设置项。
- **规则与流程解耦 + 自测**：核心规则层与 IO / UI 完全解耦，随机数生成器支持注入 seed；无头 `tests/selftest.cpp` 当前 **6204 checks / 0 failures**，覆盖 D1–D32。

---

## 目录速览

```
core.h/.cpp          规则层：弹仓、道具、伤害、恶魔 AI 与难度失误模型
flow.h/.cpp          流程层：三关 / 无尽 3 轮一局流程与事件协议
raylib_main.cpp      表现层：App 屏幕、牌桌 HUD、整桌交互、动效、输入、Web 桥接
i18n.h/.cpp          中英文字符串表；i18n_glyphs.h 为字体脚本生成的字形表
storage.h/.cpp       持久化抽象（Web localStorage / 桌面 dr_save.txt）
audio.h/.cpp         音效预加载、音量、静默降级、Web 手势解锁
tutorial.h           新手引导 / 机制卡 / 桌面交互 / 放大镜透视 / 恶魔动效纯状态机
tests/selftest.cpp   无头规则 / 流程 / i18n / 存储 / 交互自测
web/                 shell.html（主题加载界面与输入适配）、build_web.bat、pwa/、assets/
web/assets/          字体、25 个合成 WAV、程序生成的 UI 质感贴图
tools/               gen_sfx.py、gen_ui_assets.py、build_fonts.py、dev_build.ps1、
                     preflight.py、e2e_web.py、deploy_pages.ps1、verify_online.py
docs/                DEVIL_LOGIC.md、UI_REDESIGN_SPEC.md、M4_*、AUDIT_M3.md、
                     BALANCE_REPORT.md、AI_WORKFLOW.md
RULES.md             规则唯一事实来源（v3.2.1，含有意设计、术语与变更记录）
```

---

## 本地运行

- **桌面版**：直接双击 `devil_raylib.exe`（需同目录 `raylib.dll` 与 `web/assets/` 资源）。存档 `dr_save.txt` 位于 exe 同目录。
- **Web 版**：
  ```bash
  python -m http.server 8080 --directory web/dist
  # 打开 http://localhost:8080
  ```
- **说明**：Service Worker 需要 HTTPS 或 `localhost` 环境才能注册与离线缓存；存档为 Web `localStorage`。删除桌面 `dr_save.txt` 或在设置页执行「清除记录」可重置数据。

## 从源码构建

环境（当前批处理脚本写死了以下路径，如安装位置不同请自行调整脚本）：

- Windows + Dev-C++ MinGW64：`C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\g++.exe`
- raylib 5.5：桌面 `C:\raylib\raylib-5.5_win64_mingw-w64`；Web `C:\raylib\raylib-5.5_webassembly`
- Emscripten：`C:\emsdk`（仅 Web 构建需要）
- Python 3（音效 / 贴图脚本只需标准库；字体子集需要 `fontTools`）

| 目的 | 命令 | 说明 |
|---|---|---|
| 桌面构建 | `build_raylib.bat --build-only` | 重新生成 `devil_raylib.exe`；不带参数会在编译后直接启动 |
| Web 构建 | `web\build_web.bat` | 清空并重建 `web\dist\`，复制 manifest / 图标并写入 `sw.js` 的唯一 `BUILD_ID` |
| 规则自测 | `build_selftest.bat` | 编译并运行 `tests/selftest.cpp` 到 `%TEMP%\dr_selftest`（当前 6204 checks / 0 failures） |
| 发布前检查 | `python tools/preflight.py` | i18n 文案 / 占位符 / 字码覆盖、字体体积、音效三方一致、PWA 图标、`web/dist` 完整性与 `BUILD_ID` |
| Web 端到端测试 | `python tools/e2e_web.py` | 使用独立临时配置的无头浏览器 CDP 测试：加载、点击流程、音频解锁、Service Worker、缓存桶隔离、断网离线刷新（当前 12 PASS / 0 FAIL） |
| 部署 Pages | `powershell -NoProfile -ExecutionPolicy Bypass -File tools\deploy_pages.ps1` | 通过 GitHub Git Data API 上传 `web/dist` 10 个文件（需 `GITHUB_PAT` 环境变量）；只更新 `main` 分支且不 force |
| 线上校验 | `python tools/verify_online.py --base https://vathchysic.github.io/devils-roulette` | 对比线上 10 个文件的状态、字节数、SHA-256 与 `sw.js` 的 `BUILD_ID` |
| 重新生成音效 | `python tools/gen_sfx.py` | 固定种子合成 `web/assets/sfx/*.wav`（25 个） |
| 重新生成 UI 贴图 | `python tools/gen_ui_assets.py` | 固定种子生成毛毡、木纹、黄铜、纸张等质感 PNG |
| 重新生成字体子集 | `python tools/build_fonts.py` | 扫描 `i18n.cpp`（仅英文注释）生成 `i18n_glyphs.h` 与中文字体子集 |

> 注意：新增或修改中文界面文案后必须重跑字体子集脚本，并保持 `i18n.cpp` 中只使用英文注释。

## 文档

以下文档位于源码目录：

- `RULES.md` — 规则 / 不变量 / 有意设计 / 术语 / 变更记录（v3.2.1）
- `docs/DEVIL_LOGIC.md` — 恶魔 AI 决策流程、道具优先级、选靶规则、信息边界、事件顺序与难度三档失误模型
- `docs/UI_REDESIGN_SPEC.md` — U2 地下赌场牌桌视觉与整桌交互规格
- `docs/M4_TUTORIAL_SPEC.md` / `docs/M4_IMPLEMENTATION_PLAN.md` / `docs/M4_POLISH_SPEC.md` / `docs/M4_DELIVERY_REPORT.md` — 新手引导、移动端与打磨验收记录
- `docs/AUDIT_M3.md` — M3 基线独立代码审核报告
- `docs/BALANCE_REPORT.md` — 平衡模拟与难度校准报告
- `docs/AI_WORKFLOW.md` — AI 协作与开发流程记录
- `tools/README.md` — 开发工具、部署脚本与 E2E 测试说明

## 素材与致谢

- 渲染 / 窗口 / 输入 / 音频：[raylib](https://www.raylib.com/)（zlib License）
- 字体：Noto Sans / Noto Serif / Noto Sans Mono 及中文子集（SIL Open Font License 1.1，见 `web/assets/fonts/OFL.txt`）
- 图标：全部在 `raylib_main.cpp` 中以 raylib 图元矢量绘制；UI 质感贴图由 `tools/gen_ui_assets.py` 程序生成
- 音效：全部由 `tools/gen_sfx.py` 程序合成（无外部音频素材）

本仓库尚未声明开源许可证；如需复用代码请先与作者确认。
