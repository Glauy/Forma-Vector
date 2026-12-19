# 05 · 试衣抬臂腋下翼状穿模、独立袖头贴片与裤裙黑条渐变断层深度根治复盘

> 对应用户排查记录：指出虚拟试衣在抬臂姿势（如「轻抚鬓发」）下出现“所有衣服普遍异常”的四大系统级畸变——腋下巨大肉色翼状三角、肩头深灰半圆袖筒贴片、以及裤装左胯黑白横条/半裙膝中黑带——并追问“按理说底层已是裁片积木，为何仍出现系统性原则问题，是不是某处代码不规范未做到两头兼顾”。

---

## 一、问题现象与触发条件

在「轻抚鬓发（`hairSweep`）」等高抬臂/外展臂姿态下，全量成衣均复现了以下四类非局部、跨成衣的系统性渲染异常：

1. **腋下巨大肉色翼状三角（Armpit Batwing）**：例如《竹影立领新中式套裙》《巴黎粗花呢名媛套装》右臂外展抬起时，衣身右侧缝外侧拖出一整块长逾 30px 的肤色尖角三角形。
2. **袖头灰圆贴片悬浮在肩头之上（Detached Rounded Sleeve Cap）**：例如《巴黎粗花呢名媛套装》喇叭袖在右肩处出现一块偏灰且带圆弧封口的独立半圆袖帽，像贴纸一样盖在衣身肩缝上面。
3. **长裤左胯黑白压缩横带 / 半裙膝中诡异黑带**：
   - 《巴黎粗花呢名媛套装》阔腿西裤左胯处出现一条刺眼的“灰→深黑→浅灰”水平渐变压缩带；
   - 《竹影立领新中式套裙》半裙膝盖中部出现一条极不自然的“米褐→深黑→米褐”横向黑带；
   - 水平外展的袖管与竖直衣身之间出现明显色阶跳变（同一面料袖子变灰、衣身偏米白）。
4. **“两头失调”的架构根源**：同一条肩袖线在「素体渲染器」「裁片袖管积木」「裁片衣身积木」三处各自维护了一套近似公式，导致抬臂时肩点、袖窿底与腋窝三者坐标脱节。

---

## 二、专业视角根因诊断（4 项原则性架构缺陷）

逐层审计 `anchorRig.ts`、`fabricDefs.ts`、`renderer.ts` 与 `patternBlocks.ts` 后，确认上述现象全部源于 **4 个原则性底层设计缺陷**，而非某套单品的个别坐标笔误：

| 编号 | 缺陷维度 | 根因定位 | 造成的视觉后果 |
| :---: | :--- | :--- | :--- |
| **P1** | **素体腋窝几何绑定违背解剖学** | `renderer.ts` 的 `renderEditorialNeckAndUpperTorso()` 将 `unifiedSkinFillPath` 的侧胸轮廓线直接连到随肱骨外移的 `innerArmpitStart`；右臂抬高到水平时该点飞出胸廓外缘，把躯干皮肤拉成巨型肉色蝙蝠翼 | **所有 18 套服装**在 `hairSweep` 下均在衣身袖窿外侧漏出肉色大三角 |
| **P2** | **缺不透明整袖遮挡契约 + 外展臂 Z 序误置于衣身之上** | ① 穿不透明长袖时仍在底层完整绘制裸肩+裸大臂；② `hairSweep` 的 `rightArmFront: true` 让整条始终位于胸廓外侧的右臂盲目叠在 `bodiceBlocks.mainSvg` 之上，把带圆帽 `startCapScale` 的袖山直接盖在肩头上 | 既出现“圆弧袖头贴片”，又让裸臂边缘随时从袖窿缝隙漏肤 |
| **P3** | **面料光学渐变误用 `objectBoundingBox` + `shadowGrad` 脏色阶** | ① `fabricDefs.ts` 所有渐变默认 `objectBoundingBox`：短矮路径（如裤装 `pelvisBridgeD`）被强行压缩整条 0–100% 渐变，水平袖管与竖直衣身的渐变方向也完全错位；② `shadowGrad` 写成了 `0% primaryDark(浅米褐) → 60% secondary(炭黑) → 100% primaryDark(浅米褐)`，在任何使用 `shadowFill` 的裙裤上制造中间发黑的“三明治黑条” | 阔腿裤左胯出现黑白压缩横带、竹影半裙膝中出现黑带、衣身与水平袖子严重色差 |
| **P4** | **肩袖/袖窿无单一真相源（SSOT）** | `renderer.ts`、`patternBlocks.ts` 的肩点、抬臂系数 `el` 和腋窝落点各写各的；衣身 `axL/axR` 死锁在静态 `chestY + 26 (y≈210)`，而抬臂袖底在 `y≈175`，两者相差 35px | 每次改姿态或改袖型都要“两头兼顾”，抬臂时袖底与衣身袖窿永远撕裂 |

---

## 三、核心改动方案与几何/光学契约

### 1. 建立肩袖/袖窿单一真相源（SSOT）：`solveShoulderArmscyeContract`（`anchorRig.ts`）
- 集中导出 `SolvedShoulderSideContract`，统一输出每侧的：`p0 / p1 / p2`、`r0`、`outerStart`、`outerNormal`、`innerTop`、抬臂系数 `el`、**解剖学胸廓固定腋窝 `torsoAxilla`**、随 `el` 自适应抬升的 **`shOuter / trapCtrl / deltoidCtrl`**，以及 **`garmentAxilla(inset)`**（随抬臂系数在 `chestY + 26` 至 `shoulder.y + 22` 间平滑插值）。
- `renderer.ts`（素体肩颈与裸臂）与 `patternBlocks.ts`（全部 18 套衣身与全部 6 类袖管）全部只读这一套单一契约，彻底终结双头维护。

### 2. 素体锁死胸廓边界 + 不透明整袖遮挡契约 + 装袖 Z 序分层（`renderer.ts`）
- **锁死素体胸廓**：`unifiedSkinFillPath` 侧边永远锚定在解剖胸廓边界 `torsoAxilla`（实测 `hairSweep` 右侧 `torsoAxilla.x = 198.0 <= chestRightBound 198.4`），永不随手臂外拉；无袖高抬臂时，由 `solveBareArmGeometry` 通过 `innerAxillaCtrl / innerAxillaFold` 绘出自然内凹的解剖腋窝折线。
- **不透明整袖遮挡契约（`hasOpaqueFullSleeve`）**：凡 `tailored / lantern / bell / kimonoWide` 四类不透明整袖，底层不再重复绘制裸肩与裸上臂，仅渲染自前臂 74% 至掌根的 `wristStubSvg`（`data-tryon-wrist-stub`），从根源杜绝任何姿势下肩腋漏肤。
- **语义化装袖深度判定（`shouldArmRenderOverBodice`）**：
  - 仅当手臂真正跨入胸腰前方（`crossed` / `touchNeck` / `hip` / `pocket` 或肘/腕进入躯干 X 区间）时才绘于衣身之上；
  - 对始终处于胸廓外侧的臂姿（如 `hairSweep` 右臂、`catwalkStride` 体侧摆臂），归入标准**装袖层**（`hair-back` 之上、`bodice.mainSvg` 之下），由衣身袖窿弧线精准压盖袖山根部，呈现高级成衣原生装袖线。

### 3. 抬臂腋下立体插角（Tailored Underarm Gusset）+ 全局袖窿联动（`patternBlocks.ts`）
- 全部 18 套衣身的 `axL / axR` 改由 `lShA.garmentAxilla(inset) / rShA.garmentAxilla(inset)` 驱动，配合单调安全的 `armDrop` 控制点，一次升级全部 18 套高定成衣。
- 分段袖管（`tailored / lantern / bell`）在 `el > 0.08` 时自动生成 `sleeve-underarm-gusset-${side}`：按袖底二次贝塞尔 `t=0.30` 精确切线落点平滑衔接到衣身侧缝内侧，并绘于 `paths.openStrokePath` 之后以自然消除袖根内侧短线头，只留一条流畅连续的高定腋下轮廓线；`kimonoWide` 广袖同步接入 `garmentAxilla(1.8)`。

### 4. 全局统一成衣坐标系着色器 + 干净同色系 `shadowGrad`（`fabricDefs.ts`）
- `primaryGrad`、`highlightGrad`、`shadowGrad`、`depthGrad` 全部升级为 **`gradientUnits="userSpaceOnUse"`**（锚定统一成衣画布空间 `x: 112..218, y: 142..585`，与 `renderCoutureFlatPatternSvg` 坐标 1:1 兼容），彻底解决：
  - 水平袖管与竖直衣身之间的色阶跳变；
  - 裤装骨盆桥接路径 `pelvisBridgeD` 上渐变被压缩出横带；
  - 左右分片外套中缝出现虚假黑影。
- 重构 `shadowGrad`：以 `cw.secondary` 为基色，用 `mixHex` 调制出柔和连续的单调深浅过渡（`secLight → cw.secondary → secDeep`），彻底消灭竹影半裙膝中黑带与西裤左胯黑白条纹。

---

## 四、涉及文件与全量验证结论

| 文件 | 改动性质 |
| :--- | :--- |
| `src/packages/skeletal-tryon-engine/anchorRig.ts` | 新增 `SolvedShoulderSideContract` 与 `solveShoulderArmscyeContract` 单一真相源 |
| `src/packages/skeletal-tryon-engine/fabricDefs.ts` | 新增 `mixHex`，4 套核心面料渐变升级为 `userSpaceOnUse` 并重构 `shadowGrad` 同色阶 |
| `src/packages/skeletal-tryon-engine/renderer.ts` | 素体侧胸锁死 `torsoAxilla`、`wristStubSvg` 整袖遮挡契约、`shouldArmRenderOverBodice` 装袖 Z 序 |
| `src/packages/skeletal-tryon-engine/patternBlocks.ts` | `solveGarmentShoulderAnchors` 委派至 SSOT、18 套衣身 `garmentAxilla` 动态化、抬臂腋下插角 `underarmGussetSvg` |

**自动化回归验证（`tsx` 全量矩阵）**：
- 共验证 **748 次完整 SVG 渲染**：4 位模特定妆照 + `4 模特 × 18 成衣 × 10 姿势`（720 组）+ 18 张平铺纸样 + `hairSweep × 6 种袖型`；
- **0 处 `NaN / undefined / Infinity`**，**0 处悬空 `url(#...)` 引用**；
- 全部不透明整袖（`tailored / lantern / bell / kimonoWide`）100% 启用 `data-tryon-wrist-stub` 且 0 处裸大臂泄漏；
- `hairSweep` 右臂 Z 序严格满足 `hair-back < sleeve-right (含 gusset) < bodice < head-and-front-hair`，`collarPoise` 跨胸左臂严格满足 `bodice < sleeve-left`。
- 全程未触碰只读模块 `src/packages/character-engine/`。

---

## 五、长期防错铁律

1. **肩袖/腋窝严禁多头计算**：任何素体肩颈、袖管或衣身裁片，必须只消费 `anchorRig.ts` 的 `solveShoulderArmscyeContract`，禁止在渲染层或裁片层私自写 `chestY + 26` 或手算 `el`。
2. **素体躯干边界永远锚定胸廓，不得跟手臂外拉**：`unifiedSkinFillPath` 的腋下侧点只允许取 `torsoAxilla`，抬臂裸腋凹弧必须由裸臂几何自身封闭完成。
3. **成衣着色器一律使用 `userSpaceOnUse` 且禁止三明治反色阶**：所有面料主/暗/高光渐变必须在统一 320×680 成衣空间定义，且 `shadowGrad` 必须以 `cw.secondary` 为核心做单调明暗渐变，严禁在 0%/100% 混入浅色、中间塞深黑。
4. **装袖层 vs 跨身层以真实空间交集判定**：手臂是否叠在衣身之上取决于肘/腕是否跨入胸腰区域（`shouldArmRenderOverBodice`），绝不能因为姿势配置了 `armFront` 就把体侧外展臂直接贴在肩缝表面。
